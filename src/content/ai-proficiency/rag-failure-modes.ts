import { Topic } from '@/types/domain'

export const ragFailureModes: Topic = {
  slug: 'rag-failure-modes',
  name: 'RAG Failure Modes & Fixes',
  description: 'Diagnose and fix common RAG pipeline failures from irrelevant retrieval to hallucination and stale embeddings',
  domainSlug: 'ai-proficiency',
  category: 'rag',
  difficulty: 'advanced',
  estimatedMinutes: 45,
  prerequisites: ['rag-architecture'],
  relatedTopics: ['rag-architecture', 'llm-evaluation', 'vector-databases'],
  tags: ['rag', 'debugging', 'hallucination', 'retrieval', 'embeddings', 'production'],
  learn: {
    sections: [
      {
        id: 'lost-in-the-middle',
        title: 'The Lost-in-the-Middle Problem',
        type: 'text',
        content: {
          body: 'Large language models exhibit a U-shaped attention pattern: they attend strongly to information at the beginning and end of their context window, but struggle to use information placed in the middle. When your RAG pipeline retrieves 10+ chunks and places the most relevant one at position 5, the model may ignore it entirely, generating answers from less relevant context or hallucinating.',
          keyPoints: [
            'Liu et al. (2023) demonstrated that LLM performance degrades by 20-30% when critical information is placed in the middle vs. beginning of context',
            'Fix: reorder retrieved chunks by relevance — place the most relevant first and last, least relevant in the middle (the "sandwich" strategy)',
            'Fix: reduce context size — retrieve fewer, higher-quality chunks rather than stuffing the context window',
            'Fix: use map-reduce or iterative refinement — process each chunk independently then synthesize, avoiding long-context dependence',
            'Monitor: track answer attribution to chunk position — if answers consistently ignore middle chunks, you have this problem',
          ],
          realWorld: 'Anthropic and OpenAI both recommend placing critical context at the beginning of prompts. Google\'s Gemini models with 1M+ context windows still show this effect at extreme lengths. Production systems like Perplexity limit effective context to avoid this degradation.',
        },
      },
      {
        id: 'irrelevant-retrieval-hallucination',
        title: 'Irrelevant Retrieval Leading to Hallucination',
        type: 'text',
        content: {
          body: 'When retrieved chunks are topically related but factually irrelevant to the query, LLMs often incorporate them into answers anyway, producing confident-sounding hallucinations grounded in wrong context. This is worse than no retrieval at all — the model "launders" irrelevant information through the authority of retrieved documents.',
          keyPoints: [
            'Root cause: embedding similarity captures topic overlap but not query-answer relevance — a chunk about "Python memory management" may score highly for "Python garbage collection" but contain no GC-specific facts',
            'Fix: add a relevance gate — use a cross-encoder or NLI model to score retrieved chunks against the query and discard those below a threshold before passing to the LLM',
            'Fix: improve retrieval precision with query decomposition — break complex queries into sub-queries, retrieve for each, then merge results',
            'Fix: add a "no answer" pathway — instruct the LLM to respond "insufficient information" when retrieved context does not support an answer',
            'Diagnostic: compare answers with and without retrieval — if RAG answers are worse, your retrieval is actively harming quality',
          ],
          realWorld: 'Bing Chat early versions would confidently cite irrelevant passages, leading to viral hallucination examples. Modern systems like Perplexity use aggressive relevance filtering — they would rather show fewer sources than include irrelevant ones that trigger hallucination.',
        },
      },
      {
        id: 'chunk-boundary-splitting',
        title: 'Chunk Boundary Splitting Entities',
        type: 'text',
        content: {
          body: 'When chunking splits a document in the middle of a critical entity, relationship, or argument, the resulting chunks each contain partial information. Neither chunk alone is sufficient to answer a query, and retrieval may surface only one half — leading to incomplete or wrong answers.',
          keyPoints: [
            'Common victims: multi-sentence definitions, code functions split across chunks, tables with headers in one chunk and data in another, numbered lists broken mid-sequence',
            'Fix: overlap-based chunking — add 10-20% overlap between adjacent chunks so boundary content appears in both',
            'Fix: entity-aware chunking — use NER or regex to detect entities/definitions and ensure they are never split across chunk boundaries',
            'Fix: parent-child retrieval (sentence-window) — index at fine granularity (sentence/paragraph) but retrieve the surrounding context (full section) for the LLM',
            'Fix: document-structure chunking — split at natural boundaries (headings, paragraph breaks, function definitions) rather than fixed token counts',
          ],
          realWorld: 'LlamaIndex\'s SentenceWindowNodeParser and LangChain\'s ParentDocumentRetriever both address this by decoupling retrieval granularity from context granularity. Companies like Unstructured.io build specialized parsers that preserve document structure during chunking.',
        },
      },
      {
        id: 'context-poisoning-stale-embeddings',
        title: 'Context Poisoning and Stale Embeddings',
        type: 'text',
        content: {
          body: 'Context poisoning occurs when adversarial or outdated content in your knowledge base corrupts RAG answers. Stale embeddings — vectors generated from documents that have since been updated or deprecated — cause the system to retrieve outdated information, which is particularly dangerous in fast-moving domains like compliance, product docs, or pricing.',
          keyPoints: [
            'Context poisoning vectors: malicious documents injected into the corpus, SEO-style embedding manipulation, prompt injection hidden in indexed documents',
            'Fix for poisoning: provenance tracking — tag every chunk with source, author, and trust score; filter low-trust sources at retrieval time',
            'Stale embedding symptoms: answers contradict current documentation, users report "the system gave me the old version"',
            'Fix for staleness: implement TTL (time-to-live) on embeddings, triggered re-indexing on document updates, versioned vector stores with timestamp filtering',
            'Fix: maintain a document freshness index — prioritize recently-updated documents in retrieval scoring via metadata boosting',
          ],
          realWorld: 'Indirect prompt injection (Greshake et al., 2023) showed that malicious content in retrieved documents can hijack LLM behavior. Companies like Vectara implement "Grounded Generation" scores to detect when answers deviate from retrieved content. GitHub Copilot had issues with stale code suggestions from outdated repositories.',
        },
      },
      {
        id: 'query-document-mismatch',
        title: 'Query-Document Mismatch',
        type: 'text',
        content: {
          body: 'Query-document mismatch occurs when the user\'s query is phrased in a fundamentally different vocabulary, style, or level of abstraction than the indexed documents. The semantic gap between how users ask questions and how information is stored causes embedding similarity to fail, even when highly relevant documents exist in the corpus.',
          keyPoints: [
            'Symptom: users report "I know the answer is in there but the system can\'t find it" — the document exists but retrieval misses it',
            'Root cause: asymmetric information — queries are short and colloquial, documents are long and formal; embedding models struggle with this length/style mismatch',
            'Fix: Hypothetical Document Embeddings (HyDE) — use an LLM to generate a hypothetical answer to the query, then embed that answer and search for similar documents',
            'Fix: query expansion — use an LLM to generate multiple rephrasings of the query, retrieve for each, and merge results',
            'Fix: index-time augmentation — generate synthetic questions for each chunk at index time (what question would this chunk answer?) and index both the chunk and its questions',
          ],
          realWorld: 'Anthropic\'s Contextual Retrieval prepends LLM-generated context to each chunk before embedding, dramatically improving retrieval by bridging the query-document gap. Microsoft\'s GraphRAG uses LLM-generated summaries at multiple abstraction levels to handle queries at different granularities.',
        },
      },
    ],
  },
  visualize: {
    type: 'failure-diagnosis-flowchart',
    description: 'Diagnose RAG failure modes by tracing symptoms through a decision tree to root causes and fixes',
    controls: [
      {
        id: 'failure-mode',
        type: 'select',
        label: 'Failure Mode',
        options: ['lost-in-the-middle', 'irrelevant-retrieval', 'chunk-splitting', 'context-poisoning', 'query-mismatch', 'stale-embeddings'],
        defaultValue: 'irrelevant-retrieval',
      },
      {
        id: 'corpus-size',
        type: 'select',
        label: 'Corpus Size',
        options: ['small-1k', 'medium-100k', 'large-1m+'],
        defaultValue: 'medium-100k',
      },
      {
        id: 'context-length',
        type: 'slider',
        label: 'Context Chunks Retrieved',
        min: 1,
        max: 20,
        defaultValue: 5,
      },
      {
        id: 'show-fix',
        type: 'toggle',
        label: 'Show Recommended Fix',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Hallucination from Irrelevant Context',
        description: 'Retrieved chunks are topically related but do not contain the answer — LLM hallucinates from partial context',
        config: { failureMode: 'irrelevant-retrieval', corpusSize: 'medium-100k', contextLength: 10, showFix: true },
      },
      {
        name: 'Stale Knowledge Base',
        description: 'Documents updated but embeddings not re-indexed — system returns outdated information',
        config: { failureMode: 'stale-embeddings', corpusSize: 'large-1m+', contextLength: 5, showFix: true },
      },
      {
        name: 'Lost Critical Context',
        description: 'Correct chunk retrieved but placed in middle of 15 chunks — model ignores it',
        config: { failureMode: 'lost-in-the-middle', corpusSize: 'medium-100k', contextLength: 15, showFix: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'diagnose-rag-failures',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'You are debugging a production RAG system for a healthcare company. Users report three issues: (1) The system confidently answers questions about drug interactions with outdated information from papers that have been retracted, (2) When asked about rare conditions, it returns information about similar-sounding but different conditions, (3) Long multi-part questions get partial answers that ignore the middle parts of the query. Design a systematic debugging approach and propose architectural fixes for each issue.',
        requirements: [
          'Identify the specific failure mode causing each of the three reported issues',
          'Design monitoring and alerting to detect each failure mode before users report it',
          'Propose architectural fixes that address root causes rather than symptoms',
          'Consider the healthcare context — patient safety implications of each failure mode',
          'Design a regression test suite that would catch these failures in CI/CD',
        ],
        hints: [
          'Issue 1 combines stale embeddings (retracted papers still indexed) with context poisoning (dangerous outdated info served with high confidence). Consider document lifecycle management.',
          'Issue 2 is query-document mismatch — rare conditions have limited corpus coverage, and the embedding model conflates phonetically similar medical terms. Consider medical ontology-aware retrieval.',
          'Issue 3 is a combination of lost-in-the-middle (for long assembled context) and query decomposition failure (multi-part query not broken into sub-queries).',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'rag-failure-comprehensive',
        difficulty: 'advanced',
        question: 'You are the tech lead for a financial services RAG system that answers questions about SEC filings, earnings reports, and market regulations. The system has been in production for 6 months and you have identified the following failure patterns from user feedback and monitoring: (1) 15% of queries return answers citing superseded regulations, (2) Queries about specific dollar amounts or dates often return information from the wrong filing, (3) Complex analyst questions about trends across multiple quarters get incomplete answers, (4) Competitors have been able to inject misleading content into your knowledge base through publicly filed documents with embedded adversarial text. Design a comprehensive remediation plan addressing all four failure modes with specific architectural changes, evaluation metrics, and a rollout strategy.',
        rubric: [
          { dimension: 'Failure Diagnosis', criteria: 'Correctly maps each symptom to its root cause: (1) stale embeddings/no temporal filtering, (2) chunk boundary splitting numeric entities + weak metadata filtering, (3) lost-in-the-middle + missing query decomposition, (4) context poisoning from adversarial inputs.' },
          { dimension: 'Architectural Fixes', criteria: 'Proposes concrete solutions: temporal metadata filtering with effective dates, entity-aware chunking for financial data, multi-step retrieval with query decomposition, and input sanitization/trust scoring for adversarial robustness.' },
          { dimension: 'Evaluation Design', criteria: 'Defines metrics for each failure mode: temporal accuracy rate, numeric precision, multi-part query completeness score, and adversarial robustness testing. Includes automated regression testing.' },
          { dimension: 'Production Safety', criteria: 'Addresses the financial domain stakes: confidence thresholds with abstention, human-in-the-loop for high-value queries, audit trails, and regulatory compliance considerations.' },
          { dimension: 'Rollout Strategy', criteria: 'Proposes phased deployment: shadow mode testing, A/B testing with human evaluation, canary rollout with automatic rollback triggers, and ongoing monitoring dashboards.' },
        ],
        referenceSolution: `**Failure Mode Analysis:**

1. **Superseded Regulations (Stale Embeddings):**
   - Root cause: Documents indexed without temporal metadata; no mechanism to deprecate or version embeddings when regulations are updated
   - Impact: Users making compliance decisions based on outdated rules — regulatory risk

2. **Wrong Filing for Specific Data (Chunk Boundary + Metadata Issues):**
   - Root cause: Financial data (dollar amounts, dates, filing identifiers) split across chunk boundaries; metadata (company, filing date, filing type) not used as hard filters
   - Impact: Incorrect financial data attribution — could lead to wrong investment decisions

3. **Incomplete Answers for Complex Queries (Lost-in-the-Middle + No Decomposition):**
   - Root cause: Complex multi-quarter trend queries assembled into 10+ chunks where middle chunks are ignored; no query decomposition to handle multi-part questions independently
   - Impact: Analysts get partial insights, miss critical trends

4. **Adversarial Content Injection (Context Poisoning):**
   - Root cause: Public SEC filings ingested without content trust scoring; adversarial text embedded in legitimate filings retrieved and passed to LLM
   - Impact: Manipulated answers could influence trading decisions

**Architectural Remediation:**

1. **Temporal Awareness System:**
   - Add effective_date and superseded_date metadata to every chunk
   - Implement temporal filtering: default to current regulations, allow historical queries with explicit date
   - Build a regulation versioning graph: when a new rule supersedes an old one, mark the old version and link to replacement
   - Automated staleness detection: flag chunks older than 90 days without freshness verification

2. **Financial Entity-Aware Chunking:**
   - Custom chunking that treats tables, financial statements, and data sections as atomic units
   - Entity linking: tag chunks with company ticker, filing type (10-K, 10-Q, 8-K), fiscal period, and specific data points
   - Hard metadata filters: "revenue for AAPL Q3 2024" must filter to AAPL + Q3-2024 before vector similarity
   - Structured extraction: pull numeric data into a structured database alongside vector store; use SQL for precise data queries, RAG for interpretive questions

3. **Multi-Step Retrieval for Complex Queries:**
   - Query decomposition: use an LLM to break "How did NVDA's gross margin trend compare to AMD across Q1-Q4 2024?" into 8 sub-queries (one per company per quarter)
   - Retrieve independently for each sub-query, then synthesize
   - Iterative refinement: if initial retrieval is insufficient, automatically expand the search
   - Context ordering: place most relevant chunks at beginning and end (sandwich pattern)

4. **Adversarial Robustness:**
   - Input sanitization: scan ingested documents for prompt injection patterns (instruction-like text, role-play attempts)
   - Trust scoring: assign trust tiers (T1: official SEC EDGAR filings, T2: company press releases, T3: third-party analysis); weight retrieval by trust tier
   - Output verification: cross-reference generated claims against T1 sources only
   - Anomaly detection: flag when retrieved chunks contain unusual formatting or instruction-like language

**Evaluation Metrics:**
- Temporal accuracy: % of answers citing current (non-superseded) sources — target 99%+
- Numeric precision: exact-match accuracy for dollar amounts, dates, percentages — target 95%+
- Multi-part completeness: % of query sub-parts addressed in the answer — target 90%+
- Adversarial robustness: % of adversarial test cases correctly rejected/ignored — target 98%+
- Overall faithfulness (RAGAS): ensure answers are grounded in retrieved context — target 0.9+

**Rollout Strategy:**
- Week 1-2: Deploy fixes in shadow mode — run new pipeline alongside production, compare outputs
- Week 3-4: A/B test with 10% of analyst traffic, human evaluation of answer quality
- Week 5: Canary to 50% with automatic rollback if faithfulness drops below 0.85 or latency exceeds P95 threshold
- Week 6: Full rollout with monitoring dashboard tracking all four failure metrics
- Ongoing: Weekly adversarial red-teaming, monthly human evaluation sample, quarterly staleness audit`,
        keyPoints: [
          'Each RAG failure mode has distinct symptoms that map to specific architectural root causes — diagnosis before treatment',
          'Financial data requires entity-aware chunking and structured metadata filtering, not just semantic similarity',
          'Temporal awareness must be a first-class system property, not an afterthought — embed versioning into the indexing pipeline',
          'Adversarial robustness requires defense in depth: input sanitization, trust scoring, and output verification',
          'Phased rollout with automatic rollback is essential in high-stakes domains where wrong answers have financial consequences',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Lost in the Middle: How Language Models Use Long Contexts (Liu et al., 2023)', url: 'https://arxiv.org/abs/2307.03172', type: 'article' },
    { title: 'Not All Contexts Are Equal: Teaching LLMs Credibility-aware Generation (Greshake et al.)', url: 'https://arxiv.org/abs/2404.06809', type: 'article' },
    { title: 'Precise Zero-Shot Dense Retrieval without Relevance Labels (HyDE)', url: 'https://arxiv.org/abs/2212.10496', type: 'article' },
    { title: 'Anthropic: Contextual Retrieval', url: 'https://www.anthropic.com/news/contextual-retrieval', type: 'article' },
    { title: 'RAGAS: Automated Evaluation of Retrieval Augmented Generation', url: 'https://arxiv.org/abs/2309.15217', type: 'article' },
  ],
}
