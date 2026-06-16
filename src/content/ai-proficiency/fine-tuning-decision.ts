import { Topic } from '@/types/domain'

export const fineTuningDecision: Topic = {
  slug: 'fine-tuning-decision',
  name: 'Fine-tuning vs RAG vs Prompting',
  description: 'Decide when to fine-tune, when to use RAG, and when prompt engineering alone is sufficient for your AI application',
  domainSlug: 'ai-proficiency',
  category: 'model-engineering',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['prompt-engineering', 'rag-architecture'],
  relatedTopics: ['model-selection', 'llm-evaluation', 'rag-architecture'],
  tags: ['fine-tuning', 'RAG', 'prompt-engineering', 'architecture', 'cost-optimization'],
  learn: {
    sections: [
      {
        id: 'decision-framework',
        title: 'The Decision Framework',
        type: 'text',
        content: {
          body: 'Choosing between prompting, RAG, and fine-tuning is one of the most impactful architectural decisions in an AI system. Each approach has fundamentally different cost profiles, development timelines, and maintenance burdens. The key insight is that these are not mutually exclusive — production systems often combine all three. The decision framework considers: (1) Is the knowledge static or dynamic? (2) Do you need to change model behavior/style or inject knowledge? (3) How much labeled data do you have? (4) What are your latency and cost constraints? Start with prompting, add RAG if you need dynamic knowledge, and fine-tune only when behavior modification is needed.',
          keyPoints: [
            'Prompting FIRST: Always start here. Zero cost to develop, instant iteration, no training data needed. Sufficient for 70% of use cases.',
            'RAG when: knowledge is dynamic/large, you need citations/attribution, domain corpus exists, factual grounding is critical',
            'Fine-tuning when: you need consistent style/format, domain-specific behavior, reduced latency (shorter prompts), or model distillation',
            'Hybrid is common: fine-tune for style/behavior + RAG for dynamic knowledge + prompt engineering for task-specific instructions',
          ],
          realWorld: 'OpenAI recommends trying prompt engineering and RAG before fine-tuning. Anthropic\'s documentation emphasizes that most tasks can be solved with well-crafted prompts. Google recommends a "ladder of complexity" — only climb when the simpler approach fails.',
        },
      },
      {
        id: 'when-each-wins',
        title: 'When Each Approach Wins',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Prompt Engineering',
              description: 'Craft instructions, examples, and structure in the prompt itself. Includes few-shot learning, chain-of-thought, and system prompts.',
              pros: ['Zero training cost or data requirements', 'Instant iteration (change prompt, test immediately)', 'Works with any model via API', 'Easy to A/B test and version'],
              cons: ['Consumes context window (long prompts = higher cost/latency)', 'Cannot fundamentally change model behavior or knowledge', 'Complex prompts become brittle', 'Per-request cost for few-shot examples'],
              bestFor: 'New projects, rapid prototyping, tasks where model already has the knowledge, <1000 requests/day making fine-tuning ROI negative',
            },
            {
              name: 'Retrieval-Augmented Generation (RAG)',
              description: 'Retrieve relevant documents from a knowledge base and include them as context for the model. Combines search (vector/keyword) with generation.',
              pros: ['Knowledge stays up-to-date (just update the index)', 'Provides citations and attributability', 'No training required', 'Works with any model'],
              cons: ['Retrieval quality is a bottleneck (garbage in, garbage out)', 'Adds latency (retrieval step)', 'Context window limits how much you can retrieve', 'Complex chunking/embedding decisions'],
              bestFor: 'Dynamic knowledge bases, enterprise search, QA over documents, compliance (need to cite sources), knowledge that changes weekly+',
            },
            {
              name: 'Fine-tuning',
              description: 'Update model weights on your specific data. Methods range from full fine-tuning to parameter-efficient approaches (LoRA, QLoRA).',
              pros: ['Changes model behavior at the weight level (permanent)', 'Shorter prompts needed (saves tokens = lower cost at scale)', 'Can encode style, tone, domain patterns', 'Enables model distillation (teach small model from large)'],
              cons: ['Requires training data (100-10,000+ examples)', 'Training cost and time', 'Risk of catastrophic forgetting', 'Model updates require re-training', 'Harder to iterate quickly'],
              bestFor: 'Consistent formatting/style requirements, domain-specific language, high volume (>10K req/day where prompt token savings matter), distillation from expensive to cheap model',
            },
            {
              name: 'Hybrid Architecture',
              description: 'Combine approaches: fine-tuned model for behavior + RAG for knowledge + prompt for task instructions. Production systems almost always end up here.',
              pros: ['Best of all worlds', 'Each component handles what it\'s best at', 'Can evolve independently'],
              cons: ['Most complex to build and maintain', 'Debugging is harder (which component caused the issue?)', 'Requires more engineering investment'],
              bestFor: 'Mature production systems, enterprise applications, any system where single approach hits quality ceiling',
            },
          ],
        },
      },
      {
        id: 'fine-tuning-methods',
        title: 'Fine-tuning Methods & Techniques',
        type: 'text',
        content: {
          body: 'Modern fine-tuning has evolved beyond expensive full-parameter training. Parameter-efficient fine-tuning (PEFT) methods update only a small fraction of model weights, making fine-tuning accessible with consumer GPUs. The key methods are LoRA (Low-Rank Adaptation), QLoRA (quantized LoRA), and full fine-tuning. The choice depends on your compute budget, data volume, and quality requirements.',
          keyPoints: [
            'LoRA: Adds small trainable rank-decomposition matrices to attention layers. Trains <1% of parameters. A 7B model can be LoRA fine-tuned on a single A100 GPU.',
            'QLoRA: Combines 4-bit quantization with LoRA. Fine-tune a 65B model on a single 48GB GPU. Only ~3% quality loss vs full fine-tuning.',
            'Full fine-tuning: Updates all parameters. Best quality but requires 4-8x model size in GPU memory. Justified for production-critical models with ample compute.',
            'Distillation: Fine-tune a small model on outputs from a large model. Example: train Haiku-class model using Opus outputs. 10x cost reduction at 90% quality.',
          ],
          realWorld: 'OpenAI\'s fine-tuning API supports GPT-4o and GPT-4o-mini with as few as 10 examples. Hugging Face PEFT library implements LoRA/QLoRA with a few lines of code. Unsloth achieves 2x faster LoRA training with 60% less memory through kernel optimizations.',
        },
      },
      {
        id: 'training-data',
        title: 'Training Data Preparation',
        type: 'text',
        content: {
          body: 'The quality of fine-tuning outcomes depends entirely on training data quality. "Garbage in, garbage out" applies strongly: 100 high-quality examples often outperform 10,000 mediocre ones. Data preparation involves: collection (production logs, synthetic generation, expert annotation), cleaning (deduplication, quality filtering, format standardization), and validation (held-out test set, contamination checks).',
          keyPoints: [
            'Minimum viable dataset: OpenAI recommends 50-100 examples for style transfer, 500+ for knowledge tasks. Quality always beats quantity.',
            'Synthetic data generation: use a frontier model (Claude Opus, GPT-4) to generate training examples. Validate with human review. Common for bootstrapping.',
            'Data format: instruction/response pairs for chat models, text completion for base models. Include system prompts if your application uses them.',
            'Common pitfalls: train/test leakage, imbalanced categories, overfitting to template, forgetting original capabilities (catastrophic forgetting)',
          ],
          realWorld: 'Alpaca (Stanford) fine-tuned LLaMA on 52K GPT-generated instructions for $600. WizardLM uses Evol-Instruct to systematically increase instruction complexity. LIMA (Meta) showed 1,000 carefully curated examples can match models trained on millions.',
        },
      },
      {
        id: 'cost-comparison',
        title: 'Cost Analysis & Decision Matrix',
        type: 'text',
        content: {
          body: 'The economics of each approach vary dramatically with scale. At low volume (<1K requests/day), prompting is almost always cheapest. At medium volume (1K-100K/day), RAG becomes cost-effective if it reduces token usage. At high volume (>100K/day), fine-tuning ROI becomes positive because shorter prompts save on per-token costs. The break-even calculation must include: development time, training compute, inference costs, maintenance burden, and opportunity cost of engineer time.',
          keyPoints: [
            'Prompting cost: ~$0 development + (prompt_tokens + completion_tokens) * price_per_token * volume. Scales linearly.',
            'RAG cost: embedding computation + vector DB hosting + retrieval latency + (shorter prompts but added context). Fixed infra cost + linear query cost.',
            'Fine-tuning cost: training ($2-100 for API fine-tuning, $50-5000 for self-hosted) + inference (same or cheaper than base, shorter prompts needed). High upfront, lower marginal.',
            'Break-even example: If fine-tuning removes 1000 tokens from each prompt, and you make 100K requests/day at $0.003/1K tokens, you save $300/day = $9K/month.',
          ],
          realWorld: 'OpenAI fine-tuning pricing: $25/1M training tokens for GPT-4o-mini. Inference: fine-tuned models cost same per token but need fewer tokens. AWS Bedrock offers fine-tuning for Claude and Llama with pay-per-training-token pricing. Together.ai offers fine-tuning Llama/Mistral from $0.50/1M tokens.',
        },
      },
    ],
  },
  visualize: {
    type: 'fine-tuning-decision-viz',
    description: 'Interactive decision tree and cost calculator for choosing between prompting, RAG, and fine-tuning',
    controls: [
      {
        id: 'daily-volume',
        type: 'slider',
        label: 'Daily request volume',
        min: 100,
        max: 1000000,
        unit: 'req/day',
        defaultValue: 10000,
      },
      {
        id: 'knowledge-type',
        type: 'select',
        label: 'Knowledge Requirement',
        options: ['static-domain', 'dynamic-corpus', 'behavioral-only', 'hybrid'],
        defaultValue: 'hybrid',
      },
      {
        id: 'training-data-available',
        type: 'slider',
        label: 'Available training examples',
        min: 0,
        max: 50000,
        unit: 'examples',
        defaultValue: 500,
      },
      {
        id: 'latency-requirement',
        type: 'select',
        label: 'Latency Requirement',
        options: ['real-time-200ms', 'interactive-2s', 'batch-30s', 'no-constraint'],
        defaultValue: 'interactive-2s',
      },
    ],
    scenarios: [
      {
        name: 'Early Startup MVP',
        description: 'Low volume, no training data, need to ship fast — pure prompting wins',
        config: { dailyVolume: 500, knowledgeType: 'static-domain', trainingDataAvailable: 0, latencyRequirement: 'interactive-2s' },
      },
      {
        name: 'Enterprise Knowledge Base',
        description: 'Large dynamic corpus, compliance needs, citation requirements — RAG is essential',
        config: { dailyVolume: 50000, knowledgeType: 'dynamic-corpus', trainingDataAvailable: 200, latencyRequirement: 'interactive-2s' },
      },
      {
        name: 'High-Volume Specialized Task',
        description: 'Massive volume with consistent format needs — fine-tuning ROI is strong',
        config: { dailyVolume: 500000, knowledgeType: 'behavioral-only', trainingDataAvailable: 10000, latencyRequirement: 'real-time-200ms' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'recommend-approach',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'You are an AI architect consulting for three different companies. Recommend the optimal approach (prompting, RAG, fine-tuning, or hybrid) for each and justify your decision:\n\n1. **Legal AI Startup**: Building a contract analysis tool. Has 500 annotated contract examples. Needs to extract clauses, identify risks, and generate summaries. Documents update monthly. Users are lawyers who expect precise legal language.\n\n2. **E-commerce Platform**: Adding AI-powered product descriptions. Has 50,000 existing product descriptions. Need to generate descriptions for 10,000 new products/week in a consistent brand voice. Descriptions must reference accurate product specs from a database.\n\n3. **Healthcare Chatbot**: Patient-facing symptom checker. Must use only approved medical guidelines (updated quarterly). Responses must cite specific guideline sections. Must never hallucinate medical advice. Volume: 100K conversations/day.',
        requirements: [
          'For each use case: clearly state recommended approach with 3+ specific justifications tied to the constraints',
          'Include a cost estimate comparison (order of magnitude) showing why your choice is economically optimal',
          'Address the risks of each approach and mitigation strategies (hallucination, data freshness, consistency)',
          'Design the data pipeline: where training/retrieval data comes from, how it stays current, quality gates',
          'Propose evaluation criteria to validate your chosen approach is working (specific metrics, not vague quality measures)',
        ],
        hints: [
          'For the legal startup: 500 examples is enough for LoRA fine-tuning on legal language style, but the monthly document updates suggest RAG for the knowledge component. Consider hybrid.',
          'For e-commerce: 50K examples is excellent training data for consistent brand voice (fine-tuning wins for style), but product specs from a database suggests RAG/tool-use for accuracy. Think about what needs to be learned vs retrieved.',
          'For healthcare: hallucination is the cardinal sin. RAG with strict grounding ensures responses cite real guidelines. Fine-tuning risks the model "learning" to generate medical-sounding but unsupported claims.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'ai-strategy-design',
        difficulty: 'advanced',
        question: 'A mid-size insurance company (5,000 employees) is migrating from a rules-based customer support system to AI-powered support. Current system: 200 hand-written decision trees, 50,000 historical support tickets, 2,000-page product documentation (updated quarterly), 500K support interactions/month across chat, email, and phone. They want to: (1) auto-resolve 60% of tickets without human intervention, (2) provide real-time agent assist for the remaining 40%, (3) maintain regulatory compliance (all responses must be defensible). Design the complete AI strategy: which approach for which component, data preparation plan, migration path from rules-based to AI, quality assurance, and how you would handle the transition period where both systems coexist.',
        rubric: [
          { dimension: 'Architecture decisions', criteria: 'Makes well-justified choices for each component — explains WHY prompting/RAG/fine-tuning for each, not just WHAT' },
          { dimension: 'Migration strategy', criteria: 'Provides a phased rollout plan that manages risk — not a big-bang replacement. Includes fallback to rules-based system.' },
          { dimension: 'Compliance & safety', criteria: 'Addresses regulatory requirements concretely: citation of policy, audit trails, human escalation paths, confidence thresholds' },
          { dimension: 'Data strategy', criteria: 'Detailed plan for leveraging 50K tickets and 2K pages of docs — cleaning, formatting, embedding, training splits, freshness' },
          { dimension: 'Success metrics & iteration', criteria: 'Defines clear success criteria for each phase, evaluation methodology, and feedback loops for continuous improvement' },
        ],
        referenceSolution: `**Architecture: Three-Layer Hybrid System**

**Layer 1: RAG Knowledge Engine (Foundation)**
- Index all 2,000 pages of product documentation with hierarchical chunking (section → paragraph → sentence)
- Vector store (Pinecone/Weaviate) with hybrid search (dense + sparse/BM25)
- Metadata tagging: product line, effective date, regulatory category
- Quarterly re-indexing pipeline triggered by documentation updates
- Citation requirement: every response must reference specific document section + paragraph

Why RAG: Documentation is the source of truth, changes quarterly, and compliance requires traceability to specific policy text. Fine-tuning would "bake in" knowledge that goes stale.

**Layer 2: Fine-tuned Response Model (Behavior)**
- Fine-tune Claude Haiku or GPT-4o-mini on 10,000 curated historical tickets (top-rated agent responses)
- Training data preparation: filter to CSAT 4+/5 tickets, standardize format, remove PII, balance across product lines
- LoRA fine-tuning for: consistent company tone, insurance domain terminology, appropriate empathy language, structured response format
- Re-train monthly with new high-quality resolved tickets

Why fine-tuning: Need consistent brand voice and insurance-specific communication patterns. 500K interactions/month means even small per-token savings ($0.001/token * 500 avg tokens * 500K = $250K/year savings from shorter prompts).

**Layer 3: Prompt Engineering (Task Routing)**
- System prompt handles: intent classification, routing logic, confidence scoring, escalation rules
- Few-shot examples for edge cases (claims disputes, regulatory complaints, multi-product inquiries)
- Chain-of-thought for complex decisions (coverage determination, premium calculations)

Why prompting: Routing logic changes frequently (new products, seasonal campaigns, policy changes). Needs instant iteration without retraining.

**Component Design:**

**Auto-Resolution Path (targeting 60%):**
1. Intent classifier (fine-tuned small model) determines ticket category
2. RAG retrieves relevant policy sections + similar resolved tickets
3. Fine-tuned model generates response grounded in retrieved context
4. Confidence scoring: if confidence >0.85 AND no sensitive category (claims, complaints) → auto-send
5. If confidence 0.6-0.85 → queue for quick human review (agent sees AI draft)
6. If confidence <0.6 → full human handling

**Agent Assist Path (40%):**
- Real-time sidebar showing: relevant policy excerpts, similar past tickets, suggested response draft
- Agent can accept/edit/reject suggestions — all actions logged for future training data
- Smart escalation: when AI detects legal/regulatory risk, flag for supervisor review

**Migration Plan (6-month phased rollout):**

Phase 1 (Month 1-2): Shadow Mode
- AI system processes all tickets in parallel but does NOT send responses
- Compare AI responses to actual agent responses: measure quality gap
- Build eval suite from this comparison (500 expert-graded examples)
- Success gate: AI matches agent quality on >70% of auto-resolvable tickets

Phase 2 (Month 3): Agent Assist Only
- Deploy AI suggestions to 50 agents (10% of workforce)
- Agents see suggestions but make all final decisions
- Track: acceptance rate, edit distance, time-to-resolve improvement
- Success gate: >50% suggestion acceptance rate, 20% faster resolution

Phase 3 (Month 4-5): Limited Auto-Resolution
- Auto-resolve lowest-risk categories only (FAQ, status inquiries, simple policy questions)
- Human review queue for first 2 weeks (agent approves before send)
- Gradual removal of human gate as confidence builds
- Success gate: <2% customer escalation rate, CSAT maintained within 0.1 points

Phase 4 (Month 6+): Full Deployment
- Expand auto-resolution to all eligible categories
- Agent assist for complex tickets
- Rules-based system retained as fallback for system outages
- Success gate: 60% auto-resolution rate, CSAT equal or improved

**Compliance & Safety:**
- Audit trail: every AI response stored with retrieval context, confidence score, model version
- Regulatory blocklist: certain topics (claim denials, policy cancellations, legal threats) ALWAYS route to human
- Monthly compliance review: random sample of 200 auto-resolved tickets reviewed by compliance team
- Confidence calibration: weekly check that stated confidence correlates with actual accuracy
- Fallback: if AI system degrades (error rate >5%), automatic failover to rules-based + human queue

**Data Preparation Pipeline:**
1. Historical tickets: PII redaction → quality filtering (CSAT 4+) → format standardization → train/test split (90/10)
2. Documentation: PDF parsing → hierarchical chunking → manual review of chunk boundaries → embedding generation
3. Ongoing: new resolved tickets scored by quality model → high-quality ones added to training pool monthly
4. Contamination prevention: test set locked, never used in training, refreshed quarterly with new examples

**Cost Model:**
- RAG infrastructure: ~$2K/month (vector DB + embedding computation)
- Model inference: ~$15K/month (fine-tuned Haiku for 500K requests, Sonnet for escalated 50K)
- Fine-tuning: ~$500/month (monthly retraining)
- Human review (Phase 3-4): ~$20K/month (decreasing as auto-resolution confidence grows)
- Total: ~$37.5K/month vs current ~$200K/month for fully human support (5x cost reduction at 60% auto-resolution)

**Evaluation & Iteration:**
- Daily: auto-resolution rate, CSAT, escalation rate, response latency (dashboards)
- Weekly: LLM-as-judge scoring of 100 random auto-resolved tickets (rubric: accuracy, helpfulness, compliance)
- Monthly: human eval by 3 senior agents on 200 stratified samples, compliance audit
- Quarterly: full regression test on held-out eval set, retrain decision (new data sufficient?), documentation re-index`,
        keyPoints: [
          'Hybrid architectures dominate production: RAG for dynamic knowledge, fine-tuning for consistent behavior, prompting for flexible routing',
          'Migration must be phased with measurable gates — shadow mode proves safety before any customer-facing deployment',
          'Compliance requirements fundamentally shape architecture: citation needs demand RAG, audit trails need logging, sensitive topics need human gates',
          'Cost modeling must compare total system cost (AI + remaining humans + infrastructure) against current fully-human cost to justify investment',
          'Training data from production (high-CSAT resolved tickets) creates a virtuous cycle: better service generates better training data generates better AI',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'OpenAI Fine-tuning Guide', url: 'https://platform.openai.com/docs/guides/fine-tuning', type: 'documentation' },
    { title: 'Hugging Face PEFT: Parameter-Efficient Fine-Tuning', url: 'https://huggingface.co/docs/peft/index', type: 'documentation' },
    { title: 'RAG vs Fine-tuning (Anthropic Cookbook)', url: 'https://github.com/anthropics/anthropic-cookbook/blob/main/misc/prompt_caching.ipynb', type: 'article' },
    { title: 'LoRA: Low-Rank Adaptation of Large Language Models (arXiv 2106.09685)', url: 'https://arxiv.org/abs/2106.09685', type: 'paper' },
    { title: 'QLoRA: Efficient Finetuning of Quantized LLMs (arXiv 2305.14314)', url: 'https://arxiv.org/abs/2305.14314', type: 'paper' },
  ],
}
