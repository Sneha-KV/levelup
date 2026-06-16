import { Topic } from '@/types/domain'

export const modelServing: Topic = {
  slug: 'model-serving',
  name: 'Model Serving & Inference',
  description: 'Deploy and scale ML model inference for production workloads with optimal latency, throughput, and cost',
  domainSlug: 'ai-proficiency',
  category: 'ml-systems',
  difficulty: 'advanced',
  estimatedMinutes: 40,
  prerequisites: ['model-selection', 'ml-pipeline'],
  relatedTopics: ['ml-pipeline', 'ai-cost-optimization'],
  tags: ['inference', 'gpu-optimization', 'model-deployment', 'vllm', 'tensorrt', 'quantization'],
  learn: {
    sections: [
      {
        id: 'serving-patterns',
        title: 'Batch vs Real-Time Inference Patterns',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Real-Time (Online) Inference',
              description: 'Synchronous request-response serving via REST/gRPC endpoints. Each prediction request is processed individually or in micro-batches with strict latency SLAs (typically <100ms for traditional ML, <2s for LLMs).',
              pros: ['Immediate responses for user-facing applications', 'Can incorporate real-time features', 'Simple request-response mental model'],
              cons: ['Requires always-on infrastructure (expensive for variable traffic)', 'Latency-bound — cannot batch aggressively', 'GPU utilization often low during traffic valleys'],
              bestFor: 'User-facing applications: search ranking, recommendations, fraud detection, chatbots, content moderation',
            },
            {
              name: 'Batch Inference',
              description: 'Process large datasets of predictions asynchronously on a schedule or trigger. Results stored in a database/cache for later retrieval. Common for pre-computing predictions overnight.',
              pros: ['Maximum GPU utilization (100% throughput-optimized)', 'No latency SLA — can process optimally', '50% cost reduction via spot/preemptible instances', 'Simpler operational model (no uptime requirement)'],
              cons: ['Predictions are stale (computed hours/days ago)', 'Cannot incorporate real-time context', 'Storage cost for pre-computed results', 'Wasted computation for predictions never served'],
              bestFor: 'Content recommendations pre-computation, risk scoring overnight, embedding generation, large-scale document processing',
            },
            {
              name: 'Near-Real-Time (Streaming) Inference',
              description: 'Event-driven inference where predictions are triggered by streaming events (Kafka, Kinesis). Processed within seconds to minutes, results published to downstream consumers.',
              pros: ['Fresher than batch without full real-time cost', 'Natural fit for event-driven architectures', 'Can auto-scale with event volume', 'Decoupled from user request path (no latency impact)'],
              cons: ['More complex infrastructure (streaming platform)', 'Exactly-once processing is challenging', 'Debugging distributed streaming pipelines is hard'],
              bestFor: 'Anomaly detection on logs, real-time personalization triggers, IoT sensor predictions, notification relevance scoring',
            },
            {
              name: 'Hybrid Serving (Pre-compute + Real-Time)',
              description: 'Pre-compute predictions for known entities (batch), serve from cache with real-time fallback for cold-start or highly contextual predictions. Combines cost efficiency with freshness.',
              pros: ['Best of both worlds: fast serving with fallback', 'Reduces real-time infrastructure load by 70-90%', 'Graceful degradation (serve cached if real-time fails)'],
              cons: ['Cache invalidation complexity', 'Two serving paths to maintain and monitor', 'Must define clear cache TTL and fallback policies'],
              bestFor: 'Recommendation systems (pre-compute for active users, real-time for new/returning), search ranking (pre-compute popular queries)',
            },
          ],
        },
      },
      {
        id: 'model-registries-deployment',
        title: 'Model Registries and Deployment Strategies',
        type: 'text',
        content: {
          body: 'Model registries provide versioned storage and lifecycle management for trained models, bridging the gap between experimentation and production. Deployment strategies determine how new model versions are released to production traffic with controlled risk.',
          keyPoints: [
            'Model registries (MLflow, SageMaker Model Registry, Vertex AI Model Registry) store model artifacts, metadata, lineage, and manage lifecycle stages (Development → Staging → Production → Archived)',
            'Canary deployment: route 1-5% of traffic to new model, compare metrics against baseline, gradually increase if healthy. Rollback automatically if key metrics degrade beyond threshold',
            'Shadow mode (dark launch): new model scores all traffic in parallel but decisions are not served to users. Compare predictions offline to validate before any user impact',
            'Blue-green deployment: maintain two identical serving environments, switch traffic atomically from blue (current) to green (new). Enables instant rollback by switching back',
          ],
          realWorld: 'Netflix uses a sophisticated canary analysis system called Kayenta that statistically compares metrics between canary and baseline cohorts. LinkedIn deploys 150+ ML models using a standardized model registry that enforces evaluation gates before any model reaches production.',
        },
      },
      {
        id: 'gpu-optimization',
        title: 'GPU Optimization and Scaling Inference',
        type: 'text',
        content: {
          body: 'GPU compute is the dominant cost in model serving. Optimizing GPU utilization through batching, quantization, and efficient memory management can reduce serving costs by 3-10x while maintaining quality. For LLMs specifically, the KV cache and attention mechanism create unique optimization challenges.',
          keyPoints: [
            'Dynamic batching: accumulate requests over a short window (1-10ms) and process as a batch. Increases throughput 2-5x with minimal latency impact. Triton Inference Server and vLLM implement this natively',
            'Quantization reduces model precision (FP32 → FP16 → INT8 → INT4): 2-4x memory reduction and 1.5-3x speedup with minimal quality loss. GPTQ, AWQ, and GGUF are popular LLM quantization formats',
            'KV cache optimization: for autoregressive LLMs, the key-value cache grows linearly with sequence length and batch size. PagedAttention (vLLM) manages KV cache like virtual memory pages, reducing waste by 60-80%',
            'Continuous batching: unlike static batching (wait for all sequences to finish), vLLM/TGI insert new requests as old ones complete, keeping GPU saturated. Increases throughput 2-23x over naive batching',
          ],
          realWorld: 'vLLM achieves 2-4x higher throughput than HuggingFace Transformers for LLM serving by using PagedAttention and continuous batching. NVIDIA TensorRT-LLM combines quantization, kernel fusion, and in-flight batching to serve Llama-70B at 2000+ tokens/second on a single H100.',
        },
      },
      {
        id: 'serving-frameworks',
        title: 'LLM Serving Frameworks: vLLM, TensorRT-LLM, TGI',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'vLLM',
              description: 'Open-source LLM serving engine built around PagedAttention. Focuses on high throughput via continuous batching, memory-efficient KV cache management, and broad model support.',
              pros: ['PagedAttention eliminates KV cache memory waste', 'Continuous batching maximizes GPU utilization', 'Easy deployment (OpenAI-compatible API)', 'Supports most HuggingFace models out of the box'],
              cons: ['Lower single-request latency than TensorRT-LLM', 'Less hardware-specific optimization', 'Speculative decoding support still maturing'],
              bestFor: 'General-purpose LLM serving with emphasis on throughput, especially when serving multiple models or using HuggingFace ecosystem',
            },
            {
              name: 'NVIDIA TensorRT-LLM',
              description: 'NVIDIA\'s optimized LLM inference library using TensorRT. Applies kernel fusion, quantization (FP8, INT4-AWQ), and custom CUDA kernels for maximum performance on NVIDIA GPUs.',
              pros: ['Highest absolute performance on NVIDIA hardware', 'FP8 quantization on Hopper GPUs (H100/H200)', 'In-flight batching with paged KV cache', 'Multi-GPU tensor parallelism built-in'],
              cons: ['NVIDIA GPU lock-in', 'More complex setup than vLLM', 'Requires model conversion to TensorRT format', 'Slower iteration on new model architectures'],
              bestFor: 'Maximum performance on NVIDIA hardware when latency and throughput are both critical (high-traffic production LLM APIs)',
            },
            {
              name: 'Text Generation Inference (TGI)',
              description: 'Hugging Face\'s production LLM serving solution. Focuses on ease of use with Docker deployment, built-in safety features (watermarking, token streaming), and tight HuggingFace Hub integration.',
              pros: ['Simplest deployment (single Docker command)', 'Native HuggingFace Hub model loading', 'Built-in token streaming and safety features', 'Good balance of performance and usability'],
              cons: ['Lower throughput than vLLM for high-concurrency workloads', 'Fewer optimization knobs than TensorRT-LLM', 'Flash Attention support varies by hardware'],
              bestFor: 'Teams already in the HuggingFace ecosystem wanting quick, production-ready LLM deployment with minimal configuration',
            },
            {
              name: 'Triton Inference Server',
              description: 'NVIDIA\'s general-purpose model serving platform supporting multiple frameworks (PyTorch, TensorFlow, ONNX, TensorRT) with dynamic batching, model ensembles, and multi-model serving on shared GPUs.',
              pros: ['Multi-framework support (not LLM-specific)', 'Model ensemble pipelines (preprocessing → model → postprocessing)', 'GPU sharing across models', 'Mature production features (health checks, metrics, A/B testing)'],
              cons: ['More complex configuration than LLM-specific servers', 'Not optimized specifically for autoregressive generation', 'Steeper learning curve'],
              bestFor: 'Serving diverse model types (not just LLMs) on shared GPU infrastructure, or building multi-model inference pipelines',
            },
          ],
        },
      },
      {
        id: 'scaling-patterns',
        title: 'Scaling Patterns and Cost Management',
        type: 'text',
        content: {
          body: 'Scaling inference infrastructure requires balancing latency SLAs, throughput demands, cost constraints, and reliability. The right scaling strategy depends on traffic patterns, model size, and business criticality.',
          keyPoints: [
            'Horizontal scaling: add more replicas behind a load balancer. Simple but each replica holds full model in GPU memory. Use request-level load balancing (least-connections) not round-robin for variable-length generation',
            'Tensor parallelism: split a single model across multiple GPUs to serve models larger than single-GPU memory (Llama-70B needs 4x A100-40GB). Reduces latency per request but increases cost per replica',
            'Auto-scaling policies: scale on GPU utilization (>70%), request queue depth (>50 pending), or P95 latency (>SLA). Scale-to-zero for dev/staging to minimize cost. Use predictive scaling for known traffic patterns',
            'Multi-model serving: share GPU memory across multiple smaller models using Triton or custom orchestration. Reduces per-model cost but adds complexity around memory management and model switching latency',
          ],
          realWorld: 'OpenAI routes requests across thousands of GPUs using custom load balancing that accounts for sequence length and model capabilities. Anthropic uses a combination of reserved instances for baseline traffic and spot instances for burst capacity to optimize cost.',
        },
      },
    ],
  },
  visualize: {
    type: 'model-serving-viz',
    description: 'Configure a model serving architecture and observe how different optimization choices affect latency, throughput, cost, and GPU utilization',
    controls: [
      {
        id: 'serving-framework',
        type: 'select',
        label: 'Serving Framework',
        options: ['vllm', 'tensorrt-llm', 'tgi', 'triton'],
        defaultValue: 'vllm',
      },
      {
        id: 'quantization-level',
        type: 'select',
        label: 'Quantization',
        options: ['fp32', 'fp16', 'int8', 'int4'],
        defaultValue: 'fp16',
      },
      {
        id: 'batch-size',
        type: 'slider',
        label: 'Max Batch Size',
        min: 1,
        max: 64,
        defaultValue: 16,
      },
    ],
    scenarios: [
      {
        name: 'Low-Latency Chatbot',
        description: 'Optimize for time-to-first-token and streaming responsiveness for interactive chat',
        config: { servingFramework: 'tensorrt-llm', quantizationLevel: 'fp16', batchSize: 4 },
      },
      {
        name: 'High-Throughput API',
        description: 'Maximize requests per second for batch processing workloads',
        config: { servingFramework: 'vllm', quantizationLevel: 'int8', batchSize: 64 },
      },
      {
        name: 'Cost-Optimized Serving',
        description: 'Minimize GPU cost while maintaining acceptable quality and latency',
        config: { servingFramework: 'vllm', quantizationLevel: 'int4', batchSize: 32 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-llm-serving-platform',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design a multi-tenant LLM serving platform for an AI startup that hosts fine-tuned models for 200+ enterprise customers. Each customer has 1-3 custom fine-tuned models (7B-70B parameters). The platform must support: peak aggregate traffic of 10,000 requests/second, per-customer latency SLAs (P95 < 2s for generation), customer isolation (one customer\'s traffic spike shouldn\'t affect others), and cost efficiency (GPU spend is 60% of total operating cost). The platform runs on a fleet of NVIDIA A100 and H100 GPUs.',
        requirements: [
          'Design the model placement strategy: how to assign customer models to GPUs considering model size, traffic patterns, and isolation requirements',
          'Architect the request routing and load balancing layer that handles model selection, queue management, and priority enforcement across the multi-tenant fleet',
          'Specify the scaling strategy including when to add/remove GPU instances, how to handle traffic spikes, and how to achieve scale-to-zero for low-traffic customers',
          'Design the inference optimization stack: which quantization strategies per model tier, batching configuration, and KV cache management across shared infrastructure',
          'Define the observability and SLA enforcement system: per-customer metrics, alerting thresholds, and automatic remediation when SLAs are at risk',
        ],
        hints: [
          'Model placement is a bin-packing problem: smaller models (7B INT4 ≈ 4GB) can share a GPU, while large models (70B FP16 ≈ 140GB) need multi-GPU tensor parallelism. Group customers by model size tier.',
          'For isolation without dedicated hardware, use request queues per customer with weighted fair scheduling — high-priority customers get guaranteed throughput, others use best-effort capacity.',
          'Scale-to-zero is possible for low-traffic customers by keeping model weights on fast NVMe storage and loading to GPU on-demand (cold start ~10-30s for 7B model). Use a "warm pool" of pre-loaded popular models.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'real-time-serving-assessment',
        difficulty: 'advanced',
        question: 'A social media company wants to deploy a content moderation system that uses a large language model (8B parameters) to analyze every post and comment in real-time before publication. The system processes 50,000 posts/second at peak, must respond within 200ms P99 (blocking user submission), supports 15 languages, and must maintain consistent quality even during viral events that 10x normal traffic. The current GPU budget allows for 100 A100 GPUs. Design the complete serving architecture addressing: model optimization for the latency budget, scaling strategy for traffic spikes, multi-language handling, graceful degradation under extreme load, and quality monitoring.',
        rubric: [
          { dimension: 'Model Optimization', criteria: 'Calculates whether the latency and throughput requirements are achievable with 100 A100s given an 8B model. Proposes quantization (INT8/INT4), speculative decoding, or model distillation to meet the 200ms P99 target at 50K QPS. Shows math on required throughput per GPU.' },
          { dimension: 'Scaling Architecture', criteria: 'Designs a scaling strategy handling 10x traffic spikes (500K QPS): pre-provisioned burst capacity, auto-scaling policies, request queuing with timeout, and traffic shaping. Addresses the cold-start problem for scaling from baseline to peak.' },
          { dimension: 'Multi-Language Strategy', criteria: 'Addresses whether one multilingual model or language-specific models is better. Considers routing by detected language, quality variations across languages, and whether low-resource languages need special handling.' },
          { dimension: 'Graceful Degradation', criteria: 'Proposes a degradation cascade when demand exceeds capacity: priority tiers (verified accounts first), fallback to simpler/faster models, rule-based pre-filters to skip obviously safe content, and circuit breaker patterns.' },
          { dimension: 'Quality and Safety Monitoring', criteria: 'Designs monitoring for model quality in production: false positive/negative rates per content category and language, latency distribution tracking, consistency between model versions, and human review sampling for continuous evaluation.' },
        ],
        referenceSolution: `**Capacity Math and Model Optimization:**
- 8B model in FP16 = ~16GB, fits easily on A100-80GB with room for large KV cache and batching
- With INT8 quantization: ~8GB model weight, enabling larger batch sizes (up to 128 concurrent sequences)
- Using vLLM with continuous batching on A100: expect ~500-1000 short-sequence classifications per second per GPU (content moderation = short output, typically <50 tokens)
- 100 GPUs × 600 QPS (conservative) = 60,000 QPS baseline capacity — meets 50K peak with 20% headroom
- For 200ms P99: INT8 quantization + speculative decoding for the classification output pattern (most outputs are short: "safe"/"unsafe" + category)
- Consider distilling to 2B model for obvious cases (90% of content), routing only ambiguous cases to 8B model

**Scaling Architecture:**
- Baseline: 80 GPUs handling normal traffic (40K QPS), 20 GPUs warm spare
- Auto-scale trigger: request queue depth > 100 OR P95 latency > 150ms → scale up from warm pool
- Warm pool: 50 additional GPUs with model pre-loaded, can activate in <30 seconds (no model loading needed)
- For 10x spike (500K QPS): activate warm pool (150 GPUs = 90K QPS), plus queue-based load shedding with priority
- Traffic shaping: rate limit per user (max 10 posts/minute), backpressure to API gateway during extreme overload
- Pre-provisioned capacity for known events (Super Bowl, elections) based on historical traffic patterns

**Multi-Language Handling:**
- Single multilingual model (8B parameter model trained on 15 languages) — avoids routing complexity and handles code-switching
- Language detection at ingestion (fastText lid, <1ms) to tag requests for monitoring and quality tracking
- Per-language quality monitoring: track precision/recall separately for each language, alert if any language degrades
- Low-resource languages (bottom 5 by volume): supplement with translation-to-English pipeline as fallback if native quality drops below threshold
- Evaluation sets per language maintained by native-speaking annotators

**Graceful Degradation Cascade:**
1. Normal: all content scored by 8B model with full analysis
2. Elevated load (>70% capacity): route obviously safe content (high-confidence from lightweight pre-filter) to fast-path bypass, only ambiguous content to LLM
3. High load (>90% capacity): priority queue — verified accounts and high-follower accounts processed first, new accounts queued
4. Critical (>100% capacity): engage rule-based system (regex patterns, keyword blocklists) as immediate filter, queue LLM scoring for async review within 60 seconds
5. Circuit breaker: if P99 > 500ms for 30 seconds, switch entirely to rule-based system and alert on-call, async LLM scoring continues in background

**Quality and Safety Monitoring:**
- Real-time dashboards: false positive rate (safe content blocked), false negative rate (harmful content passed), broken down by content category (hate speech, CSAM, misinformation, spam) and language
- Human review loop: sample 0.1% of all decisions (500 posts/second × 0.001 = 50/second → ~4,300/day) for human annotation, compare against model decisions
- Consistency monitoring: log prediction + confidence for every request, alert on sudden distribution shifts (e.g., spike in low-confidence predictions)
- A/B testing framework: new model versions scored in shadow mode for 24 hours, compared against production model on same traffic
- Bias monitoring: track decision rates by user demographics, content topic, and language to detect unfair treatment patterns`,
        keyPoints: [
          'Always start with capacity math: calculate whether the hardware budget can theoretically serve the throughput at the required latency before designing architecture',
          'Graceful degradation must be designed proactively with explicit tiers — a system that falls off a cliff under load is unacceptable for content moderation',
          'Multi-language serving benefits from a single multilingual model to avoid routing complexity, but requires per-language quality monitoring to catch degradation',
          'The two-tier model approach (fast/cheap for obvious cases, full model for ambiguous) is the key cost optimization for classification workloads',
          'Content moderation has asymmetric failure costs — a false negative (harmful content shown) is far worse than a false positive (safe content delayed for review)',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'vLLM: Easy, Fast, and Cheap LLM Serving with PagedAttention', url: 'https://arxiv.org/abs/2309.06180', type: 'article' },
    { title: 'NVIDIA TensorRT-LLM Documentation', url: 'https://nvidia.github.io/TensorRT-LLM/', type: 'documentation' },
    { title: 'Hugging Face Text Generation Inference', url: 'https://huggingface.co/docs/text-generation-inference/index', type: 'documentation' },
    { title: 'Anyscale: How Continuous Batching Enables 23x Throughput', url: 'https://www.anyscale.com/blog/continuous-batching-llm-inference', type: 'article' },
    { title: 'MLSys Conference: Efficient LLM Inference Survey', url: 'https://arxiv.org/abs/2404.14294', type: 'article' },
  ],
}
