# PestoPoppa Inference Lab — `production-consolidated-v11`

Outward-facing serving-speed showcase and hardware-roofline reference for **AMD EPYC 9655** (96C/192T, NPS4, 12×96 GB DDR5-5600 `E22`) + **AMD Instinct MI210** (64 GiB HBM2e, ROCm 6.2), running our unified **[`production-consolidated-v11`](https://github.com/pestopoppa/llama.cpp/tree/production-consolidated-v11)** (`32a68f07a` / `b10944`, `-DLLAMA_LLGUIDANCE=ON`) kernel release.

Static HTML, CSS, and JavaScript with zero build step or external font dependency.

## Production Kernel State (`production-consolidated-v11`)

Unified from frozen GPU track `C27-r20-GPU` (`48b191b4c`) + frozen CPU track `C27-r7-cpu-final` (`d8e3ccea4`), `chattr +i` locked in `/mnt/raid0/llm/kernels/production/{gpu,cpu}` and verified across ROCm0/CPU TBO, WikiText-2 KLD/Pinsker, bit-exact SHA256, and live serving gates.

### Key Kernel Breakthroughs in `v11`

- **MI210 GPU (CDNA2 / gfx90a):**
  - **Long-context FlashAttention (`128k` verify):** `GGML_HIP_FA_MMA_Q=1` zero-extra-LDS wave64 DPP dequantized MFMA FlashAttention (`D=128/256/512/576`, `-98.5%..-99.9%` scratch) + `Q8_0/Q4_0` KV vector paths → **`1,217 GB/s` (74% HBM2e)** on `Q8/Q8` and **`1,518 GB/s` eq (93% HBM2e)** on `Q8/Q4`.
  - **Speculative decoding & graph fusion:** `LLAMA_KV_HEAD_MAJOR=1` + `GGML_HIP_I8PC=1` (`q8pc_mul_mat_det_r64_m32`), 23-op `k_moe_red_shexp_add_rms_norm_mul_f32` mega-fusion + `q8m1_gemv_pair` twin GEMV fusion (cutting `35B-A3B` launches/tok by `-48.4%`), and fused GDN/Mamba kernels (`GDN-FUSED` + `LLAMA_DEVICE_ACCEPT=1`).
  - **Constrained decoding:** Built with `-DLLAMA_LLGUIDANCE=ON` for zero-overhead structured output.
- **EPYC 9655 CPU (Zen 5 / AVX-512, DDR5-5600 `E22`):**
  - **Bandwidth-ceiling GEMV & MoE:** Reaches **`515 GB/s` (94% of 96T DDR5-5600 STREAM)** on MXFP4 MoE (`DeepSeek-V4.1-Flash` / `Qwen3.8-Flash-Next`) and **`~470 GB/s` (86%)** on Q8_0/Q4_K_M with `numactl --interleave=all` + `GGML_NOHUGEPAGE=1`.
  - **Long-context CPU prefill:** Query-tiled sparse prefill FlashAttention + safe QSA mask elision for `Qwen3.8-Flash-Next` (`d32k–d64k`).
  - **NUMA placement discipline:** `24T --membind`, `48T --interleave=0,1`, `96T --interleave=all` + `GGML_NOHUGEPAGE=1`.

### Verified `d32k` Serving Speeds (`v11`, Max-Performance Recipes)

| Model | Surface | Recipe | Prefill (`d32k`) | `np=1` (`d32k`) | `np=4` (`sum t/s`) |
|---|---|---|---|---|---|
| **Qwen3.6-35B-A3B** (`Q8_0`) | MI210 GPU | `draft-mtp` | `3,023 t/s` | `151.6 t/s` | `178.5 t/s` (`235.1` `np=8`) |
| **Qwen3.8-27B** (`Q8_0`) | MI210 GPU | `DFlash2` + `I8PC=1` | `1,185 t/s` | `175.4 t/s` | `292.9 t/s` (`218.1` `d128k`) |
| **Qwen3-VL-30B-A3B** (`Q4_K_M`) | MI210 GPU | Direct MoE | `401 t/s` | `39.0 t/s` | — |
| **Inkling-2-Mini** (`NVFP4`) | MI210 GPU | `draft-dspark` | `664 t/s` | `72.0 t/s` | `146.9 t/s` (`65.4` `d128k`) |
| **Qwen3.6-35B-A3B** (`Q8_0`) | 96T CPU | `draft-mtp` | `256 t/s` | `44.9 t/s` | — |
| **Qwen3.8-Flash-Next** (`Q4_K_M`) | 96T CPU | `MTP D5` | `417 t/s` | `60.4 t/s` | — |
| **DeepSeek-V4.1-Flash** (`MXFP4`) | 96T CPU | Direct MoE | `124 t/s` | `16.3 t/s` (`d8k`) | — |
| **Qwen3-VL-30B-A3B** (`Q4_K_M`) | 96T CPU | Direct MoE | `260 t/s` | `45.8 t/s` | — |
| **Qwen3.8-Flash-Next** | Hybrid MI210+CPU | `-ncmoe 10` + `MTP` | `984 t/s` | `52.0 t/s` | `82.7 t/s` |
| **DeepSeek-V4.1-Flash** (`MXFP4`) | Hybrid MI210+CPU | `-ncmoe 37` + `DSpark` | `153.5 t/s` | `11.6 t/s` | `15.0 t/s` (short) |

## Sync & Validation

- Local mirror served by the hub dashboard at `/amd-ai-lab/` (`epyc-root/dashboard/static/amd-ai-lab/`).
- Syntax check: `node --check app.js`
- Browser test: `node tests/browser.cjs` (requires Playwright)
