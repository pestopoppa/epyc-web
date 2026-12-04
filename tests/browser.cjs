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
    await page.waitForSelector("[data-card-model]");

    // Hardware envelope, effective bandwidth tiers, clickable CUDA footnotes & single production v11 track
    assert.match(await page.locator("[data-envelope-grid]").innerText(), /1,600 GB\/s/);
    assert.match(await page.locator("[data-envelope-grid]").innerText(), /485\.9–539\.3 GB\/s/);
    assert.match(await page.locator("[data-envelope-grid]").innerText(), /1,330 GB\/s/);
    assert.match(await page.locator("[data-envelope-grid]").innerText(), /1,037–1,104 GB\/s/);
    assert.match(await page.locator("[data-envelope-grid]").innerText(), /312\.5 GB\/s/);
    assert.match(await page.locator("[data-envelope-grid]").innerText(), /1,163 GB\/s/);
    assert.match(await page.locator("[data-envelope-grid]").innerText(), /1,200 GB\/s/);
    assert.match(await page.locator("[data-envelope-grid]").innerText(), /191 GB\/s/);
    assert.match(await page.locator("[data-envelope-grid]").innerText(), /162–178 GB\/s/);
    assert.ok((await page.locator("a.bw-cuda-marker").count()) >= 8);
    assert.ok((await page.locator("a.bw-fn-sup").count()) >= 10);
    assert.equal(await page.locator("#cuda-refs .fn-item").count(), 7);
    assert.match(await page.locator("#fn-cuda-moe-decode").innerText(), /MonoMoE/);
    assert.match(await page.locator("#fn-cuda-flashdecode").innerText(), /2611\.30027/);
    assert.match(await page.locator("#method").innerText(), /Three kinds of GB\/s/);
    assert.match(await page.locator("#method").innerText(), /production-consolidated-v11/);
    assert.equal(await page.locator("[data-track-pills] .track-pill").count(), 1);
    assert.equal(await page.locator(".track-pill.cand").count(), 0);
    assert.match(await page.locator("[data-track-pills]").innerText(), /Production: v11 \(32a68f07a · b10944\)/);
    assert.equal(await page.locator("[data-track]").count(), 0);
    assert.equal(await page.locator(".lane-vals").count(), 0);
    assert.ok((await page.locator(".lane-single").count()) >= 14);

    // 14 unified cards: fastest served headlines at reasonable context
    assert.equal(await page.locator(".card").count(), 14);
    assert.match(await page.locator('[data-card-model="gpu-qwen38-27b"] .metric strong').innerText(), /156\.2 t\/s/);
    assert.match(await page.locator('[data-card-model="gpu-qwen36-35b-a3b"] .metric strong').innerText(), /191\.9 t\/s/);
    assert.match(await page.locator('[data-card-model="cpu-deepseek-v41-flash"] .metric strong').innerText(), /15\.9 t\/s/);
    assert.match(await page.locator('[data-card-model="cpu-qwen3-vl-30b"] .metric strong').innerText(), /50\.6 t\/s/);
    // Clean default view shows top 6 breakthroughs; clicking expand shows all 28
    assert.equal(await page.locator("[data-levers-body] tr").count(), 6);
    await page.locator("[data-levers-all-current]").click();
    assert.equal(await page.locator("[data-levers-body] tr").count(), 28);
    assert.match(await page.locator("[data-levers-body]").innerText(), /cf181197d/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /1818711cf/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /42\.59/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /932491382/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /95\.47/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /90\.08/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /287980f87/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /455\.70/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /\+110\.03%/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /273ee24c3/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /154\.25/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /41\.27/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /d3c836d57/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /40\.62/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /144\.45/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /dad79160d/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /144\.31/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /\+49\.60%/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /080508230/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /16\.79/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /\+5\.13%/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /66962c18f/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /339922d77/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /159cd237e/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /135\.76/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /\+42\.47%/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /35\.95/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /\+17\.25%/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /192\.52/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /\+39\.22%/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /75\.00/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /\+12\.24%/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /ab8155573-w11/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /\+35\.21%/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /\+53\.29%/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /38\.10/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /497\.38/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /\+29\.09%/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /334\.77/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /8cf8f289b/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /ff20a60cb/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /cc512e8cd/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /KVQ-KMEAN-SIM-1/);
    assert.match(await page.locator("[data-levers-body]").innerText(), /Q8-SERVED-IDLE-1/);

    // Progressive single-panel kernel history expansion back to v1
    await page.locator("[data-history-more]").click();
    assert.ok((await page.locator("[data-levers-body] tr").count()) > 26);
    await page.locator("[data-history-all]").click();
    assert.match(await page.locator("[data-levers-body]").innerText(), /v1 → v2/);
    await page.locator("[data-history-reset]").click();
    assert.equal(await page.locator("[data-levers-body] tr").count(), 6);

    // Every card prominently labels WEIGHT QUANTIZATION and shows Single-Stream
    const cards = page.locator(".card");
    for (let i = 0; i < (await cards.count()); i++) {
      assert.match(await cards.nth(i).locator(".card-recipe").innerText(), /WEIGHT QUANTIZATION/);
    }

    // Surface filters
    await page.locator('[data-filter="gpu"]').click();
    assert.equal(await page.locator(".card").count(), 6);
    await page.locator('[data-filter="cpu"]').click();
    assert.equal(await page.locator(".card").count(), 6);
    await page.locator('[data-filter="hybrid"]').click();
    assert.equal(await page.locator(".card").count(), 2);
    await page.locator('[data-filter="all"]').click();

    // Clicking the card body opens the popup directly on ctx x np matrix (single production v11 track)
    await page.locator('[data-card-model="gpu-qwen36-35b-a3b"] h3').click();
    assert.equal(await page.locator("[data-mtrack]").count(), 0);
    assert.equal(await page.locator(".ctxnp-heatmap .cell-v10").count(), 0);
    assert.equal(await page.locator(".compare-bars").count(), 0);
    assert.equal(await page.locator(".performance-grid thead th").count(), 2);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /187–190/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /295\.52/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /306\.75/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /279\.25/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /312\.31/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /334\.77/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /151\.59/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /121\.31/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /273\.58/);
    await page.locator('[data-tab="legacy"]').click();
    assert.match(await page.locator(".heatmap").innerText(), /104\.8|99\.2/);
    await page.keyboard.press("Escape");

    // Unified Qwen3.8-27B card opens its full np=1..8 x d4k..75k matrix + bandwidth strip
    await page.locator('[data-card-model="gpu-qwen38-27b"] h3').click();
    assert.match(await page.locator(".bw-strip").innerText(), /864 GB\/s/);
    assert.match(await page.locator(".bw-strip").innerText(), /3\.9–4\.1 TB\/s/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /156\.18/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /189\.51/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /182\.58/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /197\.55/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /197\.89/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /93\.19\/103\.64/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /77\.67 agg \/ 86\.52 sum-slot/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /112\.89 agg \/ 132\.80 sum-slot/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /33\.52\/307\.55/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /118\.4/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /83\.8/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /90\.98/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /85\.67/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /126\.26/);
    assert.match(await page.locator(".panel").innerText(), /-41\.24% KL/);
    assert.match(await page.locator(".panel").innerText(), /Q4_K GET_ROWS/);
    assert.match(await page.locator(".panel").innerText(), /6\.8052/);
    assert.match(await page.locator(".panel").innerText(), /\+21\.55%/);
    assert.match(await page.locator(".panel").innerText(), /\+26\.88%/);
    assert.match(await page.locator(".panel").innerText(), /99\.98/);
    await page.keyboard.press("Escape");

    // Inkling-2-Mini card opens its ctx x np matrix
    await page.locator('[data-card-model="gpu-inkling2-mini"] h3').click();
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /88\.75 med \/ 90\.64 peak/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /113\.12 agg \/ 132\.32 sum/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /95\.89 agg \/ 153\.90 sum-slot/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /-6\.58% rocprof GPU ms/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /217\.79\/239\.23/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /252\.57\/269\.38/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /316\.74\/335\.45/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /379\.33\/405\.27/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /108\.73/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /110\.94/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /177\.05/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /195\.76/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /315\.61/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /493\.08/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /564\.64/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /94\.67/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /102\.46/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /133\.26/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /158\.01/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /76\.53/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /181\.66/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /91\.56/);
    await page.keyboard.press("Escape");

    // CPU E22 48T MTP recalibration, IQ4NL-GEMV-ZMM, and SUM_ROWS 1M
    await page.locator('[data-card-model="cpu-qwen36-35b-a3b"] h3').click();
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /51\.30 med \/ 59\.93 peak/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /48\.69 med \/ 51\.27 peak/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /32\.97 peak \/ 32\.71 med/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /23\.93/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /21\.20/);
    await page.keyboard.press("Escape");

    await page.locator('[data-card-model="cpu-qwen38-flash-next"] h3').click();
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /35\.39\/40\.27/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /29\.42 med \/ 31\.13 peak/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /20\.71/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /13\.70/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /312\.50 GB\/s/);
    assert.match(await page.locator(".panel").innerText(), /\+12\.32%/);
    assert.match(await page.locator(".panel").innerText(), /22\.94 peak/);
    await page.keyboard.press("Escape");

    await page.locator('[data-card-model="cpu-qwen3-vl-30b"] h3').click();
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /50\.56/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /48\.29 peak \/ 47\.89 med/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /\+8\.07%/);
    await page.keyboard.press("Escape");

    // Live verified Hybrid Qwen3.8-Flash-Next card (no longer queued/in-flight)
    const hybridQ38 = page.locator('[data-card-model="hybrid-qwen38-flash-next"]');
    assert.equal(await hybridQ38.evaluate((el) => el.classList.contains("is-inflight")), false);
    await hybridQ38.locator("h3").click();
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /61\.05/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /57\.25/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /51\.99/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /52\.60/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /62\.91/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /54\.94/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /50\.44/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /52\.48/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /45\.14/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /45\.45/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /38\.76/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /34\.76/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /83\.88/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /64\.20/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /58\.50/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /51\.68/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /109\.34/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /81\.48/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /76\.68/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /80\.54/);
    assert.match(await page.locator(".ctxnp-heatmap").innerText(), /10\.30/);
    await page.keyboard.press("Escape");

    // No internal /mnt/raid0 or /workspace paths leaked into the public DOM
    assert.doesNotMatch(await page.locator("body").innerText(), /\/mnt\/raid0/);
    assert.doesNotMatch(await page.locator("body").innerText(), /\/workspace/);

    assert.deepEqual(errors, []);
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})();
