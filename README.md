# AMD AI Lab

A compact dark model catalog leading with the best measured accelerated recipes
and seven model/hardware workspaces. Static HTML,
CSS and JavaScript; no build step or external font dependency.

## Review

The registered dashboard preview is `/amd-ai-lab/` on the existing hub.
For standalone use, serve this directory over HTTP (the catalog uses fetch).
The hub serves a committed snapshot in epyc-root's
`dashboard/static/amd-ai-lab/`; it does not read this repository directly.

## What the detail views contain

- Qwen3.8-27B: DFlash2 performance matrix first, long-context concurrency, native-MTP KV study, separate DFlash2
  qualification curve, launch example and evidence.
- Qwen3.6-35B-A3B on MI210: split/unified heatmaps with per-request speed,
  wall aggregate, draft acceptance, whole-device VRAM and context allocation.
- Qwen3-VL-30B: text-only qualification concurrency curve.
- Qwen3.6-35B on EPYC: short-request CPU qualification with sample range and settings.
- Qwen3.8-Flash-Next on EPYC: frozen-v10 MMLU-Pro/GPQA quality results and an
  explicitly unmeasured CPU concurrency/context throughput grid.
- Whisper: CPU thread/affinity sweep for short and long audio.
- Qwen TTS: PCM first-packet latency and real-time factor by thread count.

The KV grid's column axis is generation limit L, not prompt length. Context is
allocated as (L + 1024) × np. Missing 27B np8 cells are guard skips or load OOM,
never zero throughput. Matrix samples are exploratory, n=1 per cell.
GPU qualification curves sum server decode rates; live-wave and KV-matrix
aggregates use completed tokens divided by elapsed wall time.

Every workspace opens on a Performance matrix. Fixed-context GPU sweeps use
np × total context; CPU qualification has one active-request/context point.
The native-MTP grid shows generation limits with the context allocation explained.
Speech uses thread count × audio workload at np=1, since no LLM context axis exists.
Unmeasured dimensions are stated, not populated with estimated results.

## Validation

`node --check app.js` and `git diff --check` are basic checks.
`node tests/browser.cjs` exercises all seven workspaces, every section, matrix
metrics, filtering, search, Escape dismissal and desktop/mobile overflow.
Install Playwright in your development environment, or set PLAYWRIGHT_MODULE
to an existing installation. Screenshots are written to /tmp/epyc-web-*.png.
The test uses an ephemeral loopback port and closes its server on completion.

## Evidence

See [EDITORIAL.md](EDITORIAL.md) for selection decisions and source locations.
The catalog preserves source references; research repository links may require
access. Model weights are separate downloads. Speech kernels are separate from
the llama.cpp release.
