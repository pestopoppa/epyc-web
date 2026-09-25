# September 25 redesign: evidence and editorial decisions

The page groups measurements by model/hardware, rather than presenting every
experiment as an independent model. Opening a card adds charts, full tables,
configuration and provenance.

## Performance-first presentation

The operator's commercial goal is implementation consulting. Lead with the best
measured configuration, including its drafter or native MTP. Qwen3.8 opens on the
80.87 tok/s DFlash2 qualification curve (up to 184.48 summed decode tok/s at np8).
Long-context MTP remains an explicitly dated alternative, not the headline.
Qwen3.6 GPU leads with the best observed per-request cell, 104.8 tok/s, split KV,
L8192, n=1; its separate 229.6 aggregate result is np8/L2048. TTS leads with the
24-thread 75 ms median, range 74–76 ms. Do not cherry-pick individual repetitions
instead of reporting their median, or combine maxima from different cells into
a fictional configuration. Claims are best measured in the represented study,
not universal hardware limits or a guarantee for a customer's workload.

### Expanded maximum-performance audit

Reviewed September 8 27B/35B champion sweeps, September 21 post-BIOS sweeps
and qualification, freeze identity and lineage, September 24 native-MTP grids,
July GPU probes, CPU qualification and speech sweeps. The 35B predecessor reached
112.676 tok/s (np1, n=6) and 310.958 summed decode tok/s (np16, n=3) at total
context 16,384. These are real September 8 results on ef81196d5, pre-BIOS, two
commits behind frozen ffc1bac82. One intervening commit changes GPU MoE routing;
the old results cannot be relabeled as final-v10 measurements.

The September 21 35B qualification is CPU-only. No later max-performance 35B GPU
sweep on the final frozen build was located. September 24 is the strongest
located exact-v10 matrix, not a hardware ceiling. Earlier 27B 185.07 summed
tok/s likewise belongs to ef81196d5 at context 16,384, whereas the final
qualification reaches 184.48 at 65,536.

Sources: research data/ak-champion-maxperf-35b-2026-09-08/{README.md,sweep.json,
sweep-hi.json,sweep-np1-n6.json}; data/ak-champion-maxperf-2026-09-08/README.md;
data/champion-maxperf-postbios-20260921/README.md; and the qualification/study
paths below. Predecessor sweep checksum manifest passed in the read-only audit.

Every card now opens the same Performance matrix section. Fixed-context sweeps
have only their measured context column; CPU qualification shows active
concurrency separately from configured slots. Native-MTP cells display their
actual context allocation alongside the generation-limit column label. Speech
uses CPU threads × audio workload at np=1; LLM context has no meaning there.

Each card names its weight quantization separately from the acceleration or
workload recipe, and repeats it in the opened workspace. The measured weights
are Q8_0 for both Qwen3.8 and Qwen3.6 (GPU and CPU), Q4_K_M for Qwen3-VL,
F16 for Whisper, and Q8_0 for both the TTS talker and codec/tokenizer.

Flash-Next is the seventh card. It is an active production CPU critic (port 8074)
using the three-shard UD-IQ4_XS file and a shared Q8_0 MTP head. The frozen-v10
quality runs are 151/200 MMLU-Pro at cap 8192 and 127/195 GPQA at cap 16384;
both had zero truncated responses. These caps limit generated output, not model
context. The September 24 CPU np × context sweep was explicitly skipped, so the
card marks that throughput matrix unmeasured. The September 21 52.661 tok/s
post-BIOS result belongs to ef81196d5 and a different IQ4_XS-uniform target
file; it is linked for provenance but cannot headline the frozen production card.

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
