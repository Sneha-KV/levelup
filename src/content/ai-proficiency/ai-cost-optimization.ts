import { Topic } from '@/types/domain'

export const aiCostOptimization: Topic = {
  slug: 'ai-cost-optimization',
  name: 'Cost Optimization for AI',
  description: 'Reduce AI inference costs by 50-80% through semantic caching, model routing, prompt compression, and intelligent batching strategies',
  domainSlug: 'ai-proficiency',
  category: 'production',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['model-selection', 'prompt-engineering'],
  relatedTopics: ['model-serving', 'rag-architecture'],
  tags: ['cost-optimization', 'semantic-caching', 'model-routing', 'batching', 'prompt-compression', 'token-budgeting'],
  learn: {
    sections: [
      {
        id: 'token-budgeting',
        title: 'Token Budgeting and Cost Modeling',
        type: 'text',
        content: {
          body: 'Token costs dominate AI application budgets. Understanding token economics — input vs output pricing, prompt length optimization, and per-request cost modeling — is the foundation of AI cost optimization. A single architectural decision (like including full conversation history vs summarizing) can change costs by 10-50x at scale.',
          keyPoints: [
            'Token pricing asymmetry: output tokens cost 3-5x more than input tokens (Claude Sonnet: $3/$15 per million input/output). Optimize output length aggressively — structured JSON responses, concise instructions ("respond in under 100 words"), and stop sequences',
            'Context window budget: allocate tokens deliberately — system prompt (fixed cost per request), retrieved context (variable), conversation history (growing), and generation budget. Track actual utilization vs budget per component',
            'Cost per request modeling: (input_tokens × input_price + output_tokens × output_price) × requests_per_day. A chatbot averaging 2K input + 500 output tokens at $3/$15 per million = $0.0105/request. At 1M requests/day = $10,500/day',
            'Prompt optimization ROI: reducing a 2000-token system prompt to 800 tokens saves 1200 input tokens per request. At 1M requests/day × $3/million tokens = $3,600/day savings from a single prompt rewrite',
          ],
          realWorld: 'Notion AI reduced their per-request cost by 60% by switching from GPT-4 to Claude Haiku for simple summarization tasks while keeping GPT-4 for complex reasoning. Stripe optimized their fraud detection prompts from 3000 to 800 tokens by using structured formats instead of natural language descriptions.',
        },
      },
      {
        id: 'semantic-caching',
        title: 'Semantic Caching: 50-70% Hit Rates',
        type: 'text',
        content: {
          body: 'Semantic caching stores LLM responses and serves them for semantically similar (not just identical) future queries. Unlike traditional key-based caching, semantic caches use embedding similarity to match queries that mean the same thing but are worded differently, achieving 50-70% hit rates in production applications.',
          keyPoints: [
            'Architecture: embed incoming query → search cache for similar queries (cosine similarity > threshold, typically 0.95-0.98) → if hit, return cached response; if miss, call LLM, store response with query embedding',
            'Threshold tuning is critical: too low (0.90) returns irrelevant cached answers (user gets wrong response), too high (0.99) rarely matches (no cost savings). Start conservative (0.97) and tune based on user feedback and accuracy metrics',
            'Cache invalidation strategies: TTL-based (expire after 24h for dynamic content), version-based (invalidate when underlying data changes), and context-aware (same question with different user context = cache miss)',
            'Production hit rates: FAQ/support chatbots achieve 60-70% hit rates (many users ask similar questions). Creative/personalized tasks achieve 20-30% (queries are more unique). RAG systems cache at the retrieval level (cache chunk retrieval) separately from generation',
          ],
          realWorld: 'GPTCache (open-source) and Zilliz Cloud provide semantic caching infrastructure. Production deployments at customer support companies report 50-65% cache hit rates, reducing LLM API costs proportionally. Redis now offers vector similarity search that can power semantic caching with sub-millisecond lookup times.',
        },
      },
      {
        id: 'model-routing',
        title: 'Model Routing: Cheap-to-Expensive Cascade',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Complexity-Based Routing',
              description: 'Classify query complexity (simple/medium/complex) and route to appropriate model tier. Simple queries (FAQ, formatting, extraction) go to cheap/fast models; complex queries (reasoning, analysis, creative) go to expensive/capable models.',
              pros: ['70-80% of queries are simple and route to cheap models (10-50x cost reduction for those)', 'Maintains quality for complex queries that need it', 'Reduces average latency (simple queries served faster)'],
              cons: ['Routing classifier adds latency and its own cost', 'Misrouting complex queries to cheap models hurts quality', 'Requires labeled data to train the router', 'Threshold tuning for each application'],
              bestFor: 'Applications with heterogeneous query complexity: customer support (80% FAQ, 20% complex), coding assistants (simple completions vs architectural questions)',
            },
            {
              name: 'Cascade (Try Cheap First)',
              description: 'Always try the cheap model first. If its response confidence is below a threshold (or fails quality checks), escalate to the expensive model. Only pay for expensive models when cheap ones fail.',
              pros: ['No upfront routing classifier needed', 'Naturally adapts to query distribution', 'Guarantees quality floor (expensive model as fallback)', 'Simple to implement'],
              cons: ['Added latency for cascaded queries (two model calls)', 'Defining "confidence" or "quality" for the cheap model is non-trivial', 'Worst case: pay for both cheap AND expensive model call', 'P95 latency increases due to double-call path'],
              bestFor: 'Applications where quality is non-negotiable but most queries are straightforward: legal document review, medical triage, code review',
            },
            {
              name: 'Task-Type Routing',
              description: 'Route based on the specific task type rather than complexity. Summarization → cheap model, code generation → code-specialized model, reasoning → strong general model, classification → fine-tuned small model.',
              pros: ['Each model operates in its strength zone', 'Can use specialized/fine-tuned models per task', 'Predictable per-task costs', 'Enables A/B testing per task type'],
              cons: ['Requires accurate task classification upfront', 'More models to maintain and monitor', 'Cross-task queries (summarize AND analyze) are ambiguous', 'Operational complexity of multi-model fleet'],
              bestFor: 'Platforms handling diverse AI tasks: document processing pipelines, multi-function AI assistants, enterprise AI platforms',
            },
            {
              name: 'Adaptive Routing with Feedback',
              description: 'Start with heuristic routing, collect user feedback (thumbs up/down, task completion), and continuously improve routing decisions. Failed responses trigger re-routing to a better model next time for similar queries.',
              pros: ['Self-improving over time', 'Adapts to changing query patterns', 'No manual threshold tuning (learned from data)', 'Captures application-specific quality requirements'],
              cons: ['Cold start problem (needs initial heuristics)', 'Feedback signal is delayed and sparse', 'Requires infrastructure for feedback collection and model retraining', 'Risk of feedback loops (bad routing → bad experience → less usage)'],
              bestFor: 'Long-lived applications with consistent user bases where routing can be personalized and continuously improved',
            },
          ],
        },
      },
      {
        id: 'batch-processing',
        title: 'Batch Processing and Prompt Compression',
        type: 'text',
        content: {
          body: 'Batch APIs offer 50% cost reduction by processing requests asynchronously (results within 24 hours). Prompt compression reduces token count by 30-70% through removing redundancy while preserving semantic content. Combined, these techniques can reduce costs by 60-80% for non-real-time workloads.',
          keyPoints: [
            'Batch API pricing: OpenAI Batch API offers 50% discount for async processing (24-hour SLA). Anthropic Message Batches offer similar discounts. Ideal for: content moderation backlog, document processing, evaluation runs, synthetic data generation',
            'Prompt compression techniques: LLMLingua (Microsoft) uses a small model to identify and remove redundant tokens from prompts while preserving meaning — achieving 2-5x compression with <5% quality loss. Works especially well on retrieved context in RAG',
            'KV cache reuse: when multiple requests share the same system prompt prefix, the KV cache for that prefix can be reused across requests. Anthropic prompt caching reduces cost by 90% for the cached prefix portion and speeds up response time',
            'Response streaming for perceived latency: while not a cost optimization, streaming first tokens within 200ms dramatically improves perceived performance even when total generation time is the same. Users start reading while the model is still generating',
          ],
          realWorld: 'Anthropic prompt caching saves customers up to 90% on repeated system prompts and few-shot examples. Companies processing large document corpora (legal discovery, academic research) use batch APIs to reduce costs by 50% for non-time-sensitive analysis. LLMLingua has been shown to compress RAG contexts by 3x with minimal quality degradation.',
        },
      },
      {
        id: 'cost-architecture-patterns',
        title: 'Cost-Optimized Architecture Patterns',
        type: 'text',
        content: {
          body: 'The highest-leverage cost optimizations come from architectural decisions made early in system design. These patterns combine multiple techniques into coherent strategies that can reduce total AI spend by 70-90% compared to naive implementations.',
          keyPoints: [
            'Tiered response pattern: use embeddings/classifiers to detect if a query matches a known answer (tier 1: cached, $0), route simple queries to small models (tier 2: $0.001/request), and reserve large models for complex queries (tier 3: $0.05/request). If 70% hit cache and 20% use small models, average cost drops from $0.05 to $0.005',
            'Pre-computation + lookup: for predictable queries (product descriptions, FAQ answers, standard reports), pre-generate responses in batch (50% off) and serve from cache. Only generate live for novel queries. Converts variable LLM costs to fixed storage costs',
            'Conversation summarization: instead of passing full conversation history (growing cost per turn), periodically summarize older turns into a compact context. A 20-turn conversation might use 8000 tokens of history; summarized to 500 tokens with key context preserved',
            'Output token optimization: constrain outputs using structured formats (JSON schema), stop sequences, max_tokens limits, and instruction tuning ("respond in exactly 3 bullet points"). Output tokens cost 3-5x more than input tokens — this is where aggressive optimization pays off most',
          ],
          realWorld: 'Intercom reduced AI support costs by 80% using a tiered approach: FAQ matching (no LLM needed) → Haiku for simple responses → Sonnet for complex issues. Jasper AI uses pre-computed templates with fill-in-the-blank LLM calls rather than generating entire marketing copies from scratch. Many production chatbots summarize conversation history every 10 turns to prevent context window growth.',
        },
      },
    ],
  },
  visualize: {
    type: 'ai-cost-viz',
    description: 'Model the cost impact of different optimization strategies on your AI workload — see how caching, routing, and batching affect total spend',
    controls: [
      {
        id: 'daily-requests',
        type: 'select',
        label: 'Daily Request Volume',
        options: ['10k', '100k', '1m', '10m'],
        defaultValue: '100k',
      },
      {
        id: 'optimization-strategy',
        type: 'select',
        label: 'Optimization Strategy',
        options: ['none', 'caching-only', 'routing-only', 'full-stack'],
        defaultValue: 'full-stack',
      },
      {
        id: 'cache-hit-rate',
        type: 'slider',
        label: 'Cache Hit Rate (%)',
        min: 0,
        max: 80,
        defaultValue: 50,
      },
    ],
    scenarios: [
      {
        name: 'Unoptimized Baseline',
        description: 'Every request goes to the most capable (expensive) model with no caching or routing',
        config: { dailyRequests: '100k', optimizationStrategy: 'none', cacheHitRate: 0 },
      },
      {
        name: 'Semantic Caching Only',
        description: 'Add semantic caching layer achieving 50% hit rate on repeated/similar queries',
        config: { dailyRequests: '100k', optimizationStrategy: 'caching-only', cacheHitRate: 50 },
      },
      {
        name: 'Full Optimization Stack',
        description: 'Caching + model routing + prompt compression + batch processing combined',
        config: { dailyRequests: '1m', optimizationStrategy: 'full-stack', cacheHitRate: 60 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'optimize-ai-costs',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'You are the AI platform architect for a Series B startup spending $150K/month on LLM API costs (projected to hit $500K/month in 6 months with growth). The application is a B2B customer support AI that handles 2M conversations/month across 200 enterprise clients. Current architecture: every user message goes to Claude Sonnet ($3/$15 per million tokens), average conversation is 8 turns with full history passed each turn, and there is no caching or routing. The CEO wants to reduce AI costs by 60% without degrading customer satisfaction scores. Design the cost optimization strategy.',
        requirements: [
          'Analyze the current cost structure: break down where tokens are being spent (system prompts, conversation history, retrieved context, generation) and identify the biggest optimization opportunities',
          'Design a semantic caching strategy with specific threshold recommendations, cache invalidation policies, and expected hit rate for this use case (customer support)',
          'Architect a model routing system: define which query types go to which model tier, how the router classifies queries, and the expected cost distribution across tiers',
          'Propose conversation history management: how to handle growing context across 8-turn conversations without passing full history every turn',
          'Provide a projected cost breakdown showing how each optimization contributes to the 60% reduction target, with implementation priority order',
        ],
        hints: [
          'Customer support conversations have high repeatability — 60-70% of questions are variations of common issues. Semantic caching should achieve 50-60% hit rates. Calculate: 2M conversations × 8 turns × 50% cache hit = 8M LLM calls avoided per month.',
          'Conversation history growing across 8 turns is a major cost driver. If average turn is 200 tokens, by turn 8 you are sending 1400 tokens of history per request. Summarize after turn 4 to keep history under 400 tokens.',
          'Model routing: Tier 1 (Haiku-class, $0.25/$1.25): password resets, status checks, FAQ matches (estimate 40% of queries). Tier 2 (Sonnet-class, $3/$15): standard troubleshooting (40%). Tier 3 (Opus-class, $15/$75): complex escalations requiring reasoning (20%).',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'cost-optimization-assessment',
        difficulty: 'advanced',
        question: 'You are designing the cost optimization strategy for a large-scale AI-powered code review platform. The platform analyzes 500K pull requests per day across 10K enterprise engineering teams. Each PR analysis involves: reading the diff (average 2000 tokens), retrieving relevant coding standards and past review comments (RAG, 3000 tokens context), and generating a structured review (average 1500 tokens output). Current monthly cost is $800K using a single frontier model for all reviews. The platform also offers a "chat with your code" feature generating another 2M interactions/day at 500 input + 300 output tokens average. Design a comprehensive cost optimization architecture that reduces total spend by 70% while maintaining review quality for the enterprise tier and allowing some quality trade-offs for the free tier.',
        rubric: [
          { dimension: 'Cost Analysis', criteria: 'Accurately models current costs, identifies the biggest cost drivers (the code review output tokens at 1500 tokens × 500K requests × expensive output pricing), and calculates the target budget. Shows the math for current spend breakdown by feature and token type.' },
          { dimension: 'Caching Strategy', criteria: 'Designs multi-level caching: semantic cache for chat feature (high hit rate on common coding questions), review template caching (similar diffs get similar structural feedback), and RAG retrieval caching (same coding standards retrieved repeatedly). Quantifies expected savings per cache layer.' },
          { dimension: 'Model Routing Architecture', criteria: 'Proposes tiered routing for different review complexity: simple style/formatting issues → small model, standard bug detection → mid-tier model, complex architectural feedback → frontier model. Includes the router design and expected traffic distribution per tier.' },
          { dimension: 'Prompt and Output Optimization', criteria: 'Addresses the high output token cost: structured review format (checklist vs prose), incremental reviews (only review changed lines, not full context), prompt compression on RAG context, and KV cache reuse for shared coding standards.' },
          { dimension: 'Quality-Cost Trade-off Management', criteria: 'Designs differentiated service tiers: enterprise gets full frontier model reviews with comprehensive analysis, free tier gets cached/small-model reviews with option to "upgrade" specific reviews. Proposes quality metrics to monitor trade-off impact.' },
        ],
        referenceSolution: `**Current Cost Analysis:**
- Code reviews: 500K PRs/day × (2000 + 3000 input + 1500 output tokens) × 30 days
  - Input: 500K × 5000 tokens × $3/M = $2,500/day × 30 = $75,000/month
  - Output: 500K × 1500 tokens × $15/M = $11,250/day × 30 = $337,500/month
- Chat feature: 2M/day × (500 input + 300 output tokens) × 30 days
  - Input: 2M × 500 × $3/M = $3,000/day × 30 = $90,000/month
  - Output: 2M × 300 × $15/M = $9,000/day × 30 = $270,000/month
- Total: ~$772,500/month (close to stated $800K)
- Key insight: OUTPUT tokens dominate (78% of cost). Output optimization has highest ROI

**Target: 70% reduction → from $800K to $240K/month**

**Caching Strategy (Expected savings: $200K/month):**
- Chat feature semantic cache: coding questions are highly repetitive across teams ("how to handle null in TypeScript", "best practice for error handling"). Expected 55-65% hit rate. Savings: $270K × 60% = $162K output + $90K × 60% = $54K input = $216K total, but accounting for partial matches and cache infrastructure: ~$180K savings
- Code review retrieval cache: coding standards and style guides are the same per organization. Cache RAG retrieval results per org. Saves 3000 tokens of input per cached review. Expected 80% of reviews within same org hit cached standards: 500K × 80% × 3000 × $3/M × 30 = $36K/month savings
- Review template cache: common issues (missing error handling, unused imports) generate similar review text. Cache review fragments: ~$15K/month savings

**Model Routing (Expected savings: $250K/month):**
- Code review tiers:
  - Tier 1 (30% of PRs) — Style/formatting/lint issues: route to Haiku-class model ($0.25/$1.25 per M). These are deterministic issues that small models handle perfectly
  - Tier 2 (50% of PRs) — Standard bug detection, type errors, common patterns: Sonnet-class ($3/$15 per M). Core review quality maintained
  - Tier 3 (20% of PRs) — Complex architectural feedback, security vulnerabilities, design pattern suggestions: Frontier model ($15/$75 per M). Reserved for enterprise tier and complex diffs
- Chat feature tiers:
  - Simple questions (60%): Haiku-class (FAQ, syntax, simple explanations)
  - Complex questions (40%): Sonnet-class (debugging, architecture, code generation)
- Routing savings on reviews: weighted average cost drops from $15/M output to ~$6/M output. Monthly output savings: ~$200K
- Routing savings on chat: ~$50K/month

**Prompt and Output Optimization (Expected savings: $120K/month):**
- Structured review format: switch from prose paragraphs to structured checklist (severity, location, suggestion, fix). Reduces average output from 1500 to 600 tokens (60% reduction) with equal or better readability
- Incremental reviews: for PR updates (additional commits), only review the delta, not the full diff again. 30% of reviews are updates: saves re-processing the full context
- Prompt compression: use LLMLingua on RAG-retrieved coding standards (compress 3000 tokens to 1200 tokens with minimal quality loss). Saves input tokens
- KV cache / prompt caching: system prompt + coding standards prefix is identical across reviews for same org. Use Anthropic prompt caching for 90% cost reduction on cached prefix
- Combined output optimization: $337K × 60% reduction = $200K savings, minus routing already captured. Net new: ~$80K
- Input optimization (compression + caching): ~$40K/month

**Quality-Cost Trade-off (Tier Design):**
- Enterprise tier (paying customers): full Tier 2/3 routing, no caching of generated reviews (always fresh analysis), comprehensive review format, priority processing
- Free tier: aggressive caching (serve cached reviews for similar diffs), Tier 1/2 routing only (no frontier model), shorter review format, "upgrade this review" button for one-off frontier model analysis ($0.05 per upgraded review)
- Quality monitoring: track per-tier metrics — developer acceptance rate (do they apply suggested changes?), review relevance scores (thumbs up/down), and false positive rate (flagging non-issues)
- A/B testing: continuously test model tier boundaries — can Tier 1 handle some Tier 2 queries without quality loss?

**Projected Monthly Cost:**
- Original: $800K/month
- After caching: -$200K → $600K
- After routing: -$250K → $350K
- After prompt/output optimization: -$120K → $230K
- Final: ~$230K/month (71% reduction)
- Implementation order: (1) Structured output format (quick win, 1 week), (2) Prompt caching (2 weeks), (3) Model routing (1 month), (4) Semantic caching (2 months)`,
        keyPoints: [
          'Always start cost optimization with a detailed breakdown — output tokens often dominate costs (3-5x more expensive) and are the highest-ROI optimization target',
          'Semantic caching achieves 50-70% hit rates for repetitive workloads (support, FAQ, common code questions) and proportionally reduces LLM API spend',
          'Model routing with complexity-based classification can reduce average per-request cost by 60-80% since most queries (60-80%) can be handled by cheaper models',
          'Structured output formats (checklists vs prose) can reduce output token count by 50-70% while maintaining or improving readability for end users',
          'Cost optimization should be tiered by customer segment — enterprise customers get full-quality frontier model access while free tiers use aggressive optimization with quality trade-offs clearly communicated',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Anthropic: Prompt Caching Documentation', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching', type: 'documentation' },
    { title: 'LLMLingua: Prompt Compression for LLMs', url: 'https://arxiv.org/abs/2310.05736', type: 'article' },
    { title: 'OpenAI Batch API Documentation', url: 'https://platform.openai.com/docs/guides/batch', type: 'documentation' },
    { title: 'Martian: Model Router for Cost-Efficient AI', url: 'https://withmartian.com/', type: 'documentation' },
  ],
}
