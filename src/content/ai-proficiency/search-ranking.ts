import { Topic } from '@/types/domain'

export const searchRanking: Topic = {
  slug: 'search-ranking',
  name: 'Search & Ranking',
  description: 'Design search systems combining lexical, semantic, and learned ranking approaches with LLM-powered re-ranking',
  domainSlug: 'ai-proficiency',
  category: 'ml-systems',
  difficulty: 'advanced',
  estimatedMinutes: 40,
  prerequisites: ['rag-architecture', 'model-selection'],
  relatedTopics: ['recommendation-systems', 'knowledge-graphs'],
  tags: ['search', 'ranking', 'bm25', 'semantic-search', 'learning-to-rank', 'ndcg', 'reranking'],
  learn: {
    sections: [
      {
        id: 'query-understanding',
        title: 'Query Understanding and Intent Classification',
        type: 'text',
        content: {
          body: 'Search begins before retrieval — understanding what the user actually wants. Query understanding transforms raw user input into a structured representation of intent, entities, and constraints. This pipeline includes query classification (navigational vs informational vs transactional), entity recognition, query expansion, spell correction, and intent disambiguation. Modern systems use LLMs to handle ambiguous and complex queries that rule-based systems cannot parse.',
          keyPoints: [
            'Intent classification determines retrieval strategy: navigational queries ("amazon login") need exact match, informational ("how to cook risotto") need semantic breadth, transactional ("buy running shoes size 10") need product filtering',
            'Query expansion adds related terms: "ML" → "machine learning", "NYC hotels" → "New York City accommodations" — traditional approaches use synonym dictionaries, modern ones use LLM-generated expansions',
            'Entity recognition extracts structured constraints: "red dress under $50 size M" → {color: red, category: dress, price_max: 50, size: M} — enables structured filtering before ranking',
            'Query rewriting with LLMs: rewrite ambiguous queries into multiple clear intents, then blend results — "apple" → ["Apple Inc technology company", "apple fruit recipes", "Apple product reviews"]',
          ],
          realWorld: 'Google processes queries through a deep query understanding pipeline including BERT-based intent classification. Amazon product search extracts 20+ structured attributes from natural language queries. Spotify uses query understanding to route between artist, track, playlist, and podcast results.',
        },
      },
      {
        id: 'lexical-and-semantic-retrieval',
        title: 'BM25, Semantic Search, and Hybrid Retrieval',
        type: 'text',
        content: {
          body: 'First-stage retrieval must be fast (sub-100ms) and high-recall (surface all potentially relevant documents). BM25 remains the strongest lexical baseline — it excels at exact keyword matching, rare terms, and entity names. Semantic search using dense embeddings captures meaning beyond keywords. Production systems combine both via hybrid search, using Reciprocal Rank Fusion (RRF) or learned fusion weights.',
          keyPoints: [
            'BM25 scores documents by term frequency, inverse document frequency, and document length normalization — it naturally boosts rare, discriminative terms and handles exact matches that embeddings miss',
            'Dense retrieval encodes queries and documents into the same vector space (bi-encoders like E5, BGE, GTE) — captures paraphrases and conceptual similarity but can miss exact terms and entity names',
            'Elastic Learned Sparse Encoder (ELSER) and SPLADE learn sparse representations that combine the interpretability and exact-match strength of BM25 with the semantic understanding of neural models',
            'Hybrid fusion strategies: RRF (rank-based, parameter-free), Convex Combination (score-based, requires normalization), Learned Fusion (per-query weights predicted by a classifier based on query characteristics)',
          ],
          realWorld: 'Elasticsearch 8.x supports native hybrid search with RRF. Vespa enables custom hybrid ranking with BM25 + vector features. Cohere Embed v3 produces both dense and sparse representations in a single model call, enabling hybrid search without separate BM25 indexing.',
        },
      },
      {
        id: 'learning-to-rank',
        title: 'Learning to Rank: Pointwise, Pairwise, and Listwise',
        type: 'text',
        content: {
          body: 'Learning to Rank (LTR) trains ML models to order search results by relevance. Given a query and a set of candidate documents, LTR models score each candidate using hundreds of features — query-document match signals, user engagement features, document quality signals, and freshness. The three paradigms differ in their loss function: pointwise predicts absolute relevance, pairwise learns relative ordering of pairs, and listwise optimizes the entire ranked list directly.',
          keyPoints: [
            'Pointwise approaches (linear regression, random forests) predict a relevance score for each query-document pair independently — simple but ignores relative ordering',
            'Pairwise approaches (RankNet, LambdaMART) learn from pairs of documents (A should rank above B) — LambdaMART (gradient boosted trees) remains the strongest traditional LTR model',
            'Listwise approaches (ListNet, SoftRank) optimize metrics like NDCG directly over the full ranked list — theoretically superior but harder to train and less interpretable',
            'Feature engineering for LTR: text match features (BM25, TF-IDF), semantic similarity (embedding cosine), click-through rate, dwell time, document freshness, authority signals (PageRank), user personalization features',
          ],
          realWorld: 'Microsoft Bing uses LambdaMART as a core ranking component. Airbnb search ranking uses a gradient boosted tree with 100+ features including location affinity, price sensitivity, and listing quality. LinkedIn job search uses a listwise approach optimized for application probability.',
        },
      },
      {
        id: 'evaluation-metrics',
        title: 'Search Evaluation: NDCG, MRR, and Beyond',
        type: 'text',
        content: {
          body: 'Measuring search quality requires metrics that account for position bias (users primarily look at top results), graded relevance (documents can be partially relevant), and diverse user intents. NDCG and MRR are the primary offline metrics, while online metrics (click-through rate, session success rate) measure real-world impact.',
          keyPoints: [
            'NDCG (Normalized Discounted Cumulative Gain): accounts for graded relevance and position — a highly relevant result at position 1 contributes much more than at position 10; normalized against the ideal ranking so scores are comparable across queries',
            'MRR (Mean Reciprocal Rank): measures how quickly users find the first relevant result — 1/rank of first relevant result, averaged across queries. Best for navigational queries with a single correct answer',
            'MAP (Mean Average Precision): precision at each relevant document position, averaged — good for queries where all relevant documents matter (comprehensive research queries)',
            'Online metrics: click-through rate (CTR), abandonment rate, time-to-first-click, session success rate, and reformulation rate — together these paint a picture of real-world search satisfaction',
          ],
          realWorld: 'The TREC evaluation campaigns use NDCG@10 as the primary metric for web search. Kaggle search competitions use MAP@K. Industry A/B tests typically use session-level metrics (success rate, abandonment) rather than query-level NDCG because user satisfaction is session-level.',
        },
      },
      {
        id: 'llm-reranking-personalization',
        title: 'LLM Re-Ranking and Personalized Search',
        type: 'text',
        content: {
          body: 'LLMs as re-rankers represent the cutting edge of search quality — they can deeply understand query-document relevance by reasoning about the full text of both. Unlike bi-encoders that compress documents to fixed vectors, LLM re-rankers (cross-encoders) jointly attend to query and document tokens. Personalization adds another dimension: ranking results not just by global relevance but by individual user preferences, history, and context.',
          keyPoints: [
            'LLM re-ranking approaches: pointwise (score each document 1-5), pairwise (which of A or B is more relevant?), and listwise (order these N documents) — listwise with models like RankGPT shows the strongest results on BEIR/TREC benchmarks',
            'Efficiency trade-offs: LLM re-ranking is 100-1000x slower than embedding retrieval — apply only to top-20/50 candidates from first-stage retrieval. Distill LLM rankers into smaller cross-encoders for production latency',
            'Click models (Position-Based Model, Cascade Model) de-bias click data by separating examination probability from relevance — essential for training ranking models on biased click logs',
            'Personalization features: user search history, clicked documents, dwell time patterns, demographic affinity, time-of-day context — balance between relevance and serendipity to avoid filter bubbles',
          ],
          realWorld: 'Cohere Rerank v3 uses a cross-encoder trained on millions of search judgments. Google uses BERT and later models for re-ranking web search results (announced 2019, transformative impact on search quality). Amazon personalizes product search results based on purchase history, browse patterns, and inferred preferences.',
        },
      },
    ],
  },
  visualize: {
    type: 'search-ranking-viz',
    description: 'Trace a query through the full search pipeline from understanding through retrieval, ranking, and evaluation',
    controls: [
      {
        id: 'retrieval-stage',
        type: 'select',
        label: 'First-Stage Retrieval',
        options: ['bm25-only', 'semantic-only', 'hybrid-rrf', 'learned-sparse'],
        defaultValue: 'hybrid-rrf',
      },
      {
        id: 'ranking-model',
        type: 'select',
        label: 'Ranking Model',
        options: ['bm25-baseline', 'lambdamart', 'cross-encoder', 'llm-reranker'],
        defaultValue: 'cross-encoder',
      },
      {
        id: 'personalization',
        type: 'toggle',
        label: 'Enable Personalization',
        defaultValue: true,
      },
      {
        id: 'candidates-reranked',
        type: 'slider',
        label: 'Candidates to Re-rank',
        min: 10,
        max: 100,
        defaultValue: 30,
      },
    ],
    scenarios: [
      {
        name: 'Traditional Web Search',
        description: 'BM25 retrieval with LambdaMART ranking — proven, fast, interpretable',
        config: { retrievalStage: 'bm25-only', rankingModel: 'lambdamart', personalization: false, candidatesReranked: 50 },
      },
      {
        name: 'Modern Semantic Search',
        description: 'Hybrid retrieval with cross-encoder re-ranking — highest quality for document search',
        config: { retrievalStage: 'hybrid-rrf', rankingModel: 'cross-encoder', personalization: false, candidatesReranked: 30 },
      },
      {
        name: 'Personalized E-Commerce Search',
        description: 'Hybrid retrieval with personalized LLM re-ranking — balances relevance with user preferences',
        config: { retrievalStage: 'hybrid-rrf', rankingModel: 'llm-reranker', personalization: true, candidatesReranked: 20 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-ecommerce-search',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design a search and ranking system for a marketplace with 50M product listings, 100M monthly active users, and 500M searches/day. The catalog includes products in 30 languages. Users search with natural language ("comfy office chair under $300 with lumbar support"), filters (price, brand, rating), and visual search (upload a photo). The system must handle: multi-language queries, spelling errors in 5% of queries, emerging product categories (new product types weekly), and seller-boosted results (paid placements) that must be clearly distinguished from organic results. Design the complete pipeline from query understanding through ranking, including how you would evaluate and iterate.',
        requirements: [
          'Design the query understanding pipeline handling multi-language, spell correction, entity extraction, and intent classification',
          'Architect multi-stage retrieval supporting text, structured filters, and visual similarity — all within 200ms P95 latency budget',
          'Specify the ranking model architecture with feature groups, training data generation (click model for de-biasing), and model choices',
          'Handle paid placements (sponsored results) within the ranking framework — compliance with marketplace regulations and user trust',
          'Define the evaluation framework: offline metrics, online A/B testing methodology, and the feedback loop for continuous improvement',
        ],
        hints: [
          'For multi-language: consider a multilingual embedding model (E5-multilingual, multilingual-E5-large) that maps all languages to a shared vector space, eliminating the need for query translation.',
          'Click model for training data: use a Position-Based Model to separate P(examine) from P(click|relevant,examined) — this gives you unbiased relevance labels from biased click data.',
          'Sponsored results: train the organic ranking model separately from the ads ranking model. Interleave sponsored results at fixed positions (e.g., positions 1, 4, 8) clearly labeled as "Sponsored" to maintain user trust while satisfying advertisers.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'search-quality-degradation',
        difficulty: 'advanced',
        question: 'You are the search lead at a job marketplace. Over the past month, your key metrics have degraded: NDCG@5 dropped from 0.72 to 0.65, search abandonment increased from 12% to 18%, and mean time-to-first-click increased by 2 seconds. The ranking model (LambdaMART with 200 features) has not been retrained in 3 months. The company recently expanded to 5 new countries, added a "remote jobs" filter, and the job market has shifted significantly (AI/ML roles surging). Diagnose the potential root causes, design an investigation plan, and propose both short-term fixes and long-term architectural improvements.',
        rubric: [
          { dimension: 'Root Cause Analysis', criteria: 'Identifies multiple plausible causes: model staleness (market shift not reflected in 3-month-old model), distribution shift from new countries (different query patterns, languages), new feature interaction bugs (remote filter interacting poorly with location-based ranking), and cold-start for new job categories.' },
          { dimension: 'Investigation Methodology', criteria: 'Proposes systematic debugging: segment metrics by country (new vs existing), by query type (new categories vs established), by filter usage (remote vs non-remote). Uses offline evaluation on recent relevance judgments to isolate model degradation from serving issues.' },
          { dimension: 'Short-Term Fixes', criteria: 'Proposes immediate actions: retrain model on fresh data, add country-specific features, check for bugs in remote filter interaction, implement query-level fallback (if ranking confidence is low, fall back to freshness-weighted results).' },
          { dimension: 'Long-Term Architecture', criteria: 'Proposes: continuous model retraining (weekly/daily), country-specific ranking models or features, LLM re-ranking for new categories with sparse training data, and improved monitoring/alerting on per-segment metrics to catch degradation earlier.' },
          { dimension: 'Evaluation and Monitoring', criteria: 'Designs a monitoring system: per-country NDCG tracking, automated model staleness detection (distribution drift between training and serving data), segment-level alerting thresholds, and a model retraining trigger when metric degradation exceeds threshold.' },
        ],
        referenceSolution: `**Root Cause Analysis:**
Multiple contributing factors likely compound:
1. Model staleness: the job market shifted significantly (AI/ML surge) — the 3-month-old model has not learned relevance patterns for new high-volume query categories
2. Geographic expansion: 5 new countries introduce query patterns, languages, and job market dynamics not represented in training data — the model underperforms for these segments
3. Remote filter interaction: the new "remote" filter may interact unexpectedly with location-based features (e.g., location match features fire incorrectly when remote is selected)
4. Cold-start for new categories: emerging job categories (AI/ML, GenAI) lack sufficient click history for LTR features to be meaningful
5. Potential label noise: if relevance judgments are derived from clicks, position bias in the degrading system creates a feedback loop

**Investigation Plan:**
1. Segment analysis (day 1-2):
   - Split all metrics by: new countries vs existing, remote-filter queries vs non-remote, emerging categories vs established
   - Hypothesis: if degradation is concentrated in new segments, root cause is coverage/cold-start; if uniform, root cause is model staleness
2. Offline evaluation (day 2-3):
   - Collect fresh relevance judgments (human raters) for 500 queries across segments
   - Evaluate current model on fresh judgments vs 3-month-old judgments — measures model staleness
   - Compare BM25 baseline on fresh judgments — if BM25 improved relative to LTR model, model is stale
3. Feature analysis (day 3-4):
   - Check feature distributions: are new country queries hitting feature coverage gaps?
   - Validate remote filter interaction with location features — run ablation removing location features for remote queries
4. Query analysis (day 4-5):
   - Sample abandoned queries — manually examine results for quality issues
   - Cluster abandonment by query type to identify systematic failures

**Short-Term Fixes (Week 1-2):**
1. Emergency model retrain on last 4 weeks of click data (with position de-biasing) — expected to recover 50%+ of NDCG drop
2. Bug fix: add a feature interaction for remote filter × location to prevent location mismatch penalty for remote jobs
3. Freshness boost: for emerging categories (AI/ML), add a recency weight — newer job postings ranked higher when category has sparse history
4. Country fallback: for new countries with <1M impressions, use a global model with country-specific salary/location normalization rather than country-specific features that lack data
5. Query expansion for new categories: "GenAI engineer" → also retrieve "generative AI", "LLM engineer", "AI/ML engineer"

**Long-Term Architecture:**
1. Continuous retraining pipeline: daily model retraining with automatic deployment if offline metrics improve, weekly full retraining with expanded feature exploration
2. LLM re-ranking for tail queries: for queries with low model confidence (low variance in candidate scores), apply an LLM re-ranker that can understand job-query relevance from text alone
3. Multi-market architecture: shared base model with country-specific adaptation layers (fine-tuning heads per market)
4. Semantic understanding upgrade: replace pure LambdaMART with a neural re-ranker (cross-encoder) that understands job descriptions semantically, reducing dependence on click-derived features
5. Exploration mechanism: for new job categories, use Thompson Sampling to show diverse results and rapidly learn relevance patterns

**Monitoring and Alerting:**
- Per-country, per-category NDCG@5 dashboards with 7-day rolling averages
- Automated alert when any segment drops >5% from 30-day baseline
- Model staleness metric: KL divergence between training data feature distributions and live serving distributions — alert when >0.1
- A/B test infrastructure for all ranking changes with 48-hour minimum duration and segment-level analysis
- Quarterly relevance judgment refresh with human raters to maintain ground-truth quality`,
        keyPoints: [
          'Search quality degradation is rarely caused by a single factor — systematic segmented analysis (by country, query type, feature usage) is essential to isolate root causes',
          'Model staleness is the most common cause of gradual search quality decline — continuous retraining pipelines should be standard infrastructure',
          'Geographic expansion requires deliberate cold-start strategies: global models with local adaptation, not blind application of models trained on different markets',
          'Position bias in click data creates feedback loops: degrading results get fewer clicks, which makes retraining on stale clicks reinforce the degradation',
          'Monitoring must be segment-level, not aggregate — aggregate metrics can hide severe degradation in specific user segments or query categories',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Introduction to Information Retrieval (Stanford NLP)', url: 'https://nlp.stanford.edu/IR-book/information-retrieval-book.html', type: 'documentation' },
    { title: 'From RankNet to LambdaMART (Microsoft Research)', url: 'https://www.microsoft.com/en-us/research/publication/from-ranknet-to-lambdarank-to-lambdamart-an-overview/', type: 'article' },
    { title: 'Is ChatGPT Good at Search? LLMs as Re-Ranking Agents (RankGPT)', url: 'https://arxiv.org/abs/2304.09542', type: 'article' },
    { title: 'BEIR: Heterogeneous Benchmark for Zero-Shot Evaluation of IR Models', url: 'https://arxiv.org/abs/2104.08663', type: 'article' },
    { title: 'Elasticsearch Learning to Rank Plugin Documentation', url: 'https://elasticsearch-learning-to-rank.readthedocs.io/', type: 'documentation' },
  ],
}
