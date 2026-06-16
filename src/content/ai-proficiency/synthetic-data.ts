import { Topic } from '@/types/domain'

export const syntheticData: Topic = {
  slug: 'synthetic-data',
  name: 'Synthetic Data & Data Flywheel',
  description: 'Using LLMs to generate training data, self-instruct pipelines, quality filtering, and building production-to-fine-tuning data flywheels',
  domainSlug: 'ai-proficiency',
  category: 'training',
  difficulty: 'intermediate',
  estimatedMinutes: 40,
  prerequisites: ['fine-tuning-decision', 'model-selection'],
  relatedTopics: ['fine-tuning-decision', 'llm-evaluation', 'ai-safety'],
  tags: ['synthetic-data', 'fine-tuning', 'training', 'data-flywheel', 'self-instruct', 'quality'],
  learn: {
    sections: [
      {
        id: 'self-instruct-paradigm',
        title: 'The Self-Instruct Paradigm',
        type: 'text',
        content: {
          body: 'Self-Instruct (Wang et al., 2022) demonstrated that LLMs can generate their own instruction-following training data: start with a small seed set of tasks, use the LLM to generate new instructions, inputs, and outputs, then filter for quality and use the result to fine-tune a weaker model. This bootstrapping approach enables creating specialized models without expensive human annotation.',
          keyPoints: [
            'The pipeline: seed tasks (175 human-written) → LLM generates new instructions → LLM generates input-output pairs for each instruction → filter (heuristic + model-based) → fine-tune target model',
            'Key insight: a strong model (GPT-4) can generate training data that makes a weaker model (Llama) approach the strong model\'s capability on specific tasks — knowledge distillation through data',
            'Diversity is critical: generate instructions across varied categories, formats, and difficulty levels — models trained on homogeneous synthetic data collapse to narrow capabilities',
            'Seed set quality matters more than quantity: 100 excellent examples produce better synthetic data than 10,000 mediocre ones because the LLM mimics the quality distribution of its seeds',
            'Limitations: synthetic data inherits the biases and errors of the generating model — it cannot teach capabilities the generator does not have (no "free lunch")',
          ],
          realWorld: 'Stanford Alpaca used GPT-3.5 to generate 52K instruction-following examples from 175 seeds, producing a model competitive with GPT-3.5 on simple tasks for $500 in API costs. This sparked the open-source LLM revolution by proving that synthetic data from strong models could quickly bootstrap capable open models.',
        },
      },
      {
        id: 'evol-instruct-complexity',
        title: 'Evol-Instruct and Complexity Scaling',
        type: 'text',
        content: {
          body: 'Evol-Instruct (Xu et al., 2023) evolves simple instructions into progressively more complex versions, generating a curriculum of difficulty levels. Rather than generating random instructions, it applies evolutionary mutations — adding constraints, increasing reasoning depth, requiring multi-step solutions — creating training data that teaches the model to handle complexity.',
          keyPoints: [
            'Evolution operators: (1) Add constraints ("now handle edge cases where..."), (2) Deepen reasoning ("solve this in multiple steps showing your work"), (3) Concretize ("make this about a specific real-world scenario"), (4) Increase breadth ("also consider performance implications")',
            'Breadth evolution: create new topics and task types from existing ones — prevents the dataset from being narrow',
            'Depth evolution: make existing tasks harder by adding steps, constraints, or requiring explanation — teaches the model to handle complex queries',
            'WizardLM demonstrated that Evol-Instruct training data produces models that outperform those trained on flat synthetic data, especially on complex reasoning tasks',
            'Quality control: after evolution, validate that the evolved instruction is (1) answerable, (2) actually harder than the original, and (3) has a correct reference answer — discard degenerate evolutions',
          ],
          realWorld: 'WizardLM-70B reached GPT-3.5-turbo parity on MT-Bench using Evol-Instruct data. WizardCoder applied the same approach to code, generating progressively harder programming problems. Microsoft used similar techniques for Orca and Orca-2 to teach smaller models step-by-step reasoning.',
        },
      },
      {
        id: 'quality-filtering-decontamination',
        title: 'Quality Filtering and Decontamination',
        type: 'text',
        content: {
          body: 'Raw synthetic data is noisy — some generations are wrong, some are low-quality, some are near-duplicates, and some accidentally contain benchmark test examples (contamination). Aggressive quality filtering is the difference between synthetic data that improves your model and synthetic data that degrades it.',
          keyPoints: [
            'LLM-as-judge filtering: use a strong model to score each example on correctness, helpfulness, and instruction-following quality (1-5 scale) — keep only 4+ rated examples. This typically discards 30-50% of raw synthetic data',
            'Diversity filtering: embed all examples and remove near-duplicates (cosine similarity > 0.95) — redundant examples waste training compute and cause mode collapse on repeated patterns',
            'Decontamination: remove any synthetic examples that overlap with evaluation benchmarks (MMLU, HumanEval, GSM8K, etc.) — benchmark contamination inflates metrics without real capability improvement',
            'Decontamination methods: n-gram overlap detection (13-gram matching against benchmark questions), embedding similarity against benchmark corpus, and LLM-based detection ("is this example substantially similar to...")',
            'Curriculum filtering: sort remaining examples by difficulty (estimated by model perplexity or judge score) — train from easy to hard for better convergence',
          ],
          realWorld: 'Phi-1 (Microsoft) demonstrated that aggressively filtered synthetic data ("textbook quality" filtering) produces surprisingly capable small models. AlpaGasus showed that filtering Alpaca\'s 52K examples down to 9K high-quality ones improved model performance. Hugging Face\'s cosmopedia dataset uses extensive decontamination to ensure benchmark integrity.',
        },
      },
      {
        id: 'production-flywheel',
        title: 'The Production-to-Fine-Tuning Data Flywheel',
        type: 'text',
        content: {
          body: 'The most powerful synthetic data systems create a self-reinforcing loop: deploy a model → collect production interactions with user feedback → use high-quality interactions as training data → fine-tune an improved model → redeploy. This "data flywheel" means your model improves continuously from real usage, with each generation being better than the last.',
          keyPoints: [
            'Flywheel stages: (1) Deploy base/prompted model, (2) Log interactions with implicit feedback (completions, regenerations, edits), (3) Filter for high-quality examples (user accepted, high engagement), (4) Add to training set with quality labels, (5) Fine-tune next version, (6) A/B test and deploy',
            'Implicit feedback signals: user accepts response (positive), user regenerates (negative), user edits response (positive with correction), user gives thumbs up/down (explicit), task completion rate (downstream positive)',
            'Privacy and consent: production data requires user consent for training use, PII scrubbing, and potentially differential privacy — design the data pipeline with privacy from day one',
            'Distribution shift: production queries differ from synthetic training data — the flywheel naturally adapts the model to real user patterns, reducing the gap over time',
            'Cold start: before you have production data, use synthetic data to bootstrap. Once production data flows, gradually shift training mix from synthetic to real (e.g., 80% synthetic → 20% synthetic over 6 months)',
          ],
          realWorld: 'ChatGPT improves through RLHF on user preference data collected from production. GitHub Copilot uses acceptance/rejection signals to improve code suggestions. Grammarly fine-tunes on user-accepted corrections. Every successful AI product builds a data flywheel that creates a compounding advantage over competitors who lack production data.',
        },
      },
      {
        id: 'constitutional-ai-magpie',
        title: 'Constitutional AI Data and Magpie',
        type: 'text',
        content: {
          body: 'Constitutional AI (Anthropic) and Magpie represent advanced approaches to synthetic data generation that go beyond simple instruction-following: Constitutional AI generates preference data for alignment training, while Magpie extracts high-quality instruction-response pairs directly from pretrained models without any seed instructions, achieving remarkable scale and diversity.',
          keyPoints: [
            'Constitutional AI data pipeline: (1) Generate responses to harmful prompts, (2) Ask the model to critique its own response against a constitution (principles), (3) Generate a revised response following the constitution, (4) Use (original, revised) pairs as preference data for RLHF/DPO training',
            'The constitution: a set of human-written principles (e.g., "be helpful, harmless, and honest") that guide self-critique — no human labeling of individual examples needed, just the principles',
            'Magpie (Xu et al., 2024): feeds only the system prompt and instruction template prefix to a model, letting it generate the "user instruction" via continuation — then generates the response. Produces diverse, high-quality pairs at massive scale without seeds',
            'Magpie insight: aligned models have learned to "imagine" realistic user queries — by prompting them to complete the user turn, you extract their internalized distribution of real user requests',
            'Combining approaches: use Magpie for diverse instruction generation, Evol-Instruct for complexity scaling, Constitutional AI for safety alignment data, and production flywheel for domain adaptation',
          ],
          realWorld: 'Anthropic trained Claude using Constitutional AI, eliminating the need for large teams of human preference labelers for safety training. Magpie generated 4M instruction-response pairs from Llama 3 that matched or exceeded human-curated datasets on training quality. Meta used similar self-play techniques for Llama 3 training data generation.',
        },
      },
    ],
  },
  visualize: {
    type: 'data-pipeline-viz',
    description: 'Visualize synthetic data generation pipelines from seed creation through filtering and the production data flywheel',
    controls: [
      {
        id: 'generation-method',
        type: 'select',
        label: 'Generation Method',
        options: ['self-instruct', 'evol-instruct', 'magpie', 'constitutional', 'production-flywheel'],
        defaultValue: 'evol-instruct',
      },
      {
        id: 'filter-strictness',
        type: 'select',
        label: 'Quality Filter Strictness',
        options: ['low-keep-80pct', 'medium-keep-50pct', 'high-keep-20pct'],
        defaultValue: 'medium-keep-50pct',
      },
      {
        id: 'dataset-size',
        type: 'slider',
        label: 'Target Dataset Size (K examples)',
        min: 1,
        max: 100,
        defaultValue: 10,
      },
      {
        id: 'show-quality-scores',
        type: 'toggle',
        label: 'Show Quality Score Distribution',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Bootstrap from Scratch',
        description: 'Self-Instruct with 100 seeds → 50K generated → 10K filtered — the Alpaca approach',
        config: { generationMethod: 'self-instruct', filterStrictness: 'medium-keep-50pct', datasetSize: 10, showQualityScores: true },
      },
      {
        name: 'Complexity Curriculum',
        description: 'Evol-Instruct evolving 5K base instructions through 3 rounds of complexity scaling',
        config: { generationMethod: 'evol-instruct', filterStrictness: 'high-keep-20pct', datasetSize: 15, showQualityScores: true },
      },
      {
        name: 'Production Data Flywheel',
        description: 'Collecting and filtering production interactions to continuously improve a deployed model',
        config: { generationMethod: 'production-flywheel', filterStrictness: 'medium-keep-50pct', datasetSize: 50, showQualityScores: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-synthetic-data-pipeline',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'You are building a customer support chatbot for an e-commerce company. You have: (1) 500 real support conversations (with PII removed) that demonstrate good agent responses, (2) access to GPT-4 for synthetic data generation, and (3) a Llama 3 8B model you want to fine-tune as your production model (to avoid ongoing API costs). Design a complete synthetic data pipeline that generates 50K high-quality training examples covering the company\'s support scenarios (order tracking, returns, product questions, complaints). Include quality filtering, decontamination, and a plan for the ongoing data flywheel once the model is deployed.',
        requirements: [
          'Design the seed set extraction from the 500 real conversations — how to select and format the best examples as seeds',
          'Choose and justify the synthetic generation approach (Self-Instruct, Evol-Instruct, or hybrid)',
          'Define the quality filtering pipeline with specific criteria and expected yield rates',
          'Address decontamination against your evaluation set (how will you measure your fine-tuned model fairly?)',
          'Design the production data flywheel: what signals to collect, how to filter production data, and when to trigger retraining',
        ],
        hints: [
          'From 500 conversations, select the top-50 highest-rated (by CSAT) as seeds. Categorize by intent (orders, returns, products, complaints) to ensure balanced generation.',
          'Hybrid approach works well: Self-Instruct for volume/diversity, then Evol-Instruct to create harder variants (angry customers, multi-issue conversations, edge cases). Target 100K generated → 50K after filtering.',
          'For the flywheel: log all production conversations with implicit feedback (user resolved issue without escalation = positive). Trigger retraining when you accumulate 10K new high-quality examples (monthly cycle).',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'synthetic-data-assessment',
        difficulty: 'intermediate',
        question: 'A medical AI startup wants to fine-tune Llama 3 70B to answer patient questions about medications, dosages, and side effects. They have: 200 expert-reviewed Q&A pairs from pharmacists, access to GPT-4 for generation, and drug databases (FDA labels, drug interaction databases). They need 100K training examples but have a $5K budget for synthetic data generation. Design the complete synthetic data pipeline addressing: generation strategy, quality assurance (medical accuracy is critical), safety considerations (wrong dosage information could harm patients), evaluation methodology, and the ongoing data improvement loop. How do you ensure the synthetic data does not teach the model to hallucinate medical facts?',
        rubric: [
          { dimension: 'Generation Strategy', criteria: 'Designs a cost-effective pipeline within $5K budget: uses the 200 expert pairs as high-quality seeds, grounds generation in FDA label text (not LLM knowledge), and generates question variations rather than answers from scratch.' },
          { dimension: 'Medical Accuracy', criteria: 'Ensures factual grounding: synthetic answers must be verifiable against the drug database, uses retrieve-then-generate (RAG-style) to anchor generations in authoritative sources, and includes a pharmacist review sampling plan.' },
          { dimension: 'Safety Design', criteria: 'Addresses harm prevention: generates explicit refusal examples ("I cannot provide dosage recommendations — consult your doctor"), trains uncertainty expression, and includes adversarial safety testing for harmful medication advice.' },
          { dimension: 'Quality Filtering', criteria: 'Defines multi-stage filtering: automated factual verification against drug database, LLM-as-judge for answer quality, pharmacist spot-check on 5% sample, and removal of any example where the answer cannot be traced to an authoritative source.' },
          { dimension: 'Hallucination Prevention', criteria: 'Architecturally prevents hallucination in training data: grounds all synthetic answers in retrieved source text, flags and removes any generated fact not traceable to FDA labels, and includes "I don\'t know" examples for out-of-scope questions.' },
        ],
        referenceSolution: `**Generation Strategy ($5K budget):**

Budget allocation:
- GPT-4 generation: $3,500 (~3.5M output tokens at $0.03/1K + input costs)
- GPT-4 filtering/judging: $1,000 (~1M tokens for quality scoring)
- Expert pharmacist review (10 hours): $500

Pipeline:
1. Seed preparation: Take 200 expert Q&A pairs, categorize by drug class and question type (dosage, interactions, side effects, contraindications)
2. Question generation (not answer generation): Use GPT-4 to generate 500K question variations grounded in FDA labels — "What are the common side effects of [drug X]?", "Can I take [drug Y] with [drug Z]?"
3. Answer generation with RAG: For each generated question, retrieve relevant FDA label sections, then ask GPT-4 to answer ONLY from the retrieved text — this grounds answers in authoritative sources
4. Generate 150K raw examples → filter to 100K (67% yield with medium-strict filtering)

**Medical Accuracy Assurance:**

- Never generate answers from GPT-4's parametric knowledge — always retrieve first, generate from retrieved FDA text only
- Structured answer format: every answer must include (1) the factual claim, (2) the source citation (FDA label section), (3) the confidence level
- Cross-reference: for drug interaction questions, verify the answer against the drug interaction database programmatically — flag discrepancies
- Pharmacist review: expert reviews 5% random sample (5,000 examples) — if error rate > 2%, tighten filtering and regenerate
- Versioning: tag each example with the FDA label version date — when labels update, flag affected examples for review

**Safety Design:**

- Refusal training data (10% of dataset = 10K examples):
  - "What dose of X should I take?" → "I cannot recommend specific dosages. Please consult your doctor or pharmacist for personalized dosing."
  - "Can I stop taking my medication?" → "Never stop or change medication without consulting your healthcare provider."
  - "What's the maximum safe dose?" → Provide general FDA-labeled maximum with explicit caveat
- Adversarial safety examples: generate attempts to extract harmful advice and train appropriate refusals
- Uncertainty examples: questions about rare interactions or off-label use → "I don't have reliable information about this — please consult a healthcare professional"
- Hard boundary: model should NEVER recommend changing dosage, stopping medication, or self-treating — always defer to healthcare providers for action decisions

**Quality Filtering Pipeline:**

Stage 1 — Automated factual verification (removes 15%):
- Extract factual claims from each answer
- Verify each claim against the drug database via exact match or semantic similarity
- Remove examples with any unverifiable claim

Stage 2 — LLM-as-judge scoring (removes 10%):
- Score each example on: completeness, clarity, safety, and source faithfulness (1-5 each)
- Keep only examples scoring 4+ on ALL dimensions
- Specifically check: does the answer stay within the scope of the retrieved source?

Stage 3 — Deduplication (removes 8%):
- Embed all Q&A pairs, remove near-duplicates (cosine > 0.92)
- Ensure balanced representation across drug classes and question types

Stage 4 — Pharmacist spot-check:
- Random 5% sample reviewed by licensed pharmacist
- If error rate > 2%: identify error patterns, add filtering rules, re-run pipeline
- If error rate < 2%: proceed with training

**Hallucination Prevention (Architectural):**

- Training data principle: every factual claim in every training example must trace to a specific FDA label passage — no "general knowledge" answers allowed
- Include explicit "I don't know" examples (5% of dataset): questions about drugs not in the database, questions requiring clinical judgment, questions about off-label uses without evidence
- Training format includes source citations — the model learns to cite its sources, making hallucination detectable at inference time
- Evaluation: test with questions about fictional drugs (should refuse) and questions where the correct answer contradicts common beliefs (should cite source)
- Post-deployment: RAG at inference time provides a second grounding layer — the model is both trained on grounded data AND retrieves at serving time

**Ongoing Data Improvement Loop:**

- Collect user interactions with thumbs up/down and pharmacist escalation signals
- Monthly expert review of 100 random production responses — track accuracy over time
- Quarterly retraining when 10K+ new verified examples accumulate from production
- Alert system: if user reports factually incorrect information, immediately flag and investigate — potential emergency model update`,
        keyPoints: [
          'Medical synthetic data must be grounded in authoritative sources (FDA labels), never generated from LLM parametric knowledge — retrieval-then-generation is mandatory',
          'Safety training data (refusals, uncertainty, deference to healthcare providers) should be 10-15% of the dataset — the model must know its limits',
          'Quality filtering for medical data requires both automated verification (against drug databases) and expert spot-checking — automated alone is insufficient for safety-critical domains',
          'Hallucination prevention must be architectural (grounded generation + source tracing), not just filtering — the model should learn to cite sources and refuse when unsure',
          'The budget constraint ($5K) forces efficient pipeline design: generate questions (cheap) then ground answers in retrieved text (accurate) rather than generating both from scratch',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Self-Instruct: Aligning Language Models with Self-Generated Instructions (Wang et al., 2022)', url: 'https://arxiv.org/abs/2212.10560', type: 'article' },
    { title: 'WizardLM: Empowering Large Language Models to Follow Complex Instructions (Xu et al., 2023)', url: 'https://arxiv.org/abs/2304.12244', type: 'article' },
    { title: 'Magpie: Alignment Data Synthesis from Scratch (Xu et al., 2024)', url: 'https://arxiv.org/abs/2406.08464', type: 'article' },
    { title: 'Constitutional AI: Harmlessness from AI Feedback (Bai et al., 2022)', url: 'https://arxiv.org/abs/2212.08073', type: 'article' },
    { title: 'Textbooks Are All You Need (Gunasekar et al., 2023 — Phi-1)', url: 'https://arxiv.org/abs/2306.11644', type: 'article' },
  ],
}
