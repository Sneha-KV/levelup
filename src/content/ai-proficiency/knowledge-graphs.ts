import { Topic } from '@/types/domain'

export const knowledgeGraphs: Topic = {
  slug: 'knowledge-graphs',
  name: 'Knowledge Graphs & Structured AI',
  description: 'Build knowledge graphs for structured reasoning, entity extraction, and graph-augmented RAG with LLMs',
  domainSlug: 'ai-proficiency',
  category: 'rag',
  difficulty: 'advanced',
  estimatedMinutes: 40,
  prerequisites: ['rag-architecture', 'agent-architecture'],
  relatedTopics: ['recommendation-systems', 'agent-memory'],
  tags: ['knowledge-graphs', 'entity-extraction', 'graph-rag', 'neo4j', 'structured-reasoning', 'graphrag'],
  learn: {
    sections: [
      {
        id: 'knowledge-graph-foundations',
        title: 'Knowledge Graphs: Structure, Schema, and Representation',
        type: 'text',
        content: {
          body: 'A knowledge graph represents information as a network of entities (nodes) and relationships (edges), each with typed properties. Unlike flat document stores, knowledge graphs capture the structure of information — who is related to whom, what depends on what, and how concepts connect. This structure enables reasoning that flat retrieval cannot: multi-hop questions ("Who manages the person who wrote this code?"), relationship-based queries ("What services depend on this database?"), and path-based inference.',
          keyPoints: [
            'Triple representation: (Subject, Predicate, Object) — e.g., (Alice, manages, Bob), (ServiceA, depends_on, DatabaseX). Triples compose into a directed labeled graph that captures arbitrarily complex relationships',
            'Schema design: define entity types (Person, Service, Document), relationship types (manages, depends_on, authored), and property types (name: string, created_at: datetime). Schema constrains what the graph can represent and enables validation',
            'Property graphs vs RDF: property graphs (Neo4j, Amazon Neptune) allow properties on both nodes and edges — more practical for most applications. RDF (W3C standard) enables cross-graph interoperability via URIs but adds complexity',
            'Graph databases: Neo4j (most mature, Cypher query language), Amazon Neptune (managed, supports both property graph and RDF), Memgraph (in-memory, high performance), FalkorDB (Redis-based, lightweight)',
          ],
          realWorld: 'Google Knowledge Graph powers the info panels in search results (2.5B entities). LinkedIn Economic Graph maps 1B professionals, 67M companies, and their relationships. Wikidata is the largest open knowledge graph with 100M+ items used by Wikipedia and researchers.',
        },
      },
      {
        id: 'entity-extraction-construction',
        title: 'Entity Extraction and Knowledge Graph Construction with LLMs',
        type: 'text',
        content: {
          body: 'Building a knowledge graph from unstructured text requires extracting entities, identifying their types, detecting relationships between them, and resolving duplicates. LLMs have transformed this pipeline — they can extract complex entities and relationships in a single pass with far higher accuracy than traditional NER/RE models, especially for domain-specific content that lacks training data.',
          keyPoints: [
            'LLM-based entity extraction: prompt the model with schema (entity types, relationship types) and text → it returns structured triples. Few-shot examples dramatically improve accuracy for domain-specific entities',
            'Relationship detection: given extracted entities, identify typed relationships between them. LLMs handle implicit relationships that rule-based systems miss — "Alice reviewed Bob\'s PR" implies (Alice, reviewed_code_of, Bob) AND (Alice, knows, Bob)',
            'Entity resolution and deduplication: the same entity appears with different names (Robert, Bob, R. Smith). Use embedding similarity + LLM verification to merge duplicates while preserving distinct entities with similar names',
            'Incremental construction: as new documents arrive, extract entities/relationships and merge into the existing graph. Handle contradictions (new info vs old info) with temporal versioning and confidence scores',
          ],
          realWorld: 'Microsoft used GPT-4 to construct knowledge graphs from research papers for their GraphRAG system. LlamaIndex knowledge graph index uses LLMs to extract triples from documents automatically. Diffbot constructs a knowledge graph of the web using neural entity extraction at scale.',
        },
      },
      {
        id: 'graph-rag',
        title: 'Graph RAG: Microsoft GraphRAG and Beyond',
        type: 'text',
        content: {
          body: 'Graph RAG augments traditional vector-based RAG with structured knowledge graph traversal. Where vector RAG finds semantically similar chunks, Graph RAG follows relationships to find contextually relevant information across multiple hops. Microsoft GraphRAG introduced a community-detection approach that creates hierarchical summaries of the graph, enabling both local (specific entity queries) and global (thematic queries across the corpus) question answering.',
          keyPoints: [
            'Microsoft GraphRAG pipeline: documents → LLM extracts entities/relationships → build graph → Leiden community detection → LLM generates community summaries at multiple hierarchical levels → query routes to appropriate community level',
            'Local search (entity-centric): "What projects has Alice worked on?" — traverse Alice\'s neighborhood in the graph, retrieve connected entities and their summaries. More precise than vector search for entity-specific queries',
            'Global search (thematic): "What are the main research themes?" — use high-level community summaries that capture themes across the entire corpus. Traditional RAG fails at these global questions because no single chunk contains the answer',
            'Hybrid approach: combine vector RAG (semantic similarity) with graph RAG (structural relationships) — vector search for initial retrieval, graph traversal for context expansion, resulting in richer and more complete context for the LLM',
          ],
          realWorld: 'Microsoft released GraphRAG as open source in 2024, demonstrating 70%+ improvement on global questions over traditional RAG. Neo4j integrated GraphRAG patterns into their LLM framework. LlamaIndex PropertyGraphIndex enables graph-augmented retrieval with automatic construction.',
        },
      },
      {
        id: 'graph-based-reasoning',
        title: 'Graph-Based Reasoning and Multi-Hop Queries',
        type: 'text',
        content: {
          body: 'Knowledge graphs enable reasoning patterns impossible with flat retrieval: multi-hop traversal (following chains of relationships), path-based inference (finding connections between distant entities), subgraph extraction (pulling relevant neighborhood for context), and logical reasoning (applying rules over graph structure). Combining these with LLMs creates systems that can answer complex analytical questions requiring multiple pieces of connected information.',
          keyPoints: [
            'Multi-hop questions: "Which teams are affected if ServiceX goes down?" — requires traversing dependency edges multiple hops from ServiceX. The graph provides the structure; the LLM interprets and summarizes the traversal results',
            'Path finding: "How is Alice connected to this project?" — find shortest paths between entities, then LLM explains the relationship chain in natural language. Useful for organizational understanding and impact analysis',
            'Subgraph extraction for LLM context: instead of retrieving flat chunks, extract the relevant subgraph (entities + relationships within N hops of query entities) and serialize it as structured context for the LLM',
            'Rule-based inference: define rules (if A manages B and B manages C, then A indirectly_manages C) that the graph engine applies to derive new relationships. Combine with LLM for natural language rule definition and result interpretation.',
          ],
          realWorld: 'Amazon product knowledge graph enables multi-hop queries like "compatible accessories for my specific laptop model." Financial compliance systems use graph reasoning to detect circular ownership structures. Medical knowledge graphs enable drug interaction reasoning across multiple biological pathways.',
        },
      },
      {
        id: 'combining-kg-llms',
        title: 'Combining Knowledge Graphs with LLMs: Architecture Patterns',
        type: 'text',
        content: {
          body: 'The combination of knowledge graphs and LLMs is synergistic: LLMs handle natural language understanding and generation, while knowledge graphs provide structured, verifiable facts and relationship-based reasoning. Multiple architectural patterns exist for combining them, each suited to different use cases — from KG-grounded question answering to LLM-powered graph construction and maintenance.',
          keyPoints: [
            'Pattern 1 — KG-grounded QA: User question → LLM generates Cypher/SPARQL query → execute on graph → LLM generates natural language answer from results. Provides verifiable, traceable answers grounded in structured data.',
            'Pattern 2 — LLM as graph builder: Documents → LLM extracts entities and relationships → populate graph → graph serves as the structured knowledge base. LLM transforms unstructured into structured at ingestion time.',
            'Pattern 3 — Graph-enhanced generation: User question → identify relevant entities → extract subgraph → serialize as context → LLM generates grounded response. The graph provides rich, connected context that flat retrieval misses.',
            'Pattern 4 — Agentic graph exploration: LLM agent with graph query tools → iteratively explores the graph (query → examine results → decide next query) until it has sufficient information to answer. Handles complex, multi-step analytical questions.',
          ],
          realWorld: 'Neo4j + LLM integrations (neo4j-graphrag package) implement Pattern 1 with automatic Cypher generation. LangChain GraphQAChain and LlamaIndex KnowledgeGraphQueryEngine implement Pattern 3. Research systems combine all four patterns for comprehensive knowledge-intensive QA.',
        },
      },
    ],
  },
  visualize: {
    type: 'knowledge-graph-viz',
    description: 'Explore knowledge graph construction, querying, and Graph RAG — see how entities connect and how queries traverse the graph',
    controls: [
      {
        id: 'construction-method',
        type: 'select',
        label: 'Graph Construction',
        options: ['manual-schema', 'llm-extracted', 'hybrid'],
        defaultValue: 'llm-extracted',
      },
      {
        id: 'query-type',
        type: 'select',
        label: 'Query Pattern',
        options: ['entity-lookup', 'multi-hop', 'global-theme', 'path-finding'],
        defaultValue: 'multi-hop',
      },
      {
        id: 'traversal-depth',
        type: 'slider',
        label: 'Traversal Depth (hops)',
        min: 1,
        max: 5,
        defaultValue: 2,
      },
      {
        id: 'show-communities',
        type: 'toggle',
        label: 'Show Community Structure',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Entity-Centric Lookup',
        description: 'Simple entity query with 1-hop neighborhood — direct facts and relationships',
        config: { constructionMethod: 'llm-extracted', queryType: 'entity-lookup', traversalDepth: 1, showCommunities: false },
      },
      {
        name: 'GraphRAG Global Query',
        description: 'Thematic question answered via community summaries at multiple hierarchy levels',
        config: { constructionMethod: 'llm-extracted', queryType: 'global-theme', traversalDepth: 3, showCommunities: true },
      },
      {
        name: 'Multi-Hop Dependency Analysis',
        description: 'Trace dependency chains through the graph to assess blast radius',
        config: { constructionMethod: 'hybrid', queryType: 'multi-hop', traversalDepth: 4, showCommunities: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-engineering-knowledge-graph',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design a knowledge graph system for a large engineering organization (2000 engineers, 500 services, 10K internal documents). The system should answer questions like: "Who is the expert on payments processing?", "What services will be affected if we deprecate AuthService v2?", "What is the onboarding path for a new engineer joining the ML platform team?", and "What were the key architectural decisions for the recommendation service?" The graph should be automatically constructed from existing sources: code repositories, design documents, service catalogs, team wikis, and Slack conversations. Design the schema, construction pipeline, query architecture, and maintenance strategy.',
        requirements: [
          'Design the knowledge graph schema: entity types, relationship types, and properties that capture people, teams, services, documents, and their interconnections',
          'Architect the automated construction pipeline: how to extract entities and relationships from each source type (code, docs, service catalog, Slack) using LLMs',
          'Design the query layer: how different question types (expert finding, impact analysis, onboarding paths, decision archaeology) map to graph traversal patterns',
          'Handle graph maintenance: deduplication, conflict resolution, staleness detection, and incremental updates as sources change',
          'Propose the LLM integration: how the natural language interface translates questions to graph queries and generates answers from graph context',
        ],
        hints: [
          'For the schema, start with core entities: Person, Team, Service, Document, Decision, Skill. Key relationships: Person-[member_of]->Team, Person-[expert_in]->Skill, Service-[depends_on]->Service, Document-[describes]->Service.',
          'For construction from code: parse import graphs for service dependencies, extract authorship from git blame, identify API boundaries from interface definitions. From Slack: extract expertise signals (who answers questions about what topic).',
          'For impact analysis ("services affected by deprecation"): this is a graph traversal problem — find all services with transitive depends_on relationships to the target service, traversing N hops. The graph structure makes this query trivial compared to searching documents.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'graphrag-vs-vector-rag',
        difficulty: 'advanced',
        question: 'Your company has a large internal knowledge base (50K documents) currently served by a traditional vector RAG system. Users report two categories of failures: (1) Questions about relationships between entities fail — "Which teams depend on the Auth service?" returns generic text about Auth rather than the dependency chain, and (2) Global/analytical questions fail — "What are the main technology bets our company is making?" returns fragments from individual documents rather than a synthesized view. Leadership asks you to evaluate whether adding a knowledge graph (specifically Microsoft GraphRAG or similar) would solve these problems. Present a balanced technical analysis: when GraphRAG helps vs when vector RAG is sufficient, the cost/complexity of adding a KG layer, and your recommendation for a phased approach.',
        rubric: [
          { dimension: 'Problem Analysis', criteria: 'Correctly identifies why vector RAG fails at these question types: vector similarity cannot traverse relationships (problem 1) and cannot synthesize across the entire corpus without a pre-computed structural summary (problem 2). These are fundamental architectural limitations, not tuning issues.' },
          { dimension: 'GraphRAG Benefits', criteria: 'Accurately describes how GraphRAG solves both problems: entity-relationship structure for traversal queries, and community-based hierarchical summaries for global questions. Provides specific examples of how each query type would be answered differently.' },
          { dimension: 'Cost-Complexity Analysis', criteria: 'Honestly assesses the costs: LLM calls for entity extraction (processing 50K docs), graph database infrastructure, ongoing maintenance (keeping graph in sync with documents), quality assurance on extracted entities/relationships, and team expertise requirements.' },
          { dimension: 'Limitations of GraphRAG', criteria: 'Identifies when GraphRAG does NOT help: simple factual lookups, queries about content that does not have entity/relationship structure, and questions where semantic similarity is the right matching criterion. Notes that GraphRAG extraction is imperfect — LLMs miss relationships or hallucinate connections.' },
          { dimension: 'Phased Recommendation', criteria: 'Proposes a practical phased approach: start with high-value entity types (services, teams, people), validate extraction quality before scaling, keep vector RAG as primary with graph as supplementary signal, and define clear success metrics for each phase.' },
        ],
        referenceSolution: `**Problem Analysis:**

Vector RAG fails at these question types for fundamental architectural reasons:

Problem 1 (Relationship queries): Vector search finds documents semantically similar to the query, but "similar to Auth service" does not mean "depends on Auth service." The dependency relationship exists across multiple documents (service configs, architecture docs, deployment manifests) and is never stated in a single retrievable chunk. Vector RAG would need to retrieve dozens of tangentially related chunks and hope the LLM can infer the dependency chain — which it cannot reliably do.

Problem 2 (Global/analytical queries): Vector search retrieves the top-K most relevant chunks. For "What technology bets is the company making?", no single chunk contains this answer — it requires synthesizing information across hundreds of documents (strategy docs, roadmaps, hiring plans, budget allocations). Traditional RAG has no mechanism for corpus-wide synthesis; it only sees the narrow window of retrieved chunks.

These are not tuning issues (adjusting top-K, reranking, or prompt engineering will not solve them). They require a different information architecture.

**How GraphRAG Solves These Problems:**

Problem 1 solution: Build a knowledge graph with entities (Service, Team, Person, API) and relationships (depends_on, maintained_by, exposes, consumes). The query "Which teams depend on Auth service?" becomes a graph traversal: start at Auth node → follow incoming depends_on edges → collect connected Service nodes → follow maintained_by edges to Team nodes. This is a 2-hop query that takes milliseconds and returns a precise, complete answer.

Problem 2 solution: Microsoft GraphRAG applies Leiden community detection to the entity graph, identifying clusters of related entities. An LLM generates summaries at each hierarchy level (individual communities → meta-communities → global). "What technology bets?" routes to high-level community summaries that each capture a thematic cluster — the LLM synthesizes these into a coherent answer. This pre-computed structure enables global questions that would otherwise require reading the entire corpus.

**Cost and Complexity Assessment:**

Initial construction:
- Entity extraction from 50K documents: ~25M input tokens at $3/M (Sonnet-class) = ~$75-150 for initial extraction
- Multiple passes for relationship detection and deduplication: 2-3x the extraction cost = ~$200-500 total
- Processing time: 2-5 days for initial graph construction (parallelized)
- Graph database: Neo4j or Neptune, $500-2000/month depending on scale

Ongoing maintenance:
- Incremental extraction for new/updated documents: daily pipeline, ~$5-20/day
- Entity resolution as new entities match existing ones: requires review queue for ambiguous cases
- Staleness detection: services get deprecated, people change teams — graph must reflect reality
- Estimated: 1 engineer spending 20% time on graph maintenance

Quality challenges:
- LLM extraction is imperfect: expect 80-90% entity recall, 70-85% relationship accuracy
- False relationships are dangerous (wrong dependency claims) — requires validation
- Schema evolution: as the organization changes, entity/relationship types need updating

Team requirements:
- Graph database expertise (Cypher/query optimization)
- ML pipeline engineering (extraction, resolution, maintenance)
- Domain modeling (schema design with engineering stakeholders)

**When GraphRAG Does NOT Help:**

- Simple factual lookups: "What is the API rate limit for ServiceX?" → vector RAG retrieves the relevant doc chunk perfectly
- Content understanding: "Explain how our caching strategy works" → the answer is in a single well-written document, vector similarity finds it
- Fuzzy/exploratory queries: "Something about that performance issue last month" → semantic similarity is the right matching mechanism
- Rapidly changing content: if documents change hourly, the graph becomes stale faster than it can be updated
- Unstructured knowledge: opinions, discussions, brainstorms — not everything maps to entities/relationships

**Phased Recommendation:**

Phase 1 (Weeks 1-4): Foundation
- Build a graph of the highest-value entity types: Services, Teams, People
- Extract from structured sources first (service catalogs, org charts, CI/CD configs) — higher accuracy than unstructured text
- Implement a simple service dependency graph query endpoint
- Success metric: answer "What services depend on X?" with >90% accuracy for top-50 services

Phase 2 (Weeks 5-8): Hybrid Query Layer
- Keep vector RAG as the primary retrieval path (it works well for 80% of queries)
- Add a query classifier: route relationship/dependency queries to graph, factual queries to vector RAG
- Implement entity-linked retrieval: when a query mentions a known entity, expand context with its graph neighborhood
- Success metric: 30%+ improvement on relationship-type questions vs vector-only baseline

Phase 3 (Weeks 9-12): Community Summaries for Global Queries
- Run community detection on the full graph
- Generate hierarchical summaries per community
- Route global/thematic questions to community summary search
- Success metric: users can get meaningful answers to "what are the trends in X?" style questions

Phase 4 (Ongoing): Full GraphRAG + Maintenance
- Expand entity extraction to unstructured documents (design docs, wikis, Slack)
- Implement automated quality monitoring (sample and verify extracted triples weekly)
- Build a feedback loop: users flag incorrect graph relationships, feeding back to extraction quality
- Success metric: monthly user satisfaction survey shows improvement in "I can find the information I need" score

**Key Recommendation:** Do not replace vector RAG — augment it. The hybrid approach (vector for content retrieval + graph for structural queries + community summaries for global questions) outperforms either approach alone. Start with high-confidence structured sources and expand gradually as you validate extraction quality.`,
        keyPoints: [
          'Vector RAG fundamentally cannot answer relationship traversal or corpus-wide synthesis questions — these require different information architecture, not better prompts or more chunks',
          'GraphRAG solves relationship queries via graph traversal and global queries via pre-computed community summaries — both are architectural capabilities vector RAG lacks',
          'The practical cost of GraphRAG is manageable ($200-500 initial, $500-2000/month infrastructure) but the ongoing maintenance burden is significant — budget 20% of an engineer for graph upkeep',
          'LLM-based entity extraction is 80-90% accurate — good enough to be useful but not perfect; false relationships (especially dependency claims) require validation mechanisms',
          'The right architecture is hybrid: vector RAG for content similarity (80% of queries), graph traversal for relationship queries, and community summaries for global questions — route based on query classification',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Microsoft GraphRAG: From Local to Global (2024)', url: 'https://arxiv.org/abs/2404.16130', type: 'article' },
    { title: 'Neo4j GraphRAG for Python Documentation', url: 'https://neo4j.com/docs/neo4j-graphrag-python/current/', type: 'documentation' },
    { title: 'LlamaIndex: Knowledge Graph Index', url: 'https://docs.llamaindex.ai/en/stable/examples/index_structs/knowledge_graph/', type: 'documentation' },
    { title: 'Unifying Large Language Models and Knowledge Graphs: A Roadmap (Survey)', url: 'https://arxiv.org/abs/2306.08302', type: 'article' },
    { title: 'Microsoft GraphRAG GitHub Repository', url: 'https://github.com/microsoft/graphrag', type: 'documentation' },
  ],
}
