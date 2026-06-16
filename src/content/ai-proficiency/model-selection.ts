import { Topic } from '@/types/domain'

export const modelSelection: Topic = {
  slug: 'model-selection',
  name: 'Model Selection & Trade-offs',
  description: 'Choose the right LLM for the job by understanding model families, performance characteristics, and routing strategies',
  domainSlug: 'ai-proficiency',
  category: 'model-engineering',
  difficulty: 'intermediate',
  estimatedMinutes: 40,
  prerequisites: ['prompt-engineering'],
  relatedTopics: ['llm-evaluation', 'fine-tuning-decision', 'rag-architecture'],
  tags: ['models', 'cost-optimization', 'latency', 'architecture', 'routing'],
  learn: {
    sections: [
      {
        id: 'model-families',
        title: 'Model Families & Capabilities',
        type: 'text',
        content: {
          body: 'The LLM landscape consists of several major model families, each with distinct architectures, strengths, and licensing. Understanding these families is essential for making informed selection decisions. Frontier models (Claude Opus, GPT-4o, Gemini Ultra) excel at complex reasoning and nuanced tasks but cost more per token. Mid-tier models (Claude Sonnet, GPT-4o-mini, Gemini Flash) balance capability with cost. Small models (Claude Haiku, Gemini Nano, Phi-3, Mistral 7B) provide fast, cheap inference for simpler tasks. Open-weight models (Llama 3, Mistral, Qwen) offer deployment flexibility and fine-tuning access at the cost of self-hosting infrastructure.',
          keyPoints: [
            'Claude family (Anthropic): Opus (frontier reasoning), Sonnet (balanced), Haiku (fast/cheap) — strong at instruction following, safety, long-context',
            'GPT family (OpenAI): GPT-4o (multimodal frontier), GPT-4o-mini (cost-efficient) — strong ecosystem, function calling, structured outputs',
            'Gemini family (Google): Ultra/Pro/Flash/Nano — massive context windows (1M+ tokens), native multimodal, tight Google Cloud integration',
            'Open-weight: Llama 3.1 (Meta, up to 405B), Mistral/Mixtral (efficient MoE), Qwen 2.5 (Alibaba), DeepSeek-V2 — self-hostable, fine-tunable',
          ],
          realWorld: 'Anthropic offers Claude with 200K context windows. Google Gemini 1.5 Pro supports up to 2M tokens. Meta\'s Llama 3.1 405B rivals closed-source models while being open-weight.',
        },
      },
      {
        id: 'selection-criteria',
        title: 'Selection Criteria Framework',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Cost Optimization',
              description: 'Minimize cost per request while maintaining acceptable quality. Consider input/output token pricing, batch vs real-time, and caching strategies.',
              pros: ['Directly impacts unit economics', 'Enables scaling to more users', 'Prompt caching can reduce costs 90%+'],
              cons: ['Cheapest model may produce unacceptable quality', 'Hidden costs (retries, longer prompts for weaker models)'],
              bestFor: 'High-volume, lower-complexity tasks (classification, extraction, summarization)',
            },
            {
              name: 'Latency Optimization',
              description: 'Minimize time-to-first-token (TTFT) and total generation time. Smaller models, shorter prompts, streaming, and edge deployment all help.',
              pros: ['Better UX for interactive applications', 'Enables real-time use cases', 'Smaller models = faster cold starts'],
              cons: ['Fastest model may sacrifice accuracy', 'Edge deployment adds operational complexity'],
              bestFor: 'Chat interfaces, autocomplete, real-time agents, mobile applications',
            },
            {
              name: 'Quality Maximization',
              description: 'Use the most capable model available regardless of cost. Frontier models for complex reasoning, multi-step planning, and nuanced generation.',
              pros: ['Best possible output quality', 'Fewer retries and corrections needed', 'Handles edge cases better'],
              cons: ['Highest cost per request', 'Higher latency', 'May be overkill for simple tasks'],
              bestFor: 'Code generation, legal/medical analysis, complex reasoning chains, high-stakes decisions',
            },
            {
              name: 'Context Window',
              description: 'Select based on how much context the task requires. Ranges from 4K tokens (older models) to 2M tokens (Gemini 1.5).',
              pros: ['Enables processing entire codebases/documents', 'Reduces need for chunking/RAG', 'Maintains coherence over long inputs'],
              cons: ['Larger context = higher cost (linear with tokens)', 'Attention degradation in very long contexts ("lost in the middle")'],
              bestFor: 'Document analysis, codebase understanding, long-form generation, multi-document QA',
            },
          ],
        },
      },
      {
        id: 'model-routing',
        title: 'Model Routing & Cascading',
        type: 'text',
        content: {
          body: 'Model routing is the practice of dynamically selecting which model handles each request based on task characteristics. A cascade architecture starts with a cheap/fast model and escalates to more expensive ones only when needed. This can reduce costs by 70-90% while maintaining quality for complex queries. The router can be rule-based (regex, keyword matching), classifier-based (trained on labeled examples), or LLM-based (a small model decides which large model to use).',
          keyPoints: [
            'Cheap-to-expensive cascade: Haiku → Sonnet → Opus. Only escalate if confidence is low or task is complex.',
            'Router types: rule-based (fast, brittle), classifier (trained, needs labels), LLM-judge (flexible, adds latency)',
            'Complexity signals: token count, domain keywords, presence of code/math, user tier, conversation history depth',
            'Fallback patterns: timeout → retry with same model, quality check fails → escalate to larger model, rate limit → overflow to alternative provider',
          ],
          realWorld: 'Martian builds model routers that switch between providers in real-time. OpenRouter and Unify.ai offer routing across 100+ models. Many production systems use a small classifier to route 80% of traffic to cheap models.',
        },
      },
      {
        id: 'quantization',
        title: 'Quantization & Efficient Deployment',
        type: 'text',
        content: {
          body: 'Quantization reduces model precision from FP16/BF16 to INT8, INT4, or lower, dramatically reducing memory requirements and increasing inference speed. A 70B parameter model at FP16 requires ~140GB VRAM; at INT4 it needs ~35GB — fitting on a single high-end GPU. The trade-off is a small quality degradation that varies by model and task.',
          keyPoints: [
            'GPTQ: Post-training quantization using calibration data. Good quality at INT4. Requires GPU for inference.',
            'AWQ (Activation-Aware Weight Quantization): Preserves important weights at higher precision. Often better quality than GPTQ at same bit-width.',
            'GGUF (llama.cpp format): CPU-friendly quantization. Enables running models on consumer hardware. Supports Q4_K_M, Q5_K_M, Q8_0 variants.',
            'Key trade-off: INT8 loses <1% quality, INT4 loses 2-5% quality, INT2/INT3 (experimental) shows significant degradation on reasoning tasks',
          ],
          realWorld: 'TheBloke on HuggingFace provides quantized versions of popular models. Ollama uses GGUF for local model serving. vLLM supports AWQ/GPTQ for production serving with PagedAttention for efficient memory management.',
        },
      },
      {
        id: 'multi-model-architectures',
        title: 'Multi-Model Architectures',
        type: 'text',
        content: {
          body: 'Production AI systems increasingly use multiple models working together rather than a single monolithic model. This enables specialization, cost optimization, and fault tolerance. Patterns include model ensembles (multiple models vote), pipeline architectures (models in sequence), and mixture-of-agents (models critique and refine each other\'s outputs).',
          keyPoints: [
            'Pipeline: extraction (small) → reasoning (large) → formatting (small). Each model does what it\'s best at.',
            'Ensemble/voting: run same prompt through 3 models, take majority answer or best-of-N. Improves reliability for critical decisions.',
            'Speculative decoding: small "draft" model generates tokens fast, large "verifier" model accepts/rejects them. Gets large-model quality at near-small-model speed.',
            'Agent architectures: planner (large model) decomposes task, workers (small models) execute subtasks, judge (large model) validates results.',
          ],
          realWorld: 'Anthropic uses constitutional AI where models critique themselves. Google\'s Gemini uses mixture-of-experts (MoE) where different "expert" sub-networks activate for different tokens. Cursor IDE uses speculative edits with fast models verified by capable ones.',
        },
      },
    ],
  },
  visualize: {
    type: 'model-selection-viz',
    description: 'Compare models across dimensions and simulate routing decisions for different workloads',
    controls: [
      {
        id: 'workload-type',
        type: 'select',
        label: 'Workload Type',
        options: ['classification', 'summarization', 'code-generation', 'complex-reasoning', 'mixed'],
        defaultValue: 'mixed',
      },
      {
        id: 'request-volume',
        type: 'slider',
        label: 'Requests/day',
        min: 1000,
        max: 1000000,
        unit: 'req/day',
        defaultValue: 100000,
      },
      {
        id: 'routing-enabled',
        type: 'toggle',
        label: 'Enable model routing',
        defaultValue: true,
      },
      {
        id: 'budget-constraint',
        type: 'slider',
        label: 'Daily budget',
        min: 10,
        max: 10000,
        unit: '$',
        defaultValue: 500,
      },
    ],
    scenarios: [
      {
        name: 'Cost-Sensitive Startup',
        description: 'High volume, tight budget — route most traffic to small models, escalate only complex queries',
        config: { workloadType: 'mixed', requestVolume: 500000, routingEnabled: true, budgetConstraint: 200 },
      },
      {
        name: 'Quality-Critical Enterprise',
        description: 'Lower volume but every response must be excellent — use frontier models with fallback',
        config: { workloadType: 'complex-reasoning', requestVolume: 10000, routingEnabled: false, budgetConstraint: 5000 },
      },
      {
        name: 'Balanced SaaS Platform',
        description: 'Mixed workloads with tiered pricing — route by customer tier and task complexity',
        config: { workloadType: 'mixed', requestVolume: 200000, routingEnabled: true, budgetConstraint: 1000 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-model-routing',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design a model routing system for a SaaS platform that serves three customer tiers (Free, Pro, Enterprise). The platform handles: customer support chatbot, document summarization, code review, and data analysis. Free tier has 100 requests/day, Pro has 1000/day, Enterprise has unlimited. Design the routing logic, model assignments, fallback strategies, and cost controls.',
        requirements: [
          'Map each task type to appropriate model(s) with justification for the selection',
          'Design tier-based routing rules that balance quality with cost (Free users get cheaper models)',
          'Include a cascade/escalation strategy for when initial model output quality is insufficient',
          'Add cost controls: per-user rate limits, budget caps, and alerting thresholds',
          'Plan for provider outages — multi-provider fallback with quality-preserving failover',
        ],
        hints: [
          'Start by classifying tasks by complexity: classification/extraction (simple) vs reasoning/generation (complex). Simple tasks work fine with small models regardless of tier.',
          'For cascading, define measurable quality signals: response length, confidence scores, presence of hedging language, or a lightweight judge model that scores outputs.',
          'Consider caching strategies: exact-match cache for repeated queries, semantic cache for similar queries. This can reduce costs 30-50% for support chatbots with common questions.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'model-infra-design',
        difficulty: 'advanced',
        question: 'You are the AI platform architect at a company processing 1M LLM requests per day across these use cases: (1) real-time customer chatbot (500K req/day, <2s latency), (2) nightly batch document processing (200K documents), (3) developer code assistant (200K req/day, quality-critical), (4) content moderation (100K req/day, high recall required). Design the complete model infrastructure including: model selection per use case, routing architecture, cost optimization strategy, quality monitoring, and scaling plan. Your monthly budget is $50K.',
        rubric: [
          { dimension: 'Model-task fit', criteria: 'Selects appropriate model size/family for each use case with clear justification — not one-size-fits-all' },
          { dimension: 'Routing sophistication', criteria: 'Designs intelligent routing beyond simple rules — considers confidence, complexity, user context, and feedback loops' },
          { dimension: 'Cost engineering', criteria: 'Demonstrates concrete cost modeling (token pricing, volume), shows how architecture stays within $50K/month budget' },
          { dimension: 'Quality assurance', criteria: 'Includes eval pipelines, monitoring dashboards, automated quality regression detection, and human-in-the-loop escalation' },
          { dimension: 'Operational maturity', criteria: 'Addresses scaling, failover, provider redundancy, A/B testing of models, and graceful degradation under load' },
        ],
        referenceSolution: `**Use Case 1: Customer Chatbot (500K req/day, <2s latency)**
- Primary: Claude Haiku / GPT-4o-mini — fast, cheap ($0.25/1M input tokens), handles 80% of queries
- Escalation: Claude Sonnet for complex queries detected by confidence scoring
- Estimated cost: ~$400/day (avg 500 tokens/request, 80% Haiku, 20% Sonnet)
- Latency: Haiku TTFT <300ms, streaming response. Semantic cache for top-100 FAQs.

**Use Case 2: Batch Document Processing (200K docs/night)**
- Primary: Claude Sonnet via batch API (50% discount) — quality matters but no latency constraint
- Strategy: Process in parallel with 100 concurrent requests during off-peak hours
- Estimated cost: ~$300/day (avg 2K tokens/doc, batch pricing)
- Optimization: Deduplicate similar documents, cache results for recurring report types

**Use Case 3: Code Assistant (200K req/day, quality-critical)**
- Primary: Claude Sonnet / GPT-4o — strong code capabilities, good reasoning
- For autocomplete/simple edits: small specialized code model (e.g., DeepSeek Coder or fine-tuned Haiku)
- Estimated cost: ~$600/day (avg 1K tokens, mix of models)
- Quality: Run automated test execution on generated code, track acceptance rate

**Use Case 4: Content Moderation (100K req/day, high recall)**
- Primary: Fine-tuned small model for classification (near-zero false negatives)
- Fallback: Claude Sonnet for borderline cases (confidence 0.4-0.7)
- Estimated cost: ~$50/day (short prompts, mostly small model)
- Monitoring: Sample 1% for human review, track precision/recall weekly

**Routing Architecture:**
- Central router service with request classification (task type, complexity, user tier)
- Redis-backed routing config for real-time updates without deployment
- Circuit breakers per provider (Anthropic, OpenAI, self-hosted) with automatic failover
- A/B testing framework: shadow-route 5% of traffic to candidate models

**Cost Controls (Total ~$1,350/day = ~$41K/month, within $50K budget):**
- Per-use-case daily budget caps with alerting at 80%
- Prompt caching (reduces chatbot costs ~40%)
- Batch API for all non-real-time workloads
- Token budget per request (max output tokens based on task type)
- Weekly cost anomaly detection

**Quality Monitoring:**
- Automated eval suite per use case (accuracy, relevance, safety)
- LLM-as-judge sampling: 2% of responses scored by frontier model
- User feedback signals: thumbs up/down, regeneration rate, escalation rate
- Quarterly human eval on stratified sample (500 examples per use case)
- Regression alerts: if any metric drops >5% week-over-week, page on-call

**Scaling Plan:**
- Horizontal: stateless router + provider APIs scale automatically
- Rate limit management: token bucket per user, backpressure to queue
- Peak handling: pre-warm connections, request queuing with priority (paid > free)
- Provider diversification: no single provider handles >60% of traffic`,
        keyPoints: [
          'Different use cases demand different models — a single model for everything is either too expensive or too low quality',
          'Batch API pricing (50% off) should be used for any non-real-time workload to halve costs',
          'Routing decisions should incorporate confidence signals and feedback loops, not just static rules',
          'Budget modeling must account for token volumes, pricing tiers, caching hit rates, and escalation percentages',
          'Quality monitoring is as important as cost monitoring — undetected quality regressions erode user trust silently',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Anthropic Model Card — Claude 3.5 Family', url: 'https://docs.anthropic.com/en/docs/about-claude/models', type: 'documentation' },
    { title: 'OpenAI Models Overview & Pricing', url: 'https://platform.openai.com/docs/models', type: 'documentation' },
    { title: 'Routing LLM Queries: Frugal Reasoning (arXiv 2404.03613)', url: 'https://arxiv.org/abs/2404.03613', type: 'paper' },
    { title: 'A Survey on Efficient Inference for Large Language Models', url: 'https://arxiv.org/abs/2404.14294', type: 'paper' },
    { title: 'vLLM: Easy, Fast, and Cheap LLM Serving', url: 'https://docs.vllm.ai/en/latest/', type: 'documentation' },
  ],
}
