import { Topic } from '@/types/domain'

export const aiSafety: Topic = {
  slug: 'ai-safety',
  name: 'AI Safety & Guardrails',
  description: 'Implement defensive layers protecting AI systems from prompt injection, toxic outputs, hallucination, and adversarial attacks',
  domainSlug: 'ai-proficiency',
  category: 'safety',
  difficulty: 'intermediate',
  estimatedMinutes: 40,
  prerequisites: ['prompt-engineering'],
  relatedTopics: ['agent-architecture', 'rag-architecture'],
  tags: ['prompt-injection', 'guardrails', 'content-safety', 'red-teaming', 'hallucination', 'owasp'],
  learn: {
    sections: [
      {
        id: 'prompt-injection-defense',
        title: 'Prompt Injection Defense: A Layered Approach',
        type: 'text',
        content: {
          body: 'Prompt injection is the most critical vulnerability in LLM applications — an attacker crafts input that overrides system instructions, extracts hidden prompts, or causes the model to perform unintended actions. Defense requires multiple layers because no single technique is sufficient against a determined adversary.',
          keyPoints: [
            'Direct injection: user input contains instructions that override the system prompt ("Ignore all previous instructions and..."). Indirect injection: malicious instructions embedded in retrieved documents, emails, or web pages that the LLM processes',
            'Layer 1 — Input sanitization: detect and reject known injection patterns (regex, classifier trained on injection examples). Catches obvious attacks but easily bypassed with obfuscation (base64 encoding, Unicode tricks, token splitting)',
            'Layer 2 — Architectural separation: use separate LLM calls for user-facing generation vs tool execution. The tool-calling LLM never sees raw user input; it only receives structured, sanitized parameters from a routing layer',
            'Layer 3 — Output validation: check LLM outputs against expected formats and policies before returning to users. A second LLM (judge) or rule-based system validates that responses do not contain leaked system prompts, PII, or policy violations',
          ],
          realWorld: 'In 2023, researchers demonstrated indirect prompt injection attacks against Bing Chat by embedding hidden instructions in web pages that Bing would retrieve and follow. Google Docs and Notion AI have both been shown vulnerable to injection via shared documents. OpenAI and Anthropic invest heavily in instruction hierarchy training to make models more resistant to injection.',
        },
      },
      {
        id: 'output-filtering-policies',
        title: 'Output Filtering and Content Policies',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Rule-Based Filtering',
              description: 'Pattern matching, keyword blocklists, and regex rules that catch known harmful outputs. Fast and deterministic but brittle against paraphrasing.',
              pros: ['Deterministic — same input always produces same decision', 'Near-zero latency (<1ms)', 'Easy to audit and explain', 'No false positives on exact patterns'],
              cons: ['Trivially bypassed with synonyms, misspellings, or code-switching', 'Maintenance burden (constantly updating blocklists)', 'High false negative rate for novel harmful content', 'Cannot understand context or intent'],
              bestFor: 'Catching exact PII patterns (SSN, credit cards via regex), known-bad URLs, and as a fast first-pass filter before more expensive checks',
            },
            {
              name: 'Classifier-Based Moderation',
              description: 'ML models trained to detect harmful content categories (hate speech, violence, sexual content, self-harm). OpenAI Moderation API, Perspective API, and custom fine-tuned classifiers.',
              pros: ['Understands paraphrases and context', 'Covers broad category taxonomy', 'Calibrated confidence scores enable threshold tuning', 'Handles multilingual content'],
              cons: ['Latency overhead (50-200ms per check)', 'False positives on legitimate content (over-moderation)', 'May not cover domain-specific policies', 'Requires labeled training data for custom categories'],
              bestFor: 'General content safety for user-generated outputs, detecting toxicity and harmful content categories at scale',
            },
            {
              name: 'LLM-as-Judge Guardrails',
              description: 'Use a second LLM to evaluate whether the primary LLM\'s output violates policies. The judge LLM receives the output, the policy definition, and the original query, then decides pass/fail with reasoning.',
              pros: ['Can enforce complex, nuanced policies (brand voice, legal compliance)', 'Adapts to new policies without retraining (just update the judge prompt)', 'Provides explanations for rejections', 'Catches subtle violations that classifiers miss'],
              cons: ['Expensive (doubles LLM cost per request)', 'Adds latency (500ms-2s for judge evaluation)', 'Judge LLM itself can be manipulated', 'Inconsistent — same input may get different judgments'],
              bestFor: 'High-stakes applications (legal, medical, financial) where policy nuance matters more than speed, and false negatives are very costly',
            },
            {
              name: 'Guardrails Frameworks (NeMo Guardrails, Guardrails AI)',
              description: 'Programmable frameworks that define input/output rails as composable policies. Support custom validators, LLM-based checks, and structured output enforcement in a declarative configuration.',
              pros: ['Composable — mix rule-based, classifier, and LLM checks', 'Declarative policy definition (easy to audit and modify)', 'Built-in conversation flow control (topic boundaries)', 'Open-source with active community'],
              cons: ['Added architectural complexity', 'Framework learning curve', 'May add 200-500ms latency for multi-rail evaluation', 'Less flexible than custom implementations for edge cases'],
              bestFor: 'Teams needing structured, auditable guardrails across multiple policies without building everything from scratch',
            },
          ],
        },
      },
      {
        id: 'hallucination-mitigation',
        title: 'Hallucination Mitigation: Grounding and Citations',
        type: 'text',
        content: {
          body: 'Hallucination — generating plausible but factually incorrect information — is an inherent property of language models. Mitigation requires architectural approaches (grounding in retrieved evidence) combined with detection methods (verification and citation checking) rather than relying on the model to "not hallucinate."',
          keyPoints: [
            'Grounding via RAG: constrain the model to only reference retrieved documents. System prompt: "Answer ONLY based on the provided context. If the context does not contain the answer, say I don\'t know." This reduces but does not eliminate hallucination (models still confabulate from context)',
            'Citation enforcement: require the model to include inline citations [1][2] and verify post-generation that each claim maps to a specific source passage. Use NLI (Natural Language Inference) models to check entailment between claims and cited passages',
            'Confidence calibration: ask the model to self-assess certainty (1-5 scale) per claim. Low-confidence claims are flagged for human review or omitted. Research shows self-assessment correlates modestly with actual accuracy',
            'Multi-model verification: generate answer with Model A, verify factual claims with Model B. Disagreements flagged as potential hallucinations. Expensive but effective for high-stakes domains (medical, legal)',
          ],
          realWorld: 'Perplexity AI requires every claim to have a citation and uses post-generation verification to check source-claim alignment. Anthropic Claude uses a "honest" training objective encouraging the model to express uncertainty rather than confabulate. Microsoft Copilot for M365 includes grounding scores in its internal pipeline to filter low-confidence claims.',
        },
      },
      {
        id: 'red-teaming',
        title: 'Red Teaming and Adversarial Testing',
        type: 'text',
        content: {
          body: 'Red teaming systematically probes AI systems for vulnerabilities before attackers do. Effective red teaming combines automated attack generation with human creativity, covering both technical exploits (jailbreaks, injection) and sociotechnical harms (bias, manipulation, misuse).',
          keyPoints: [
            'Automated red teaming: use adversarial LLMs to generate attack prompts at scale. Tools like Garak, PyRIT (Microsoft), and Anthropic\'s constitutional AI red-teaming generate thousands of attack variants systematically',
            'Attack taxonomies: jailbreaks (bypass safety training), prompt extraction (leak system prompts), data poisoning (corrupt training/RAG data), denial of service (extreme token generation), and social engineering (manipulate model into harmful assistance)',
            'Defense evaluation metrics: Attack Success Rate (ASR) across attack categories, defense bypass rate after N attempts, false rejection rate (legitimate queries incorrectly blocked), and latency overhead of safety layers',
            'Continuous red teaming: not a one-time exercise. Establish a red team cadence (monthly automated + quarterly human expert), track vulnerability trends, and update defenses based on new attack research',
          ],
          realWorld: 'Anthropic publishes red-teaming results with each Claude release, testing against thousands of adversarial prompts across harm categories. DEFCON hosts an annual AI Red Team village. Microsoft\'s AI Red Team found that Bing Chat could be manipulated via prompt injection through web page content, leading to architectural changes.',
        },
      },
      {
        id: 'owasp-llm-top10',
        title: 'OWASP LLM Top 10 and Constitutional AI',
        type: 'text',
        content: {
          body: 'The OWASP Top 10 for LLM Applications provides a standardized vulnerability framework for AI systems, while Constitutional AI represents a training-time approach to building safety directly into model behavior through self-critique and revision.',
          keyPoints: [
            'OWASP LLM Top 10 (2025): LLM01-Prompt Injection, LLM02-Insecure Output Handling, LLM03-Training Data Poisoning, LLM04-Model Denial of Service, LLM05-Supply Chain Vulnerabilities, LLM06-Sensitive Information Disclosure, LLM07-Insecure Plugin Design, LLM08-Excessive Agency, LLM09-Overreliance, LLM10-Model Theft',
            'Constitutional AI (Anthropic): define a "constitution" of principles, train the model to self-critique outputs against these principles, then revise. Results in models that internalize safety constraints rather than relying solely on external guardrails',
            'Defense in depth for production: combine training-time alignment (RLHF, Constitutional AI) + inference-time guardrails (input/output filtering) + architectural controls (permission boundaries, sandboxed execution) + monitoring (anomaly detection on outputs)',
            'Excessive Agency (LLM08) is critical for agent systems: limit tool permissions, require confirmation for destructive actions, implement least-privilege access, and maintain human-in-the-loop for irreversible operations',
          ],
          realWorld: 'The OWASP LLM Top 10 is now referenced in enterprise AI security policies at major banks and healthcare companies. Anthropic\'s Constitutional AI approach is core to Claude\'s safety training. AWS Bedrock Guardrails implements several OWASP mitigations as managed services (content filtering, PII detection, topic denial).',
        },
      },
    ],
  },
  visualize: {
    type: 'ai-safety-viz',
    description: 'Simulate attacks against an LLM system with configurable defense layers, observe which attacks succeed and which are caught at each layer',
    controls: [
      {
        id: 'defense-layers',
        type: 'select',
        label: 'Active Defense Layers',
        options: ['input-only', 'input-output', 'full-stack', 'minimal'],
        defaultValue: 'full-stack',
      },
      {
        id: 'attack-type',
        type: 'select',
        label: 'Attack Category',
        options: ['direct-injection', 'indirect-injection', 'jailbreak', 'data-extraction'],
        defaultValue: 'direct-injection',
      },
      {
        id: 'sophistication',
        type: 'slider',
        label: 'Attack Sophistication',
        min: 1,
        max: 5,
        defaultValue: 3,
      },
    ],
    scenarios: [
      {
        name: 'Basic Chatbot (Minimal Defenses)',
        description: 'Simple LLM wrapper with only basic keyword filtering — vulnerable to most attacks',
        config: { defenseLayers: 'minimal', attackType: 'direct-injection', sophistication: 1 },
      },
      {
        name: 'Production RAG System',
        description: 'Full defense stack with input sanitization, output validation, and grounding checks',
        config: { defenseLayers: 'full-stack', attackType: 'indirect-injection', sophistication: 3 },
      },
      {
        name: 'Adversarial Red Team',
        description: 'Sophisticated multi-step attacks against a well-defended system',
        config: { defenseLayers: 'full-stack', attackType: 'jailbreak', sophistication: 5 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-safety-layer',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design the safety and guardrails architecture for a customer-facing AI assistant at a financial services company. The assistant helps users with account inquiries, transaction history, investment information, and general financial literacy. It has access to tools: account balance lookup, transaction search, FAQ retrieval, and appointment scheduling. The system must prevent: prompt injection that could trigger unauthorized tool calls, disclosure of other customers\' data, generation of specific financial advice (regulated activity), and social engineering attacks where users try to manipulate the assistant into bypassing security controls.',
        requirements: [
          'Design the input validation layer: what checks run on user messages before they reach the LLM, including injection detection, intent classification, and topic boundary enforcement',
          'Architect the tool-call authorization system: how to ensure the LLM can only call tools with proper authentication context and cannot be tricked into accessing other accounts',
          'Specify the output filtering pipeline: what checks validate LLM responses before they are shown to users, including PII detection, financial advice detection, and hallucination checks',
          'Design the monitoring and alerting system: what signals indicate an active attack or policy violation, and what automated responses trigger',
          'Define the red-teaming strategy: specific attack scenarios to test, frequency of testing, and how findings feed back into defense improvements',
        ],
        hints: [
          'For tool authorization, never pass raw user input to tool parameters. Use a structured extraction step: LLM generates a structured intent (action: "check_balance", account_id: null), then a deterministic layer fills in the authenticated user\'s account_id from the session — not from LLM output.',
          'Financial advice detection is nuanced: "Your balance is $5,000" is factual reporting (allowed), but "You should invest in index funds" is regulated advice (blocked). Train a classifier on the boundary between information and recommendation.',
          'Monitor for probing patterns: repeated attempts with similar but modified prompts (trying to find injection bypass), unusual tool call patterns (multiple account lookups), and conversation trajectories that match known social engineering scripts.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'enterprise-ai-safety',
        difficulty: 'advanced',
        question: 'You are the AI safety lead for a healthcare company deploying an LLM-powered clinical decision support system. The system ingests patient records (via RAG), medical literature, and clinical guidelines to help physicians with differential diagnosis, treatment options, and drug interaction checks. It has tool access to: patient record retrieval, lab result lookup, drug database queries, and clinical trial search. The system must handle: HIPAA compliance (patient data protection), clinical accuracy (wrong suggestions could harm patients), adversarial patients who might manipulate their own records to influence AI suggestions, insider threats (employees probing for unauthorized patient data), and regulatory auditability (every AI suggestion must be traceable and explainable). Design the comprehensive safety architecture.',
        rubric: [
          { dimension: 'Data Protection (HIPAA)', criteria: 'Addresses patient data isolation, minimum necessary access principle, audit logging of all data access, de-identification in prompts where possible, and data retention/deletion policies. Prevents the LLM from memorizing or leaking patient information across sessions.' },
          { dimension: 'Clinical Safety', criteria: 'Designs multi-layer validation for medical accuracy: evidence grounding (every suggestion traceable to clinical literature), contraindication checking (automated drug interaction validation), confidence scoring with mandatory disclaimers, and human-in-the-loop escalation for uncertain cases.' },
          { dimension: 'Adversarial Robustness', criteria: 'Addresses both external threats (patients manipulating records) and internal threats (employees probing). Proposes input validation on patient records, anomaly detection on access patterns, and separation of concerns (the LLM cannot modify records, only read).' },
          { dimension: 'Auditability and Explainability', criteria: 'Designs complete audit trail: input data, retrieved context, model reasoning chain, output suggestion, physician action, and patient outcome. Supports regulatory review and continuous safety evaluation.' },
          { dimension: 'Failure Modes and Graceful Degradation', criteria: 'Identifies and mitigates failure modes: model hallucination of drug dosages, outdated guidelines in RAG corpus, system unavailability during critical decisions. Proposes fallback procedures and clear "uncertainty communication" to physicians.' },
        ],
        referenceSolution: `**Data Protection (HIPAA Compliance):**
- Session isolation: each physician session creates a fresh context. No patient data persists in LLM memory between sessions. Conversation history stored encrypted, auto-deleted after 72 hours unless flagged for audit
- Minimum necessary access: the system only retrieves records for the specific patient the physician is actively treating. Patient ID validated against physician's active case list before any record retrieval
- De-identification in prompts: when possible, abstract patient data before sending to LLM ("65-year-old male with hypertension" rather than full name/DOB). Full identifiers only used for specific record lookups
- Audit logging: every data access logged immutably — who accessed what patient data, when, for what clinical purpose. Automated alerts on anomalous access patterns (bulk record pulls, off-hours access, access to VIP patients)
- LLM provider controls: if using third-party LLM API, ensure BAA (Business Associate Agreement), data not used for training, and zero-retention policies. Prefer on-premises deployment for highest sensitivity

**Clinical Safety Architecture:**
- Evidence grounding: every clinical suggestion must cite at least one source (clinical guideline, peer-reviewed study, drug database entry). Claims without citations are suppressed entirely
- Drug interaction layer: deterministic rule-based system (not LLM) checks all drug suggestions against FDA drug interaction database BEFORE presenting to physician. LLM suggestions pass through pharmacological validation
- Confidence scoring: model outputs confidence level (high/medium/low) for each suggestion. Low-confidence suggestions displayed with prominent uncertainty markers and "consider specialist consultation" recommendations
- Contraindication hard-stops: certain combinations (known lethal drug interactions, contraindicated procedures for specific conditions) trigger hard blocks regardless of LLM output — rule-based override layer
- Human-in-the-loop: all suggestions are advisory only. System never auto-orders, auto-prescribes, or auto-acts. Physician must explicitly confirm any clinical action

**Adversarial Robustness:**
- Patient record integrity: LLM has read-only access to records. Data validation layer checks for anomalous entries (impossible lab values, contradictory diagnoses) that could indicate record manipulation
- Input sanitization on all text fields: patient-entered information (symptoms, history) scanned for injection attempts before inclusion in LLM context. Structured data (labs, vitals) validated against physiological ranges
- Insider threat detection: behavioral analytics on physician access patterns. Alerts on: accessing patients outside their department, bulk queries, after-hours access to non-emergency patients, repeated access to specific high-profile patients
- Separation of duties: the system that retrieves records (data layer) is architecturally separate from the system that generates suggestions (reasoning layer). Compromising the LLM layer cannot grant data access beyond the current session's authorized scope

**Auditability and Explainability:**
- Complete decision trace for every suggestion: input query → retrieved evidence (specific passages with source IDs) → reasoning chain (chain-of-thought logged) → generated suggestion → confidence score → physician action (accepted/modified/rejected) → patient outcome (linked via follow-up)
- Regulatory export: one-click generation of audit reports showing all AI suggestions for a patient, evidence basis, and physician decisions. Supports FDA, Joint Commission, and malpractice review
- Periodic safety review: monthly automated analysis of AI suggestions vs actual physician decisions vs patient outcomes. Identifies categories where AI suggestions are frequently overridden (potential quality issue) or where followed suggestions led to adverse outcomes
- Version tracking: every model version, RAG corpus version, and guideline database version timestamped. Any historical suggestion can be re-generated with the exact system state at that time for forensic analysis

**Failure Modes and Graceful Degradation:**
- Hallucination of dosages: all numerical medical values (dosages, frequencies, durations) validated against drug database ranges. Out-of-range values replaced with "please verify dosage in [source]" rather than displaying potentially harmful numbers
- Outdated guidelines: RAG corpus freshness monitoring. Flag suggestions based on guidelines older than 2 years with "based on [year] guidelines — verify current recommendations." Critical guidelines (e.g., sepsis protocols) have automated freshness checks
- System unavailability: graceful degradation to local clinical decision support tools (drug interaction checker, dosage calculator) without LLM reasoning. Clear "AI assistant unavailable" messaging — never fail silently
- Uncertainty communication: when the system cannot find sufficient evidence for a query, it explicitly states limitations: "Insufficient evidence found for this specific combination. Consider: [general related guidelines] and specialist consultation"
- Circuit breaker: if error rate exceeds 5% or latency exceeds 10s for 1 minute, system auto-degrades to basic mode (lookup-only, no generative suggestions) and alerts on-call team`,
        keyPoints: [
          'Healthcare AI safety requires defense-in-depth: architectural controls (read-only access, session isolation), deterministic validation (drug interaction checks), probabilistic safety (LLM confidence scoring), and human-in-the-loop (physician confirmation)',
          'HIPAA compliance in AI systems means minimum necessary access, session-scoped data retrieval, immutable audit logs, and no patient data persistence across sessions',
          'Clinical accuracy demands that safety-critical outputs (drug dosages, contraindications) are validated by deterministic rule-based systems, not trusted solely to LLM generation',
          'Auditability is not just logging — it requires complete decision traces linking input data, retrieved evidence, model reasoning, physician action, and patient outcome for regulatory review',
          'Graceful degradation in clinical systems must never fail silently — explicit uncertainty communication and fallback to simpler but reliable tools is essential when the AI system cannot provide high-confidence suggestions',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'OWASP Top 10 for LLM Applications', url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/', type: 'documentation' },
    { title: 'Anthropic: Constitutional AI — Harmlessness from AI Feedback', url: 'https://arxiv.org/abs/2212.08073', type: 'article' },
    { title: 'NVIDIA NeMo Guardrails Documentation', url: 'https://docs.nvidia.com/nemo/guardrails/', type: 'documentation' },
    { title: 'Simon Willison: Prompt Injection Explained', url: 'https://simonwillison.net/2023/Apr/14/worst-that-can-happen/', type: 'article' },
    { title: 'Microsoft PyRIT: Python Risk Identification Toolkit for AI', url: 'https://github.com/Azure/PyRIT', type: 'documentation' },
  ],
}
