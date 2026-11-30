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

    // Hardware envelope & dual tracks present
    assert.match(await page.locator("[data-envelope-grid]").innerText(), /1,600 GB\/s/);
    assert.match(await page.locator("[data-envelope-grid]").innerText(), /485\.9–539\.3 GB\/s/);

    // 14 scoreboard entries: 6 GPU + 6 CPU + 2 Hybrid In-Flight
    assert.equal(await page.locator(".card").count(), 14);
    assert.equal(await page.locator("[data-levers-body] tr").count(), 11);

    // Every card prominently labels WEIGHT QUANTIZATION
    const cards = page.locator(".card");
    for (let i = 0; i < (await cards.count()); i++) {
      assert.match(await cards.nth(i).locator(".card-recipe").innerText(), /WEIGHT QUANTIZATION/);
    }

    // Track switcher toggles cleanly
    await page.locator('[data-track="production"]').click();
    assert.match(await page.locator(".catalog").innerText(), /101–109 t\/s/);
    await page.locator('[data-track="both"]').click();
    assert.match(await page.locator(".catalog").innerText(), /187–190 t\/s/);

    // Surface filters
    await page.locator('[data-filter="gpu"]').click();
    assert.equal(await page.locator(".card").count(), 6);
    await page.locator('[data-filter="cpu"]').click();
    assert.equal(await page.locator(".card").count(), 6);
    await page.locator('[data-filter="hybrid"]').click();
    assert.equal(await page.locator(".card").count(), 2);
    await page.locator('[data-filter="all"]').click();
    assert.equal(await page.locator(".card").count(), 14);

    // Modal workspace + historical v10 KV heatmap tab
    await page.locator('[data-model="gpu-qwen36-35b-a3b"]').click();
    assert.match(await page.locator(".panel").innerText(), /187–190 t\/s/);
    await page.locator('[data-tab="legacy"]').click();
    assert.match(await page.locator(".heatmap").innerText(), /104\.8|99\.2/);
    await page.keyboard.press("Escape");

    // DeepSeek-V4.1-Flash CPU card opens cleanly
    await page.locator('[data-model="cpu-deepseek-v41-flash"]').click();
    assert.match(await page.locator(".panel").innerText(), /7\.98/);
    assert.match(await page.locator(".panel").innerText(), /11\.4 s/);
    await page.keyboard.press("Escape");

    // No internal /mnt/raid0 paths leaked into the public DOM
    assert.doesNotMatch(await page.locator("body").innerText(), /\/mnt\/raid0/);

    assert.deepEqual(errors, []);
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})();
