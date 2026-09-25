# September 25 redesign: evidence and editorial decisions

The page groups measurements by model/hardware, rather than presenting every
experiment as an independent model. Opening a card adds charts, full tables,
configuration and provenance.

## Sources reviewed

Paths below are relative to epyc-inference-research.

- `artifacts/np_context_kvu_study_20260924/README.md`: v10 native-MTP study,
  generation-limit/context semantics, sampling, output divergence and missing cells.
- Its `q38_27b_q8_h/summary.tsv` and `q36_35b_a3b_q8_h/summary.tsv`:
  split/unified throughput, acceptance, device memory and context. The catalog's
  study rows are copied directly from these TSV records.
- Its `m4_np4_concurrent_live.json`: two waves of fixed 1024-token requests
  for live 27B native-MTP concurrency. No averaging away the two observations.
- Its `m3_depth_production.md`: 40.8 tok/s refers to all solo requests;
  solo requests with at least 100 generated tokens measured 39.6 tok/s.
- `data/kernel-v9-candidate/promotion-plan-20260921/README.md`, and
  `champion-ffc1bac82-cpu/{commands.sh,summary.json}`: accepted v10
  qualification. CPU 35B median 64.381719, range 62.603687–65.303091,
  five launches, one request each, actual prompt 965 tokens, output 128 tokens.
- `data/champion-maxperf-postbios-20260921/{sweep-27b-moefix,vl30b-d0d70c5fe-moefix}.json`:
  three launches per point; GPU qualification uses summed request decode rates.
  Historical build-directory naming differs from the final frozen identity;
  these are accepted qualification measurements, not assertions that every
  sweep executed the final shipping server executable.
- `artifacts/speech_cpu_realtime_20260924/{README.md,raw/summary_tables.md,speech_cpu_bench.py}`:
  speech thread sweeps, ranges, first-packet versus playback delay, and
  contention limits. Solo TTS headline affinity is 0–15; concurrent placement
  is different. The CPU binaries were the existing frozen artifacts;
  equivalence to a fresh build from the frozen source is inferred, not tested.

## Corpus review boundaries

Gemma, Qwen3.5-122B and Qwen3-Next-80B have retired production roles and are
omitted from model cards. Their old qualification results are not a current
lineup recommendation. No v9-to-champion comparisons appear in the UI.

July v7/v8 HTML artifacts supplied interaction/design references, not current
performance numbers. Historical MMMU/OCR quality, GPU speech and experimental
image/OCR work were reviewed; they require separate era/recipe presentation
before joining this frozen-production-focused catalog. They are not rejected
as future site topics. In particular, VL text decode is not image throughput,
and CPU STT/TTS component speed does not prove an integrated voice assistant.

## Review notes

Native dialog provides keyboard focus trapping and Escape dismissal. Controls
have explicit pressed states. Tables retain numeric labels instead of relying
on heatmap color. Metrics have distinct units and definitions. The site needs
no runtime dependency or third-party font request.
