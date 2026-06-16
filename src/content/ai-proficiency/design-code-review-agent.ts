import { Topic } from '@/types/domain'

export const designCodeReviewAgent: Topic = {
  slug: 'design-code-review-agent',
  name: 'Design: Code Review Agent',
  description: 'System design for an AI code review agent with multi-file context, diff understanding, tool use, and safety guardrails',
  domainSlug: 'ai-proficiency',
  category: 'system-design',
  difficulty: 'advanced',
  estimatedMinutes: 50,
  prerequisites: ['agent-architecture', 'prompt-engineering', 'rag-architecture'],
  relatedTopics: ['agent-architecture', 'llm-evaluation', 'ai-safety', 'agent-memory'],
  tags: ['system-design', 'code-review', 'agents', 'developer-tools', 'safety', 'production'],
  learn: {
    sections: [
      {
        id: 'multi-file-context',
        title: 'Multi-File Context Gathering',
        type: 'text',
        content: {
          body: 'Code review requires understanding changes in the context of the entire codebase — a 10-line diff might be trivial in isolation but introduce a subtle bug when you understand how the modified function is called from 15 other files. The agent must intelligently gather relevant context without overwhelming its context window with the entire repository.',
          keyPoints: [
            'Context hierarchy: (1) the diff itself, (2) full files containing changes, (3) files that import/call modified code, (4) test files for changed modules, (5) relevant documentation/config',
            'Dependency graph traversal: parse imports/requires to find upstream consumers and downstream dependencies of changed code — limit to 2-hop radius to avoid context explosion',
            'Smart context selection: use the diff to determine which context is relevant — if a function signature changed, gather all callers; if only the body changed, the function contract still holds',
            'Context budget: with 128K-200K token models, budget ~30% for diff, ~40% for surrounding context, ~20% for tool outputs, ~10% for system prompt and instructions',
            'Repository indexing: pre-compute a code graph (symbols, references, inheritance) at index time so the agent can query "who calls this function?" without scanning the entire repo each review',
          ],
          realWorld: 'CodeRabbit builds a dependency graph and retrieves only relevant context for each changed file. GitHub Copilot code review uses repository-wide semantic search to understand how changes affect the broader codebase. Graphite\'s AI reviewer indexes the repo into a code graph for fast context lookup.',
        },
      },
      {
        id: 'diff-understanding',
        title: 'Diff Understanding and Change Semantics',
        type: 'text',
        content: {
          body: 'Understanding a diff is more than parsing green/red lines — the agent must comprehend the semantic intent of the change: is this a refactor (behavior-preserving), a bug fix (changing behavior to correct it), a new feature (adding behavior), or a performance optimization (same behavior, different implementation)? This understanding determines what to look for in the review.',
          keyPoints: [
            'Diff parsing: unified diff format gives line-level changes, but semantic understanding requires mapping to AST-level changes (function added, parameter changed, condition modified)',
            'Change classification: categorize each hunk as refactor/feature/fix/config/test — different categories warrant different review focus (refactors: check behavior preservation; features: check edge cases; fixes: verify the bug is actually fixed)',
            'Inter-hunk relationships: changes across multiple files often form a logical unit — the agent must understand that adding a function in file A, calling it in file B, and testing it in file C are one coherent change',
            'Deletion analysis: removed code needs as much attention as added code — was a necessary check removed? Was dead code properly cleaned up? Are there other callers of the deleted function?',
            'Commit message correlation: compare the stated intent (commit message/PR description) with the actual changes — flag discrepancies where the change does more or less than described',
          ],
          realWorld: 'CodeRabbit generates a "walkthrough" summarizing each change at the semantic level before reviewing. Sourcegraph Cody uses structural search to understand how diffs relate to the broader codebase semantics. Linear uses AI to auto-categorize commits as features, fixes, or chores.',
        },
      },
      {
        id: 'tool-use-linting-testing',
        title: 'Tool Use: Linting, Testing, and Static Analysis',
        type: 'text',
        content: {
          body: 'The most valuable code review agents do not just read code — they execute tools to verify claims and catch issues that pure inspection misses. Running linters, type checkers, tests, and security scanners transforms the agent from an opinion-giver into an evidence-based reviewer.',
          keyPoints: [
            'Tool repertoire: linter (ESLint, Pylint, Clippy), type checker (TypeScript, mypy), test runner (pytest, jest), security scanner (Semgrep, CodeQL), dependency checker (npm audit, pip-audit)',
            'Selective execution: only run tools relevant to the change — if only .py files changed, do not run ESLint; if no dependency files changed, skip audit. This reduces CI time and noise',
            'Tool output interpretation: the agent must parse tool output, correlate warnings/errors with specific lines in the diff, and determine which findings are relevant (not pre-existing)',
            'Test generation: when the diff adds untested code paths, the agent can suggest (or generate) test cases covering the new logic — this is higher-value than just flagging "needs tests"',
            'Sandboxing: tool execution must be sandboxed (containers, VMs) — never run untrusted code from a PR on the review infrastructure without isolation',
          ],
          realWorld: 'GitHub Actions integration allows code review bots to trigger CI and report results inline. CodeRabbit runs custom linting rules and reports findings as PR comments. Amazon CodeGuru runs concurrency and security analysis tools and surfaces findings in pull requests.',
        },
      },
      {
        id: 'suggestion-quality',
        title: 'Suggestion Quality and Actionability',
        type: 'text',
        content: {
          body: 'The difference between a helpful code review agent and an annoying one is suggestion quality. Developers ignore agents that produce false positives, nitpick style that linters should catch, or give vague advice. Every suggestion must be specific, actionable, correctly-prioritized, and ideally include a concrete fix.',
          keyPoints: [
            'Suggestion hierarchy: Critical (bugs, security issues, data loss) > Important (performance, maintainability) > Suggestion (style, naming) > Nitpick (formatting) — configure which levels to show',
            'False positive management: track which suggestions are dismissed — high dismiss rates for a category indicate the agent should suppress those; learn from developer feedback',
            'Actionable format: every suggestion should include: (1) what is wrong, (2) why it matters, (3) how to fix it (ideally a code snippet). "This might have a race condition" is bad; "Lock X before accessing Y — here is the fix:" is good',
            'Confidence calibration: the agent should express uncertainty — "I am not sure if this is intentional, but..." for ambiguous cases vs. "This will crash when X is null" for clear bugs',
            'Deduplication: if the same pattern appears in 10 places, comment once with "this pattern appears in N locations" rather than spamming 10 identical comments',
          ],
          realWorld: 'CodeRabbit lets teams configure review strictness levels and suppress categories. Graphite AI labels suggestions as "blocking" vs "non-blocking". GitHub Copilot code review provides inline code suggestions that can be applied with one click. Teams report 70% suggestion acceptance rates when quality is well-calibrated.',
        },
      },
      {
        id: 'safety-guardrails',
        title: 'Safety: Never Auto-Merge and Evaluation',
        type: 'text',
        content: {
          body: 'A code review agent must never become a rubber stamp or an unsupervised gatekeeper. The core safety principle: AI can approve, suggest, and inform — but a human must make the final merge decision. Beyond this, the agent itself needs evaluation to ensure its reviews are accurate and useful over time.',
          keyPoints: [
            'Never auto-merge: even if the agent finds zero issues, a human reviewer must approve. The agent\'s role is to accelerate human review, not replace it — it catches the easy stuff so humans focus on architectural and logic issues',
            'Never auto-reject: blocking a PR without human oversight can halt development. Flag critical issues prominently but let humans decide whether to block',
            'Evaluation metrics: precision (% of suggestions that are valid), recall (% of real issues caught), developer satisfaction (survey), review cycle time reduction, false positive rate per category',
            'Regression testing: maintain a corpus of "known bad" PRs (with known bugs) — run the agent against them regularly to verify it catches critical issues. Also test against "known good" PRs to verify low false positive rate',
            'Audit trail: log every review, suggestion, and developer response — this data trains the next version and provides accountability if the agent misses a critical bug',
          ],
          realWorld: 'No major code review AI tool auto-merges PRs. CodeRabbit and GitHub Copilot both position as "assistive" — they add comments but never approve/reject without human action. Companies that tried auto-approving "trivial" PRs found that 2-3% contained subtle bugs that caused production incidents.',
        },
      },
    ],
  },
  visualize: {
    type: 'agent-workflow-diagram',
    description: 'Trace a code review agent processing a pull request — from context gathering through analysis, tool execution, and suggestion generation',
    controls: [
      {
        id: 'pr-complexity',
        type: 'select',
        label: 'PR Complexity',
        options: ['small-single-file', 'medium-multi-file', 'large-cross-module', 'refactor-rename'],
        defaultValue: 'medium-multi-file',
      },
      {
        id: 'agent-capability',
        type: 'select',
        label: 'Agent Capabilities',
        options: ['read-only', 'with-linting', 'with-testing', 'full-toolset'],
        defaultValue: 'full-toolset',
      },
      {
        id: 'show-context-budget',
        type: 'toggle',
        label: 'Show Context Token Budget',
        defaultValue: true,
      },
      {
        id: 'show-tool-calls',
        type: 'toggle',
        label: 'Show Tool Invocations',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Bug-Fixing PR',
        description: 'Small PR fixing a null pointer exception — agent verifies the fix is complete and tests cover the edge case',
        config: { prComplexity: 'small-single-file', agentCapability: 'with-testing', showContextBudget: true, showToolCalls: true },
      },
      {
        name: 'Feature Addition',
        description: 'Multi-file feature adding a new API endpoint — agent checks consistency, error handling, and test coverage',
        config: { prComplexity: 'medium-multi-file', agentCapability: 'full-toolset', showContextBudget: true, showToolCalls: true },
      },
      {
        name: 'Large Refactor',
        description: 'Cross-module rename and restructure — agent must verify behavior preservation across many files',
        config: { prComplexity: 'large-cross-module', agentCapability: 'with-linting', showContextBudget: true, showToolCalls: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-code-review-system',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design a code review agent for a large monorepo (500+ engineers, 10K+ files, 200+ PRs/day) that handles Python, TypeScript, and Go. The agent must: provide high-quality suggestions with low false positive rates (<10%), integrate with the existing CI/CD pipeline (GitHub Actions), respect code ownership (CODEOWNERS), and learn from developer feedback over time. The company has strict security requirements — the agent must never expose code to external services and must run entirely within the company VPC. Design the complete system including: architecture, context gathering, review logic, feedback loop, and deployment strategy.',
        requirements: [
          'Design the context gathering strategy for a monorepo — how to efficiently find relevant context without indexing the entire repo on every PR',
          'Define the review pipeline stages: what checks happen in what order, and how tool outputs feed into the LLM review',
          'Implement the feedback loop: how developer accept/dismiss signals improve future reviews',
          'Address the security constraint: self-hosted LLM selection, data isolation, and audit logging',
          'Design the CODEOWNERS integration: different review standards for different teams/modules',
          'Specify evaluation metrics and a process for measuring agent quality over time',
        ],
        hints: [
          'For a 500-engineer monorepo, pre-compute a code graph (updated on each merge to main) with symbols, references, and ownership. On each PR, traverse this graph from changed files to find relevant context in <100ms.',
          'Self-hosted LLM options for enterprise: Llama 3 70B (quality), CodeLlama 34B (code-specialized), or fine-tuned models. Run on GPU instances within VPC with no external API calls.',
          'Feedback loop: store every suggestion + developer response in a vector DB. Before making a suggestion, check if similar suggestions were previously dismissed for this codebase — if dismiss rate > 50%, suppress.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'code-review-agent-assessment',
        difficulty: 'advanced',
        question: 'You are building a code review agent product (like CodeRabbit) that will serve thousands of different repositories across different companies. Design the multi-tenant architecture that: (1) handles 10K+ PRs/day across all tenants, (2) supports custom review rules per repository, (3) learns per-repository patterns (each team has different standards), (4) maintains strict data isolation between tenants (no cross-contamination of code), (5) handles the "cold start" problem for new repositories, and (6) provides transparent pricing tied to usage. Additionally, discuss how you would evaluate your agent against human reviewers to prove value to potential customers.',
        rubric: [
          { dimension: 'Multi-Tenant Architecture', criteria: 'Designs proper data isolation: separate embedding stores per tenant, tenant-scoped model contexts, no shared fine-tuning across tenants. Addresses the scale challenge of 10K PRs/day with queuing and autoscaling.' },
          { dimension: 'Customization Framework', criteria: 'Provides a flexible rules system: per-repo configuration (severity levels, suppressed categories, custom patterns), team-specific review standards from CODEOWNERS, and learnable preferences from feedback history.' },
          { dimension: 'Per-Repo Learning', criteria: 'Designs a feedback loop that adapts to each repository: tracks accept/dismiss rates per suggestion category, learns codebase conventions (naming, patterns, architecture), and improves over time without cross-tenant data leakage.' },
          { dimension: 'Cold Start Solution', criteria: 'Addresses new repositories: analyze existing code patterns, import linting configs, run on historical PRs (with known human feedback) to bootstrap, and progressively increase suggestion confidence as the system learns.' },
          { dimension: 'Evaluation and Value Proof', criteria: 'Defines how to measure agent vs human reviewer: controlled experiments on historical PRs, bug-catch rate comparison, time-to-review metrics, and customer-facing dashboards showing review quality over time.' },
        ],
        referenceSolution: `**Multi-Tenant Architecture:**

- Compute layer: stateless review workers that pull PRs from a per-tenant queue (SQS/Kafka with tenant partitioning)
- Autoscaling: scale workers based on queue depth with tenant-fair scheduling (no single tenant monopolizes resources)
- Data isolation:
  - Each tenant gets isolated vector store namespace (not shared index)
  - Tenant-specific fine-tuned adapter (LoRA) loaded at inference time — no shared weights contamination
  - Code never persists beyond the review session (processed in memory, results stored as suggestions only — no raw code retained)
  - SOC 2 compliance: audit logs for all code access, encrypted at rest and in transit
- LLM serving: shared base model (cost-efficient) with per-tenant LoRA adapters (customization) — adapters loaded on-demand, cached by tenant activity level
- Throughput: 10K PRs/day = ~7 PRs/minute; with average review time of 30-60 seconds, need 4-8 concurrent workers at steady state, burst to 20-30 for peak hours

**Customization Framework:**

- Configuration layers (most specific wins):
  1. Global defaults (sensible for all repos)
  2. Language-specific rules (Python best practices vs Go idioms)
  3. Organization-level rules (company-wide standards)
  4. Repository-level rules (repo-specific conventions)
  5. Directory/CODEOWNERS rules (team-specific within repo)
- Rule types:
  - Severity overrides: "treat all naming issues as nitpick, not suggestion"
  - Suppressions: "never comment on line length in test files"
  - Custom patterns: "flag any SQL query not using parameterized inputs" (Semgrep-style rules)
  - Review focus: "prioritize security over style for this repo"
- Configuration UI: YAML in repo (.codereview.yml) + web dashboard for non-technical configuration

**Per-Repository Learning:**

- Feedback signals: accept (developer applies suggestion), dismiss (developer ignores), reject (developer marks as incorrect)
- Learning mechanism:
  - Track per-(repo, category) accept rates — suppress categories below 30% accept rate
  - Embed accepted suggestions into repo-specific "style guide" vector store — use as few-shot examples for future reviews
  - Learn naming conventions: extract patterns from existing code (camelCase vs snake_case, prefix conventions)
  - Architectural patterns: after 50+ reviewed PRs, the system learns "this repo uses repository pattern" and reviews accordingly
- Privacy: learning is strictly per-tenant — one customer's feedback never influences another's model behavior
- Decay: old feedback weighted less than recent — if team changes conventions, the system adapts within 2-3 weeks

**Cold Start Solution:**

1. Day 0: Analyze existing code — run static analysis on main branch to learn: language, framework, linting config, test patterns, naming conventions, architecture patterns
2. Day 0: Import configuration — read .eslintrc, .pylintrc, mypy.ini, tsconfig.json to understand existing quality standards
3. Week 1: Conservative mode — only flag high-confidence issues (security, clear bugs, type errors) — suppress style/convention suggestions until enough feedback accumulates
4. Week 1-2: Historical PR bootstrap — offer to run the agent on the last 20 merged PRs (where human reviewer comments are ground truth) — compare agent vs human to calibrate
5. Week 3+: Progressive confidence — as accept rates stabilize per category, unlock more suggestion types gradually
6. Onboarding wizard: "What matters most to your team?" (security > performance > style) — seeds the configuration

**Evaluation and Value Proof:**

- Controlled evaluation:
  - Take 100 historical PRs with known bugs (found by humans or in production)
  - Run agent on pre-fix versions — measure "would the agent have caught this?"
  - Report: "Agent catches 73% of bugs that made it past human review"
- Comparative metrics dashboard (customer-facing):
  - Review cycle time: before vs after agent (target 40% reduction)
  - Bug escape rate: bugs reaching production (target 25% reduction)
  - Suggestion acceptance rate: rolling 30-day rate (healthy: 60%+)
  - Coverage: % of PRs reviewed within 5 minutes of opening
- ROI calculator: ($engineer_hourly_rate * hours_saved_per_review * reviews_per_month) - agent_cost = monthly_savings
- Transparent pricing: per-PR pricing ($0.10-0.50/PR based on size) or per-seat ($20-50/developer/month) — aligns cost with value

**Safety Principles:**
- Agent NEVER approves or merges PRs — only adds review comments
- All suggestions are "advisory" — displayed as review comments that can be resolved/dismissed
- Critical findings (security vulnerabilities, data leakage) trigger immediate notification to security team, not just PR comment
- Agent identifies itself clearly in comments — never impersonates a human reviewer
- Rate limiting: max 20 comments per PR to avoid overwhelming developers`,
        keyPoints: [
          'Multi-tenant code review requires strict data isolation — one customer\'s code and feedback must never influence another\'s experience',
          'Per-repository learning transforms a generic tool into a team-specific assistant — but requires sufficient feedback signal before becoming useful (cold start problem)',
          'The agent must be conservative at first and earn trust through quality — progressively unlock suggestion categories as accept rates prove calibration',
          'Evaluation against human reviewers on historical PRs with known bugs is the strongest proof of value — not synthetic benchmarks',
          'Safety is a product differentiator: never auto-merge, never auto-reject, always identify as AI — trust is earned through transparency',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'CodeRabbit: AI Code Review', url: 'https://coderabbit.ai/', type: 'documentation' },
    { title: 'GitHub Copilot Code Review (Preview)', url: 'https://github.blog/changelog/2024-10-29-copilot-code-review-in-github-com-public-preview/', type: 'article' },
    { title: 'Large Language Models for Code Review Automation (Microsoft Research)', url: 'https://arxiv.org/abs/2308.03276', type: 'article' },
    { title: 'Graphite AI-Powered Code Review', url: 'https://graphite.dev/features/ai-review', type: 'documentation' },
  ],
}
