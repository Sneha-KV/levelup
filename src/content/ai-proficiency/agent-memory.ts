import { Topic } from '@/types/domain'

export const agentMemory: Topic = {
  slug: 'agent-memory',
  name: 'AI Agent Memory Systems',
  description: 'Design memory architectures for AI agents: short-term context, long-term vector stores, episodic replay, and personalization',
  domainSlug: 'ai-proficiency',
  category: 'agents',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['agent-architecture', 'rag-architecture'],
  relatedTopics: ['knowledge-graphs', 'ai-observability'],
  tags: ['memory', 'agents', 'context-window', 'vector-store', 'personalization', 'mem0', 'memgpt'],
  learn: {
    sections: [
      {
        id: 'memory-types-overview',
        title: 'Memory Types: Short-Term, Long-Term, Episodic, and Working',
        type: 'text',
        content: {
          body: 'Human cognition employs multiple memory systems working in concert — working memory for active manipulation, short-term memory for recent events, long-term memory for persistent knowledge, and episodic memory for specific experiences. AI agents need analogous systems: the context window serves as working memory (limited, actively processed), conversation history as short-term memory, vector stores as long-term memory, and experience logs as episodic memory. Each has different capacity, latency, and retrieval characteristics.',
          keyPoints: [
            'Short-term memory (context window): the model\'s input context — everything the agent can "see" right now. Limited by token count (8K-200K depending on model). Information here is actively processed but expensive and ephemeral.',
            'Long-term memory (vector store): persistent storage of facts, preferences, and knowledge that survives across sessions. Retrieved by semantic similarity when relevant. Unlimited capacity but retrieval introduces latency and noise.',
            'Episodic memory (experience replay): records of specific past interactions — what happened, what worked, what failed. Enables learning from experience: "Last time the user asked about X, approach Y worked well."',
            'Working memory (active scratchpad): the agent\'s current reasoning state, intermediate results, and active plans. Distinct from the full context window — it is the subset being actively manipulated for the current task.',
          ],
          realWorld: 'ChatGPT Memory stores user preferences and facts across sessions (long-term). Claude Projects maintain context documents as persistent working memory. Replit Agent uses episodic memory to remember past debugging approaches. Personal AI assistants like Rabbit R1 aimed to build comprehensive user memory for personalization.',
        },
      },
      {
        id: 'context-window-management',
        title: 'Context Window as Working Memory: Management and Optimization',
        type: 'text',
        content: {
          body: 'The context window is the agent\'s most precious resource — everything in it gets processed by the model, directly influencing output quality. Managing context effectively means deciding what to include, what to summarize, what to defer to external memory, and when to evict stale information. Poor context management leads to lost context (important info evicted), confusion (contradictory info present), and waste (irrelevant info consuming expensive tokens).',
          keyPoints: [
            'Context budget allocation: divide the window into zones — system prompt (fixed, 10-20%), retrieved memory (dynamic, 20-30%), conversation history (rolling, 30-40%), and generation budget (reserved for output, 20-30%)',
            'Sliding window with summarization: when conversation history exceeds budget, summarize older messages into a compressed representation. The summary preserves key decisions and facts while reducing token count by 5-10x',
            'Selective context loading: not all memory is relevant to the current turn. Use the current query to retrieve only relevant long-term memories, recent relevant conversation turns, and applicable episodic experiences',
            'Context compression techniques: remove redundant information, deduplicate repeated instructions, compress verbose tool outputs into structured summaries, and use reference pointers ("as discussed in turn 3") rather than repeating full content',
          ],
          realWorld: 'MemGPT (now Letta) pioneered virtual context management — treating the context window like OS virtual memory with explicit page-in/page-out operations. Anthropic Claude uses a sliding window that summarizes old messages automatically. LangChain ConversationBufferWindowMemory implements simple sliding-window truncation.',
        },
      },
      {
        id: 'long-term-memory-vector-stores',
        title: 'Long-Term Memory: Vector Stores and Structured Storage',
        type: 'text',
        content: {
          body: 'Long-term memory persists knowledge across sessions — user preferences, learned facts, project context, and accumulated understanding. Vector stores provide semantic retrieval (find memories by meaning), while structured databases store specific facts and relationships. The key challenge is knowing when to write to memory (what is worth remembering) and when/how to retrieve (what is relevant now).',
          keyPoints: [
            'Memory write decisions: not every interaction is worth remembering. Criteria for storing: user explicitly states a preference, agent learns a new fact about the user/project, a significant decision is made, or an error occurs that should not be repeated',
            'Memory retrieval: on each turn, embed the current query and retrieve top-K relevant memories from the vector store. Filter by recency (prefer recent memories), relevance score threshold, and metadata (session, topic, type)',
            'Memory types to store: user preferences ("I prefer concise answers"), factual knowledge ("the production database is PostgreSQL 15"), project context ("we are using Next.js 14 with App Router"), and interaction patterns ("user usually needs code examples")',
            'Structured + vector hybrid: store memories as structured records (type, content, timestamp, confidence, source) in a database with vector embeddings for semantic search. This enables both similarity-based retrieval and filtered queries ("all preferences" or "recent project facts")',
          ],
          realWorld: 'Mem0 (previously EmbedChain) provides a managed memory layer for AI agents with automatic memory extraction and retrieval. ChatGPT Memory stores user-told facts and inferred preferences. Cursor stores project context that persists across coding sessions. Notion AI remembers document context for consistent assistance.',
        },
      },
      {
        id: 'episodic-memory-experience-replay',
        title: 'Episodic Memory and Experience Replay',
        type: 'text',
        content: {
          body: 'Episodic memory stores specific experiences — complete interaction episodes including the situation, actions taken, outcomes, and lessons learned. Unlike factual long-term memory ("user prefers Python"), episodic memory captures procedural knowledge ("when debugging auth errors, checking token expiry first resolved the issue 3 out of 4 times"). This enables agents to learn from experience without weight updates, improving performance on recurring scenarios.',
          keyPoints: [
            'Episode structure: (situation/trigger, actions taken, outcome, reflection/lesson). Store enough context to be useful when retrieved but compress away irrelevant details.',
            'Experience replay for planning: when facing a new task, retrieve similar past episodes. Use successful episodes as templates and failed episodes as warnings. This is few-shot learning from the agent\'s own history.',
            'Outcome-based retrieval: retrieve episodes not just by situation similarity but by outcome quality. When debugging, preferentially retrieve episodes where the bug was successfully resolved — this biases toward successful strategies.',
            'Reflection and consolidation: periodically review stored episodes, extract generalizable patterns ("authentication issues are usually caused by X, Y, or Z"), and promote patterns to long-term factual memory. This mirrors human memory consolidation during sleep.',
          ],
          realWorld: 'Voyager (LLM agent for Minecraft) stores successful skill programs as episodic memory, reusing them in similar future situations. LATS (Language Agent Tree Search) uses past trajectories to guide future exploration. Devin-like coding agents store debugging episodes to improve at recurring error patterns.',
        },
      },
      {
        id: 'forgetting-personalization',
        title: 'Forgetting Strategies, Memory Consolidation, and Personalization',
        type: 'text',
        content: {
          body: 'Effective memory is not just about storing everything — it requires strategic forgetting, conflict resolution, and consolidation. Without forgetting, memory becomes noisy and retrieval quality degrades. Without consolidation, the agent accumulates raw episodes without learning generalizable patterns. Personalization emerges from this memory system: as the agent accumulates user-specific knowledge, its behavior naturally adapts to individual preferences, communication style, and workflow patterns.',
          keyPoints: [
            'Forgetting strategies: time-decay (older memories lose relevance score), access-decay (unretrieved memories fade), contradiction-based (when new info contradicts old, lower old confidence), and capacity-based (evict lowest-value memories when approaching limits)',
            'Memory consolidation: periodically compress related memories into generalized knowledge. 10 episodes of "user asks for TypeScript examples" consolidates into the preference "user prefers TypeScript." This reduces storage while preserving knowledge.',
            'Conflict resolution: when memories contradict (user said "use PostgreSQL" last month but "use SQLite" today), apply recency weighting, check context (different projects?), or ask for clarification. Never silently use stale information.',
            'Personalization via memory: as the memory system accumulates user preferences (communication style, technical level, common tasks, timezone, tools used), the agent naturally personalizes without explicit configuration. This creates a progressive improvement in interaction quality over time.',
          ],
          realWorld: 'MemGPT/Letta implements explicit memory management with archival storage and retrieval operations the agent controls. Mem0 uses a memory graph with confidence scores and automatic conflict detection. Apple Intelligence memories adapt Siri to individual usage patterns. Google Gemini persistent memory stores user preferences across conversations.',
        },
      },
    ],
  },
  visualize: {
    type: 'agent-memory-viz',
    description: 'Explore how different memory systems interact during an agent conversation — see context window management, memory retrieval, and storage in action',
    controls: [
      {
        id: 'memory-architecture',
        type: 'select',
        label: 'Memory Architecture',
        options: ['context-only', 'context-plus-vector', 'full-hierarchy', 'memgpt-style'],
        defaultValue: 'full-hierarchy',
      },
      {
        id: 'context-window-size',
        type: 'select',
        label: 'Context Window',
        options: ['8k', '32k', '128k', '200k'],
        defaultValue: '128k',
      },
      {
        id: 'conversation-length',
        type: 'slider',
        label: 'Conversation Turns',
        min: 1,
        max: 50,
        defaultValue: 15,
      },
      {
        id: 'show-retrieval',
        type: 'toggle',
        label: 'Show Memory Retrieval',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Short Conversation (Context Only)',
        description: 'Everything fits in context — no external memory needed',
        config: { memoryArchitecture: 'context-only', contextWindowSize: '128k', conversationLength: 5, showRetrieval: false },
      },
      {
        name: 'Long Session with Memory Overflow',
        description: 'Context fills up, older messages summarized, key facts moved to long-term memory',
        config: { memoryArchitecture: 'full-hierarchy', contextWindowSize: '32k', conversationLength: 40, showRetrieval: true },
      },
      {
        name: 'MemGPT Virtual Context',
        description: 'Agent explicitly manages memory with page-in/page-out operations',
        config: { memoryArchitecture: 'memgpt-style', contextWindowSize: '8k', conversationLength: 25, showRetrieval: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-agent-memory-system',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design the memory system for a personal AI coding assistant that works with a developer across multiple projects over months. The assistant should: (1) remember project-specific context (tech stack, conventions, architecture decisions) without re-explanation each session, (2) learn the developer\'s coding preferences and patterns over time, (3) recall relevant past debugging experiences when facing similar issues, and (4) handle the case where the developer works on 5+ projects with different conventions (e.g., Python in one, TypeScript in another, different style guides). The assistant has a 128K context window and communicates via a VS Code extension.',
        requirements: [
          'Design the memory schema: what types of memories are stored, their structure, and metadata. Cover project facts, user preferences, coding patterns, and debugging episodes.',
          'Specify the memory write pipeline: when does the assistant decide to store a memory? What triggers extraction? How does it distinguish project-specific from global preferences?',
          'Design the retrieval strategy: given a new coding task, what memories are retrieved and how? How does project context get loaded without polluting the context with other project memories?',
          'Handle memory conflicts and staleness: the developer changes preferences, projects evolve, and old approaches become outdated. How does the system detect and handle these?',
          'Define the context window budget: how is the 128K allocated across system prompt, retrieved memories, conversation history, code context (current file), and generation space?',
        ],
        hints: [
          'For project isolation: tag all memories with a project identifier. When the user opens a project, load only that project\'s context. Global preferences (formatting style, explanation verbosity) transcend projects.',
          'For memory write triggers: explicit statements ("I always use early returns"), observed patterns (user consistently reformats suggestions to use X), corrections ("No, use Y instead of X"), and successful resolutions of complex debugging sessions.',
          'For context budgeting with code: code context (current file + imports) often dominates the context. Consider: system prompt (5K) + project memory (10K) + user preferences (3K) + code context (60K) + conversation (30K) + generation (20K) = 128K. Adjust ratios based on task type.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'memory-system-design',
        difficulty: 'intermediate',
        question: 'You are designing a memory system for a customer support AI agent that handles 1000 conversations/day across 50K customers. Each customer may contact support multiple times over months. The agent should: remember previous issues and their resolutions for each customer, learn customer communication preferences (technical vs non-technical, brief vs detailed), avoid asking for information the customer already provided in past sessions, and recognize patterns across customers (if 10 customers report the same issue, flag it as a potential systemic problem). Design the memory architecture addressing: what to remember, how to organize it, how to retrieve it at conversation start, how to handle privacy (right to deletion), and how to scale to 50K customers without degrading retrieval quality.',
        rubric: [
          { dimension: 'Memory Schema Design', criteria: 'Defines clear memory types: customer profile (preferences, technical level), interaction history (past issues, resolutions), product context (what they use, their configuration), and cross-customer patterns (emerging issues). Each has appropriate granularity and metadata.' },
          { dimension: 'Write Strategy', criteria: 'Specifies when memories are created: at conversation end (summarize interaction, extract facts), on preference detection (communication style observed), on resolution (store problem→solution pair). Avoids storing everything — has clear criteria for what is worth remembering.' },
          { dimension: 'Retrieval Architecture', criteria: 'Designs efficient retrieval: on conversation start, load customer profile + last 3 interaction summaries + any open issues. During conversation, dynamically retrieve relevant past interactions when similar topics arise. Uses customer ID as primary filter + semantic search within that customer scope.' },
          { dimension: 'Privacy and Deletion', criteria: 'Addresses GDPR/right-to-deletion: customer memories stored with customer_id, enabling complete deletion on request. Separates individual memories from aggregate patterns (deleting one customer does not break systemic issue detection). Implements retention policies.' },
          { dimension: 'Scale and Performance', criteria: 'Addresses 50K customer scale: partition memory by customer_id, index appropriately, implement memory compaction (merge old interactions into summaries). Cross-customer pattern detection runs as a batch job, not real-time. Retrieval latency budget defined.' },
        ],
        referenceSolution: `**Memory Schema Design:**

1. Customer Profile Memory:
   - customer_id, name, account_tier, products_used
   - communication_preferences: {technical_level: 1-5, verbosity: brief|moderate|detailed, tone: formal|casual}
   - known_context: {environment: "macOS, Chrome", plan: "Enterprise", team_size: 15}
   - last_updated, confidence_scores per field

2. Interaction Episode Memory:
   - episode_id, customer_id, timestamp, duration
   - issue_summary: one-line description
   - category: billing|technical|feature_request|account
   - resolution: {status: resolved|escalated|pending, solution_summary, steps_taken}
   - customer_sentiment: positive|neutral|negative
   - key_facts_learned: [{fact, confidence, source_turn}]

3. Product Context Memory:
   - customer_id, product_name, configuration details
   - known_issues: [{issue, workaround, status}]
   - feature_usage: which features they actively use
   - integration_details: what they connect to

4. Cross-Customer Pattern Memory:
   - pattern_id, description, affected_customers: [customer_ids]
   - first_seen, frequency, trend (increasing/stable/decreasing)
   - root_cause (if identified), workaround, status
   - confidence: number of independent reports

**Write Pipeline:**

At conversation end (automated):
- Summarize the interaction into an episode record (LLM generates summary from full transcript)
- Extract new facts about the customer (products mentioned, preferences observed, context shared)
- Classify interaction category and resolution status
- Detect preference signals: if customer asks to "keep it brief" → update communication_preferences

During conversation (triggered):
- Customer shares new context ("I just upgraded to v3.0") → immediately store in product context
- Customer corrects the agent ("No, I'm on Linux not Mac") → update known_context, lower confidence on previous value
- Customer expresses frustration with explanation style → update communication preferences

NOT stored:
- Casual pleasantries, generic questions answered by documentation, duplicate information already in profile
- Full conversation transcripts (only summaries and extracted facts are stored)

Cross-customer patterns (batch, nightly):
- Cluster recent interaction episodes by issue category
- If >5 customers report similar issues within 7 days → create/update pattern record
- Alert support team lead when new pattern confidence exceeds threshold

**Retrieval Architecture:**

On conversation start (< 500ms budget):
1. Load customer profile (direct lookup by customer_id) — always included
2. Load last 3 interaction summaries (ordered by recency) — provides continuity
3. Load any open/pending issues for this customer — enables proactive follow-up
4. Check for active cross-customer patterns affecting their products — enables proactive notification

During conversation (per-turn, < 200ms budget):
5. Embed current message → semantic search within this customer's episode memories
6. If similar past episode found (cosine > 0.85) → retrieve full episode including resolution
7. If customer mentions a product/feature → load relevant product context memory

Context assembly priority:
- Customer profile (always, ~500 tokens)
- Open issues (always, ~300 tokens)
- Relevant past episodes (top-2 by similarity, ~1000 tokens)
- Recent interaction summaries (last 3, ~600 tokens)
- Active patterns affecting customer (~200 tokens)
- Total memory budget: ~2600 tokens loaded at start, dynamically expanded during conversation

**Privacy and Deletion (GDPR Compliance):**

Data architecture:
- All memories tagged with customer_id as the partition key
- On deletion request: DELETE WHERE customer_id = X across all memory stores
- Cross-customer patterns: store only pattern description and count, not individual customer references in the aggregate. On customer deletion, decrement count but pattern persists if count > threshold.
- Retention policy: interaction episodes older than 24 months auto-summarized into a single "historical context" record, then deleted. Profile memories persist until deletion request.
- Audit log: record all memory reads/writes per customer for compliance reporting

Implementation:
- Memory store uses customer_id as partition key in both the vector index and structured database
- Deletion is a single partition drop — O(1) regardless of memory volume
- Export capability: customer can request full export of all memories stored about them (data portability)

**Scale Architecture (50K customers):**

Storage:
- Average 20 memories per customer × 50K = 1M memory records total
- Vector index: partitioned by customer_id, HNSW index within each partition for semantic search
- Structured store: PostgreSQL with customer_id partition, indexed by customer_id + timestamp
- Storage estimate: ~5GB total (manageable on single-node database)

Performance:
- Profile lookup: O(1) key-value, <5ms
- Episode retrieval: semantic search within customer partition (~20 vectors max), <50ms
- Cross-customer pattern check: pre-computed, cached in Redis, <10ms
- Total retrieval latency: <100ms for conversation start, <50ms for per-turn dynamic retrieval

Memory compaction (weekly batch):
- Customers with >50 episodes: consolidate oldest episodes into decade summaries ("2024 Q1: 5 billing inquiries, 2 technical issues about X")
- Merge duplicate/overlapping product context entries
- Re-score preference confidences (decay unreinforced preferences)

Cross-customer pattern detection (nightly):
- Embed all episodes from last 7 days → cluster by similarity
- Clusters with >5 unique customers → candidate pattern
- LLM reviews cluster to generate pattern description and assess severity
- Alert routing: critical patterns notify engineering, moderate patterns update agent knowledge base`,
        keyPoints: [
          'Customer support memory should store summaries and extracted facts, not raw transcripts — this enables efficient retrieval and respects the principle of data minimization',
          'The retrieval strategy has two phases: pre-load (customer profile + recent history on conversation start) and dynamic (semantically similar past episodes retrieved per-turn as topics arise)',
          'Privacy architecture requires customer_id as the partition key across all memory stores — deletion must be a simple partition drop, not a complex search-and-destroy across distributed systems',
          'Cross-customer pattern detection is a batch operation (nightly clustering) not real-time — it bridges individual customer memory into organizational intelligence without coupling the systems',
          'Memory compaction (consolidating old episodes into summaries) prevents unbounded growth while preserving the knowledge that matters — similar to how human memory consolidates specific episodes into general knowledge over time',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'MemGPT: Towards LLMs as Operating Systems (Packer et al., 2023)', url: 'https://arxiv.org/abs/2310.08560', type: 'article' },
    { title: 'Mem0: Memory Layer for AI Agents', url: 'https://docs.mem0.ai/', type: 'documentation' },
    { title: 'Letta (formerly MemGPT) Documentation', url: 'https://docs.letta.com/', type: 'documentation' },
    { title: 'LangChain Memory Documentation', url: 'https://python.langchain.com/docs/concepts/memory/', type: 'documentation' },
    { title: 'Voyager: An Open-Ended Embodied Agent with LLMs (Fan et al., 2023)', url: 'https://arxiv.org/abs/2305.16291', type: 'article' },
  ],
}
