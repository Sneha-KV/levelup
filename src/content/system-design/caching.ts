import { Topic } from '@/types/domain'

export const caching: Topic = {
  slug: 'caching',
  name: 'Caching',
  description: 'Store frequently accessed data closer to the consumer to reduce latency and load',
  domainSlug: 'system-design',
  category: 'core-fundamentals',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['load-balancing'],
  relatedTopics: ['cdn', 'consistent-hashing'],
  tags: ['performance', 'infrastructure', 'distributed-systems'],
  learn: {
    sections: [
      {
        id: 'what-is-caching',
        title: 'What is Caching?',
        type: 'text',
        content: {
          body: 'A cache stores copies of frequently accessed data in a faster storage layer. Instead of fetching from the source (database, API, disk) every time, you check the cache first. If found (cache hit), return instantly. If not (cache miss), fetch from source and store in cache for next time.',
          keyPoints: [
            'Cache hit: data found in cache → return immediately (microseconds)',
            'Cache miss: data not in cache → fetch from source (milliseconds), store in cache',
            'Hit ratio: percentage of requests served from cache (target: 80-99%)',
            'Trade-off: speed vs freshness — cached data may be stale',
          ],
          realWorld: 'Facebook serves 99% of reads from Memcached. Without caching, their database would need 100x more capacity.',
        },
      },
      {
        id: 'caching-strategies',
        title: 'Caching Strategies',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Cache-Aside (Lazy Loading)',
              description: 'Application checks cache first. On miss, app fetches from DB and populates cache.',
              pros: ['Only requested data is cached (memory efficient)', 'Cache failures are non-fatal (fall back to DB)', 'Simple to implement'],
              cons: ['Cache miss = 3 operations (check cache, query DB, populate cache)', 'Data can become stale if DB is updated directly', 'Cold start: cache empty after restart'],
              bestFor: 'Read-heavy workloads where stale data is acceptable for short periods',
            },
            {
              name: 'Write-Through',
              description: 'Every write goes to both cache and DB simultaneously. Cache is always in sync.',
              pros: ['Cache is never stale for recently-written data', 'Reads always hit for data that has been written (no stale-after-write window)'],
              cons: ['Write latency increases (must write to both)', 'Caches data that may never be read', 'Write-heavy workloads waste cache space'],
              bestFor: 'Data that is written once and read many times, where consistency matters',
            },
            {
              name: 'Write-Behind (Write-Back)',
              description: 'Writes go to cache immediately; cache asynchronously flushes to DB in batches.',
              pros: ['Extremely fast writes', 'Reduces DB write load (batching)', 'Good for write-heavy workloads'],
              cons: ['Risk of data loss if cache crashes before flushing', 'Complex to implement correctly', 'Eventual consistency between cache and DB'],
              bestFor: 'Write-heavy workloads where some data loss is tolerable (e.g., view counts, analytics)',
            },
            {
              name: 'Read-Through',
              description: 'Cache itself is responsible for fetching from DB on miss. App only talks to cache.',
              pros: ['Simpler application code (cache handles loading)', 'Consistent read path'],
              cons: ['Cache library must support data loading logic', 'First request for any key is always slow'],
              bestFor: 'When you want to abstract the data source behind the cache layer',
            },
          ],
        },
      },
      {
        id: 'cache-invalidation',
        title: 'Cache Invalidation',
        type: 'text',
        content: {
          body: '"There are only two hard things in Computer Science: cache invalidation and naming things." — Phil Karlton. When the source data changes, the cache must be updated or removed.',
          keyPoints: [
            'TTL (Time-To-Live): cache entry expires after N seconds — simple but data is stale until expiry',
            'Event-based: when data changes, publish event → cache subscriber deletes/updates entry',
            'Write-through: invalidation built-in (writes always update cache)',
            'Version keys: include version number in cache key (user:123:v5) — increment version to invalidate',
          ],
          patterns: [
            { name: 'Delete on write', description: 'When data changes, delete cache entry. Next read re-populates.', tradeoff: 'Simple but causes one cache miss after every write' },
            { name: 'Update on write', description: 'When data changes, update cache entry directly.', tradeoff: 'No miss penalty but harder if multiple fields change' },
            { name: 'TTL + event hybrid', description: 'Set TTL as safety net + event-driven invalidation for immediate consistency.', tradeoff: 'Best of both worlds but more complex' },
          ],
        },
      },
      {
        id: 'cache-problems',
        title: 'Common Cache Problems',
        type: 'text',
        content: {
          body: 'Caching introduces failure modes that don\'t exist without it.',
          problems: [
            {
              name: 'Thundering Herd (Cache Stampede)',
              description: 'Popular cache key expires → hundreds of simultaneous requests all miss → all hit the DB at once',
              solution: 'Locking (only one request fetches, others wait), staggered TTLs (add random jitter), early refresh (refresh before expiry)',
            },
            {
              name: 'Hot Key',
              description: 'One key gets disproportionate traffic (e.g., a viral tweet) → single cache node overwhelmed',
              solution: 'Replicate hot keys across multiple nodes, local in-process cache in front of distributed cache',
            },
            {
              name: 'Cache Penetration',
              description: 'Requests for data that doesn\'t exist → always misses cache → always hits DB',
              solution: 'Cache negative results (cache "not found" with short TTL), bloom filter to check existence before querying',
            },
            {
              name: 'Cache Avalanche',
              description: 'Many keys expire at the same time → massive spike in DB traffic',
              solution: 'Add random jitter to TTLs, use different expiry times for different key types',
            },
          ],
        },
      },
      {
        id: 'cache-eviction',
        title: 'Eviction Policies',
        type: 'text',
        content: {
          body: 'When cache is full and a new entry needs space, which existing entry gets removed?',
          policies: [
            { name: 'LRU (Least Recently Used)', description: 'Evict the entry that hasn\'t been accessed for the longest time', useCase: 'General purpose — most common choice' },
            { name: 'LFU (Least Frequently Used)', description: 'Evict the entry with the lowest access count', useCase: 'When some data is consistently popular (don\'t evict it even if not accessed recently)' },
            { name: 'FIFO (First In First Out)', description: 'Evict the oldest entry regardless of access pattern', useCase: 'Simple, but ignores access patterns — rarely optimal' },
            { name: 'Random', description: 'Evict a random entry', useCase: 'Surprisingly effective and zero overhead — used in CPU caches' },
          ],
          realWorld: 'Redis supports LRU, LFU, random, and volatile-* variants (only evict keys with TTL set).',
        },
      },
    ],
  },
  visualize: {
    type: 'cache-simulator',
    description: 'Simulate different caching strategies and see how they handle various traffic patterns',
    controls: [
      {
        id: 'strategy',
        type: 'select',
        label: 'Strategy',
        options: ['cache-aside', 'write-through', 'write-behind'],
        defaultValue: 'cache-aside',
      },
      {
        id: 'ttl',
        type: 'slider',
        label: 'TTL',
        min: 5,
        max: 300,
        unit: 'seconds',
        defaultValue: 60,
      },
      {
        id: 'cache-size',
        type: 'slider',
        label: 'Cache Size',
        min: 5,
        max: 100,
        unit: 'entries',
        defaultValue: 20,
      },
      {
        id: 'request-rate',
        type: 'slider',
        label: 'Requests/sec',
        min: 1,
        max: 100,
        unit: 'req/s',
        defaultValue: 20,
      },
    ],
    scenarios: [
      {
        name: 'Normal Traffic',
        description: 'Steady read traffic with occasional writes — observe hit ratio',
        config: { strategy: 'cache-aside', ttl: 60, cacheSize: 20, requestRate: 20 },
      },
      {
        name: 'Cache Thrashing',
        description: 'Tiny cache (5 slots) with many distinct keys — constant eviction causes repeated DB hits',
        config: { strategy: 'cache-aside', ttl: 5, cacheSize: 5, requestRate: 100 },
      },
      {
        name: 'Write-Heavy',
        description: 'Frequent writes mixed with reads — write-through keeps cache fresh for subsequent reads',
        config: { strategy: 'write-through', ttl: 300, cacheSize: 50, requestRate: 50 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-cache-layer',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design a caching strategy for a social media news feed that serves 100K reads/sec. Users post new content (1K writes/sec) and expect to see their own posts immediately. Other users can tolerate 30 seconds of staleness.',
        requirements: [
          'Choose appropriate caching strategy for feed reads',
          'Handle cache invalidation when a user posts new content',
          'Address the thundering herd problem for viral posts',
          'Consider memory constraints (64GB cache cluster)',
          'Design for the "read your own writes" consistency requirement',
        ],
        hints: [
          'For the feed, pre-compute and cache each user\'s feed (fan-out on write for users with <5K followers). Read from cache, not DB.',
          'For "read your own writes": after a user posts, immediately update THEIR feed cache. Other users\' feeds update via async workers within 30s.',
          'Thundering herd on viral posts: use a distributed lock — first request fetches and caches, others wait. Also keep hot posts in a separate LRU with longer TTL.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'cache-open-ended',
        difficulty: 'advanced',
        question: 'You\'re building a real-time leaderboard for a mobile game with 10M daily active users. Players submit scores every few seconds during gameplay. The leaderboard shows: global top 100, friends leaderboard, and the player\'s own rank. Design the complete caching strategy. Consider: what data structure to use in cache, how to handle score updates, consistency between cache and DB, cold start when cache restarts, and what happens when a cache node fails.',
        rubric: [
          { dimension: 'Data structure choice', criteria: 'Chose sorted set (Redis ZADD/ZRANK) or equivalent; justified why over alternatives' },
          { dimension: 'Write path (score updates)', criteria: 'Clear strategy for handling frequent updates — write-through vs async, batching' },
          { dimension: 'Read path (rank queries)', criteria: 'Global top-100 (ZREVRANGE), friends filter, own rank (ZREVRANK) — all from cache' },
          { dimension: 'Consistency model', criteria: 'Defined acceptable staleness (e.g., 1-2s for global, instant for own score)' },
          { dimension: 'Failure handling', criteria: 'Cache node failure plan — replication, fallback to DB, recovery/warm-up strategy' },
        ],
        referenceSolution: `**Data Structure:**
- Redis Sorted Set — O(log N) insert, O(log N) rank lookup, O(log N + K) top-K retrieval
- Key: \`leaderboard:{game_id}:global\` (sorted set with score as weight)
- Friends leaderboard: computed on read by intersecting global set with friend list

**Write Path (Score Updates):**
- Write-through: ZADD updates Redis immediately + async write to persistent DB
- Only update if new score > current score (ZADD with GT flag in Redis 6.2+)
- Batch DB writes every 5 seconds (reduce DB write load 10x)

**Read Path:**
- Global top 100: ZREVRANGE leaderboard:global 0 99 (O(K), cached response for 1s)
- Own rank: ZREVRANK leaderboard:global user_id (O(log N), real-time)
- Friends: ZMSCORE with friend IDs, sort client-side (small list)

**Consistency:**
- Own score: immediately consistent (write-through to Redis)
- Global top 100: 1-2 second staleness acceptable (cache the ZREVRANGE result)
- Friends: same as global (eventual, 1-2s)

**Cold Start (Cache Restart):**
- Background job hydrates from DB: SELECT user_id, score ORDER BY score DESC
- Progressive: load top 10K first (covers 99% of rank queries), then backfill
- During warm-up: serve from DB with local in-process LRU as buffer

**Cache Node Failure:**
- Redis Cluster with 1 replica per shard — automatic failover (<5s)
- If full cluster fails: fall back to DB queries (slower but functional)
- Client-side circuit breaker: after 3 cache timeouts, bypass cache for 30s`,
        keyPoints: [
          'Redis Sorted Set is the canonical answer — O(log N) operations for all leaderboard queries',
          'Write-through for player\'s own score (instant), batch/async for DB persistence',
          'Global top-K can be cached as a separate key with short TTL (reduces ZREVRANGE calls)',
          'Cold start strategy prevents thundering herd on restart',
          'Replication + automatic failover — cache must not be a SPOF for a core feature',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Redis Documentation', url: 'https://redis.io/docs/', type: 'documentation' },
    { title: 'Caching Strategies and How to Choose the Right One', url: 'https://codeahoy.com/2017/08/11/caching-strategies-and-how-to-choose-the-right-one/', type: 'article' },
    { title: 'TAO: Facebook\'s Distributed Data Store for the Social Graph', url: 'https://www.usenix.org/system/files/conference/atc13/atc13-bronson.pdf', type: 'paper' },
    { title: 'Caching - System Design Primer', url: 'https://github.com/donnemartin/system-design-primer#cache', type: 'article' },
  ],
}
