import { Topic } from '@/types/domain'

export const vectorDatabases: Topic = {
  slug: 'vector-databases',
  name: 'Vector Databases Deep Dive',
  description: 'Understand vector indexing algorithms, database architectures, and scaling strategies for similarity search at billions of vectors',
  domainSlug: 'ai-proficiency',
  category: 'rag',
  difficulty: 'intermediate',
  estimatedMinutes: 40,
  prerequisites: ['rag-architecture'],
  relatedTopics: ['rag-architecture', 'ai-cost-optimization'],
  tags: ['vector-search', 'hnsw', 'embeddings', 'similarity-search', 'hybrid-search', 'indexing'],
  learn: {
    sections: [
      {
        id: 'vector-indexing-algorithms',
        title: 'Vector Indexing: HNSW, IVF, and Product Quantization',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'HNSW (Hierarchical Navigable Small World)',
              description: 'A graph-based index where vectors are nodes connected to their approximate nearest neighbors. Multiple layers form a hierarchy — top layers are sparse (long-range connections for fast navigation), bottom layers are dense (fine-grained local search). Greedy traversal from top layer down finds approximate nearest neighbors.',
              pros: ['Best recall/speed trade-off for most use cases', 'No training phase — index is built incrementally', 'Excellent for high-dimensional vectors (768-3072d)', 'Supports real-time insertions without full rebuild'],
              cons: ['High memory usage (graph structure + vectors in RAM)', 'Build time scales with dataset size and connectivity (M parameter)', 'Not ideal for extremely large datasets (>1B vectors) without sharding'],
              bestFor: 'Default choice for most vector search applications <100M vectors where high recall and low latency matter',
            },
            {
              name: 'IVF (Inverted File Index)',
              description: 'Clusters vectors into N partitions using k-means. At query time, only searches the closest nprobe partitions rather than the full dataset. Often combined with PQ for compression (IVF-PQ).',
              pros: ['Lower memory than HNSW (only stores centroids + compressed vectors)', 'Trainable trade-off: more probes = higher recall, fewer probes = faster', 'Works well with Product Quantization for extreme compression'],
              cons: ['Requires training phase (k-means clustering)', 'Lower recall than HNSW at same speed for high-dimensional data', 'Static partitions — data distribution changes require re-clustering'],
              bestFor: 'Large datasets (100M-1B vectors) where memory is constrained and some recall loss is acceptable',
            },
            {
              name: 'Product Quantization (PQ)',
              description: 'Compresses vectors by splitting them into sub-vectors, then quantizing each sub-vector to the nearest centroid in a learned codebook. A 768d float32 vector (3KB) can be compressed to 48-96 bytes (30-60x compression).',
              pros: ['Dramatic memory reduction (30-60x compression)', 'Enables billion-scale search on commodity hardware', 'Distance computation on compressed representations (no decompression needed)'],
              cons: ['Lossy compression — reduced recall, especially for similar vectors', 'Requires training on representative data', 'Not suitable when exact similarity is critical'],
              bestFor: 'Billion-scale datasets, cost-sensitive deployments, first-stage retrieval before reranking with exact vectors',
            },
            {
              name: 'Flat (Brute-Force) Index',
              description: 'Computes exact distances between the query vector and every vector in the dataset. Guarantees perfect recall but O(N) cost per query.',
              pros: ['100% recall — mathematically guaranteed nearest neighbors', 'No index build time or training', 'No approximation error — perfect for ground truth evaluation'],
              cons: ['O(N) per query — unusable for large datasets', 'High latency (>1s for 1M vectors at 768d)', 'No compression — full vectors must be in memory'],
              bestFor: 'Datasets <50K vectors, ground truth evaluation, validating approximate index quality',
            },
          ],
        },
      },
      {
        id: 'database-architectures',
        title: 'Vector Database Architectures Compared',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Pinecone',
              description: 'Fully managed, serverless vector database. Separates storage and compute, supports automatic scaling, and provides a simple API. Indexes are distributed and replicated across availability zones.',
              pros: ['Zero operational overhead — fully managed serverless', 'Automatic scaling and high availability', 'Hybrid search (sparse + dense vectors) built-in', 'Strong consistency guarantees'],
              cons: ['Vendor lock-in (proprietary, no self-hosted option)', 'Can be expensive at scale (per-vector pricing)', 'Limited query flexibility (no complex filtering without namespaces)', 'Opaque performance characteristics'],
              bestFor: 'Teams wanting fast time-to-production without infrastructure expertise, startups iterating quickly, applications <100M vectors',
            },
            {
              name: 'pgvector (PostgreSQL Extension)',
              description: 'Adds vector similarity search to PostgreSQL. Stores vectors alongside relational data, supports HNSW and IVFFlat indexes, and inherits all PostgreSQL features (ACID, joins, complex queries).',
              pros: ['No new infrastructure — uses existing PostgreSQL', 'SQL joins between vectors and relational data', 'ACID transactions and strong consistency', 'Rich filtering via standard SQL WHERE clauses'],
              cons: ['Single-node scaling limits (practical limit ~10M vectors per table)', 'Slower than purpose-built vector DBs at scale', 'HNSW index rebuild for parameter changes', 'Connection pool limits affect concurrent queries'],
              bestFor: 'Teams with existing PostgreSQL infrastructure, applications needing complex relational+vector queries, datasets <10M vectors',
            },
            {
              name: 'Weaviate',
              description: 'Open-source vector database with built-in vectorization (auto-embed text/images), hybrid search (BM25 + vector), multi-tenancy, and a GraphQL API. Supports HNSW with configurable consistency.',
              pros: ['Built-in vectorization modules (no external embedding pipeline needed)', 'Native hybrid search (BM25 + vector in single query)', 'Multi-tenancy for SaaS applications', 'GraphQL and REST APIs with rich query language'],
              cons: ['Higher memory usage than competitors (full HNSW graph in RAM)', 'GraphQL API has learning curve', 'Clustering/replication setup is complex', 'Slower cold start due to HNSW graph loading'],
              bestFor: 'Applications needing integrated vectorization, hybrid search, and multi-tenancy — especially multi-modal search (text + images)',
            },
            {
              name: 'Qdrant',
              description: 'High-performance vector database written in Rust. Focuses on production reliability with payload filtering, horizontal scaling, and advanced quantization (scalar, product, binary). Supports on-disk indexes for cost efficiency.',
              pros: ['Excellent performance (Rust implementation)', 'Rich payload filtering with indexed fields', 'Scalar and binary quantization for memory efficiency', 'On-disk HNSW for datasets larger than RAM'],
              cons: ['Smaller ecosystem than Pinecone/Weaviate', 'Self-hosted requires operational knowledge', 'Cloud offering is newer/less mature', 'Limited built-in vectorization'],
              bestFor: 'Performance-critical applications needing fast filtered search, teams comfortable with self-hosting, large datasets needing on-disk indexes',
            },
          ],
        },
      },
      {
        id: 'hybrid-search-implementation',
        title: 'Hybrid Search Implementation',
        type: 'text',
        content: {
          body: 'Hybrid search combines dense vector search (semantic similarity) with sparse retrieval (BM25/keyword matching) to get the best of both worlds. Dense search handles paraphrases and conceptual similarity; sparse search handles exact keywords, acronyms, and proper nouns that embeddings may miss.',
          keyPoints: [
            'Reciprocal Rank Fusion (RRF) merges ranked lists: score(d) = sum(1 / (k + rank_i(d))) across retrievers. Simple, parameter-free (k=60 typical), and surprisingly effective. No score normalization needed since it operates on ranks',
            'Linear combination requires score normalization: normalize both dense and sparse scores to [0,1], then alpha * dense_score + (1-alpha) * sparse_score. Alpha typically 0.5-0.7 (bias toward dense for semantic tasks)',
            'Sparse vectors via SPLADE or BM25: SPLADE learns sparse representations that capture term importance with expansion (adding related terms). Better than raw BM25 but requires training. Pinecone and Weaviate support sparse+dense natively',
            'Implementation pattern: retrieve top-K from each source independently (e.g., top-100 from vector, top-100 from BM25), merge using RRF, rerank combined top-N with cross-encoder for final results',
          ],
          realWorld: 'Elasticsearch 8.x supports hybrid search natively with RRF. Pinecone launched sparse-dense vectors enabling single-index hybrid search. Vespa (used by Spotify and Yahoo) pioneered production hybrid search combining multiple retrieval signals in a single query.',
        },
      },
      {
        id: 'metadata-filtering',
        title: 'Metadata Filtering and Pre/Post-Filtering',
        type: 'text',
        content: {
          body: 'Real-world vector search almost always includes metadata constraints: "find similar documents, but only from the last 30 days, in the engineering category, written by a specific team." How filtering interacts with vector search dramatically affects performance and recall.',
          keyPoints: [
            'Pre-filtering (filter then search): apply metadata filters first, then run vector search only on matching documents. Fast when filter is selective (few matches), but slow when filter is broad (most documents match). Risk: may have too few vectors to search effectively',
            'Post-filtering (search then filter): run vector search on full index first, retrieve top-K candidates, then apply metadata filters. Fast when filter is broad, but wastes work when filter is selective (may retrieve top-1000 but only 5 match filter)',
            'Filtered HNSW: modify graph traversal to skip non-matching nodes during search. Best of both worlds but complex to implement. Qdrant and Weaviate support this natively with indexed payload fields',
            'Design pattern: index metadata fields that will be filtered frequently. Use tenant isolation (separate namespaces/collections per tenant) for access control rather than per-query filtering at scale',
          ],
          realWorld: 'Qdrant benchmarks show filtered HNSW maintains >95% recall even with highly selective filters, while post-filtering recall drops to 30-40% when only 1% of documents match. Pinecone uses namespaces for tenant isolation, avoiding per-query ACL filtering entirely.',
        },
      },
      {
        id: 'scaling-billions',
        title: 'Scaling to Billions of Vectors',
        type: 'text',
        content: {
          body: 'Scaling vector search beyond hundreds of millions of vectors requires careful architectural decisions around sharding, tiered storage, quantization, and consistency trade-offs. The key insight: not all vectors need to be in RAM, and not all queries need exact results.',
          keyPoints: [
            'Sharding strategies: hash-based (uniform distribution, bad for filtered queries), range-based (good for time-series partitioning), or semantic clustering (similar vectors on same shard, reduces cross-shard queries for local searches)',
            'Tiered storage: hot vectors in GPU/RAM for HNSW (highest performance), warm vectors on NVMe SSD with memory-mapped access (10x larger capacity, 2-5x slower), cold vectors on disk for archival (100x larger, 10-50x slower). Route queries to appropriate tier based on recency or importance',
            'Quantization at scale: binary quantization (1-bit per dimension) enables 32x compression with surprisingly good recall for re-ranking. Use as first-stage filter: binary search over billions, then exact search on top-1000 candidates',
            'Consistency trade-offs: eventual consistency (writes visible after propagation delay) enables higher write throughput and geographic distribution. Strong consistency (read-your-writes) required when users expect immediate updates but limits scale',
          ],
          realWorld: 'Spotify indexes 100M+ tracks using sharded vector search for recommendation. Google uses ScaNN (two-stage: coarse quantization + fine reranking) for billion-scale similarity search. Pinecone serverless uses tiered storage to offer effectively unlimited scale with pay-per-query pricing.',
        },
      },
    ],
  },
  visualize: {
    type: 'vector-db-viz',
    description: 'Explore how different indexing algorithms and database configurations affect search recall, latency, and memory usage as dataset size scales',
    controls: [
      {
        id: 'index-type',
        type: 'select',
        label: 'Index Algorithm',
        options: ['hnsw', 'ivf-pq', 'flat', 'binary-quantized'],
        defaultValue: 'hnsw',
      },
      {
        id: 'dataset-size',
        type: 'select',
        label: 'Dataset Size',
        options: ['100k', '10m', '100m', '1b'],
        defaultValue: '10m',
      },
      {
        id: 'filter-selectivity',
        type: 'slider',
        label: 'Filter Selectivity (%)',
        min: 1,
        max: 100,
        defaultValue: 50,
      },
    ],
    scenarios: [
      {
        name: 'Startup RAG System',
        description: 'Small corpus with high recall requirements using brute-force or HNSW',
        config: { indexType: 'hnsw', datasetSize: '100k', filterSelectivity: 100 },
      },
      {
        name: 'Enterprise Knowledge Base',
        description: 'Millions of documents with metadata filtering for access control and recency',
        config: { indexType: 'hnsw', datasetSize: '10m', filterSelectivity: 30 },
      },
      {
        name: 'Web-Scale Search',
        description: 'Billions of vectors requiring aggressive quantization and tiered storage',
        config: { indexType: 'ivf-pq', datasetSize: '1b', filterSelectivity: 80 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-multi-tenant-vector-search',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design a vector search infrastructure for a B2B SaaS platform that provides semantic search over customer documents. The platform serves 500 tenants, ranging from small (10K documents) to enterprise (5M documents). Total corpus is 200M vectors at 1536 dimensions. Requirements: tenant isolation (no data leakage between tenants), sub-200ms P95 latency, ability to add/delete documents in real-time, and cost efficiency (not all tenants are equally active — 80% of queries come from 20% of tenants).',
        requirements: [
          'Choose a vector database architecture and justify the decision considering multi-tenancy, scale, and operational complexity trade-offs',
          'Design the tenant isolation strategy: separate indexes per tenant vs shared index with metadata filtering vs namespace-based separation, analyzing the trade-offs of each',
          'Architect the indexing pipeline for real-time document additions and deletions, handling consistency requirements (user adds a doc and immediately searches for it)',
          'Design the tiered infrastructure for hot/warm/cold tenants to optimize cost while maintaining latency SLAs for active tenants',
          'Specify the monitoring and capacity planning approach: how to detect and handle tenant resource consumption imbalances (noisy neighbor problem)',
        ],
        hints: [
          'For 500 tenants with varying sizes, a hybrid approach works well: dedicated collections for large tenants (>1M docs), shared collection with namespace filtering for small tenants. This balances isolation with resource efficiency.',
          'The hot/cold tenant pattern: keep active tenant indexes in memory (HNSW), offload inactive tenant indexes to disk with lazy loading on first request (accept cold-start latency of 1-2s for dormant tenants).',
          'For real-time consistency, use a write-through pattern: write to both the vector index and a small "recent writes" buffer. Search both and merge results. Periodically flush buffer to main index.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'vector-search-at-scale',
        difficulty: 'advanced',
        question: 'You are architecting the vector search infrastructure for a large e-commerce platform\'s product search and recommendation system. The catalog contains 500M products, each represented by multiple vectors: a text embedding (768d) from product descriptions, an image embedding (512d) from product photos, and a behavioral embedding (256d) from user interaction patterns. The system must support: multi-modal similarity search (find products similar by appearance AND description), real-time catalog updates (1M product changes per day), personalized search (user history influences results), and geographic distribution (serve users in 5 global regions with <100ms latency). Design the complete vector search architecture.',
        rubric: [
          { dimension: 'Multi-Modal Search', criteria: 'Designs a strategy for combining multiple vector types: late fusion (search each modality separately, merge results), early fusion (concatenate/project vectors into shared space), or learned fusion. Addresses weighting between modalities based on query intent.' },
          { dimension: 'Indexing and Scale', criteria: 'Proposes appropriate index types for 500M vectors × 3 modalities. Addresses memory vs disk trade-offs, quantization strategy per modality, and sharding approach that supports filtered search (by category, price range, availability).' },
          { dimension: 'Real-Time Updates', criteria: 'Handles 1M daily changes without index rebuild: streaming ingestion, incremental index updates, handling deletions in HNSW graphs (tombstones vs compaction), and ensuring search consistency during updates.' },
          { dimension: 'Geographic Distribution', criteria: 'Designs multi-region architecture: full replication vs geo-sharding (products by region), consistency model for catalog updates across regions, and CDN/caching strategy for embedding computations.' },
          { dimension: 'Personalization Integration', criteria: 'Integrates user behavioral signals into vector search: query-time re-ranking using user embeddings, ANN search in user×product interaction space, or real-time feature injection that biases results toward user preferences.' },
        ],
        referenceSolution: `**Multi-Modal Search Architecture:**
- Store each modality as a separate vector field on the same document (not separate collections) to enable atomic updates and consistent filtering
- Late fusion for search: query each modality independently (text query → text embedding search, image query → image embedding search), merge results using weighted RRF
- Weight selection: intent detection determines modality weights — "red dress similar to [image]" weights image 0.7, text 0.3; "comfortable running shoes" weights text 0.8, behavioral 0.2
- Cross-modal alignment: train a shared embedding space (CLIP-style) mapping text and image to same dimensions for direct cross-modal search when needed
- Behavioral embedding used as a re-ranking signal: after text/image retrieval, boost products whose behavioral embedding is close to the querying user's preference embedding

**Indexing and Scale Strategy:**
- Text embeddings (768d × 500M): HNSW with scalar quantization (INT8) → ~384MB per million vectors → ~192GB total. Split across 32 shards by product category hash
- Image embeddings (512d × 500M): IVF-PQ with 64 sub-vectors × 256 centroids → ~64 bytes per vector → ~32GB total (heavily compressed, used for first-stage retrieval)
- Behavioral embeddings (256d × 500M): HNSW with binary quantization for fast first-pass → exact re-score top candidates. ~16GB total
- Sharding: category-based sharding (electronics, fashion, home, etc.) enables selective search and better cache locality. Cross-category queries fan out to all shards with early termination
- Metadata indexes: B-tree indexes on price, availability, rating for pre-filtering before vector search

**Real-Time Update Pipeline:**
- Streaming ingestion: product changes flow through Kafka → embedding generation service → vector DB write path
- Incremental HNSW updates: new products inserted into graph immediately (HNSW supports incremental insertion). Deletions use soft-delete (tombstone) with periodic compaction during off-peak
- Consistency: write-ahead log ensures durability. For immediate search visibility, use a small "recent updates" buffer (last 1 hour, brute-force searched) merged with main index results
- Re-embedding trigger: when product title/description changes significantly, re-compute text embedding. Image embedding recomputed only when primary image changes. Behavioral embedding recomputed daily in batch
- Compaction: nightly process rebuilds index segments with accumulated deletes/updates for optimal performance

**Geographic Distribution:**
- Full catalog replication across 5 regions (500M products × 3 modalities is manageable with quantization — ~250GB total)
- Async replication with eventual consistency (product updates propagated within 30 seconds). Acceptable because slight delay in new product availability is tolerable
- Regional serving: each region has full index, queries served locally for <100ms latency. No cross-region query routing needed
- Embedding generation centralized in one region, computed vectors replicated out (cheaper than running GPU inference in all regions)
- Regional personalization: user behavioral embeddings stored in nearest region (GDPR compliance), joined at query time

**Personalization Integration:**
- User preference embedding (256d) computed from recent interaction history (last 30 days of clicks, purchases, time-spent)
- At query time: retrieve top-200 candidates via text/image search → re-rank by combining similarity scores with user_embedding · product_behavioral_embedding dot product
- Cold-start users: fall back to popularity-based ranking with demographic segment preferences
- Real-time session signals: current session clicks/views create a transient session embedding used for intra-session re-ranking (decayed with time)
- A/B test framework: experiment with personalization weight (how much to bias toward user history vs raw relevance) per user segment`,
        keyPoints: [
          'Multi-modal search is best handled via late fusion (search each modality independently, merge with RRF) because it allows per-query modality weighting based on user intent',
          'At 500M vectors, aggressive quantization is necessary — PQ for image embeddings (30-60x compression) and scalar quantization for text embeddings (4x compression) make the scale feasible',
          'Real-time updates to HNSW indexes use incremental insertion plus soft-delete with periodic compaction — full rebuilds are impractical at this scale',
          'Geographic distribution with full replication is simpler and faster than geo-sharding for product catalogs where all products should be searchable everywhere',
          'Personalization is best applied as a re-ranking layer on top of retrieval rather than baked into the vector search itself — this preserves result diversity while biasing toward user preferences',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'HNSW: Efficient and Robust Approximate Nearest Neighbor (Malkov & Yashunin, 2018)', url: 'https://arxiv.org/abs/1603.09320', type: 'article' },
    { title: 'Pinecone Learning Center: Vector Database Fundamentals', url: 'https://www.pinecone.io/learn/vector-database/', type: 'documentation' },
    { title: 'pgvector: Open-Source Vector Similarity Search for Postgres', url: 'https://github.com/pgvector/pgvector', type: 'documentation' },
    { title: 'Qdrant Documentation: Filtering and Indexing', url: 'https://qdrant.tech/documentation/concepts/filtering/', type: 'documentation' },
    { title: 'Google ScaNN: Efficient Vector Similarity Search', url: 'https://github.com/google-research/google-research/tree/master/scann', type: 'documentation' },
  ],
}
