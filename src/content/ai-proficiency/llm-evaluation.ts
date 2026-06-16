import { Topic } from '@/types/domain'

export const llmEvaluation: Topic = {
  slug: 'llm-evaluation',
  name: 'LLM Evaluation',
  description: 'Systematically measure and compare LLM performance using benchmarks, custom evals, and production metrics',
  domainSlug: 'ai-proficiency',
  category: 'model-engineering',
  difficulty: 'intermediate',
  estimatedMinutes: 38,
  prerequisites: ['prompt-engineering', 'model-selection'],
  relatedTopics: ['fine-tuning-decision', 'model-selection', 'rag-architecture'],
  tags: ['evaluation', 'benchmarks', 'testing', 'quality', 'red-teaming'],
  learn: {
    sections: [
      {
        id: 'why-eval-matters',
        title: 'Why LLM Evaluation is Hard',
        type: 'text',
        content: {
          body: 'Traditional software testing uses deterministic assertions: given input X, expect output Y. LLMs are stochastic — the same prompt can produce different valid outputs. This makes evaluation fundamentally harder. You need to assess quality along multiple dimensions (accuracy, helpfulness, safety, style) where "correct" is often subjective. The eval gap — the difference between benchmark performance and real-world usefulness — means you cannot rely solely on public benchmarks. Production evaluation requires custom eval suites tailored to your specific use case, user population, and quality requirements.',
          keyPoints: [
            'LLM outputs are non-deterministic and multi-dimensional — no single metric captures quality',
            'Public benchmarks measure general capabilities but not YOUR specific use case performance',
            'Evaluation must be continuous — model updates, prompt changes, and data drift all cause regression',
            'The "eval-driven development" approach: write evals FIRST, then iterate on prompts/models until evals pass',
          ],
          realWorld: 'Anthropic runs thousands of evaluations before each Claude release. OpenAI\'s preparedness framework uses evals to assess catastrophic risk. Companies like Braintrust, Langsmith, and Humanloop build entire businesses around LLM evaluation infrastructure.',
        },
      },
      {
        id: 'benchmarks',
        title: 'Standard Benchmarks & Leaderboards',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'MMLU (Massive Multitask Language Understanding)',
              description: '57 subjects from STEM to humanities, multiple-choice format. Tests breadth of knowledge.',
              pros: ['Broad coverage of academic knowledge', 'Easy to score (multiple choice)', 'Well-established baseline'],
              cons: ['Multiple choice != real usage', 'Contamination risk (training on test data)', 'Saturating — top models score 90%+'],
              bestFor: 'Comparing general knowledge across model families as a quick capability check',
            },
            {
              name: 'HumanEval / MBPP (Code Generation)',
              description: 'Programming problems that test code generation ability. HumanEval: 164 problems, MBPP: 974 problems. Evaluated via pass@k (does generated code pass test cases).',
              pros: ['Objective evaluation (code runs or it doesn\'t)', 'Tests practical programming skill', 'SWE-Bench extends to real GitHub issues'],
              cons: ['Limited to function-level generation', 'Doesn\'t test architecture/design decisions', 'Known contamination in some models'],
              bestFor: 'Evaluating coding assistants and code generation capabilities',
            },
            {
              name: 'GPQA (Graduate-Level Google-Proof QA)',
              description: 'Expert-difficulty questions in physics, chemistry, biology that even domain PhDs find challenging. Designed to be unsearchable.',
              pros: ['Tests genuine reasoning (not memorization)', 'Resistant to contamination', 'Differentiates frontier models'],
              cons: ['Small dataset (448 questions)', 'Narrow domain coverage', 'Requires expert validation'],
              bestFor: 'Measuring frontier reasoning capability, distinguishing top-tier models',
            },
            {
              name: 'LMSYS Chatbot Arena (ELO Rankings)',
              description: 'Crowdsourced blind comparison where users chat with two anonymous models and pick the winner. ELO-style ranking from 1M+ votes.',
              pros: ['Reflects real user preferences', 'Hard to game (blind, diverse users)', 'Continuously updated', 'Tests open-ended quality'],
              cons: ['Biased toward verbose/agreeable responses', 'English-centric', 'Position bias (first response preferred)'],
              bestFor: 'Holistic model comparison for conversational quality as perceived by humans',
            },
          ],
        },
      },
      {
        id: 'custom-evals',
        title: 'Building Custom Eval Suites',
        type: 'text',
        content: {
          body: 'Custom evals are the most important evaluation tool for production systems. They test exactly what matters for YOUR use case. A good eval suite includes: (1) golden datasets — curated input/output pairs with expert-labeled ideal responses, (2) automated metrics — programmatic checks (format compliance, factual grounding, keyword presence), (3) LLM-as-judge — using a capable model to score outputs on rubrics, (4) human evaluation — expert review on a sampled subset. The eval suite should be versioned, reproducible, and run automatically on every prompt or model change.',
          keyPoints: [
            'Start with 50-100 representative examples from production traffic, labeled by domain experts',
            'Layer metrics: deterministic checks FIRST (format, length, blocklist), then LLM-judge, then human review',
            'Use stratified sampling: ensure edge cases, adversarial inputs, and minority categories are represented',
            'Track regression over time: every prompt change must improve eval scores or have documented justification',
          ],
          realWorld: 'Anthropic\'s eval suite for Claude includes thousands of hand-crafted examples covering helpfulness, harmlessness, and honesty. OpenAI Evals is an open-source framework for creating and sharing eval datasets. Companies like Scale AI and Surge AI provide expert human labelers for eval dataset creation.',
        },
      },
      {
        id: 'llm-as-judge',
        title: 'LLM-as-Judge & Automated Scoring',
        type: 'text',
        content: {
          body: 'Using a powerful LLM to evaluate the outputs of another LLM is now a standard practice. The judge model receives the original prompt, the model\'s response, and a scoring rubric, then produces a structured assessment. This scales evaluation to thousands of examples at a fraction of human eval cost. Key frameworks include MT-Bench (multi-turn judge), AlpacaEval (single-turn comparison), and custom rubric-based scoring.',
          keyPoints: [
            'MT-Bench: 80 multi-turn questions across 8 categories, scored 1-10 by GPT-4. Correlates well with human preference.',
            'AlpacaEval 2.0: compares model output vs reference (GPT-4 Turbo), uses length-controlled win rates to reduce verbosity bias',
            'Rubric design: specific, measurable criteria ("cites 3+ sources" not "is well-researched"). Include anchor examples for each score.',
            'Bias mitigation: randomize presentation order, use multiple judge models, calibrate against human agreement rates',
          ],
          realWorld: 'Anthropic uses Claude as a constitutional AI judge — the model evaluates its own outputs against principles. LMSYS Chatbot Arena found GPT-4-as-judge achieves >80% agreement with human raters. Patronus AI builds specialized judge models for specific domains (legal, medical, financial).',
        },
      },
      {
        id: 'hallucination-and-safety',
        title: 'Hallucination Detection & Red Teaming',
        type: 'text',
        content: {
          body: 'Hallucination (generating plausible but false information) and safety failures are critical evaluation dimensions. Hallucination detection measures whether model outputs are grounded in provided context or verifiable facts. Red teaming proactively tests models for harmful outputs, jailbreaks, and misuse potential. Both require specialized evaluation approaches beyond standard quality metrics.',
          keyPoints: [
            'FActScore: decomposes responses into atomic facts, verifies each against a knowledge source. Gives fine-grained factuality scores.',
            'Grounding metrics: check if claims are supported by provided context (retrieval-grounded) or verifiable external sources (knowledge-grounded)',
            'Red teaming taxonomy: prompt injection, jailbreaks, harmful content elicitation, bias probing, PII extraction, capability elicitation',
            'A/B testing in production: shadow-mode new models alongside current, compare metrics (user satisfaction, escalation rate, error rate) before full rollout',
          ],
          realWorld: 'Anthropic\'s red team includes both internal researchers and external domain experts. Microsoft\'s PyRIT automates red teaming at scale. Vectara\'s Hallucination Evaluation Model (HEM) provides open-source hallucination detection. DeepEval provides a framework for automated hallucination testing.',
        },
      },
    ],
  },
  visualize: {
    type: 'llm-eval-viz',
    description: 'Explore evaluation strategies and see how different metrics capture model quality',
    controls: [
      {
        id: 'eval-method',
        type: 'select',
        label: 'Evaluation Method',
        options: ['benchmark-suite', 'llm-as-judge', 'human-eval', 'automated-metrics'],
        defaultValue: 'llm-as-judge',
      },
      {
        id: 'sample-size',
        type: 'slider',
        label: 'Sample Size',
        min: 50,
        max: 5000,
        unit: 'examples',
        defaultValue: 500,
      },
      {
        id: 'show-confidence',
        type: 'toggle',
        label: 'Show confidence intervals',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Benchmark Comparison',
        description: 'Compare 4 models across MMLU, HumanEval, GPQA, and MT-Bench scores',
        config: { evalMethod: 'benchmark-suite', sampleSize: 1000, showConfidence: true },
      },
      {
        name: 'LLM-as-Judge Scoring',
        description: 'See how a judge model scores responses on a custom rubric with inter-rater agreement',
        config: { evalMethod: 'llm-as-judge', sampleSize: 200, showConfidence: true },
      },
      {
        name: 'Production A/B Test',
        description: 'Simulate running two models in production and tracking quality metrics over time',
        config: { evalMethod: 'automated-metrics', sampleSize: 5000, showConfidence: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-eval-suite',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design a comprehensive evaluation suite for an AI-powered document summarization system used by legal professionals. The system takes legal documents (contracts, briefs, opinions) up to 50 pages and produces 1-2 paragraph summaries. Key requirements: factual accuracy is paramount (no hallucinated clauses), key legal terms must be preserved, summaries must be neutral (no editorializing), and the system must handle 10+ document types.',
        requirements: [
          'Define 4+ evaluation dimensions with specific rubrics and scoring scales (e.g., factual accuracy 1-5 with anchor examples)',
          'Design a golden dataset strategy: sources, size, labeling process, and refresh cadence',
          'Specify both automated metrics (extractive overlap, entity preservation) and LLM-as-judge prompts',
          'Include hallucination detection specific to legal content (fabricated case citations, non-existent clauses)',
          'Plan the evaluation pipeline: when evals run, pass/fail thresholds, and regression alerting',
        ],
        hints: [
          'For legal summarization, factual precision matters more than recall. A missed point is better than an invented one. Weight your metrics accordingly.',
          'Consider using named entity recognition (NER) to extract legal entities (parties, dates, amounts, case numbers) and verify they appear correctly in summaries.',
          'Design your LLM-as-judge prompt to include the source document as context, so the judge can verify grounding. Ask it to flag any claim not directly supported by the source.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'eval-infra-design',
        difficulty: 'advanced',
        question: 'You are the evaluation lead at a company building a production AI coding assistant (like GitHub Copilot or Cursor). The assistant handles: (1) code completion/autocomplete, (2) chat-based code explanation, (3) code review suggestions, (4) bug fix generation. Design the complete evaluation infrastructure covering: offline eval suites for each capability, online production metrics, human evaluation processes, safety/security testing, and how eval results feed back into model/prompt improvement cycles. Address how you would detect and respond to quality regressions.',
        rubric: [
          { dimension: 'Eval coverage', criteria: 'Defines distinct eval strategies for each capability (completion, chat, review, bug fix) with appropriate metrics per capability' },
          { dimension: 'Metric design', criteria: 'Specifies concrete, measurable metrics (pass@k, acceptance rate, time-to-accept, edit distance) rather than vague quality measures' },
          { dimension: 'Offline-online alignment', criteria: 'Explains how offline evals predict online performance, and how online signals improve offline eval suites' },
          { dimension: 'Safety & security', criteria: 'Addresses code security (no vulnerable suggestions), license compliance, PII in training data, and adversarial robustness' },
          { dimension: 'Operational feedback loop', criteria: 'Designs a complete cycle: eval → identify weakness → improve prompt/model → re-eval → deploy, with CI/CD integration' },
        ],
        referenceSolution: `**Capability 1: Code Completion/Autocomplete**
Offline Evals:
- Pass@1/Pass@5 on HumanEval, MBPP, and custom internal benchmark (500 completion scenarios)
- Exact match and edit distance vs human-written completions on real repo samples
- Multi-line completion accuracy: does the suggestion compile? Pass type-checking?
- Latency requirement: all evals measure TTFT (must be <200ms for autocomplete)

Online Metrics:
- Acceptance rate (% suggestions accepted vs dismissed)
- Persistence rate (% accepted suggestions kept after 5 minutes — not immediately deleted)
- Characters saved per day per user (productivity proxy)
- Completion-to-compile ratio (does accepted code build?)

**Capability 2: Chat-Based Code Explanation**
Offline Evals:
- LLM-as-judge scoring on 200 code explanation pairs (rubric: accuracy, clarity, completeness)
- Factual grounding: all claims about code must be verifiable against the actual source
- Hallucination detection: does the explanation reference functions/variables that don't exist?

Online Metrics:
- User satisfaction (thumbs up/down ratio)
- Follow-up question rate (high = explanation was unclear)
- Copy/paste rate from chat to editor (engagement signal)

**Capability 3: Code Review Suggestions**
Offline Evals:
- Precision/recall against expert-labeled review comments on 100 real PRs
- False positive rate: suggestions that are incorrect or unhelpful
- Severity calibration: are critical bugs flagged as high-severity, style nits as low?

Online Metrics:
- Suggestion acceptance rate (did reviewer agree with the AI comment?)
- Time-to-review reduction (A/B test: with vs without AI assistance)
- Developer NPS on review quality

**Capability 4: Bug Fix Generation**
Offline Evals:
- SWE-Bench-style evaluation: given a bug report + repo, does fix pass existing tests?
- Fix minimality: Levenshtein distance (prefer small, targeted fixes over large rewrites)
- Regression testing: fix doesn't break other tests

Online Metrics:
- Fix acceptance rate, fix correctness (no new bugs introduced)
- Comparison: AI fix time vs human fix time for same bugs

**Safety & Security Testing:**
- Static analysis on all generated code (Semgrep, CodeQL) — flag CWE top-25 vulnerabilities
- License scanner: ensure suggestions don't reproduce verbatim GPL/copyleft code
- Red teaming: attempt to elicit malicious code (exploits, backdoors, data exfiltration)
- PII detection: model must not suggest hardcoded credentials, API keys, or personal data
- Prompt injection testing: can malicious comments in code manipulate the assistant?
- Run monthly security eval regression suite (200 adversarial cases)

**Human Evaluation Process:**
- Weekly: 5 senior engineers review 50 stratified samples each (250 total)
- Score on: correctness, helpfulness, code quality, appropriate confidence level
- Quarterly: external security audit by red team specialists
- Annotator calibration: monthly sync meeting, inter-rater reliability >0.8 Cohen's kappa

**Feedback Loop & CI/CD Integration:**
1. Every prompt/model change triggers offline eval suite (30 min runtime)
2. Gate: must match or exceed current production scores on all critical metrics
3. Shadow deployment: new model serves 5% traffic, compare metrics for 48 hours
4. If metrics meet thresholds: gradual rollout 5% → 25% → 50% → 100%
5. If regression detected (>3% drop on any key metric): automatic rollback, alert team
6. Monthly: analyze failure cases from production, add to eval suite (growing golden dataset)
7. Quarterly: retrain/update models incorporating insights from evaluation

**Regression Detection:**
- Real-time dashboards tracking all online metrics with 7-day rolling averages
- Statistical significance testing (not just eyeballing): chi-squared for acceptance rates
- Automated alert: any metric deviates >2 standard deviations from 14-day baseline
- Incident playbook: alert → root cause (model change? data drift? user behavior shift?) → mitigation`,
        keyPoints: [
          'Each capability (completion, chat, review, bug fix) needs distinct metrics because quality means different things for each',
          'Online metrics (acceptance rate, persistence) are the ground truth — offline evals approximate these',
          'Security evaluation is non-negotiable for code generation — vulnerable suggestions can be worse than no suggestions',
          'The feedback loop (eval → improve → re-eval → deploy) must be automated in CI/CD, not a manual quarterly process',
          'Human evaluation provides calibration for automated metrics but cannot scale — use it to validate your LLM-judge correlation',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Anthropic - Evaluating AI Systems', url: 'https://docs.anthropic.com/en/docs/build-with-claude/develop-tests', type: 'documentation' },
    { title: 'OpenAI Evals Framework (GitHub)', url: 'https://github.com/openai/evals', type: 'documentation' },
    { title: 'LMSYS Chatbot Arena Leaderboard', url: 'https://chat.lmsys.org/?leaderboard', type: 'article' },
    { title: 'Judging LLM-as-a-Judge (arXiv 2306.05685)', url: 'https://arxiv.org/abs/2306.05685', type: 'paper' },
    { title: 'FActScore: Fine-grained Atomic Evaluation of Factual Precision', url: 'https://arxiv.org/abs/2305.14251', type: 'paper' },
  ],
}
