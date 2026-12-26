const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const http = require("node:http");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve(__dirname, "..");

(async () => {
  const catalog = JSON.parse(await fs.readFile(path.join(root, "data/catalog.json"), "utf8"));
  const { scoreboard, levers, lever_history_eras: eras } = catalog;
  const { id, short_label, tag, commit, binary_id, release_url, repo_url } = catalog.tracks.production;
  const label = String(short_label || id).replace(/^Production\s+/i, "");
  const build = "b" + String(binary_id).replace(/^b/, "");
  const repo = repo_url || "https://github.com/pestopoppa/llama.cpp";
  const treeUrl = repo + "/tree/" + encodeURIComponent(tag);

  const server = http.createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, "http://localhost").pathname;
      const file = pathname === "/" ? "index.html" : pathname.slice(1);
      if (
        !["index.html", "styles.css", "app.js", "data/catalog.json"].includes(
          file,
        )
      ) {
        res.writeHead(404).end();
        return;
      }
      res.setHeader(
        "Content-Type",
        file.endsWith(".css")
          ? "text/css"
          : file.endsWith(".js")
            ? "text/javascript"
            : file.endsWith(".json")
              ? "application/json"
              : "text/html",
      );
      res.end(await fs.readFile(path.join(root, file)));
    } catch {
      res.writeHead(500).end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  let browser;
  try {
    browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("http://127.0.0.1:" + server.address().port);
    await page.waitForSelector("[data-card-model]");

    const { gpu, cpu } = catalog.hardware_envelope;
    const envelope = page.locator("[data-envelope-grid]");
    const envelopeText = await envelope.innerText();
    for (const value of [gpu.bandwidth_label, cpu.quarter_24t_gbs, cpu.half_48t_gbs, cpu.socket_96t_gbs]) {
      assert.ok(envelopeText.includes(value), value);
    }
    const tiers = [...gpu.effective_bandwidth.tiers, ...cpu.effective_bandwidth.tiers];
    const footnotes = catalog.cuda_reference_footnotes;
    const footnoteIds = new Set(footnotes.map((ref) => ref.id));
    const renderedTiers = envelope.locator(".bw-tier");
    assert.equal(await renderedTiers.count(), tiers.length);
    for (const [index, tier] of tiers.entries()) {
      const rendered = renderedTiers.nth(index);
      assert.ok((await rendered.locator(".bw-tier-top strong").innerText()).includes(tier.value));
      const refs = (tier.cuda_ref_footnotes || []).filter((id) => footnoteIds.has(id));
      const marker = rendered.locator("a.bw-cuda-marker");
      assert.equal(await marker.count(), tier.cuda_ref_pct > 0 ? 1 : 0);
      if (tier.cuda_ref_pct > 0) {
        assert.equal(await marker.getAttribute("href"), refs.length ? "#" + refs[0] : "#cuda-refs");
      }
      const links = await rendered.locator("a.bw-fn-sup").evaluateAll((anchors) =>
        anchors.map((anchor) => anchor.getAttribute("href")),
      );
      assert.deepEqual(links, tier.cuda_ref_label ? refs.map((id) => "#" + id) : []);
    }
    const footnoteItems = page.locator("#cuda-refs .fn-item");
    assert.deepEqual(await footnoteItems.evaluateAll((items) => items.map((item) => item.id)),
      footnotes.map((ref) => ref.id));

    const pill = page.locator("[data-track-pills] .track-pill");
    assert.equal(await pill.count(), 1);
    assert.equal(await pill.innerText(), `Production: ${label} (${commit} · ${build}) ↗`);
    assert.equal(await pill.getAttribute("href"), release_url || repo + "/releases/tag/" + tag);
    assert.equal(await page.locator("[data-track], .lane-vals").count(), 0);

    const cards = page.locator(".card");
    const cardIds = () => cards.evaluateAll((elements) => elements.map((el) => el.dataset.cardModel).sort());
    assert.equal(await cards.count(), scoreboard.length);
    assert.deepEqual(await cardIds(), scoreboard.map((row) => row.id).sort());
    for (const surface of ["gpu", "cpu", "hybrid"]) {
      await page.locator(`[data-filter="${surface}"]`).click();
      assert.deepEqual(await cardIds(), scoreboard.filter((row) => row.surface === surface).map((row) => row.id).sort());
    }
    await page.locator('[data-filter="all"]').click();

    const assertNoPrivatePaths = async () => {
      assert.doesNotMatch(await page.locator("body").innerHTML(), /\/(?:mnt\/raid0|workspace)/);
    };
    const leverRows = page.locator("[data-levers-body] tr");
    const leverCommits = page.locator("[data-levers-body] td code");
    const footer = page.locator("[data-levers-footer]");
    const headlineCount = Math.min(6, levers.length);
    assert.equal(await leverRows.count(), headlineCount);
    assert.deepEqual(await leverCommits.allTextContents(), levers.slice(0, headlineCount).map((lever) => lever.commit || ""));
    if (levers.length > headlineCount) {
      await footer.locator("[data-levers-all-current]").click();
      assert.deepEqual(await leverCommits.allTextContents(), levers.map((lever) => lever.commit || ""));
      await assertNoPrivatePaths();
    }

    await footer.locator("[data-history-more]").click();
    assert.equal(await leverRows.count(), eras[0].items.length + 1);
    if (eras.length > 1) {
      assert.equal(
        await footer.locator(".muted").innerText(),
        `Step back progressively from ${tag} through earlier eras to v1.`,
      );
      await footer.locator(eras.length > 2 ? "[data-history-all]" : "[data-history-more]").click();
    }
    assert.equal(await footer.locator("a").getAttribute("href"), treeUrl);
    assert.equal(await footer.locator(".muted").innerText(), "Full kernel improvement timeline displayed back to v1.");
    assert.equal(await leverRows.count(), eras.reduce((count, era) => count + era.items.length + 1, 0));
    assert.deepEqual(await leverCommits.allTextContents(), eras.flatMap((era) => era.items.map((lever) => lever.commit || "")));
    await assertNoPrivatePaths();
    await footer.locator("[data-history-reset]").click();
    assert.equal(await leverRows.count(), headlineCount);

    const dialog = page.locator("dialog");
    for (const row of scoreboard) {
      const card = page.locator(`[data-card-model=${JSON.stringify(row.id)}]`);
      assert.match(await card.locator(".card-recipe").innerText(), /WEIGHT QUANTIZATION/);
      assert.equal(await card.locator(".card-recipe strong").innerText(), row.quant);
      assert.equal(await card.evaluate((el) => el.classList.contains("is-inflight")), row.status === "in_flight");
      const expectedRates = row.preview_pp || row.preview_np1 || row.preview_np4
        ? [row.preview_pp, row.preview_np1 || "—", row.preview_np4].filter(
            (rate, index) => rate && (index === 1 || rate !== "—"),
          )
        : [row.headline_value];
      assert.deepEqual(await card.locator(".metric strong").allTextContents(), expectedRates, row.id);

      await card.locator("h3").click();
      assert.ok(await dialog.isVisible());
      assert.equal(await dialog.locator("h2").innerText(), row.model);
      const link = dialog.locator(".detail-quant a");
      assert.equal(await link.getAttribute("href"), treeUrl);
      assert.equal(await link.innerText(), `${label} on GitHub ↗`);
      assert.equal(await dialog.locator("[data-mtrack], .compare-bars").count(), 0);

      const variants = row.quant_variants || [];
      const toggles = dialog.locator('[data-control="quant"]');
      assert.deepEqual(await toggles.allTextContents(), variants.map((variant) => variant.label));
      for (const [index, variant] of (variants.length ? variants : [null]).entries()) {
        if (index > 0) await toggles.nth(index).click();
        if (variant) {
          const active = dialog.locator('[data-control="quant"].active');
          assert.equal(await active.getAttribute("data-value"), variant.id);
        }
        assert.equal(await dialog.locator(".detail-quant strong").innerText(), variant?.quant ?? row.quant);

        const matrix = variant?.ctx_np_matrix ?? row.ctx_np_matrix;
        if (matrix?.rows.length) {
          const table = dialog.locator(".heatmap");
          assert.deepEqual((await table.locator("thead th").allTextContents()).slice(1), matrix.columns);
          assert.deepEqual(await table.locator("tbody th").allTextContents(), matrix.rows.map((entry) => entry.row));
          const multiSlot = matrix.rows.some((entry) => Number(entry.row.match(/\bnp\s*=\s*(\d+)/i)?.[1]) > 1);
          const expectedCells = matrix.rows.flatMap((entry) => entry.cells.map((cell) =>
            multiSlot && cell.num > 0 ? cell.num.toFixed(1) : cell.value || "—",
          ));
          const cells = await table.locator("tbody td").evaluateAll((elements) =>
            elements.map((el) => el.firstChild?.textContent || ""),
          );
          assert.deepEqual(cells, expectedCells, `${row.id} ${variant?.id || ""}`);
        }
        await assertNoPrivatePaths();
      }

      if (row.bandwidth_profile) {
        const profile = row.bandwidth_profile;
        assert.deepEqual(await dialog.locator(".bw-stat strong").allTextContents(),
          [profile.active_bytes, profile.realized_bw, profile.apparent_bw].map((value) => value || "—"));
      }
      await page.keyboard.press("Escape");
      assert.equal(await dialog.isVisible(), false);
    }

    assert.deepEqual(errors, []);
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})();
