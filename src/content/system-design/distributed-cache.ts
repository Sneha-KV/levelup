import { Topic } from '@/types/domain'

export const distributedCache: Topic = {
  slug: 'distributed-cache',
  name: 'Design Distributed Cache',
  description: 'Design a distributed caching system with eviction policies, partitioning, replication, and hot key mitigation',
  domainSlug: 'system-design',
  category: 'interview-problems',
  difficulty: 'intermediate',
  estimatedMinutes: 40,
  prerequisites: ['caching', 'consistent-hashing'],
  relatedTopics: ['database-sharding', 'load-balancing'],
  tags: ['cache', 'Redis', 'Memcached', 'eviction', 'hot-key', 'replication'],
  learn: {
    sections: [
      {
        id: 'distributed-cache-overview',
        title: 'Why Distributed Cache?',
        type: 'text',
        content: {
          body: 'A distributed cache stores frequently accessed data in-memory across multiple nodes, reducing database load and latency. Unlike a single-node cache, a distributed cache provides: more memory capacity (scale horizontally), fault tolerance (data replicated), and consistent performance regardless of which application server handles the request.',
          keyPoints: [
            'In-memory: sub-millisecond reads (100-1000x faster than database disk-based reads)',
            'Horizontal scaling: add nodes to increase total cache capacity (linear scaling)',
            'Shared cache: all application servers see the same cached data (vs local process caches that diverge)',
            'Use cases: session storage, API response caching, database query caching, rate limiting counters, leaderboards',
          ],
          realWorld: 'Twitter caches 25B+ objects in Redis clusters. Instagram uses Redis for session data and counters. Discord stores 1B+ messages in Redis. Slack uses Memcached for API response caching across 600K+ workspaces.',
        },
      },
      {
        id: 'eviction-policies',
        title: 'Eviction Policies',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'LRU (Least Recently Used)',
              description: 'Evict the item that hasn\'t been accessed for the longest time. Assumes recently accessed items are likely to be accessed again.',
              pros: ['Good general-purpose policy', 'Simple to implement (doubly-linked list + hash map)', 'Works well for temporal locality patterns'],
              cons: ['Scan pollution: one-time full scan evicts all hot keys', 'Doesn\'t consider access frequency', 'O(1) but constant factor is higher than FIFO'],
              bestFor: 'General-purpose caching where recency is the best predictor of future access',
            },
            {
              name: 'LFU (Least Frequently Used)',
              description: 'Evict the item with the lowest access count. Protects frequently accessed items even if not accessed recently.',
              pros: ['Resistant to scan pollution (one-time access doesn\'t inflate frequency)', 'Better hit rate for skewed workloads', 'Protects persistent hot keys'],
              cons: ['Cache pollution: old popular items that are no longer relevant stay cached', 'Needs frequency decay (aging) to adapt to changing access patterns', 'More memory per entry (counter)'],
              bestFor: 'Workloads with stable hot set (e.g., popular products, trending content)',
            },
            {
              name: 'W-TinyLFU (Redis 7+ default)',
              description: 'Hybrid: admission filter (TinyLFU) prevents low-value items from entering cache, window LRU for recency, segmented LRU for frequency. Best of both worlds.',
              pros: ['Near-optimal hit rate (within 1% of theoretical optimal)', 'Handles both recency and frequency', 'Space-efficient frequency tracking (Count-Min Sketch)'],
              cons: ['Complex implementation', 'Tuning window size requires workload analysis', 'Higher CPU overhead for admission decision'],
              bestFor: 'Production caches needing maximum hit rate (Caffeine Java cache, Redis 7+)',
            },
            {
              name: 'TTL-based Expiration',
              description: 'Each key has a time-to-live. After TTL expires, key is removed (lazily on access or actively by background scanner).',
              pros: ['Guarantees data freshness (stale data removed automatically)', 'No complex eviction logic needed', 'Good for session data, API responses with known validity'],
              cons: ['Doesn\'t respond to memory pressure (keys expire by time, not by need)', 'Cache stampede: many keys expire simultaneously → thundering herd to DB', 'Must choose TTL carefully (too short = low hit rate, too long = stale data)'],
              bestFor: 'Data with known validity period (sessions, OAuth tokens, API responses)',
            },
          ],
        },
      },
      {
        id: 'partitioning',
        title: 'Cache Partitioning & Consistent Hashing',
        type: 'text',
        content: {
          body: 'To scale beyond a single node\'s memory, data is partitioned (sharded) across multiple cache nodes. Consistent hashing is the standard partitioning strategy — it minimizes data movement when nodes are added or removed (only ~1/N of keys move).',
          keyPoints: [
            'Hash slot: key → hash → slot → node. Redis Cluster uses 16,384 hash slots distributed across nodes.',
            'Consistent hashing: nodes mapped to positions on a hash ring. Each key maps to the next clockwise node. Adding a node only moves keys from one neighbor.',
            'Virtual nodes: each physical node has 100-200 virtual positions on the ring for even distribution',
            'Client-side routing: client computes which node owns a key and connects directly (Redis Cluster, Memcached with ketama)',
          ],
          realWorld: 'Redis Cluster partitions 16,384 slots across nodes with automatic rebalancing. Memcached uses client-side consistent hashing (ketama algorithm). DynamoDB uses consistent hashing for its internal partition assignment.',
        },
      },
      {
        id: 'replication-consistency',
        title: 'Replication & Consistency',
        type: 'text',
        content: {
          body: 'Replication provides fault tolerance (data survives node failure) and read scaling (read from replicas). However, replication introduces consistency challenges — a write to the primary may not immediately appear on replicas (replication lag).',
          keyPoints: [
            'Redis Cluster: async replication (primary → replica). On primary failure, replica promotes with potential data loss of last few writes.',
            'Synchronous replication (WAIT command): block until N replicas acknowledge — stronger consistency but higher latency.',
            'Read from replica: lower latency, higher throughput, but may return stale data (acceptable for most cache use cases).',
            'Split-brain prevention: Raft-based leader election in Redis Sentinel / Cluster ensures only one primary accepts writes.',
          ],
          realWorld: 'Redis Sentinel provides automatic failover with configurable quorum. Redis Cluster uses gossip protocol for failure detection and automatic replica promotion. ElastiCache provides managed cross-AZ replication.',
        },
      },
      {
        id: 'hot-key-thundering-herd',
        title: 'Hot Key Detection & Thundering Herd',
        type: 'text',
        content: {
          body: 'A "hot key" is a single cache key receiving disproportionate traffic (e.g., viral tweet, flash sale product). Since the key lives on one node/shard, that node becomes a bottleneck. The "thundering herd" problem occurs when a popular key expires and hundreds of simultaneous requests hit the database to repopulate it.',
          keyPoints: [
            'Hot key detection: track per-key request rate (HyperLogLog or approximate counting), alert when key exceeds N req/s threshold',
            'Hot key mitigation: replicate hot keys to multiple nodes (read from any), or use local in-memory cache (L1) in front of distributed cache (L2)',
            'Thundering herd prevention: cache stampede lock — first requester sets a short lock, others wait or return stale value',
            'Cache warming: pre-populate cache before a known traffic event (product launch, breaking news)',
          ],
          realWorld: 'Twitter replicates hot tweet caches across all nodes (every node has the viral tweet). Redis supports key-level tracking for hot key detection. Facebook uses lease-based stampede prevention (Memcache lease paper, NSDI 2013).',
        },
      },
    ],
  },
  visualize: {
    type: 'distributed-cache-simulator',
    description: 'Visualize cache partitioning, eviction, replication, and hot key scenarios across a multi-node cache cluster',
    controls: [
      {
        id: 'nodes',
        type: 'slider',
        label: 'Cache Nodes',
        min: 3,
        max: 12,
        defaultValue: 6,
      },
      {
        id: 'eviction',
        type: 'select',
        label: 'Eviction Policy',
        options: ['lru', 'lfu', 'ttl', 'w-tinylfu'],
        defaultValue: 'lru',
      },
      {
        id: 'scenario',
        type: 'select',
        label: 'Scenario',
        options: ['normal-operation', 'hot-key', 'node-failure', 'thundering-herd'],
        defaultValue: 'normal-operation',
      },
    ],
    scenarios: [
      {
        name: 'Normal Operation',
        description: 'Requests distributed via consistent hashing — watch eviction policy in action as cache fills',
        config: { nodes: 6, eviction: 'lru', scenario: 'normal-operation' },
      },
      {
        name: 'Hot Key (Viral Content)',
        description: 'Single key receives 100x normal traffic — one node saturates while others are idle',
        config: { nodes: 6, eviction: 'lru', scenario: 'hot-key' },
      },
      {
        name: 'Thundering Herd',
        description: 'Popular key expires — 1000 simultaneous cache misses hit the database. Compare with stampede lock.',
        config: { nodes: 6, eviction: 'ttl', scenario: 'thundering-herd' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-distributed-cache',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design a distributed caching layer for a social media platform with 100M DAU. The cache must handle: user profile lookups (100K reads/sec), news feed timelines (50K reads/sec), and a trending topics leaderboard (10K reads/sec with frequent updates). The total working set is 2TB. Design the cache architecture including partitioning, replication, eviction strategy, and how to handle the hot key problem when a celebrity with 100M followers posts (their profile key gets 1M reads/sec).',
        requirements: [
          'Design the cluster topology: how many nodes, how much memory each, how data is partitioned across nodes',
          'Choose and justify eviction policies for each use case (profiles vs timelines vs leaderboards have different access patterns)',
          'Design the hot key mitigation strategy — how to serve 1M reads/sec for a single key when it lives on one shard',
          'Handle node failure: what happens to cached data on a failed node, how quickly does the system recover, and what is the impact on the database during recovery',
          'Design cache warming strategy for predictable events (new feature launch, major event) and cache invalidation for data consistency',
        ],
        hints: [
          'For 2TB working set: with 64GB nodes, you need ~32 nodes minimum (plus replication). Use Redis Cluster with 16,384 hash slots, ~500 slots per node. Each primary has 1 replica = 64 nodes total.',
          'For 1M reads/sec hot key: the key lives on one shard (consistent hashing), so one node handles all requests. Solutions: (1) replicate the key to ALL nodes (read from any), (2) add local L1 cache (Caffeine) in application servers with 1s TTL — most reads hit L1, only 1K/sec reach Redis.',
          'For node failure recovery: replica promotes to primary (sub-second with Redis Cluster). Cold data for that shard is gone — cache misses go to DB. Use connection pooling with circuit breaker to prevent DB overload during cache refill. Pre-compute recovery: if a node with 64GB dies, that is ~500K keys × 100 reads/sec = 50K extra DB reads/sec during refill.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'distributed-cache-assessment',
        difficulty: 'advanced',
        question: 'You are designing the caching layer for a global e-commerce platform (like Amazon) running a Black Friday sale. Normal traffic is 500K reads/sec from cache, but during the sale it spikes to 5M reads/sec with specific product pages receiving 100K+ reads/sec each (hot keys). The cache cluster has 100 nodes with 64GB each (6.4TB total). During last year\'s Black Friday: (1) three hot product keys overwhelmed their shard nodes causing cascading failures, (2) a node failure during peak caused a "thundering herd" that took down the database, (3) stale prices were shown for 15 minutes after a flash sale price change. Design the caching architecture that prevents all three failures. Include: hot key handling, failure resilience, and cache invalidation strategy for price changes that must reflect within 1 second globally.',
        rubric: [
          { dimension: 'Hot key architecture', criteria: 'Multi-layer approach: L1 (application-local, 100ms TTL) → L2 (distributed cache). Hot key detection + replication to N nodes. Calculates: 100K reads/sec per key ÷ 100 app servers = 1K reads/sec per server → L1 with 100ms TTL handles 99% of requests.' },
          { dimension: 'Failure resilience', criteria: 'Replication (1+ replica per primary), circuit breaker on cache miss path to DB, rate limiting cache-miss rate to DB, graceful degradation (serve stale data during recovery). Prevents thundering herd with stampede lock or probabilistic early expiry.' },
          { dimension: 'Cache invalidation for prices', criteria: 'Event-driven invalidation: price change → publish event → all cache nodes invalidate key within 1s. NOT TTL-based (too slow). Discusses: pub/sub invalidation, versioned keys, or cache-aside with write-through for critical data.' },
          { dimension: 'Scale for 5M reads/sec', criteria: 'Calculates per-node load (50K reads/sec per node with 100 nodes). Identifies this is achievable for Redis (single node handles 100K+ ops/sec). L1 cache reduces distributed cache load by 80-90% for hot data.' },
          { dimension: 'Operational readiness', criteria: 'Pre-warming before sale (populate cache with sale items), auto-scaling based on queue depth, runbook for node failures during peak, monitoring (hit rate, latency percentiles, hot key detection).' },
        ],
        referenceSolution: `**Architecture: Two-Layer Cache with Hot Key Detection**

Layer 1 (L1) — Application-local cache (Caffeine/Guava):
- Co-located in each application server (no network hop)
- Capacity: 1GB per server (top 100K items by request frequency)
- TTL: 100ms for prices (strict freshness), 5s for product details (less critical)
- Reduces L2 traffic by 90% for hot items (100ms TTL still absorbs bursts)

Layer 2 (L2) — Distributed cache (Redis Cluster):
- 100 nodes × 64GB = 6.4TB capacity
- 16,384 hash slots, ~164 slots per node
- Each primary has 1 replica in different AZ
- Handles: 500K reads/sec normal, but with L1 absorbing 90% of hot traffic, only ~500K-1M reads/sec reach L2 even during 5M reads/sec peak

**Hot Key Mitigation (Preventing Last Year's Failure #1):**

Detection:
- Redis OBJECT FREQ command + application-side HyperLogLog per key
- Alert threshold: any key > 10K reads/sec → classify as "hot"
- Pre-classify: known sale items are pre-designated as hot before event

Mitigation:
- Hot keys replicated to ALL 100 cache nodes (not just primary shard)
- Client randomly selects any node for hot key reads (even load distribution)
- 100K reads/sec ÷ 100 nodes = 1K reads/sec per node (easily handled)
- L1 cache further reduces: 1K/sec ÷ (1s / 100ms TTL × 10 cache hits) → ~100 reads/sec reach any single L2 node

Pre-sale preparation:
- 24hr before: identify top 1000 sale products, pre-replicate to all nodes
- Monitor key frequency in real-time, auto-promote to hot-key-replicated tier

**Thundering Herd Prevention (Preventing Failure #2):**

When a node fails:
1. Replica auto-promotes to primary (sub-second, Redis Cluster handles this)
2. Cold keys (not on replica if async replication lost them): cache miss → DB

Protection against DB overload:
- Cache stampede lock: on miss, first requester acquires short lock (100ms), other requesters for same key wait or return stale value
- Probabilistic early expiry (PER): keys refresh slightly before TTL expires (jitter prevents synchronized expiration)
- Circuit breaker on DB: if DB latency >500ms, serve stale cached data (better stale than down)
- Rate limiting cache misses: max 10K cache-miss DB queries/sec (queue excess, serve stale)

Recovery math:
- Failed node had 64GB (~1M keys). With replica, most data preserved.
- Worst case (no replica): 1M cache misses over 5-10 minutes (refill period)
- = 2K extra DB queries/sec — manageable with rate limiting

**Sub-1-Second Price Invalidation (Preventing Failure #3):**

Event-driven invalidation (NOT TTL-based):
1. Price Service updates price in DB
2. Publishes event to Kafka: {key: "product:123:price", action: "invalidate", new_value: "$29.99"}
3. Cache Invalidation Service (consumer group, one per cache node): receives event, deletes key from local node
4. Timeline: DB write (5ms) → Kafka publish (10ms) → consumer processes (50ms) → cache invalidated (<100ms total)
5. Write-through for prices: invalidation consumer also writes new value (pre-warms cache, prevents miss)

L1 invalidation:
- L1 has 100ms TTL for prices — even without explicit invalidation, stale price shown max 100ms
- For zero staleness: pub/sub notification to all app servers to evict L1 key (adds complexity)
- Pragmatic choice: 100ms staleness for prices is acceptable during a sale

Verification:
- After invalidation event: background job queries random cache nodes, verifies new price is served
- Monitoring: "price staleness" metric — alert if any price >1s stale

**Operational Readiness for Black Friday:**

Pre-event (1 week before):
- Load test at 5M reads/sec with production-like hot key distribution
- Pre-warm cache with all sale items (products, prices, inventory counts)
- Pre-designate known hot keys (featured products on homepage)
- Scale up: add 20% more cache nodes (120 total) for safety buffer

During event:
- Real-time dashboard: per-node load, hit rate, hot key list, L1 hit rate
- Auto-scaling: if any node >70% CPU, split its hash slots to neighbors
- Runbook: node failure → verify replica promotion → monitor DB load → scale DB read replicas if needed

Post-event:
- Scale down within 24hr (remove extra nodes, rebalance slots)
- Post-mortem: analyze hot key distribution, cache hit rates, any near-misses`,
        keyPoints: [
          'Two-layer cache (L1 local + L2 distributed) absorbs hot key traffic — 100ms L1 TTL handles 90% of reads for viral items',
          'Hot key replication to all nodes distributes 100K reads/sec evenly across the cluster instead of overloading one shard',
          'Stampede locks + rate-limited cache misses prevent thundering herd from overwhelming the database during node failures',
          'Event-driven invalidation (Kafka → all nodes) achieves sub-1-second price updates — TTL-based eviction is too slow for critical data',
          'Pre-warming and pre-classification of hot keys before known traffic events is essential operational preparation',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Scaling Memcache at Facebook (NSDI 2013)', url: 'https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala', type: 'article' },
    { title: 'Redis Cluster Specification', url: 'https://redis.io/docs/reference/cluster-spec/', type: 'documentation' },
    { title: 'Caching Strategies - AWS Architecture Blog', url: 'https://aws.amazon.com/caching/best-practices/', type: 'documentation' },
    { title: 'Design of a Modern Cache (W-TinyLFU)', url: 'https://dgraph.io/blog/refs/TinyLFU%20-%20A%20Highly%20Efficient%20Cache%20Admission%20Policy.pdf', type: 'article' },
  ],
}
