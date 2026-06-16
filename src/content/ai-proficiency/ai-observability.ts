import { Topic } from '@/types/domain'

export const aiObservability: Topic = {
  slug: 'ai-observability',
  name: 'AI Observability',
  description: 'Monitor, trace, and evaluate LLM-powered systems in production with cost attribution, quality tracking, and drift detection',
  domainSlug: 'ai-proficiency',
  category: 'production',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['model-selection', 'llm-evaluation'],
  relatedTopics: ['ai-streaming-ux', 'agent-architecture'],
  tags: ['observability', 'monitoring', 'tracing', 'langfuse', 'langsmith', 'evaluation', 'cost-tracking', 'drift-detection'],
  learn: {
    sections: [
      {
        id: 'observability-foundations',
        title: 'Why AI Observability Differs from Traditional APM',
        type: 'text',
        content: {
          body: 'Traditional application monitoring tracks deterministic systems — given the same input, you expect the same output. LLM-powered systems are inherently non-deterministic: the same prompt can produce different outputs, quality degrades silently without errors, and failures are semantic (wrong meaning) rather than syntactic (HTTP 500). AI observability requires new primitives: token-level tracing, semantic quality scoring, cost attribution per feature, and drift detection on both inputs and outputs.',
          keyPoints: [
            'LLM failures are silent — the system returns HTTP 200 with confident-sounding but wrong answers. Traditional uptime metrics miss semantic degradation entirely.',
            'The three pillars of AI observability: Traces (follow a request through multi-step chains), Metrics (latency, tokens, cost, quality scores), and Evaluations (automated quality assessment on production traffic)',
            'Cost is a first-class observability dimension: unlike traditional APIs with flat per-request costs, LLM costs vary 100x between requests depending on token counts, model choice, and caching effectiveness',
            'Prompt-level attribution matters: you need to understand which prompts/features drive cost and quality — a single poorly-written system prompt can 10x your bill or tank quality',
          ],
          realWorld: 'Langfuse (open-source) and LangSmith (LangChain) emerged as purpose-built AI observability platforms because Datadog/New Relic lacked LLM-specific primitives. Braintrust focuses on evaluation-in-production. Anthropic Console provides native tracing for Claude API usage.',
        },
      },
      {
        id: 'token-usage-cost-tracking',
        title: 'Token Usage Tracking and Cost Attribution',
        type: 'text',
        content: {
          body: 'LLM costs scale with token consumption across input (prompt), output (completion), and cached tokens. Effective cost management requires granular attribution — knowing not just total spend but cost per feature, per user segment, per prompt template, and per model. This enables data-driven decisions about where to optimize: shorter prompts, cheaper models, caching strategies, or architectural changes.',
          keyPoints: [
            'Track tokens at every level: per-request (input/output/total), per-trace (multi-step chain total), per-feature (chat vs summarization vs code-gen), per-user-tier (free vs paid), and per-prompt-template',
            'Cost optimization levers: prompt caching (Anthropic prompt caching saves 90% on repeated prefixes), model routing (use Haiku for simple tasks, Opus for complex), output length constraints, and batching',
            'Budget alerting: set per-feature and per-user cost budgets with automated alerts — a single user in a loop can generate $1000+ in API costs within hours',
            'Unit economics tracking: cost-per-conversation, cost-per-successful-task, cost-per-user-session — these connect LLM spend to business value and justify or challenge the investment',
          ],
          realWorld: 'OpenAI and Anthropic both provide usage APIs for cost tracking. Helicone is an open-source proxy that adds cost tracking to any LLM API. Companies like Intercom report that AI cost-per-resolution is their key metric, tracking cost per successful customer interaction.',
        },
      },
      {
        id: 'tracing-multi-step-chains',
        title: 'Tracing Multi-Step Chains and Agent Workflows',
        type: 'text',
        content: {
          body: 'Modern LLM applications are rarely single API calls — they involve chains of steps: retrieval → prompt assembly → generation → tool calls → validation → response. Agent workflows add loops and branching. Distributed tracing adapted for AI systems captures the full execution graph, enabling you to identify which step caused a quality failure, where latency accumulates, and how tool calls impact the final output.',
          keyPoints: [
            'Trace structure: a trace represents a full user interaction; spans represent individual steps (LLM calls, retrieval, tool use). Spans carry: input, output, tokens, latency, model, and metadata',
            'Agent tracing adds complexity: loops (tool call → observe → decide → tool call), branching (parallel tool calls), and variable depth. Traces can have 50+ spans for complex agent tasks',
            'Key debugging patterns: filter traces by quality score to find failures, group by prompt template to compare versions, sort by latency to find bottlenecks, filter by error to find systematic issues',
            'Trace sampling in production: log 100% of traces for development, sample 10-20% in production to control storage costs, but always log 100% of errors and low-quality-score interactions',
          ],
          realWorld: 'Langfuse traces capture the full LangChain/LlamaIndex execution with automatic span detection. LangSmith provides a trace viewer showing each chain step with inputs/outputs. OpenTelemetry is being extended for LLM-specific span attributes (gen_ai.* semantic conventions).',
        },
      },
      {
        id: 'quality-monitoring-eval-in-prod',
        title: 'Quality Monitoring and Evaluation-in-Production',
        type: 'text',
        content: {
          body: 'The most insidious LLM failure mode is gradual quality degradation that goes undetected until users complain. Evaluation-in-production applies automated quality scoring to a sample of live traffic, detecting regressions within hours rather than weeks. This combines LLM-as-judge scoring, heuristic checks, and user feedback signals into a continuous quality signal.',
          keyPoints: [
            'LLM-as-judge: use a separate (often stronger) model to score production outputs on dimensions like relevance, accuracy, helpfulness, and safety — run asynchronously on 10-20% of traffic',
            'Heuristic quality signals: response length distribution (sudden changes indicate issues), tool call success rate, citation accuracy (if RAG), format compliance, and refusal rate',
            'User feedback integration: thumbs up/down, regeneration rate (implicit negative signal), conversation continuation (implicit positive), and explicit correction submissions',
            'Alert conditions: quality score dropping below baseline by >5%, refusal rate spiking, average response length changing >20%, or cost-per-quality-point increasing — combine multiple signals to reduce false alarms',
          ],
          realWorld: 'Braintrust runs eval pipelines on production traffic to detect quality regressions. Anthropic Console allows tagging and scoring production conversations. Companies like Notion and Cursor run nightly eval sweeps on sampled production traces to catch regressions before users notice.',
        },
      },
      {
        id: 'drift-detection-ab-testing',
        title: 'Drift Detection and A/B Testing Prompts',
        type: 'text',
        content: {
          body: 'LLM systems drift from two directions: input drift (user behavior changes) and model drift (provider model updates change behavior). Detecting drift early prevents quality degradation from compounding. A/B testing prompts applies statistical rigor to prompt changes, measuring not just average quality but impact on tail cases, specific user segments, and cost.',
          keyPoints: [
            'Input drift detection: monitor query length distribution, topic clusters (embed and cluster incoming queries weekly), language distribution, and complexity metrics — significant shifts indicate your prompts may need updating',
            'Model drift: when providers update models (even minor versions), behavior changes. Pin model versions where possible, run regression tests on version changes, and monitor quality scores around provider update announcements',
            'A/B testing prompts: randomly assign users to prompt variants, measure quality scores, latency, cost, and user satisfaction — require statistical significance (p < 0.05) before rolling out changes',
            'Prompt regression testing: maintain a golden set of input-output pairs that represent critical behaviors. Run this suite before and after any prompt change. Flag regressions even if average quality improves (protecting tail cases).',
          ],
          realWorld: 'Statsig and LaunchDarkly both support AI-specific A/B testing with LLM metrics. Anthropic model version updates (e.g., Claude 3.5 Sonnet to Claude 4 Sonnet) can change behavior — teams with good observability detect changes within hours. Prompt regression suites are standard practice at AI-native companies like Jasper and Copy.ai.',
        },
      },
    ],
  },
  visualize: {
    type: 'observability-dashboard-viz',
    description: 'Explore an AI observability dashboard showing traces, metrics, quality scores, and cost attribution across a production LLM system',
    controls: [
      {
        id: 'view-mode',
        type: 'select',
        label: 'Dashboard View',
        options: ['trace-explorer', 'metrics-overview', 'cost-attribution', 'quality-trends'],
        defaultValue: 'metrics-overview',
      },
      {
        id: 'time-range',
        type: 'select',
        label: 'Time Range',
        options: ['1h', '24h', '7d', '30d'],
        defaultValue: '24h',
      },
      {
        id: 'quality-threshold',
        type: 'slider',
        label: 'Quality Alert Threshold',
        min: 1,
        max: 5,
        defaultValue: 3,
      },
      {
        id: 'show-anomalies',
        type: 'toggle',
        label: 'Highlight Anomalies',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Healthy Production System',
        description: 'Normal operating conditions — stable quality, predictable costs, low error rate',
        config: { viewMode: 'metrics-overview', timeRange: '24h', qualityThreshold: 3, showAnomalies: false },
      },
      {
        name: 'Quality Regression Detected',
        description: 'Quality scores dropping after a prompt change — trace analysis shows increased hallucination',
        config: { viewMode: 'quality-trends', timeRange: '7d', qualityThreshold: 3, showAnomalies: true },
      },
      {
        name: 'Cost Spike Investigation',
        description: 'Unexpected cost increase — drill down to feature and user-level attribution',
        config: { viewMode: 'cost-attribution', timeRange: '24h', qualityThreshold: 3, showAnomalies: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-observability-stack',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'You are building an AI-powered customer support platform that handles 10K conversations/day across chat and email. The system uses: a router (classifies intent), a RAG pipeline (retrieves knowledge base articles), and an agent (multi-turn conversation with tool use for order lookups, refunds, etc.). Current pain points: you do not know why some conversations get escalated to humans, costs increased 40% last month with no clear cause, and a prompt change last week may have increased refusal rates but you are not sure. Design the complete observability stack.',
        requirements: [
          'Design the tracing schema that captures the full conversation lifecycle from intent classification through resolution or escalation',
          'Specify metrics to track at each level: system (latency, errors), business (resolution rate, cost per conversation), and quality (accuracy, helpfulness)',
          'Design the quality monitoring pipeline: what to evaluate, how often, what models to use as judges, and how to handle disagreements',
          'Create an alerting framework that detects the three current pain points (escalation causes, cost spikes, prompt regression) automatically',
          'Propose a cost attribution model that breaks down spend by: feature (router/RAG/agent), conversation complexity, user tier, and prompt template',
        ],
        hints: [
          'For escalation analysis: log the escalation reason and the full trace. Build a classifier that predicts escalation probability mid-conversation — this reveals which conversation patterns lead to failure.',
          'For cost attribution: tag every LLM call with feature_name, conversation_id, and user_tier. Aggregate at multiple levels. The 40% cost increase is likely caused by a specific feature or user segment.',
          'For prompt regression detection: compare refusal rate (responses containing "I cannot" or "I am unable") before and after the prompt change date, segmented by intent category.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'observability-incident-response',
        difficulty: 'intermediate',
        question: 'It is Monday morning. Your AI observability dashboard shows: (1) Average quality score dropped from 4.2 to 3.6 over the weekend, (2) Token usage per conversation increased 35%, (3) User thumbs-down rate doubled from 4% to 8%, (4) No deployments or prompt changes were made over the weekend, (5) Error rate (HTTP 5xx) is unchanged at 0.1%. Walk through your investigation process: what data would you look at first, what hypotheses would you form, how would you narrow down the root cause, and what immediate actions would you take?',
        rubric: [
          { dimension: 'Systematic Investigation', criteria: 'Starts with segmentation: which features/endpoints are affected? Is it all conversations or a specific type? Checks if the quality drop correlates with the token increase (longer responses being lower quality, or more complex queries arriving).' },
          { dimension: 'Hypothesis Generation', criteria: 'Forms multiple hypotheses: model provider made a silent update, upstream data source changed (RAG knowledge base), traffic pattern shifted (different user segment active on weekend), or a dependent service degraded (tool calls failing silently).' },
          { dimension: 'Data-Driven Narrowing', criteria: 'Uses trace analysis to compare high-quality vs low-quality conversations. Examines specific traces from before and after the degradation started. Checks if the token increase is in input (context/prompts got longer) or output (model being more verbose).' },
          { dimension: 'Immediate Actions', criteria: 'Proposes appropriate immediate actions without overreacting: pin model version if provider update suspected, increase evaluation sampling to 100% temporarily, check knowledge base for corruption, and alert the team while continuing investigation.' },
          { dimension: 'Prevention', criteria: 'Proposes preventive measures: model version pinning, automated regression tests on provider updates, knowledge base change detection, and weekend on-call alerting for quality metric degradation.' },
        ],
        referenceSolution: `**Initial Triage (first 30 minutes):**
1. Segment the quality drop by: feature (intent classification, RAG, agent), conversation topic, user segment, and time (when exactly did it start?)
2. Check if token increase correlates with quality drop — plot both metrics on the same timeline to see if they moved together
3. Look at sample traces: pull 10 low-quality-scored conversations from Sunday and compare with 10 high-quality ones from Friday
4. Check the model provider status page and release notes — did they push a model update over the weekend?

**Hypothesis Formation:**
- H1: Model provider silent update — behavior changed without version bump (most common cause of unexplained quality drops)
- H2: Knowledge base corruption — RAG retrieving wrong/outdated content, causing longer responses as the model tries to reconcile conflicting information
- H3: Traffic pattern shift — weekend users have different intents (more complex, less supported topics) causing lower quality on hard queries
- H4: Upstream service degradation — tool calls (order lookup, refund processing) failing silently, causing the agent to retry or hallucinate results
- H5: Context window overflow — if a system prompt or RAG context grew, the model may be hitting context limits and truncating important information

**Investigation Steps:**
1. Token analysis: separate input vs output tokens. If input grew → something changed in prompt/context assembly. If output grew → model is being more verbose (suggests model update)
2. RAG quality check: sample retrieved documents — are they relevant? Check if the knowledge base was updated over the weekend (even automated updates/syncs)
3. Tool call audit: check tool call success rates and response times. A degraded order lookup API returning errors could explain agent confusion
4. Model version check: verify the exact model version in production matches what was deployed. Check provider changelogs for the weekend timeframe
5. Traffic comparison: compare weekend query distribution (topic clusters) to weekday — are we seeing more out-of-scope queries?

**Root Cause Narrowing:**
Based on the combination of: quality drop + token increase + no deployment + no HTTP errors:
- Most likely: model provider update (explains both quality change and verbosity change simultaneously)
- Second most likely: knowledge base auto-update corrupted or added conflicting content (explains quality drop and longer context)
- Check: if quality drop is uniform across all features → model update. If concentrated in RAG-powered features → knowledge base issue.

**Immediate Actions:**
1. Increase eval sampling to 100% temporarily to get granular quality data (cost: ~$50/day at 10K conversations)
2. If model update confirmed: roll back to previous model version (if pinning is available) or adjust prompts to compensate
3. If knowledge base issue: identify and revert the problematic update, implement change review for knowledge base modifications
4. Alert the team with a summary and ETA for resolution
5. Consider temporarily routing critical conversations (high-value customers) to a known-good model version as a mitigation

**Prevention Measures:**
- Pin model versions explicitly in API calls (model: "claude-sonnet-4-20250514" not "claude-sonnet-4-latest")
- Implement a canary evaluation: before any model version is adopted, run the golden evaluation set against it
- Knowledge base change detection: any update triggers an automated quality check comparing before/after retrieval results
- Weekend alerting: quality score threshold alert fires within 2 hours of sustained degradation, not just on next business day
- Maintain a model behavior changelog: log any observed behavior changes with dates for future correlation`,
        keyPoints: [
          'AI quality degradation with no deployment is almost always caused by: model provider updates, upstream data changes, or traffic pattern shifts — not bugs in your own code',
          'Segment first, investigate second: breaking metrics by feature, time, and user segment immediately narrows the search space',
          'Token usage changes are a powerful diagnostic signal: input token increase means context/prompt changed, output token increase means model behavior changed',
          'Model version pinning is the single most important preventive measure — "latest" model references are a ticking time bomb in production',
          'Silent failures (HTTP 200 with bad content) are the hardest to detect and require automated quality evaluation, not just error monitoring',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Langfuse: Open-Source LLM Observability', url: 'https://langfuse.com/docs', type: 'documentation' },
    { title: 'LangSmith: LLM Application Observability (LangChain)', url: 'https://docs.smith.langchain.com/', type: 'documentation' },
    { title: 'Braintrust: AI Product Evaluation Platform', url: 'https://www.braintrust.dev/docs', type: 'documentation' },
    { title: 'OpenTelemetry Semantic Conventions for GenAI', url: 'https://opentelemetry.io/docs/specs/semconv/gen-ai/', type: 'documentation' },
    { title: 'Hamel Husain: Your AI Product Needs Evals', url: 'https://hamel.dev/blog/posts/evals/', type: 'article' },
  ],
}
