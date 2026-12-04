# PestoPoppa Inference Lab editorial & evidence policy (updated 2026-11-30)

## Dual-track presentation: Production v10 + Unified C25/C26 Champion Candidate

As of 2026-11-30, PestoPoppa Inference Lab serves as the project's outward-facing status and
hardware achievement page. It tracks **both**:

1. **Frozen Production `v10`** (`production-consolidated-v10`, commit `ffc1bac82`,
   binary `10303`, frozen `2026-09-22`) plus `production-speech-v1`
   (`whisper.cpp` `b30737922`, `qwentts.cpp` `2c1b5182e`).
2. **Unified `C25/C26` Champion Candidate** (`e2248eb21` → `3e74a8ef1`,
   commits `#1`–`#37a`), verified across MI210 GPU and EPYC 9655 CPU surfaces.

Every model card and workspace explicitly separates the two tracks and never
relabels an experimental candidate measurement as frozen production (or vice
versa). Visitors can toggle between **Both tracks**, **C25/C26 Candidate**, and
**Frozen v10** directly in the toolbar.

## Hardware memory-bandwidth era boundary (`E22`, post-2026-11-29)

On `2026-11-29`, the host memory subsystem was corrected to full DDR5-5600 MT/s
with DF channel interleaving ON (`117.8–124.8 GB/s` per 24T quarter, `248.8 GB/s`
per 48T half, `485.9–539.3 GB/s` 96T full socket — `~3.2–3.5×` vs pre-2026-11-29).

- All CPU serving numbers headlined on the page are post-2026-11-29 `E22`
  measurements verified behind fail-closed memory-bandwidth preflight.
- Pre-`E22` measurements (such as `ERNIE-Image-Turbo` `~40.5 s/img`) carry an
  explicit `PRE-E22` badge and are never compared cross-era as `E22` figures.
- In-flight hybrid milestones (`DeepSeek-V4.1-Flash` 460B hybrid and
  `Qwen3.8-Flash-Next` 125B hybrid) are grouped separately with explicit
  `HYBRID · IN-FLIGHT` badges and never presented as completed benchmarks.

## Prompt sensitivity and paired comparisons

Speculative decoding speed depends on prompt acceptance rate (e.g., `Qwen3.8-27B`
+ `DFlash2` achieves `123–144 tok/s` on standard code/prose prompts vs `67–70 tok/s`
on denser summary prompts; `Qwen3.8-Flash-Next` achieves `41.5–50.0 tok/s` on
`~90%`-acceptance prompts vs `21.7–42.3 tok/s` on harder coding prompts). All
`v10` vs `C25/C26` comparisons on this page are paired on identical prompts.

## Public vs internal boundary

This public site is generated from `epyc-root`'s canonical
`data/serving_scoreboard.json` via `scripts/dashboard/export_amd_ai_lab.py`.
The exporter strips local filesystem artifact paths, private ports, and internal
handoff IDs, while preserving every public metric, kernel commit SHA, verification
gate summary, and historical September `v10` KV-matrix record inside
`data/catalog.json`. Full internal minutiae live on the internal `/benchmarks`
dashboard (`/api/serving_scoreboard`).
