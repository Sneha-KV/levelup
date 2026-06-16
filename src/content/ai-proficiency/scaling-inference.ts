import { Topic } from '@/types/domain'

export const scalingInference: Topic = {
  slug: 'scaling-inference',
  name: 'Scaling LLM Inference',
  description: 'Production techniques for serving LLMs at scale: PagedAttention, continuous batching, speculative decoding, quantization, and parallelism strategies',
  domainSlug: 'ai-proficiency',
  category: 'production',
  difficulty: 'advanced',
  estimatedMinutes: 50,
  prerequisites: ['model-serving', 'model-selection'],
  relatedTopics: ['model-serving', 'ai-cost-optimization', 'model-selection'],
  tags: ['inference', 'performance', 'quantization', 'vllm', 'production', 'gpu', 'optimization'],
  learn: {
    sections: [
      {
        id: 'pagedattention-vllm',
        title: 'PagedAttention and vLLM',
        type: 'text',
        content: {
          body: 'PagedAttention (Kwon et al., 2023) revolutionized LLM serving by solving the KV cache memory fragmentation problem. Traditional serving allocates contiguous memory for each sequence\'s KV cache upfront based on max sequence length, wasting 60-80% of GPU memory. PagedAttention borrows virtual memory concepts from operating systems: it divides the KV cache into fixed-size blocks (pages) that can be stored non-contiguously in GPU memory, allocated on-demand as tokens are generated.',
          keyPoints: [
            'KV cache stores key-value tensors from attention layers for all generated tokens — for a 13B model with 2048 context, this is ~1.7GB per sequence',
            'PagedAttention maps logical KV cache blocks to physical GPU memory blocks via a block table — no pre-allocation waste',
            'vLLM achieves 2-4x throughput improvement over HuggingFace Transformers and 1.5-2x over FasterTransformer through better memory utilization',
            'Memory sharing: sequences in beam search or parallel sampling share KV cache pages via copy-on-write, reducing memory by 55%',
            'vLLM is now the de facto production serving framework — used by Chatbot Arena, Anyscale, and many LLM API providers',
          ],
          realWorld: 'vLLM serves the majority of open-source LLM deployments in production. Companies like Together AI, Anyscale, and Fireworks AI built their inference platforms on vLLM. The PagedAttention paper won Best Paper at SOSP 2023.',
        },
      },
      {
        id: 'continuous-batching',
        title: 'Continuous Batching and Iteration-Level Scheduling',
        type: 'text',
        content: {
          body: 'Static batching waits until a batch is full or a timeout expires, then processes all sequences together until the longest one finishes — short sequences waste compute waiting for long ones. Continuous batching (also called in-flight batching or iteration-level scheduling) inserts new requests into the batch as soon as any sequence completes, maximizing GPU utilization at every iteration.',
          keyPoints: [
            'Static batching waste: if batch has sequences of length 100 and 1000, the short sequence occupies GPU resources for 10x longer than needed',
            'Continuous batching treats each decode iteration independently — after each token generation step, completed sequences exit and queued requests enter',
            'Throughput improvement: 10-20x over naive static batching for workloads with high variance in output length',
            'Preemption support: long-running sequences can be paused (KV cache swapped to CPU) to admit higher-priority requests, then resumed later',
            'Frameworks: vLLM, TensorRT-LLM (NVIDIA), and TGI (HuggingFace) all implement continuous batching as their default scheduling strategy',
          ],
          realWorld: 'NVIDIA TensorRT-LLM documentation shows continuous batching achieving 8x throughput improvement for chatbot workloads vs static batching. Orca (Microsoft Research, 2022) introduced iteration-level scheduling that all modern frameworks adopted.',
        },
      },
      {
        id: 'speculative-decoding',
        title: 'Speculative Decoding',
        type: 'text',
        content: {
          body: 'Speculative decoding reduces latency by using a small, fast draft model to generate K candidate tokens, then verifying all K tokens in parallel with the large target model in a single forward pass. Since LLM decoding is memory-bound (not compute-bound), verifying K tokens costs nearly the same as generating one — accepted tokens are "free" latency savings.',
          keyPoints: [
            'The draft model (e.g., a 1B parameter model) generates K tokens autoregressively (fast, since it is small)',
            'The target model (e.g., 70B) processes all K tokens in one forward pass, checking if it agrees with each draft token — accepted tokens are kept, first rejected token triggers regeneration from that point',
            'Acceptance rate depends on draft-target alignment: well-matched pairs (same family, different sizes) achieve 70-85% acceptance',
            'Latency reduction: with acceptance rate alpha and K draft tokens, speedup is approximately K*alpha / (1 + K*draft_time/target_time)',
            'Variants: Medusa (multiple draft heads on the target model itself), Eagle (feature-level drafting), lookahead decoding (Jacobi iteration)',
          ],
          realWorld: 'Google DeepMind uses speculative decoding in Gemini serving. Apple\'s on-device LLM inference uses speculative decoding for responsive interactions. Meta reported 2x speedup on Llama 2 70B using Llama 2 7B as draft model.',
        },
      },
      {
        id: 'kv-cache-quantization-parallelism',
        title: 'KV Cache Management and Tensor Parallelism',
        type: 'text',
        content: {
          body: 'As models scale and context lengths grow (128K+ tokens), KV cache becomes the dominant memory consumer — a 70B model with 128K context requires ~80GB just for KV cache. Managing this through compression, offloading, and distributing computation across GPUs via tensor parallelism is essential for production serving.',
          keyPoints: [
            'KV cache compression: quantize KV cache to FP8 or INT4 (2-4x memory reduction with minimal quality loss), or use GQA/MQA architectures that inherently reduce KV size',
            'KV cache offloading: swap inactive sequences\' KV cache to CPU RAM or NVMe SSD, load back on demand — enables serving more concurrent users at cost of occasional latency spike',
            'Tensor parallelism (TP): split model layers across GPUs within a node — each GPU holds a slice of every layer, synchronized via all-reduce after each layer',
            'Pipeline parallelism (PP): assign different layers to different GPUs — introduces pipeline bubbles but enables models too large for single-node TP',
            'Common configurations: 70B models use TP=4 or TP=8 on A100/H100 nodes; 405B models require multi-node TP+PP combinations',
          ],
          realWorld: 'Meta serves Llama 3 405B using 8-way tensor parallelism across H100 nodes. NVIDIA\'s TensorRT-LLM supports FP8 KV cache quantization with <1% quality degradation. DeepSeek-V2 introduced Multi-head Latent Attention (MLA) to reduce KV cache by 93%.',
        },
      },
      {
        id: 'quantization-production',
        title: 'Quantization for Production: GPTQ, AWQ, and GGUF',
        type: 'text',
        content: {
          body: 'Quantization reduces model weights from 16-bit floats to 4-bit or 8-bit integers, cutting memory by 2-4x and enabling larger models on fewer GPUs. Production quantization methods differ in calibration approach, quality preservation, and runtime compatibility — choosing the right one depends on your serving infrastructure.',
          keyPoints: [
            'GPTQ (Frantar et al., 2022): post-training quantization using second-order information (Hessian) to minimize layer-wise reconstruction error. 4-bit with negligible quality loss on most benchmarks. Best for: GPU serving with AutoGPTQ/vLLM',
            'AWQ (Lin et al., 2023): Activation-Aware Weight Quantization — identifies the 1% of "salient" weight channels (those multiplied by large activations) and keeps them in higher precision. Often slightly better quality than GPTQ. Best for: GPU serving with vLLM/TensorRT-LLM',
            'GGUF (llama.cpp format): flexible per-layer quantization (e.g., Q4_K_M = 4-bit with medium importance-based mixed precision). Best for: CPU inference, Apple Silicon, edge devices',
            'Throughput vs latency trade-off: quantization improves throughput (more sequences fit in memory for batching) but 4-bit compute kernels may slightly increase per-token latency on some hardware',
            'Quality validation: always benchmark quantized models on your specific task — aggregate benchmarks (MMLU, HumanEval) may hide domain-specific degradation',
          ],
          realWorld: 'TheBloke on HuggingFace popularized GPTQ/AWQ quantized models — their quants are the most downloaded model variants. Groq uses custom quantization for their LPU inference chips. Apple Intelligence uses quantized on-device models with GGUF-style mixed precision.',
        },
      },
    ],
  },
  visualize: {
    type: 'inference-optimization-viz',
    description: 'Compare inference optimization techniques and their impact on throughput, latency, and memory across different model sizes and hardware',
    controls: [
      {
        id: 'model-size',
        type: 'select',
        label: 'Model Size',
        options: ['7B', '13B', '34B', '70B', '405B'],
        defaultValue: '70B',
      },
      {
        id: 'optimization',
        type: 'select',
        label: 'Optimization Technique',
        options: ['baseline', 'continuous-batching', 'paged-attention', 'speculative-decoding', 'quantization-4bit', 'full-stack'],
        defaultValue: 'full-stack',
      },
      {
        id: 'hardware',
        type: 'select',
        label: 'Hardware',
        options: ['A100-40GB', 'A100-80GB', 'H100-80GB', 'L40S-48GB'],
        defaultValue: 'H100-80GB',
      },
      {
        id: 'concurrent-users',
        type: 'slider',
        label: 'Concurrent Users',
        min: 1,
        max: 256,
        defaultValue: 32,
      },
    ],
    scenarios: [
      {
        name: 'Cost-Optimized Serving',
        description: '4-bit quantization + PagedAttention for maximum throughput per dollar',
        config: { modelSize: '70B', optimization: 'quantization-4bit', hardware: 'A100-80GB', concurrentUsers: 64 },
      },
      {
        name: 'Latency-Optimized Serving',
        description: 'Speculative decoding + tensor parallelism for minimum time-to-first-token',
        config: { modelSize: '70B', optimization: 'speculative-decoding', hardware: 'H100-80GB', concurrentUsers: 8 },
      },
      {
        name: 'Full Production Stack',
        description: 'All optimizations combined: vLLM + AWQ + continuous batching on H100',
        config: { modelSize: '70B', optimization: 'full-stack', hardware: 'H100-80GB', concurrentUsers: 128 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-inference-platform',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'You are designing an LLM inference platform for a company that needs to serve a 70B parameter model to 10,000 concurrent users with P95 latency under 2 seconds for the first token and under 10 seconds for a 500-token response. Your budget is 32 H100 GPUs. The workload is 70% short responses (< 100 tokens) and 30% long-form (500-2000 tokens). Design the complete serving architecture including model configuration, batching strategy, autoscaling, and failover.',
        requirements: [
          'Choose and justify quantization strategy (FP16 vs INT8 vs INT4) based on quality and throughput requirements',
          'Design the tensor parallelism and batching configuration to meet latency SLAs at peak load',
          'Implement a request routing strategy that handles the bimodal output length distribution',
          'Design autoscaling with GPU-aware metrics (KV cache utilization, queue depth, batch efficiency)',
          'Address failure scenarios: GPU failures, memory pressure, traffic spikes beyond capacity',
        ],
        hints: [
          'At 10K concurrent users on 32 H100s, you need ~312 users per GPU. AWQ INT4 quantization lets you fit the 70B model on 2 GPUs (TP=2), giving you 16 independent replicas.',
          'Consider separating short and long requests into different pools — short requests benefit from large batches (throughput), long requests need dedicated capacity to avoid head-of-line blocking.',
          'KV cache utilization is the best autoscaling signal for LLM serving — it directly predicts when you will start rejecting requests due to memory pressure.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'inference-scaling-assessment',
        difficulty: 'advanced',
        question: 'Your startup has raised Series B funding and needs to migrate from using OpenAI\'s API ($500K/month at current scale) to self-hosted inference for your 70B fine-tuned model. You serve 50M tokens/day with the following SLAs: P50 time-to-first-token < 500ms, P95 TTFT < 2s, P50 throughput > 50 tokens/sec per stream, and 99.9% availability. Design the complete inference infrastructure: hardware selection and sizing, serving framework configuration, optimization stack, deployment architecture, and cost analysis showing break-even vs OpenAI.',
        rubric: [
          { dimension: 'Hardware Sizing', criteria: 'Calculates GPU requirements correctly: accounts for model memory, KV cache at peak concurrency, quantization impact, and redundancy for availability SLA. Shows the math for tokens/sec per GPU.' },
          { dimension: 'Optimization Stack', criteria: 'Selects complementary optimizations: quantization (AWQ/GPTQ), continuous batching, PagedAttention, and potentially speculative decoding. Explains why each helps and potential quality trade-offs.' },
          { dimension: 'Architecture Design', criteria: 'Designs multi-replica serving with load balancing, health checks, graceful degradation, request queuing with priority, and geographic distribution if needed for latency SLA.' },
          { dimension: 'Cost Analysis', criteria: 'Provides realistic TCO: GPU costs (cloud vs reserved vs on-prem), engineering time, ops overhead, redundancy cost. Shows break-even timeline vs OpenAI.' },
          { dimension: 'Operational Readiness', criteria: 'Addresses monitoring (GPU utilization, KV cache pressure, queue depth), alerting, rollback procedures, model updates without downtime, and capacity planning for growth.' },
        ],
        referenceSolution: `**Hardware Sizing:**

50M tokens/day = ~580 tokens/sec average, ~1,740 tokens/sec peak (3x headroom for bursts)

With AWQ INT4 quantization:
- 70B model: ~35GB weights (INT4) + ~5GB overhead = ~40GB per TP=2 replica
- Each TP=2 replica (2x H100-80GB): ~50 tokens/sec/user, can batch 32 concurrent streams
- Per replica throughput with continuous batching: ~400-600 tokens/sec aggregate
- Need: 1,740 / 500 = ~4 replicas for peak capacity
- With 99.9% availability (N+2 redundancy): 6 replicas = 12 H100 GPUs
- Reserve 2 additional replicas for rolling updates: 8 replicas = 16 H100 GPUs total

**Optimization Stack:**
1. AWQ INT4 quantization: 4x memory reduction, enables TP=2 (vs TP=4 for FP16) — doubles replica density
2. vLLM with PagedAttention: continuous batching + efficient KV cache management
3. FP8 KV cache quantization: 2x more concurrent sequences per replica
4. Speculative decoding (7B draft): 1.5-1.8x latency improvement for the 500ms TTFT SLA
5. CUDA graphs for decode phase: eliminate kernel launch overhead for consistent latency

**Architecture:**
- 2 regions (us-east, us-west) with 4 replicas each for geographic latency
- Request router: latency-based routing + queue depth awareness
- Priority queuing: premium tier gets dedicated capacity, standard tier uses shared pool
- Graceful degradation: at 90% KV cache utilization, start throttling new long-context requests
- Model loading: pre-load model on standby GPUs for fast failover (< 30sec recovery)
- Rolling updates: drain one replica at a time, redirect traffic, update, warm up, restore

**Cost Analysis:**
- Cloud (AWS p5.48xlarge with 8xH100): ~$65/hr = $47K/month per instance. Need 2 instances = $94K/month
- Reserved instances (1yr): ~$60K/month
- vs OpenAI at $500K/month: saves $440K/month = $5.3M/year
- Break-even: Month 2-3 (accounting for engineering setup time and tooling)
- On-prem option: 16 H100 at $30K each = $480K upfront + $10K/month colo/power. Break-even vs cloud at month 8.

**Operational Readiness:**
- Monitoring: GPU utilization, KV cache %, batch size distribution, TTFT P50/P95/P99, throughput, error rate
- Alerting: KV cache > 85% (warning), > 95% (critical/scale), TTFT P95 > 1.5s (investigate), error rate > 0.1% (page)
- Model updates: blue-green deployment — spin up new replicas with updated model, validate with shadow traffic, switch router
- Capacity planning: linear projection from token growth rate, order GPUs 6 weeks ahead (cloud) or 16 weeks (on-prem)`,
        keyPoints: [
          'Self-hosting breaks even vs API providers quickly at scale — the math favors self-hosting above ~$100K/month API spend',
          'Quantization is the highest-leverage optimization: it doubles or quadruples effective GPU capacity with minimal quality loss',
          'Availability SLA drives redundancy costs — 99.9% requires N+2 replicas and multi-region deployment',
          'Continuous batching + PagedAttention are table stakes — the real optimization is in the full stack combination',
          'Operational complexity is the hidden cost of self-hosting: monitoring, updates, capacity planning, and on-call burden',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Efficient Memory Management for Large Language Model Serving with PagedAttention (Kwon et al., 2023)', url: 'https://arxiv.org/abs/2309.06180', type: 'article' },
    { title: 'Fast Inference from Transformers via Speculative Decoding (Leviathan et al., 2023)', url: 'https://arxiv.org/abs/2211.17192', type: 'article' },
    { title: 'AWQ: Activation-aware Weight Quantization (Lin et al., 2023)', url: 'https://arxiv.org/abs/2306.00978', type: 'article' },
    { title: 'vLLM: Easy, Fast, and Cheap LLM Serving', url: 'https://docs.vllm.ai/', type: 'documentation' },
    { title: 'NVIDIA TensorRT-LLM Documentation', url: 'https://nvidia.github.io/TensorRT-LLM/', type: 'documentation' },
  ],
}
