# AI Models Infrastructure Guide 2025-2026

Complete Hardware Requirements, API Pricing & Deployment Guide | Fomoa Cloud Documentation

---

## Table of Contents

1. [OpenAI Models](#openai-models)
2. [DeepSeek Models](#deepseek-models)
3. [Meta Llama Models](#meta-llama-models)
4. [Anthropic Claude Models](#anthropic-claude-models)
5. [Google Gemini Models](#google-gemini-models)
6. [Mistral Models](#mistral-models)
7. [Qwen Models](#qwen-models)
8. [GPU Hardware Costs](#gpu-hardware-costs)
9. [Cloud GPU Pricing](#cloud-gpu-pricing)
10. [Quick Reference Tables](#quick-reference-tables)

---

## OpenAI Models

### GPT-5.1 (Latest Flagship - November 2025)

**Deployment:** API Only (Cloud)

| Specification | Value |
|---------------|-------|
| Context Window | 272K input / 128K output tokens |
| Input Price | $1.25 / 1M tokens |
| Output Price | $10.00 / 1M tokens |
| Cached Input | $0.125 / 1M tokens (90% discount) |

**Key Features:**
- Adaptive Reasoning - automatically decides when to think deeper
- 24-hour Extended Caching (`prompt_cache_retention='24h'`)
- Improved Coding - better code quality, less overthinking
- Multi-step Tool Invocation - chain of thought, plan execution

**Variants:** GPT-5.1 Instant, GPT-5.1 Thinking, GPT-5.1 Pro

---

### GPT-5.2 (Extended Context - December 2025)

**Deployment:** API Only (Cloud)

| Specification | Value |
|---------------|-------|
| Context Window | 400K tokens |
| Input Price | $1.75 / 1M tokens |
| Output Price | $14.00 / 1M tokens |
| Cached Input | $0.18 / 1M tokens |

**Variants:** Instant, Thinking, Pro (xhigh reasoning)

---

### GPT-5 Budget Options

| Model | Input (per 1M) | Output (per 1M) | Best For |
|-------|----------------|-----------------|----------|
| GPT-5-mini | $0.25 | $2.00 | Balanced cost/performance |
| GPT-5-nano | $0.05 | $0.40 | High-volume, simple tasks |

---

### GPT-OSS-20B (Open Source - Self-Hostable)

| Specification | Value |
|---------------|-------|
| Parameters | 20.9 Billion |
| Architecture | MoE (4 of 32 experts active) |
| Context Window | 128K tokens |
| License | Apache 2.0 |

#### Hardware Requirements

| Precision | VRAM Required | Recommended GPU | Est. Hardware Cost | Performance |
|-----------|---------------|-----------------|-------------------|-------------|
| FP16 | 40GB | A100 40GB | $10,000-15,000 | 80-100 t/s |
| 8-bit | 24GB | RTX 4090 | $1,600-2,000 | 50-70 t/s |
| **4-bit** | **14-16GB** | **RTX 4070 Ti Super** | **$800-1,000** | **40-60 t/s** |

---

### GPT-OSS-120B (Open Source - Self-Hostable)

| Specification | Value |
|---------------|-------|
| Parameters | 120 Billion |
| Architecture | MoE (4 of 128 experts active) |
| Context Window | 128K tokens |
| License | Apache 2.0 |

#### Hardware Requirements

| Precision | VRAM Required | Recommended Setup | Est. Hardware Cost |
|-----------|---------------|-------------------|-------------------|
| **FP8** | **80GB** | **1x H100 80GB** | **$30,000-40,000** |
| FP16 | 160GB | 2x A100 80GB | $30,000-40,000 |
| 4-bit | 40GB | 2x RTX 4090 | $3,200-4,000 |

---

## DeepSeek Models

### DeepSeek-V3 / R1 (671B Full Model)

| Specification | Value |
|---------------|-------|
| Total Parameters | 671B (+14B MTP module) |
| Active Parameters | 37B per token |
| Architecture | Mixture of Experts |
| Context Window | 128K tokens |
| Training Hardware | 2,048x NVIDIA H800 GPUs |

#### Hardware Requirements (Full 671B)

| Precision | VRAM Required | Recommended Setup | Est. Cost | Performance |
|-----------|---------------|-------------------|-----------|-------------|
| FP8 (Recommended) | 700-750GB | 8x H100 80GB | $240,000-320,000 | 30-50 t/s |
| BF16 | 1.4TB | 16x H100 80GB | $480,000-640,000 | 40-60 t/s |
| 4-bit Quantized | 150-220GB | 4x H100 80GB | $120,000-160,000 | 20-30 t/s |
| **CPU Only (IQ4_XS)** | **384GB RAM** | **Dual EPYC + DDR5** | **$4,000-6,000** | **5-8 t/s** |

---

### DeepSeek Distilled Models

| Model | Parameters | VRAM (4-bit) | VRAM (FP16) | Recommended GPU | GPU Cost |
|-------|------------|--------------|-------------|-----------------|----------|
| R1-1.5B | 1.5B | CPU Only | 3GB | No GPU needed | $0 |
| R1-7B | 7B | 6GB | 14GB | RTX 4060 8GB | $300 |
| R1-8B | 8B | 6GB | 16GB | RTX 4060 Ti 16GB | $450 |
| **R1-14B** | **14B** | **10GB** | **28GB** | **RTX 4070 Ti Super** | **$800** |
| R1-32B | 32B | 20GB | 64GB | RTX 4090 24GB | $1,600 |
| R1-70B | 70B | 40GB | 140GB | 2x RTX 4090 | $3,200 |

---

## Meta Llama Models

### Llama 3.3 / 3.1 405B

| Specification | Value |
|---------------|-------|
| Parameters | 405 Billion |
| Architecture | Dense Transformer |
| Context Window | 128K tokens |
| License | Llama 3 Community License |

#### Hardware Requirements

| Precision | VRAM Required | Recommended Setup | Est. Cost |
|-----------|---------------|-------------------|-----------|
| FP16 | 810-972GB | 16x H100 (2 nodes) | $480,000+ |
| **FP8** | **486GB** | **8x H100 80GB** | **$240,000-320,000** |
| 4-bit | 243GB | 4x H100 80GB | $120,000-160,000 |

**Additional Requirements:**
- System RAM: 1.5TB recommended
- Storage: 4TB NVMe SSD minimum
- Interconnect: NVLink or InfiniBand

---

### Llama 3.3 Smaller Variants

| Model | VRAM (FP16) | VRAM (4-bit) | Recommended GPU | GPU Cost |
|-------|-------------|--------------|-----------------|----------|
| **Llama 3.3 8B** | **16GB** | **6GB** | **RTX 4060 Ti 16GB** | **$450** |
| Llama 3.3 70B | 140GB | 40GB | 2x RTX 4090 / A100 80GB | $3,200-15,000 |

---

## Anthropic Claude Models

> **Note:** Claude models are API-only (not self-hostable)

### Model Comparison

| Model | Context Window | Input (per 1M) | Output (per 1M) | Best For |
|-------|----------------|----------------|-----------------|----------|
| Claude Opus 4.5 | 200K (1M beta) | $5.00 | $25.00 | Complex reasoning, research |
| **Claude Sonnet 4.5** | **200K (1M beta)** | **$3.00** | **$15.00** | **Coding, agents, balanced** |
| Claude Haiku 4.5 | 200K | $1.00 | $5.00 | Fast responses, high volume |

### Feature Comparison

| Feature | Opus 4.5 | Sonnet 4.5 | Haiku 4.5 |
|---------|----------|------------|-----------|
| Extended Thinking | Yes | Yes | Yes |
| Effort Parameter | Yes | No | No |
| 1M Context (Beta) | Yes | Yes | No |
| Autonomous Operation | 30+ hours | 30+ hours | Limited |

---

## Google Gemini Models

> **Note:** Gemini models are API-only (not self-hostable)

| Model | Context Window | Input (per 1M) | Output (per 1M) | Features |
|-------|----------------|----------------|-----------------|----------|
| Gemini 3 Pro | 1M tokens | Premium tier | Premium tier | Deep Think mode, multimodal |
| Gemini 2.5 Pro | 1M tokens | $1.25 | $5.00 | Thinking capabilities |
| **Gemini 2.5 Flash** | **1M tokens** | **$0.10** | **$0.40** | **Fast, cost-effective** |
| Gemini Flash-Lite | 1M tokens | $0.075 | $0.30 | Ultra-low cost |

---

## Mistral Models

### Mixtral 8x22B

> **Status:** Retired (replaced by Mistral Small 3.2)

| Specification | Value |
|---------------|-------|
| Total Parameters | 141 Billion |
| Active Parameters | 39B per token |
| Architecture | Sparse MoE (8 experts) |
| Context Window | 64K tokens |

#### Hardware Requirements

| Precision | VRAM Required | Recommended Setup | Est. Cost |
|-----------|---------------|-------------------|-----------|
| FP16 | 263GB | 4x A100 80GB | $60,000-80,000 |
| 8-bit | 140GB | 2x A100 80GB | $30,000-40,000 |
| **4-bit** | **80GB** | **1x H100 80GB** | **$30,000-40,000** |

---

### Mixtral 8x7B

| Specification | Value |
|---------------|-------|
| Total Parameters | 46.7 Billion |
| Active Parameters | 12.9B per token |
| Context Window | 32K tokens |

#### Hardware Requirements

| Precision | VRAM/RAM | Recommended Setup | Est. Cost |
|-----------|----------|-------------------|-----------|
| FP16 | 94GB VRAM | 2x A100 40GB | $20,000-30,000 |
| **5-bit** | **32GB VRAM** | **2x RTX 4090** | **$3,200-4,000** |
| CPU Only | 32GB RAM | 32GB DDR5 system | $1,000-1,500 |

---

## Qwen Models

### Qwen 2.5 72B

| Specification | Value |
|---------------|-------|
| Parameters | 72 Billion |
| Context Window | 128K tokens |
| License | Apache 2.0 |

#### Hardware Requirements

| Precision | VRAM Required | Recommended Setup | Est. Cost |
|-----------|---------------|-------------------|-----------|
| BF16 | 144GB | 2x A100 80GB | $30,000-40,000 |
| FP8 | 72GB | 1x H100 80GB | $30,000-40,000 |
| **4-bit** | **36GB** | **2x RTX 4090** | **$3,200-4,000** |

---

### Qwen 2.5 Smaller Variants

| Model | VRAM (FP16) | VRAM (4-bit) | Recommended GPU | GPU Cost |
|-------|-------------|--------------|-----------------|----------|
| Qwen 2.5 0.5B | 1GB | <1GB | Integrated GPU | $0 |
| Qwen 2.5 1.5B | 3GB | 1.5GB | Any GPU | $100+ |
| **Qwen 2.5 7B** | **14GB** | **6GB** | **RTX 4060 8GB** | **$300** |
| Qwen 2.5 14B | 28GB | 10GB | RTX 4070 Ti Super | $800 |
| Qwen 2.5 32B | 64GB | 20GB | RTX 4090 24GB | $1,600 |

---

## GPU Hardware Costs

### Data Center GPUs (Purchase Price)

| GPU | VRAM | Purchase Price | Best For |
|-----|------|----------------|----------|
| NVIDIA H200 | 141GB HBM3e | $35,000-45,000 | 671B models, maximum performance |
| **NVIDIA H100 SXM5** | **80GB HBM3** | **$30,000-40,000** | **120B-405B models** |
| NVIDIA H100 PCIe | 80GB HBM3 | $25,000-30,000 | 120B models, easier deployment |
| NVIDIA A100 80GB | 80GB HBM2e | $15,000-20,000 | 70B-120B models |
| NVIDIA A100 40GB | 40GB HBM2e | $10,000-15,000 | 20B-70B models |
| NVIDIA L40S | 48GB GDDR6 | $8,000-12,000 | Inference workloads |

### Consumer/Prosumer GPUs

| GPU | VRAM | Purchase Price | Best For |
|-----|------|----------------|----------|
| RTX 5090 | 32GB GDDR7 | $2,000-2,500 | Up to 70B quantized |
| **RTX 4090** | **24GB GDDR6X** | **$1,600-2,000** | **Up to 32B full, 70B quantized** |
| RTX 4080 Super | 16GB GDDR6X | $1,000-1,200 | Up to 14B full |
| RTX 4070 Ti Super | 16GB GDDR6X | $800-900 | Up to 14B full |
| RTX 4060 Ti 16GB | 16GB GDDR6 | $400-500 | Up to 8B full |
| RTX 4060 | 8GB GDDR6 | $280-350 | Up to 7B quantized |

### Multi-GPU System Costs

| Configuration | Total VRAM | Est. System Cost | Supported Models |
|---------------|------------|------------------|------------------|
| **2x RTX 4090** | **48GB** | **$5,000-7,000** | **Up to 70B quantized** |
| 4x RTX 4090 | 96GB | $12,000-15,000 | Up to 70B full |
| 2x A100 80GB | 160GB | $50,000-70,000 | Up to 120B full |
| 8x H100 80GB | 640GB | $280,000-400,000 | Up to 405B FP8, 671B quantized |

---

## Cloud GPU Pricing

### H100 80GB Hourly Rates (January 2026)

| Provider | Price/hr | Notes |
|----------|----------|-------|
| **Vast.ai** | **$0.99-1.87** | **Marketplace, variable** |
| RunPod (Community) | $1.99 | Shared infrastructure |
| RunPod (Secure) | $2.39 | Dedicated |
| Lambda Labs | $2.49-3.29 | PCIe vs SXM |
| DataCrunch | $1.99 | European provider |
| Google Cloud | ~$3.00 | On-demand |
| AWS | ~$3.90 | On-demand (44% cut in 2025) |
| Azure | ~$6.98 | On-demand |

### A100 & Consumer GPU Rates

| GPU | Price/hr Range |
|-----|----------------|
| A100 80GB | $0.66-1.99 |
| A100 40GB | $0.40-1.50 |
| **RTX 5090** | **$0.27-0.50** |
| RTX 4090 | $0.18-0.40 |
| RTX 3090 | $0.15-0.30 |

### Monthly Cost Estimates (24/7 Operation)

| GPU | Hourly | Monthly (730 hrs) |
|-----|--------|-------------------|
| H100 (Budget) | $1.50 | $1,095 |
| H100 (Premium) | $3.50 | $2,555 |
| **A100 80GB** | **$1.50** | **$1,095** |
| RTX 4090 | $0.25 | $183 |

---

## Quick Reference Tables

### Model to Hardware Mapping

| Model | Minimum Setup | Recommended Setup | Monthly Cloud Cost |
|-------|---------------|-------------------|-------------------|
| **GPT-OSS-20B** | **RTX 4060 Ti 16GB** | **RTX 4090** | **$183** |
| GPT-OSS-120B | 1x H100 80GB | 2x A100 80GB | $1,095-2,190 |
| **DeepSeek R1-7B** | **RTX 3060 12GB** | **RTX 4060** | **$110-150** |
| DeepSeek R1-70B | 2x RTX 4090 | 1x A100 80GB | $365-1,095 |
| DeepSeek 671B | 4x H100 (quant) | 8x H100 | $4,380-8,760 |
| **Llama 3.3 8B** | **RTX 4060 Ti** | **RTX 4090** | **$183** |
| Llama 3.3 70B | 2x RTX 4090 | 2x A100 80GB | $365-2,190 |
| Llama 3.3 405B | 8x H100 (FP8) | 16x H100 | $8,760-17,520 |
| **Qwen 2.5 7B** | **RTX 4060 8GB** | **RTX 4070** | **$150** |
| Qwen 2.5 72B | 2x RTX 4090 | 2x A100 80GB | $365-2,190 |
| Mixtral 8x7B | 2x RTX 4090 | 2x A100 40GB | $365-1,460 |

### Quantization Quick Reference

| Method | Memory Reduction | Quality Impact | Best Use Case |
|--------|------------------|----------------|---------------|
| FP16/BF16 | 0% (baseline) | Full quality | Production inference |
| **FP8** | **50%** | **Minimal (<1% loss)** | **H100/H200 inference** |
| INT8 | 50% | Minor (1-2% loss) | Balanced |
| **4-bit (Q4_K_M)** | **75%** | **Acceptable (3-5% loss)** | **Consumer hardware** |
| 3-bit | 81% | Noticeable (5-10% loss) | Extreme memory constraints |
| 2-bit | 87.5% | Significant (10%+ loss) | Not recommended |

---

## Best Practices

### Memory Optimization
- Use quantization (INT4/INT8) when VRAM is limited
- Enable Flash Attention 2 for memory efficiency
- Use gradient checkpointing during fine-tuning
- Batch inference requests to maximize GPU utilization

### Fine-tuning Tips
- Use LoRA/QLoRA instead of full fine-tuning (10-100x less VRAM)
- Start with small learning rates (1e-4 to 5e-5)
- Use DeepSpeed ZeRO Stage 2/3 for multi-GPU training
- Monitor GPU memory with nvidia-smi during training

### Inference Optimization
- Use vLLM or TGI for production inference (2-5x faster)
- Enable KV-cache optimization
- Implement request batching
- Use continuous batching for variable-length requests

### Cost Optimization
- Use preemptible/spot instances for fine-tuning (60-80% savings)
- Scale down GPU during off-hours
- Use committed use discounts for predictable workloads
- Consider budget cloud providers (Vast.ai, RunPod)

---

## Sources & References

### OpenAI
- [OpenAI API Pricing](https://openai.com/api/pricing/)
- [GPT-5.1 for Developers](https://openai.com/index/gpt-5-1-for-developers/)
- [GPT-5.2 Release](https://openai.com/index/introducing-gpt-5-2/)

### DeepSeek & Llama
- [DeepSeek-V3 GitHub](https://github.com/deepseek-ai/DeepSeek-V3)
- [DeepSeek R1 Hardware Guide](https://dev.to/askyt/deepseek-r1-671b-complete-hardware-requirements-optimal-deployment-setup-2e48)
- [Llama 3.1 405B Guide](https://huggingface.co/blog/llama31)

### Cloud Pricing
- [H100 Rental Comparison](https://intuitionlabs.ai/articles/h100-rental-prices-cloud-comparison)
- [RunPod Pricing](https://www.runpod.io/pricing)
- [Lambda AI Pricing](https://lambda.ai/pricing)
- [GPU Price Comparison 2026](https://getdeploying.com/gpus)

### Hardware Guides
- [NVIDIA GPU Pricing Guide](https://intuitionlabs.ai/articles/nvidia-ai-gpu-pricing-guide)
- [Local LLM Hardware Guide 2025](https://introl.com/blog/local-llm-hardware-pricing-guide-2025)
- [Qwen 2.5 72B Specifications](https://apxml.com/models/qwen2-5-72b)

---

*Fomoa Cloud Infrastructure Documentation | Last Updated: January 2026*

*Note: Spot/preemptible instances can reduce cloud costs by 60-80%*
