import { Topic } from '@/types/domain'

export const agentArchitecture: Topic = {
  slug: 'agent-architecture',
  name: 'Agent Architecture',
  description: 'Design autonomous AI agents with reasoning loops, tool use, memory, and multi-agent orchestration',
  domainSlug: 'ai-proficiency',
  category: 'applied-ai',
  difficulty: 'intermediate',
  estimatedMinutes: 40,
  prerequisites: ['prompt-engineering'],
  relatedTopics: ['rag-architecture', 'prompt-engineering'],
  tags: ['agents', 'tool-use', 'planning', 'multi-agent', 'reasoning'],
  learn: {
    sections: [
      {
        id: 'react-loop',
        title: 'The ReAct Loop: Reason, Act, Observe',
        type: 'text',
        content: {
          body: 'The ReAct (Reasoning + Acting) paradigm is the foundation of modern AI agents. Instead of generating a single response, the agent iterates through a loop: Reason about the current state and what to do next, Act by calling a tool or taking an action, Observe the result, then Reason again until the task is complete. This interleaving of reasoning and action enables agents to tackle complex, multi-step tasks that require external information or real-world side effects.',
          keyPoints: [
            'ReAct combines chain-of-thought reasoning WITH action-taking — pure CoT reasons but cannot act, pure action-taking acts without thinking',
            'Each iteration: Thought (internal reasoning trace) → Action (tool call with parameters) → Observation (tool result) → repeat or Final Answer',
            'The reasoning trace is crucial for debugging and auditability — you can see WHY the agent chose each action',
            'Stopping conditions: agent declares task complete, maximum iterations reached, error threshold exceeded, or human intervention requested',
          ],
          realWorld: 'Claude Code implements a ReAct loop: it reasons about what code changes are needed, takes actions (read/write files, run commands), observes results (build output, test results), and iterates until the task is complete. GitHub Copilot Workspace similarly plans → implements → validates in a loop.',
        },
      },
      {
        id: 'tool-function-calling',
        title: 'Tool and Function Calling',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Native Function Calling',
              description: 'LLM provider natively supports tool definitions with JSON Schema parameters. The model outputs structured tool calls that are parsed and executed by the runtime.',
              pros: ['Most reliable — model trained specifically for tool use', 'Structured output guaranteed (valid JSON parameters)', 'Parallel tool calling supported'],
              cons: ['Limited to provider-supported formats', 'Tool definitions consume context window tokens', 'Provider-specific implementation'],
              bestFor: 'Production agent systems where reliability is critical (Claude tool use, OpenAI function calling)',
            },
            {
              name: 'ReAct-Style Text Parsing',
              description: 'Agent outputs tool calls in a text format (e.g., Action: search[query]) and the runtime parses them with regex or structured parsing',
              pros: ['Works with any LLM (no special training needed)', 'Flexible format (can be adapted)', 'Full reasoning visible in output'],
              cons: ['Parsing can fail on malformed output', 'Less reliable than native function calling', 'Requires careful prompt engineering'],
              bestFor: 'Research prototypes, open-source models without native tool support, or custom tool formats',
            },
            {
              name: 'Code Generation as Action',
              description: 'Agent writes and executes code (Python, bash) as its action mechanism — tools are libraries/APIs called through code',
              pros: ['Maximally flexible — any computable action is possible', 'Composable (combine multiple tools in one code block)', 'Natural for technical tasks'],
              cons: ['Security risk (arbitrary code execution)', 'Sandboxing required', 'Harder to constrain and audit'],
              bestFor: 'Data analysis agents, coding assistants, research automation (e.g., Open Interpreter, Claude Code)',
            },
            {
              name: 'Model Context Protocol (MCP)',
              description: 'Standardized protocol for connecting LLMs to external tools and data sources. Servers expose tools/resources, clients (LLM apps) discover and invoke them dynamically.',
              pros: ['Standardized tool interface across providers', 'Dynamic tool discovery', 'Separation of tool implementation from agent logic'],
              cons: ['Newer standard — ecosystem still maturing', 'Additional infrastructure (MCP servers)', 'Latency of remote tool calls'],
              bestFor: 'Enterprise agent systems needing standardized, discoverable tool integration across multiple services',
            },
          ],
        },
      },
      {
        id: 'planning-decomposition',
        title: 'Planning and Task Decomposition',
        type: 'text',
        content: {
          body: 'Complex tasks require planning before execution. Effective agents decompose high-level goals into concrete sub-tasks, order them by dependencies, and adapt the plan as new information emerges. Planning quality is often the differentiator between agents that handle toy demos vs those that solve real problems.',
          keyPoints: [
            'Upfront planning: generate a full plan before executing any step — good for well-defined tasks but brittle when early steps reveal unexpected information',
            'Iterative planning: plan one step ahead, execute, observe, replan — more adaptive but may lose sight of the big picture (local optima)',
            'Hierarchical planning: decompose into high-level phases (understand → implement → validate), then decompose each phase into concrete steps on demand',
            'Plan representation matters: natural language plans are flexible but imprecise, DAG-structured plans with explicit dependencies enable parallel execution and clear progress tracking',
          ],
          realWorld: 'Devin (Cognition) uses hierarchical planning to decompose software engineering tasks into research → design → implement → test phases. AutoGen agents negotiate and assign sub-tasks among specialized agents. Claude Code uses iterative planning — it outlines an approach, then adapts as it reads code and discovers the actual codebase structure.',
        },
      },
      {
        id: 'memory-systems',
        title: 'Memory Systems: Short-Term, Long-Term, Episodic',
        type: 'text',
        content: {
          body: 'Agents need memory to maintain context within a task (short-term), retain knowledge across sessions (long-term), and learn from past experiences (episodic). The context window is not memory — it is expensive, limited, and ephemeral. Proper memory architecture is essential for agents that operate over extended periods.',
          keyPoints: [
            'Short-term (working) memory: the current context window — conversation history, intermediate results, scratchpad. Managed via summarization or sliding window to stay within token limits.',
            'Long-term memory: persisted knowledge stored in vector databases, key-value stores, or knowledge graphs. Retrieved on demand via semantic search. Examples: user preferences, codebase understanding, learned procedures.',
            'Episodic memory: records of past task executions — what worked, what failed, in what context. Enables the agent to avoid repeating mistakes and apply successful strategies to similar problems.',
            'Memory management: what to remember (importance scoring), when to retrieve (relevance to current context), when to forget (staleness, contradiction with newer information), and how to consolidate (merge related memories).',
          ],
          realWorld: 'ChatGPT Memory stores user facts across conversations in a key-value store. Claude Code uses CLAUDE.md files as external long-term memory about projects. MemGPT (now Letta) implements a virtual memory hierarchy with explicit memory management operations the agent can invoke.',
        },
      },
      {
        id: 'multi-agent-guardrails',
        title: 'Multi-Agent Systems and Guardrails',
        type: 'text',
        content: {
          body: 'Multi-agent systems use multiple specialized agents that collaborate on complex tasks. Each agent has a focused role, specialized tools, and targeted system prompts. Guardrails ensure agents operate safely within defined boundaries — preventing runaway execution, resource exhaustion, and harmful actions.',
          keyPoints: [
            'Orchestration patterns: supervisor (one agent delegates to specialists), debate (agents argue for different approaches, synthesizer picks best), pipeline (sequential handoffs), and swarm (dynamic role assignment based on task needs)',
            'Agent specialization: each agent has a focused system prompt, limited tool set, and clear competency boundary — a code agent should not handle customer communication and vice versa',
            'Communication protocols: shared scratchpad (all agents read/write), message passing (explicit sends between agents), or blackboard (structured shared state with read/write permissions)',
            'Guardrails: maximum iteration limits, budget/token caps, human-in-the-loop approval for destructive actions, output validators, sandboxed execution environments, and circuit breakers that halt execution on repeated failures',
          ],
          realWorld: 'AutoGen (Microsoft) enables multi-agent conversations with customizable interaction patterns. LangGraph provides a state machine framework for orchestrating agent workflows with conditional routing. Anthropic\'s multi-agent research uses debate between Claude instances to improve accuracy on hard questions. CrewAI assigns roles like "researcher", "writer", "editor" to specialized agents.',
        },
      },
    ],
  },
  visualize: {
    type: 'agent-architecture-viz',
    description: 'Visualize agent execution loops, tool calls, planning phases, and multi-agent communication patterns',
    controls: [
      {
        id: 'architecture-pattern',
        type: 'select',
        label: 'Architecture Pattern',
        options: ['single-react', 'plan-and-execute', 'multi-agent-supervisor', 'multi-agent-debate'],
        defaultValue: 'single-react',
      },
      {
        id: 'max-iterations',
        type: 'slider',
        label: 'Max Iterations',
        min: 1,
        max: 15,
        defaultValue: 5,
      },
      {
        id: 'tools-available',
        type: 'slider',
        label: 'Available Tools',
        min: 1,
        max: 10,
        defaultValue: 4,
      },
      {
        id: 'memory-enabled',
        type: 'toggle',
        label: 'Enable Long-Term Memory',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Simple ReAct Agent',
        description: 'Single agent with tool loop solving a straightforward task',
        config: { architecturePattern: 'single-react', maxIterations: 5, toolsAvailable: 4, memoryEnabled: false },
      },
      {
        name: 'Plan-and-Execute Agent',
        description: 'Agent that plans upfront then executes steps sequentially with replanning',
        config: { architecturePattern: 'plan-and-execute', maxIterations: 10, toolsAvailable: 6, memoryEnabled: true },
      },
      {
        name: 'Multi-Agent Supervisor',
        description: 'Supervisor delegates subtasks to specialized worker agents',
        config: { architecturePattern: 'multi-agent-supervisor', maxIterations: 15, toolsAvailable: 10, memoryEnabled: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'code-review-agent',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design an autonomous agent for automated code review. The agent receives a pull request (diff + file context) and must: identify bugs, security vulnerabilities, performance issues, and style violations. It should prioritize findings by severity, suggest fixes with code snippets, and post comments on specific lines. The agent has access to: the git diff, full file contents, project documentation, linting rules, and past review comments on similar code. Design the agent architecture including its reasoning loop, tool set, and decision-making process.',
        requirements: [
          'Define the ReAct loop with concrete thought/action/observation examples for a code review iteration',
          'Specify the tool set (minimum 5 tools) with clear schemas and when each would be invoked',
          'Design the planning phase: how does the agent decide which files to review deeply vs skim?',
          'Include a prioritization framework for findings (severity, confidence, actionability)',
          'Add guardrails: maximum review time, false-positive mitigation, and handling of code the agent does not understand',
        ],
        hints: [
          'Tool set to consider: read_file(path), get_diff(file), search_codebase(query), check_lint(file), get_past_reviews(pattern), get_documentation(topic), post_comment(file, line, body, severity).',
          'Prioritization: start with the diff to identify changed areas, then expand context only for complex changes. Use a two-pass approach: quick scan for obvious issues, then deep analysis of high-risk changes (security-sensitive, complex logic, public API changes).',
          'False positive mitigation: before posting a finding, have the agent self-evaluate: "Am I confident this is an actual issue? Could there be context I\'m missing? Is this a style preference or a real bug?" Only post findings above a confidence threshold.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'research-assistant-multi-agent',
        difficulty: 'advanced',
        question: 'Design a multi-agent orchestration system for a research assistant that helps academics write literature reviews. The system takes a research question and must: (1) search academic databases (Semantic Scholar, arXiv, PubMed) for relevant papers, (2) read and summarize papers identifying key findings and methodology, (3) identify themes, agreements, and contradictions across papers, (4) synthesize findings into a structured literature review with proper citations, and (5) iteratively refine based on user feedback. The system must handle 50-200 papers per review, maintain factual accuracy (no hallucinated citations), and complete a first draft within 30 minutes. Design the complete multi-agent architecture including: agent roles, communication protocol, memory architecture, quality assurance, and failure handling.',
        rubric: [
          { dimension: 'Agent Decomposition', criteria: 'Clear, well-justified agent roles with focused responsibilities. Each agent has a specific competency, limited tool access, and defined input/output contract. Explains why this decomposition (vs fewer/more agents) is optimal.' },
          { dimension: 'Orchestration and Communication', criteria: 'Well-defined orchestration pattern (supervisor, pipeline, or hybrid) with clear communication protocol. Handles dependencies between agents, parallel execution where possible, and dynamic replanning when search yields insufficient results.' },
          { dimension: 'Memory and State Management', criteria: 'Addresses how 50-200 papers are managed within context limits. Proposes appropriate memory architecture (shared vector store, structured knowledge graph, or summarization hierarchy) with clear read/write patterns.' },
          { dimension: 'Factual Accuracy and Citation', criteria: 'Architectural guarantees against hallucinated citations — every claim traces to a specific paper and passage. Verification agent or mechanism that cross-checks synthesized claims against source material.' },
          { dimension: 'Failure Handling and Guardrails', criteria: 'Handles: API failures, papers behind paywalls, insufficient search results, contradictory sources, agent disagreements, timeout pressure (30-min constraint), and graceful degradation when quality targets cannot be met.' },
        ],
        referenceSolution: `**Agent Roles (5 Specialized Agents + 1 Orchestrator):**

1. **Orchestrator Agent**: Receives the research question, creates the execution plan, assigns tasks to specialist agents, monitors progress against the 30-minute deadline, and handles replanning. Has no tools itself — only communicates with other agents.

2. **Search Agent**: Specializes in academic database queries. Tools: semantic_scholar_search, arxiv_search, pubmed_search, citation_graph_traversal (find papers that cite/are cited by a key paper). Translates the research question into multiple search queries (keyword, semantic, citation-based), deduplicates results, and returns ranked paper metadata.

3. **Reader Agent**: Reads and summarizes individual papers. Tools: fetch_paper_pdf, extract_sections (abstract, methods, results, conclusion), summarize_section. Produces structured summaries: {paper_id, key_findings[], methodology, limitations, relevance_score}. Runs as multiple parallel instances (4-8 concurrent) to process papers within the time budget.

4. **Synthesis Agent**: Identifies patterns across paper summaries. Tools: query_paper_store (vector search over summaries), cluster_themes, identify_contradictions. Groups papers by theme, identifies consensus and disagreement, surfaces methodological trends, and produces a thematic outline.

5. **Writer Agent**: Generates the literature review prose. Tools: get_theme_summary, get_paper_details, format_citation. Writes section by section following the thematic outline, ensures every claim has a citation, and maintains academic tone.

6. **Verifier Agent**: Quality assurance. Tools: check_citation_exists (verify paper actually says what\'s claimed), check_no_hallucinated_refs (all cited papers exist in our database), check_coverage (are key papers represented?). Runs after each section is written.

**Orchestration Pattern: Supervisor with Pipeline Phases**

Phase 1 — Search (0-5 min): Orchestrator sends research question to Search Agent. Search Agent returns 100-200 candidate papers with metadata and relevance scores.

Phase 2 — Triage (5-7 min): Orchestrator selects top 50-80 papers by relevance score. Distributes to Reader Agent instances (parallel, 8-10 papers each).

Phase 3 — Read (7-18 min): Reader Agents process papers in parallel. Each produces a structured summary stored in the shared Paper Store. Progress reported to Orchestrator — if a paper is inaccessible (paywall), flag and skip.

Phase 4 — Synthesize (18-23 min): Synthesis Agent queries the Paper Store, clusters themes, identifies contradictions, produces a thematic outline with paper assignments per theme.

Phase 5 — Write (23-28 min): Writer Agent generates the review section by section. Each section is immediately verified by the Verifier Agent. If verification fails (hallucinated citation), Writer revises that section.

Phase 6 — Finalize (28-30 min): Orchestrator assembles final output, adds bibliography, runs final quality check. If behind schedule, degrades gracefully (fewer themes, shorter synthesis, marks "areas for expansion").

**Memory Architecture:**

- **Paper Store** (shared vector database): All paper summaries embedded and stored. Agents query by semantic similarity. Schema: {paper_id, title, authors, year, abstract, summary, key_findings[], methodology, themes[], relevance_score, full_text_available}

- **Knowledge Graph** (shared structured state): Papers as nodes, relationships as edges (cites, contradicts, extends, uses_same_method). Synthesis Agent builds this; Writer Agent queries it for narrative flow.

- **Working Memory** (per-agent context): Each agent maintains a scratchpad in its context window. Orchestrator maintains: current_phase, timeline, papers_processed, papers_remaining, quality_scores.

- **Context Management**: No agent processes all 200 papers in context simultaneously. Reader agents see one paper at a time. Synthesis Agent sees batches of 20 summaries. Writer Agent sees the outline + relevant summaries for the current section (retrieved from Paper Store).

**Factual Accuracy Guarantees:**

1. Citation provenance: every claim in the output includes a citation key. The Verifier Agent checks that the cited paper\'s summary actually supports the claim (using NLI — does the summary entail the claim?).

2. No hallucinated papers: all citations must reference papers in the Paper Store that were actually retrieved and read. The Writer Agent cannot invent references.

3. Quotation verification: if a direct quote is used, Verifier checks it against the paper\'s extracted text (exact string match or near-match).

4. Confidence scoring: each synthesized claim has a confidence score based on: number of supporting papers, consistency across sources, and whether full text was available vs only abstract.

5. Explicit uncertainty: contradictions between papers are presented as "Paper A finds X, while Paper B finds Y" rather than resolved by the model.

**Failure Handling:**

- API rate limits/failures: exponential backoff with provider rotation (if Semantic Scholar is down, weight arXiv more heavily). Search Agent retries 3x then reports partial results.
- Paywall papers: Read abstract only, flag in summary as "abstract-only — findings may be incomplete". Do not fabricate full-paper insights from abstract alone.
- Insufficient search results: Orchestrator triggers citation graph traversal (snowball from the few papers found) and broadens search queries (remove constraints).
- Agent disagreement: if Synthesis Agent and Verifier Agent disagree on whether a claim is supported, escalate to user with both perspectives.
- Timeout pressure: Orchestrator tracks remaining time. At 25 minutes, switches to "fast mode" — Writer produces bullet points instead of prose for remaining sections, marks them "to be expanded".
- Quality below threshold: if Verifier rejects >30% of claims in a section, Orchestrator flags the section as "low confidence — requires human review" rather than publishing unreliable content.

**Communication Protocol:**

Agents communicate via structured messages on a shared message bus:
- TASK(agent, payload): assign work
- RESULT(agent, payload): return completed work
- PROGRESS(agent, percent, eta): status update
- ERROR(agent, error_type, details): failure report
- QUERY(agent, question): ask another agent for information

The Orchestrator is the only agent that sends TASK messages. All agents can send RESULT, PROGRESS, ERROR. The message bus persists all messages for debugging and audit trails.`,
        keyPoints: [
          'Decompose into focused agents (search, read, synthesize, write, verify) rather than one monolithic agent — specialization improves reliability and enables parallelism',
          'Memory architecture must handle scale (200 papers) without exceeding context limits — use a shared vector store with per-agent retrieval, not full context for every agent',
          'Citation accuracy requires architectural enforcement (Verifier Agent + provenance tracking), not just prompting the Writer to be accurate',
          'Time-bounded tasks need explicit deadline management by the Orchestrator with graceful degradation (reduce quality scope rather than miss deadline or hallucinate)',
          'Multi-agent communication needs a structured protocol with clear message types — unstructured free-form communication between agents leads to confusion and errors at scale',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'ReAct: Synergizing Reasoning and Acting in Language Models (Yao et al., 2022)', url: 'https://arxiv.org/abs/2210.03629', type: 'article' },
    { title: 'Anthropic: Building Effective Agents', url: 'https://www.anthropic.com/engineering/building-effective-agents', type: 'article' },
    { title: 'LangGraph Documentation: Agent Architectures', url: 'https://langchain-ai.github.io/langgraph/', type: 'documentation' },
    { title: 'AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation', url: 'https://arxiv.org/abs/2308.08155', type: 'article' },
    { title: 'Model Context Protocol Specification', url: 'https://modelcontextprotocol.io/', type: 'documentation' },
  ],
}
