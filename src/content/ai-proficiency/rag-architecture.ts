import { Topic } from '@/types/domain'

export const ragArchitecture: Topic = {
  slug: 'rag-architecture',
  name: 'RAG Architecture',
  description: 'Design and implement Retrieval-Augmented Generation pipelines from query to generation',
  domainSlug: 'ai-proficiency',
  category: 'applied-ai',
  difficulty: 'intermediate',
  estimatedMinutes: 40,
  prerequisites: ['prompt-engineering'],
  relatedTopics: ['agent-architecture', 'prompt-engineering'],
  tags: ['retrieval', 'embeddings', 'vector-databases', 'generative-ai', 'search'],
  learn: {
    sections: [
      {
        id: 'rag-pipeline-overview',
        title: 'The RAG Pipeline: End to End',
        type: 'text',
        content: {
          body: 'Retrieval-Augmented Generation (RAG) enhances LLM responses by grounding them in external knowledge. The pipeline flows: Query → Embedding → Vector Search → Context Assembly → Generation. Rather than relying solely on parametric knowledge baked into model weights, RAG retrieves relevant documents at inference time and injects them as context, dramatically reducing hallucination and enabling knowledge that updates without retraining.',
          keyPoints: [
            'RAG decouples knowledge storage from reasoning — the LLM reasons, the retriever provides facts',
            'The pipeline has two phases: indexing (offline, documents → embeddings → vector store) and querying (online, query → retrieve → generate)',
            'Quality depends on every stage: poor chunking or weak embeddings cascade into irrelevant retrieval and hallucinated answers',
            'RAG is preferred over fine-tuning when knowledge changes frequently or must be traceable to sources',
          ],
          realWorld: 'Perplexity AI, Bing Chat, and Google AI Overviews all use RAG architectures to ground LLM answers in web search results. Enterprise tools like Glean and Notion AI use RAG over internal company data.',
        },
      },
      {
        id: 'chunking-strategies',
        title: 'Document Chunking Strategies',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Fixed-Size Chunking',
              description: 'Split text into chunks of N tokens/characters with optional overlap (e.g., 512 tokens with 50-token overlap)',
              pros: ['Simple to implement', 'Predictable chunk sizes for embedding models', 'Easy to parallelize'],
              cons: ['Splits mid-sentence or mid-paragraph', 'No semantic coherence guarantee', 'Overlap wastes storage'],
              bestFor: 'Homogeneous documents where content density is uniform (e.g., transcripts, logs)',
            },
            {
              name: 'Semantic Chunking',
              description: 'Use embedding similarity between adjacent sentences to detect topic boundaries — split where cosine similarity drops below a threshold',
              pros: ['Chunks are semantically coherent', 'Adapts to content structure', 'Better retrieval precision'],
              cons: ['Computationally expensive (embed every sentence)', 'Variable chunk sizes complicate batching', 'Threshold tuning required'],
              bestFor: 'Long-form content with multiple topics (articles, reports, books)',
            },
            {
              name: 'Recursive Character Splitting',
              description: 'Hierarchically split by paragraph → sentence → word boundaries, respecting a max chunk size. Used by LangChain RecursiveCharacterTextSplitter',
              pros: ['Respects natural text boundaries', 'Configurable separators per document type', 'Good balance of coherence and size control'],
              cons: ['Still may split related content across chunks', 'Requires separator hierarchy tuning'],
              bestFor: 'General-purpose RAG with mixed document types (the most common default choice)',
            },
            {
              name: 'Document-Structure-Aware Chunking',
              description: 'Parse document structure (headings, sections, tables, code blocks) and chunk by structural unit. Includes parent-child chunking where small chunks are retrieved but parent context is passed to the LLM',
              pros: ['Preserves logical document structure', 'Tables and code stay intact', 'Parent-child enables precise retrieval with broad context'],
              cons: ['Requires document parsing (Markdown, HTML, PDF extraction)', 'Structure varies across documents'],
              bestFor: 'Technical documentation, legal contracts, academic papers with clear structure',
            },
          ],
        },
      },
      {
        id: 'embeddings-and-vector-stores',
        title: 'Embedding Models and Vector Databases',
        type: 'text',
        content: {
          body: 'Embedding models convert text into dense vector representations where semantic similarity maps to geometric proximity. The choice of embedding model and vector database fundamentally determines retrieval quality and system performance.',
          keyPoints: [
            'OpenAI text-embedding-3-large (3072d), Cohere embed-v3 (1024d), and open-source BGE-M3 are leading choices — evaluate on MTEB benchmarks for your domain',
            'Vector databases: Pinecone (managed, serverless), pgvector (PostgreSQL extension, good for existing Postgres stacks), Chroma (lightweight, local-first), Weaviate (hybrid search built-in), Qdrant (high performance, Rust-based)',
            'Dimensionality trade-off: higher dimensions capture more nuance but increase storage and search latency — Matryoshka embeddings allow truncating dimensions post-hoc',
            'Index types matter: HNSW (high recall, more memory), IVF (less memory, approximate), flat/brute-force (exact, small datasets only)',
          ],
          realWorld: 'Notion AI uses pgvector for its RAG system due to existing PostgreSQL infrastructure. Pinecone powers RAG for thousands of enterprise apps. Chroma is the default for LangChain/LlamaIndex prototypes.',
        },
      },
      {
        id: 'hybrid-search-reranking',
        title: 'Hybrid Search and Reranking',
        type: 'text',
        content: {
          body: 'Pure vector search misses exact keyword matches; pure lexical search (BM25) misses semantic similarity. Hybrid search combines both, and reranking refines the merged results using a cross-encoder for maximum relevance.',
          keyPoints: [
            'BM25 excels at exact term matching, acronyms, and proper nouns — vector search excels at paraphrases and conceptual similarity',
            'Hybrid approach: retrieve top-K from both BM25 and vector search, merge via Reciprocal Rank Fusion (RRF) or linear score combination',
            'Reranking with a cross-encoder (Cohere Rerank, BGE-reranker, ColBERT) scores query-document pairs jointly — much more accurate than bi-encoder similarity but too slow for first-stage retrieval',
            'Two-stage retrieval pipeline: fast retrieval (top-100 via hybrid search) → precise reranking (top-5 via cross-encoder) → context assembly',
          ],
          realWorld: 'Elasticsearch 8.x and OpenSearch both support hybrid search natively. Cohere Rerank is used by production RAG systems to boost relevance by 10-30% on benchmarks like BEIR.',
        },
      },
      {
        id: 'context-and-evaluation',
        title: 'Context Window Management and Evaluation',
        type: 'text',
        content: {
          body: 'Assembling the right context for the LLM and measuring end-to-end RAG quality are the final critical stages. Poor context assembly wastes tokens on irrelevant passages, while lack of evaluation means you cannot systematically improve the system.',
          keyPoints: [
            'Context window budget: allocate tokens between system prompt, retrieved context, conversation history, and generation — retrieved chunks should not exceed 60-70% of available context',
            'Lost-in-the-middle: LLMs attend less to content in the middle of long contexts — place most relevant chunks first and last',
            'RAGAS framework evaluates four dimensions: Faithfulness (is the answer grounded in context?), Answer Relevancy, Context Precision (are retrieved docs relevant?), Context Recall (are all needed docs retrieved?)',
            'Additional metrics: latency (P50/P95 for retrieval + generation), cost per query, chunk utilization rate, and human preference ratings',
          ],
          realWorld: 'The RAGAS paper (Shahul Es et al., 2023) established the standard evaluation framework now used by LlamaIndex, LangChain, and enterprise RAG deployments. Anthropic recommends placing critical information at the beginning of context for Claude models.',
        },
      },
    ],
  },
  visualize: {
    type: 'rag-pipeline-viz',
    description: 'Trace a query through the full RAG pipeline — from embedding through retrieval, reranking, context assembly, and generation',
    controls: [
      {
        id: 'chunking-strategy',
        type: 'select',
        label: 'Chunking Strategy',
        options: ['fixed-size', 'semantic', 'recursive', 'structure-aware'],
        defaultValue: 'recursive',
      },
      {
        id: 'retrieval-method',
        type: 'select',
        label: 'Retrieval Method',
        options: ['vector-only', 'bm25-only', 'hybrid'],
        defaultValue: 'hybrid',
      },
      {
        id: 'top-k',
        type: 'slider',
        label: 'Top-K Retrieved',
        min: 1,
        max: 20,
        defaultValue: 5,
      },
      {
        id: 'reranking-enabled',
        type: 'toggle',
        label: 'Enable Reranking',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Basic Vector RAG',
        description: 'Simple vector search without reranking — fast but less precise',
        config: { chunkingStrategy: 'fixed-size', retrievalMethod: 'vector-only', topK: 5, rerankingEnabled: false },
      },
      {
        name: 'Production Hybrid RAG',
        description: 'Hybrid search with reranking — higher quality, production-grade',
        config: { chunkingStrategy: 'recursive', retrievalMethod: 'hybrid', topK: 10, rerankingEnabled: true },
      },
      {
        name: 'Structured Document RAG',
        description: 'Structure-aware chunking for technical docs with parent-child retrieval',
        config: { chunkingStrategy: 'structure-aware', retrievalMethod: 'hybrid', topK: 8, rerankingEnabled: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-internal-docs-rag',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design a RAG system for a company\'s internal documentation platform (Confluence-like) that serves 5,000 employees. The corpus includes 50K documents across engineering docs, HR policies, product specs, and runbooks. Users ask natural language questions and expect precise, sourced answers. The system must handle document updates within 15 minutes and support access control (users only see documents they have permission to view).',
        requirements: [
          'Choose and justify a chunking strategy that handles mixed content types (code, tables, prose)',
          'Design the indexing pipeline including incremental updates (not full re-index on every change)',
          'Implement access control at retrieval time without leaking restricted content in results',
          'Specify the retrieval strategy (hybrid search + reranking) with concrete model choices',
          'Define evaluation metrics and a feedback loop for continuous improvement',
        ],
        hints: [
          'For access control, consider metadata filtering at the vector DB level — each chunk stores ACL metadata and queries filter by user permissions before similarity search.',
          'Incremental indexing: track document hashes, only re-chunk and re-embed changed documents. Use a CDC (Change Data Capture) pipeline from the document store.',
          'Mixed content types benefit from structure-aware chunking: parse Markdown headings as section boundaries, keep code blocks as single chunks, extract tables as structured text.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'legal-rag-assessment',
        difficulty: 'advanced',
        question: 'You are designing a RAG system for a legal technology company. The system must answer questions about contracts, case law, and regulatory filings. The corpus contains 100K documents including: multi-hundred-page contracts with cross-references between clauses, case law opinions with citations to other cases, and regulatory filings with structured tables and exhibits. Lawyers need answers that cite specific sections/paragraphs, handle temporal queries ("What were the data privacy requirements as of March 2024?"), and never hallucinate (wrong legal advice is a liability). Design the complete RAG architecture addressing: document processing, retrieval strategy, citation accuracy, temporal awareness, and quality assurance.',
        rubric: [
          { dimension: 'Document Processing', criteria: 'Addresses the unique challenges of legal documents — cross-references, hierarchical structure (contract → section → clause → sub-clause), and multi-page tables. Proposes structure-aware chunking with metadata preservation.' },
          { dimension: 'Retrieval Architecture', criteria: 'Designs a multi-stage retrieval pipeline: hybrid search for initial recall, legal-domain reranking, and citation-aware retrieval that can follow cross-references between documents.' },
          { dimension: 'Citation and Grounding', criteria: 'Ensures every generated claim maps to a specific source passage with section/paragraph identifiers. Addresses the hallucination risk with constrained generation or verification steps.' },
          { dimension: 'Temporal Reasoning', criteria: 'Handles point-in-time queries by versioning documents and filtering by effective date. Distinguishes between superseded and current regulations.' },
          { dimension: 'Quality and Compliance', criteria: 'Proposes evaluation beyond RAGAS — legal accuracy review, confidence scoring with abstention (refuse to answer when uncertain), audit trails, and human-in-the-loop for high-stakes queries.' },
        ],
        referenceSolution: `**Document Processing Pipeline:**
- Parse documents using specialized legal NLP tools (e.g., Blackstone for case law, custom parsers for contracts)
- Hierarchical chunking: preserve contract structure (Article → Section → Clause) as metadata on each chunk
- Cross-reference resolution: when Clause 3.2 references "as defined in Section 1.1", store the reference as a link in chunk metadata
- Tables extracted as structured JSON with row/column headers preserved
- Each chunk stores: document_id, section_path (e.g., "Article_3.Section_2.Clause_a"), effective_date, superseded_by, document_type, jurisdiction

**Retrieval Architecture:**
- Embedding model: fine-tune on legal corpus (or use domain-specific model like legal-BERT for reranking)
- Hybrid search: BM25 (critical for legal citations like "17 U.S.C. Section 512") + vector search (semantic understanding of legal concepts)
- Initial retrieval: top-50 via hybrid search with metadata filters (jurisdiction, document type, date range)
- Reranking: cross-encoder fine-tuned on legal relevance judgments, top-10
- Citation expansion: for each retrieved chunk, fetch its cross-referenced chunks (one hop) to provide full context
- Parent-child retrieval: retrieve at clause level but pass full section to LLM for context

**Citation and Grounding:**
- Every generated sentence must include inline citations: [Document Name, Section X.Y]
- Post-generation verification: a second LLM pass checks each claim against cited passages (NLI-based faithfulness check)
- If a claim cannot be grounded, flag it as "unverified" or omit it entirely
- Return source passages alongside the answer so lawyers can verify
- Confidence scoring: if retrieval scores are below threshold, respond with "insufficient information found" rather than generating

**Temporal Awareness:**
- Version-controlled document store: each document version tagged with effective_date and expiry_date
- Temporal filter applied before retrieval: for "requirements as of March 2024", only retrieve document versions effective on that date
- Supersession chain: when a regulation is updated, older versions are marked superseded with pointer to replacement
- Default behavior: retrieve current versions unless user specifies a historical date

**Quality Assurance and Compliance:**
- Evaluation: legal accuracy scored by domain experts on a rolling sample (weekly review of 50 random queries)
- Abstention policy: confidence threshold below 0.7 triggers "I cannot confidently answer this — please consult a qualified attorney"
- Audit trail: every query, retrieved documents, generated answer, and user feedback logged immutably
- Feedback loop: lawyer thumbs-up/down feeds into reranking model fine-tuning and retrieval threshold adjustment
- Access control: matter-based permissions — only lawyers staffed on a case can query its documents
- Hallucination monitoring: automated checks compare generated claims against retrieved context using RAGAS faithfulness metric`,
        keyPoints: [
          'Legal documents require hierarchical, structure-aware chunking that preserves section paths and cross-references',
          'Hybrid search is essential — legal citations are exact-match patterns that pure vector search misses',
          'Citation grounding must be enforced architecturally, not just prompted — use verification passes and NLI checks',
          'Temporal queries need document versioning with effective dates, not just latest-version retrieval',
          'High-stakes domains demand abstention (refuse when uncertain) over best-guess answers — wrong legal advice is worse than no answer',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (Lewis et al., 2020)', url: 'https://arxiv.org/abs/2005.11401', type: 'article' },
    { title: 'RAGAS: Automated Evaluation of Retrieval Augmented Generation', url: 'https://arxiv.org/abs/2309.15217', type: 'article' },
    { title: 'Pinecone - Learning Center: Retrieval Augmented Generation', url: 'https://www.pinecone.io/learn/retrieval-augmented-generation/', type: 'documentation' },
    { title: 'LangChain RAG Documentation', url: 'https://python.langchain.com/docs/tutorials/rag/', type: 'documentation' },
    { title: 'Anthropic: Contextual Retrieval', url: 'https://www.anthropic.com/news/contextual-retrieval', type: 'article' },
  ],
}
