import { Topic } from '@/types/domain'

export const recommendationSystems: Topic = {
  slug: 'recommendation-systems',
  name: 'Recommendation Systems with LLMs',
  description: 'Design hybrid recommendation systems leveraging LLMs for explanation, diversity, and cold-start mitigation',
  domainSlug: 'ai-proficiency',
  category: 'ml-systems',
  difficulty: 'advanced',
  estimatedMinutes: 40,
  prerequisites: ['rag-architecture', 'model-selection'],
  relatedTopics: ['search-ranking', 'knowledge-graphs'],
  tags: ['recommendations', 'collaborative-filtering', 'embeddings', 'two-tower', 'personalization', 'cold-start'],
  learn: {
    sections: [
      {
        id: 'recsys-foundations',
        title: 'Recommendation Paradigms: Collaborative, Content-Based, and Hybrid',
        type: 'text',
        content: {
          body: 'Recommendation systems predict user preferences by exploiting patterns in interaction data (collaborative filtering), item attributes (content-based), or both (hybrid). Collaborative filtering discovers latent structure — users who behaved similarly in the past will likely agree in the future. Content-based methods represent items by their features and match them to user profiles. Modern production systems are almost always hybrid, combining multiple signals with learned weights.',
          keyPoints: [
            'Collaborative filtering (CF) decomposes the user-item interaction matrix into latent factors — matrix factorization (ALS, SVD++) and neural CF (NCF) are foundational approaches',
            'Content-based filtering uses item metadata (text, images, categories) to build item representations and matches them against user preference vectors',
            'Hybrid approaches combine CF and content signals — Netflix uses both behavioral patterns and content features, weighting them per context',
            'The cold-start problem arises when new users or items have insufficient interaction history — content features and LLM-generated representations help bridge the gap',
          ],
          realWorld: 'Netflix combines collaborative filtering with content features (genre, cast, synopsis embeddings). Spotify Discover Weekly uses collaborative filtering over listening sessions. Amazon product recommendations blend purchase history CF with content similarity.',
        },
      },
      {
        id: 'two-tower-architecture',
        title: 'Two-Tower Architecture: Retrieval and Ranking',
        type: 'text',
        content: {
          body: 'Production recommendation systems operate in two stages: retrieval (candidate generation) narrows millions of items to hundreds of candidates in milliseconds, then ranking scores and orders those candidates with a more expressive model. The two-tower architecture trains separate user and item encoders that map to a shared embedding space, enabling fast approximate nearest neighbor retrieval at serving time.',
          keyPoints: [
            'The user tower encodes user features (demographics, history, context) into a dense vector; the item tower encodes item features — dot product between them predicts relevance',
            'At serving time, item embeddings are pre-computed and indexed in an ANN store (FAISS, ScaNN); only the user embedding is computed online, enabling sub-10ms retrieval over billions of items',
            'The ranking stage uses a feature-rich model (deep cross networks, DLRM, wide-and-deep) with cross-features between user and item that are too expensive for retrieval',
            'Multi-objective ranking balances engagement (clicks), satisfaction (dwell time, saves), and business metrics (revenue, diversity) via scalarization or Pareto optimization',
          ],
          realWorld: 'YouTube uses a two-tower model for candidate generation (described in their 2019 RecSys paper), followed by a ranking model with hundreds of features. TikTok For You page uses a similar architecture with a heavy ranking model that processes ~1000 candidates.',
        },
      },
      {
        id: 'embedding-based-recommendations',
        title: 'Embedding-Based Recommendations and Representation Learning',
        type: 'text',
        content: {
          body: 'Modern recommendation systems learn dense representations for users, items, and contexts. These embeddings capture semantic meaning beyond explicit features — item2vec learns item co-occurrence patterns similar to word2vec, while graph neural networks propagate collaborative signals across the interaction graph. LLM embeddings unlock rich text-based item representations without manual feature engineering.',
          keyPoints: [
            'Item2vec and Prod2vec learn embeddings from co-occurrence in sessions/carts — items frequently consumed together land near each other in embedding space',
            'Graph Neural Networks (PinSage, LightGCN) propagate information across the user-item bipartite graph, learning higher-order collaborative patterns',
            'LLM-generated embeddings (e.g., embedding item titles+descriptions with text-embedding-3-large) provide strong content representations, especially for cold-start items',
            'Multi-modal embeddings combine text, image (CLIP), and behavioral signals into a unified item representation — this enables cross-modal retrieval and transfer learning across domains',
          ],
          realWorld: 'Pinterest PinSage processes billions of pins using graph neural networks for related pin recommendations. Airbnb listing embeddings (listing2vec) learned from booking sessions power similar listing recommendations. Shopify uses LLM embeddings for product recommendations across merchants with sparse interaction data.',
        },
      },
      {
        id: 'llm-enhanced-recommendations',
        title: 'LLMs for Explanation, Diversity, and Cold-Start',
        type: 'text',
        content: {
          body: 'Large Language Models augment traditional recommendation systems in three key ways: generating natural-language explanations for why items are recommended (increasing trust and click-through), improving diversity by understanding item semantics beyond collaborative signals, and solving cold-start by generating rich representations from minimal item metadata.',
          keyPoints: [
            'LLM-generated explanations: given a user profile and recommended item, an LLM generates personalized reasoning ("Because you enjoyed X which shares Y theme with this item") — increases conversion 10-20% in A/B tests',
            'Diversity via semantic understanding: LLMs can assess conceptual similarity beyond embedding distance, enabling diversification that avoids redundant recommendations while maintaining relevance',
            'Cold-start mitigation: for new items with only a title and description, LLMs generate synthetic interaction signals or map items to existing taste clusters based on textual analysis',
            'Conversational recommendations: LLMs enable multi-turn preference elicitation ("What mood are you in?", "Do you prefer X or Y?") that rapidly builds user profiles without historical data',
          ],
          realWorld: 'Amazon uses LLMs to generate review summaries and recommendation explanations. Netflix experimented with GPT-generated personalized movie synopses that highlight aspects matching user taste. Spotify uses LLMs to explain Discover Weekly picks.',
        },
      },
      {
        id: 'real-time-personalization',
        title: 'Real-Time Personalization and Online Learning',
        type: 'text',
        content: {
          body: 'Static batch recommendations miss the dynamic nature of user intent — a user browsing running shoes at 7 AM has different needs than the same user browsing gifts at 9 PM. Real-time personalization updates recommendations within seconds of new signals, using streaming feature stores, online model updates, and contextual bandits to balance exploration vs exploitation.',
          keyPoints: [
            'Feature freshness matters: real-time features (last 5 items viewed, current session category distribution) outperform batch features for short-term intent — streaming feature stores (Feast, Tecton) serve sub-50ms feature lookups',
            'Online learning updates model weights incrementally on new interactions without full retraining — techniques include incremental matrix factorization and online gradient descent on ranking models',
            'Contextual bandits (LinUCB, Thompson Sampling) balance showing known-good recommendations (exploitation) vs exploring uncertain candidates (exploration) to continuously improve',
            'Session-based recommendations use transformer architectures (SASRec, BERT4Rec) to model the sequential nature of user behavior within a single session, capturing intent shifts in real time',
          ],
          realWorld: 'DoorDash uses real-time personalization to reorder restaurant suggestions based on time of day, weather, and recent orders. Instagram Explore updates within minutes of new likes. LinkedIn feed ranking incorporates real-time engagement signals.',
        },
      },
    ],
  },
  visualize: {
    type: 'recsys-pipeline-viz',
    description: 'Explore the two-tower recommendation architecture from candidate generation through ranking, with configurable signals and objectives',
    controls: [
      {
        id: 'retrieval-method',
        type: 'select',
        label: 'Retrieval Approach',
        options: ['collaborative-filtering', 'content-based', 'two-tower', 'graph-based'],
        defaultValue: 'two-tower',
      },
      {
        id: 'ranking-objective',
        type: 'select',
        label: 'Ranking Objective',
        options: ['engagement-only', 'multi-objective', 'diversity-aware'],
        defaultValue: 'multi-objective',
      },
      {
        id: 'cold-start-handling',
        type: 'select',
        label: 'Cold Start Strategy',
        options: ['none', 'content-fallback', 'llm-augmented'],
        defaultValue: 'llm-augmented',
      },
      {
        id: 'candidate-count',
        type: 'slider',
        label: 'Candidates Retrieved',
        min: 50,
        max: 2000,
        defaultValue: 500,
      },
    ],
    scenarios: [
      {
        name: 'E-Commerce Product Recommendations',
        description: 'Two-tower retrieval with multi-objective ranking balancing revenue, relevance, and diversity',
        config: { retrievalMethod: 'two-tower', rankingObjective: 'multi-objective', coldStartHandling: 'llm-augmented', candidateCount: 500 },
      },
      {
        name: 'Content Platform (Cold-Start Heavy)',
        description: 'LLM-augmented embeddings for new content with content-based fallback for sparse users',
        config: { retrievalMethod: 'content-based', rankingObjective: 'diversity-aware', coldStartHandling: 'llm-augmented', candidateCount: 200 },
      },
      {
        name: 'Social Media Feed',
        description: 'Graph-based retrieval leveraging social connections with engagement-optimized ranking',
        config: { retrievalMethod: 'graph-based', rankingObjective: 'engagement-only', coldStartHandling: 'content-fallback', candidateCount: 1000 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-video-recsys',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design a recommendation system for a short-form video platform (similar to TikTok/Reels) that serves 50M daily active users. The platform ingests 500K new videos daily. Users have diverse, rapidly shifting interests within a single session. The system must handle: extreme cold-start (most videos are < 24 hours old), real-time personalization (adapt within 5 interactions), multi-modal content understanding (video, audio, text overlays), and creator fairness (new creators must get fair exposure). Design the full pipeline from content ingestion to serving.',
        requirements: [
          'Design the content understanding pipeline that generates multi-modal embeddings for new videos within minutes of upload',
          'Architect the two-stage retrieval + ranking system with specific model choices and latency budgets',
          'Solve cold-start for both new users (no history) and new videos (no engagement signals) using LLM-augmented approaches',
          'Implement real-time personalization that adapts to intra-session interest shifts using sequential models',
          'Address creator fairness with exploration mechanisms that give new content exposure while maintaining user satisfaction',
        ],
        hints: [
          'For multi-modal embeddings, consider a pipeline: frame sampling → CLIP embeddings, audio → Whisper transcription → text embeddings, OCR on overlays — fuse these into a single video vector.',
          'Cold-start for videos: use multi-modal embeddings for initial retrieval, then rapidly update with early engagement signals (first 100 views) using online learning.',
          'Creator fairness: implement a Thompson Sampling bandit that gives uncertain (new) videos higher exploration probability, with a minimum impression guarantee for qualifying content.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'recsys-llm-integration-assessment',
        difficulty: 'advanced',
        question: 'You are the ML lead at a large e-commerce company. The existing recommendation system uses collaborative filtering (matrix factorization) and has been in production for 3 years. Leadership wants to integrate LLMs to improve recommendations. The catalog has 10M products, 200M users, and processes 1B interactions/day. Challenges: (1) 40% of products are new each quarter (high cold-start), (2) users complain recommendations are too similar/narrow, (3) customer support gets questions about "why was this recommended?" Design how you would integrate LLMs into the existing system — covering architecture changes, specific LLM use cases, evaluation strategy, cost management, and a phased rollout plan.',
        rubric: [
          { dimension: 'Architecture Integration', criteria: 'Proposes a layered integration that augments (not replaces) existing CF system. Identifies where LLMs add value: embedding generation for cold-start items, explanation generation, diversity re-ranking, and conversational elicitation. Shows awareness of latency/cost constraints.' },
          { dimension: 'Cold-Start Solution', criteria: 'Designs a specific pipeline for new products: LLM processes title + description + images → generates rich embeddings and category/attribute predictions → enables immediate inclusion in retrieval. Compares against existing content-based fallback.' },
          { dimension: 'Diversity and Exploration', criteria: 'Uses LLM semantic understanding for diversification beyond embedding distance. Proposes intent-aware diversification (not random) — LLM identifies different "reasons to buy" for candidate items and ensures multiple reasons are represented.' },
          { dimension: 'Cost and Latency Management', criteria: 'Addresses the reality of calling LLMs at 1B interactions/day scale. Proposes batch pre-computation (explanations generated offline), caching strategies, smaller models for latency-critical paths, and reserves large LLMs for high-value interactions.' },
          { dimension: 'Evaluation and Rollout', criteria: 'Defines online metrics (CTR, conversion, diversity index, explanation engagement) and offline metrics (recall@K, NDCG, coverage). Proposes phased rollout: shadow mode → 5% A/B → progressive ramp with guardrails on business metrics.' },
        ],
        referenceSolution: `**Architecture Integration Strategy:**
- Layer 1 (unchanged): Existing CF system continues as primary retrieval signal — it has 3 years of learned patterns and handles the majority of traffic
- Layer 2 (new): LLM-augmented embedding service generates text embeddings for all products using their title, description, reviews, and attribute text — indexed in a separate ANN store for content-based retrieval
- Layer 3 (new): LLM-powered re-ranker sits after candidate generation, diversifies and re-orders top-100 candidates using semantic understanding
- Layer 4 (new): Explanation generation service produces natural-language justifications for final recommendations, pre-computed in batch for top recommendations and generated on-demand for long-tail
- Architecture principle: LLM components are additive — if they fail or have high latency, the system degrades gracefully to the existing CF pipeline

**Cold-Start Pipeline for New Products:**
- On product creation: extract title, description, bullet points, category, images
- Pass through an embedding pipeline: text → text-embedding-3-large (3072d), images → CLIP ViT-L (768d), combined → projection to shared 256d space
- LLM generates structured attributes: use cases, target audience, style descriptors, occasion tags — these become filterable metadata
- New product immediately enters the content-based retrieval index; within 6 hours, early engagement signals (impressions, clicks) are incorporated via online learning
- Fallback: if embedding service is slow, use category-based popularity recommendations for the first hour

**Diversity via LLM Semantic Understanding:**
- After candidate generation (top-200 from CF + content), use an LLM to cluster candidates by "purchase intent" (gift, self-use, replacement, exploration)
- Apply Maximal Marginal Relevance (MMR) within each intent cluster to reduce redundancy
- LLM identifies "why this item is interesting" for each candidate — ensure the final slate covers multiple distinct reasons
- Implement a diversity constraint: no more than 3 items from the same leaf category in a page of 20 recommendations
- A/B test diversity levels: measure both satisfaction (long-term retention) and short-term CTR

**Cost and Latency Management:**
- Batch pre-computation: generate embeddings for all 10M products weekly (cost: ~$500 with text-embedding-3-large at $0.00013/1K tokens)
- Explanations: pre-compute for top-1000 recommendations per user segment (not per user) — cache hit rate ~70%
- Real-time path: use a distilled 7B model (fine-tuned for re-ranking) for the latency-critical ranking step — 50ms P95 on GPU inference
- Reserve GPT-4 class models for: explanation generation (async, behind the UI), conversational recommendation (small % of users), and cold-start attribute extraction (batch)
- Total incremental cost: ~$50K/month at current scale — justified by projected 5-8% conversion lift

**Evaluation and Phased Rollout:**
- Offline metrics: Recall@50 (retrieval), NDCG@10 (ranking), catalog coverage, intra-list diversity (ILD)
- Online metrics: CTR, add-to-cart rate, conversion, revenue per session, diversity index, explanation click-through, user retention (D7, D30)
- Guardrails: revenue per session must not drop > 2%, average session length must not decrease
- Phase 1 (weeks 1-4): Shadow mode — LLM components run in parallel, log predictions, no user impact. Measure latency and cost.
- Phase 2 (weeks 5-8): 5% A/B test of LLM-augmented cold-start retrieval only (lowest risk, highest expected impact)
- Phase 3 (weeks 9-12): Add diversity re-ranking to treatment group, measure satisfaction and diversity metrics
- Phase 4 (weeks 13-16): Add explanation generation, measure engagement with explanations and downstream conversion
- Phase 5: Full ramp to 100% with progressive rollout (10% → 25% → 50% → 100%) and automatic rollback triggers`,
        keyPoints: [
          'LLMs should augment existing recommendation systems, not replace them — collaborative filtering signals from billions of interactions remain the strongest relevance signal',
          'The highest-ROI LLM applications in RecSys are cold-start embedding generation (immediate impact on 40% of catalog) and explanation generation (user trust and engagement)',
          'Cost management at scale requires a tiered approach: batch pre-computation for embeddings, smaller models for real-time ranking, large models reserved for high-value async tasks',
          'Diversity should be intent-aware, not random — LLMs understand semantic differences between items that embeddings may miss',
          'Phased rollout with guardrails on business metrics is essential — recommendation changes can tank revenue if diversity comes at the cost of relevance',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Deep Neural Networks for YouTube Recommendations (Covington et al., 2016)', url: 'https://research.google/pubs/deep-neural-networks-for-youtube-recommendations/', type: 'article' },
    { title: 'PinSage: Graph Convolutional Neural Networks for Web-Scale Recommender Systems', url: 'https://arxiv.org/abs/1806.01973', type: 'article' },
    { title: 'Recommender Systems with LLMs — A Survey (2024)', url: 'https://arxiv.org/abs/2305.19860', type: 'article' },
    { title: 'Two-Tower Models for Retrieval (Google Research)', url: 'https://blog.google/products/search/search-language-understanding-bert/', type: 'documentation' },
    { title: 'Meta DLRM: Deep Learning Recommendation Model', url: 'https://arxiv.org/abs/1906.00091', type: 'article' },
  ],
}
