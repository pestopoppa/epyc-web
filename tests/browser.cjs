const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const http = require("node:http");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve(__dirname, "..");
(async () => {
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
    await page.waitForSelector("[data-model]");
    assert.equal(await page.locator(".card").count(), 7);
    const quantByModel = {
      qwen38: "Q8_0",
      qwen36: "Q8_0",
      "qwen-vl": "Q4_K_M",
      "qwen36-cpu": "Q8_0",
      "flash-next": "UD-IQ4_XS",
      stt: "F16",
      tts: "Q8_0 talker + Q8_0 codec",
    };
    for (const [id, quant] of Object.entries(quantByModel)) {
      const card = page
        .locator('[data-model="' + id + '"]')
        .locator("xpath=ancestor::article");
      assert.equal(
        await card.locator(".card-recipe strong").innerText(),
        quant,
      );
      assert.match(
        await card.locator(".card-recipe").innerText(),
        /WEIGHT QUANTIZATION/,
      );
    }
    await page.screenshot({
      path: "/tmp/epyc-web-desktop.png",
      fullPage: true,
    });
    await page.locator("[data-model=qwen38]").click();
    assert.match(await page.locator(".panel").innerText(), /80.87/);
    assert.match(await page.locator(".panel").innerText(), /184.48/);
    await page.locator("[data-tab=live]").click();
    assert.match(await page.locator(".panel").innerText(), /95.3/);
    await page.locator("[data-tab=matrix]").click();
    assert.equal(await page.locator(".heatmap .missing").count(), 3);
    assert.match(await page.locator(".heatmap").innerText(), /46.2/);
    await page.locator("[data-control=metric][data-value=aggregate]").click();
    assert.match(await page.locator(".heatmap").innerText(), /97.6/);
    await page.locator("[data-control=mode][data-value=split]").click();
    assert.match(await page.locator(".heatmap").innerText(), /102.0/);
    await page.locator("[data-control=metric][data-value=accept]").click();
    assert.match(await page.locator(".heatmap").innerText(), /36.8%/);
    assert.match(
      await page.locator(".heatmap caption").innerText(),
      /not answer accuracy/,
    );
    await page.locator("[data-control=metric][data-value=vram]").click();
    assert.match(await page.locator(".heatmap").innerText(), /62.0/);
    await page.keyboard.press("Escape");
    await page.locator("[data-model=qwen36]").click();
    await page.locator("[data-control=metric][data-value=aggregate]").click();
    assert.match(await page.locator(".heatmap").innerText(), /229.6/);
    await page.screenshot({ path: "/tmp/epyc-web-matrix.png", fullPage: true });
    await page.locator("[data-tab=recipe]").click();
    assert.match(await page.locator("pre").innerText(), /--spec-draft-n-max 4/);
    await page.keyboard.press("Escape");
    await page.locator("[data-filter=cpu]").click();
    assert.equal(await page.locator(".card").count(), 4);
    await page.locator("input").fill("whisper");
    assert.equal(await page.locator(".card").count(), 1);
    await page.locator("[data-model=stt]").click();
    assert.match(await page.locator(".panel").innerText(), /10.52/);
    await page.keyboard.press("Escape");
    await page.locator("input").fill("");
    await page.locator("[data-filter=all]").click();
    await page.locator('[data-model="flash-next"]').click();
    assert.match(await page.locator(".panel").innerText(), /75.50%/);
    assert.match(await page.locator(".panel").innerText(), /65.13%/);
    assert.equal(await page.locator(".performance-grid .missing").count(), 1);
    await page.locator('[data-tab="evidence"]').click();
    assert.match(await page.locator(".panel").innerText(), /151\/200/);
    await page.keyboard.press("Escape");
    for (const id of [
      "qwen38",
      "qwen36",
      "qwen-vl",
      "qwen36-cpu",
      "flash-next",
      "stt",
      "tts",
    ]) {
      await page.locator('[data-model="' + id + '"]').click();
      assert.equal(
        await page.locator(".detail-quant strong").innerText(),
        quantByModel[id],
      );
      assert.equal(
        await page.locator('[data-tab="performance"].active').count(),
        1,
      );
      assert.equal(await page.locator(".panel .heatmap").count(), 1);
      for (const tab of await page
        .locator("[data-tab]")
        .evaluateAll((els) => els.map((e) => e.dataset.tab))) {
        await page.locator('[data-tab="' + tab + '"]').click();
        assert.ok((await page.locator(".panel").innerText()).length > 100);
        assert.doesNotMatch(
          await page.locator(".panel").innerText(),
          /undefined|NaN/,
        );
      }
      await page.keyboard.press("Escape");
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: "/tmp/epyc-web-mobile.png", fullPage: true });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.locator("[data-model=qwen36]").click();
    assert.ok(
      await page
        .locator("dialog")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    );
    await page.screenshot({
      path: "/tmp/epyc-web-mobile-matrix.png",
      fullPage: true,
    });
    assert.deepEqual(errors, []);
    console.log(
      "PASS: seven model workspaces, all sections, matrix metrics, filters, search, Escape, desktop and mobile.",
    );
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
