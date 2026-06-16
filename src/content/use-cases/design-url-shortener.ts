import { UseCase } from '@/types/domain'

export const designUrlShortener: UseCase = {
  slug: 'design-url-shortener',
  name: 'Design a URL Shortener',
  description: 'Design a scalable URL shortening service like bit.ly — covering encoding strategies, read-heavy optimization, analytics, and global distribution.',
  difficulty: 'intermediate',
  estimatedMinutes: 45,
  company: ['Google', 'Meta', 'Amazon'],
  relatedTopics: ['caching', 'database-sharding', 'rate-limiting', 'consistent-hashing', 'api-design'],
  tags: ['url-shortening', 'base62', 'read-heavy', 'caching', 'analytics', 'distributed-id'],
  flow: {
    requirements: {
      functional: [
        'Given a long URL, generate a unique short URL',
        'Redirect short URL to original long URL with low latency',
        'Support optional custom aliases (e.g., bit.ly/my-brand)',
        'URLs should expire after a configurable TTL',
        'Track click analytics: total clicks, geographic distribution, referrers',
        'Provide API for programmatic URL creation and stats retrieval',
      ],
      nonFunctional: [
        'High availability — the redirect service cannot go down (99.99% uptime)',
        'Low latency redirects — p99 < 10ms for reads',
        'Read-heavy workload: 100:1 read-to-write ratio',
        'Scale to 100M URLs created/month, 10B redirects/month',
        'Short URLs should be as compact as possible (7 characters ideal)',
        'System should be eventually consistent — slight delay in analytics is acceptable',
      ],
      clarifyingQuestions: [
        'What is the expected read-to-write ratio? (Answer: ~100:1, heavily read-optimized)',
        'Do we need to support custom short URLs or only auto-generated? (Answer: Both)',
        'What is the expected URL lifetime? (Answer: Default 5 years, configurable)',
        'Do we need real-time analytics or is near-real-time acceptable? (Answer: Near-real-time, 30s delay OK)',
        'Should the same long URL always map to the same short URL? (Answer: No, each creation gets a unique short URL)',
        'What character set for short URLs? (Answer: alphanumeric — a-z, A-Z, 0-9 = base62)',
      ],
    },
    estimation: {
      assumptions: [
        '100M new URLs/month = ~40 URLs/second (write)',
        '10B redirects/month = ~4000 redirects/second (read)',
        'Average URL length: 200 bytes',
        'Each record stores: shortURL (7B) + longURL (200B) + metadata (100B) = ~307 bytes',
        'Storage per year: 1.2B URLs x 307B = ~370GB/year',
        'Cache hit ratio target: 80% (most accessed URLs are hot)',
      ],
      calculations: [
        { label: 'Write QPS', value: '100M / (30 * 24 * 3600) = ~40 writes/sec' },
        { label: 'Read QPS', value: '10B / (30 * 24 * 3600) = ~4,000 reads/sec' },
        { label: 'Peak Read QPS (5x)', value: '~20,000 reads/sec' },
        { label: 'Storage (5 years)', value: '6B URLs x 307B = ~1.8TB' },
        { label: 'Cache size (20% hot)', value: '4,000 QPS x 0.2 x 307B x 86400 = ~20GB cache' },
        { label: 'Bandwidth (reads)', value: '4,000 x 307B = ~1.2MB/s outbound' },
      ],
    },
    highLevel: {
      components: [
        'API Gateway / Load Balancer',
        'URL Shortening Service (write path)',
        'Redirect Service (read path)',
        'Distributed ID Generator (Snowflake/TSID)',
        'Primary Database (NoSQL — DynamoDB or Cassandra)',
        'Distributed Cache (Redis cluster)',
        'Analytics Pipeline (Kafka + ClickHouse)',
        'CDN for popular redirects',
      ],
      description: 'The system separates read and write paths. Writes go through an API service that generates a unique ID (via a distributed ID generator), encodes it to base62, stores the mapping in a NoSQL database, and returns the short URL. Reads hit a cache-first redirect service — on cache miss, it fetches from the database, caches the result, and issues a 301/302 redirect. Analytics events are streamed asynchronously to Kafka for processing.',
      diagram: `Client -> CDN -> Load Balancer -> [Redirect Service] -> Redis Cache -> Database (Cassandra/DynamoDB)
                                    |
                          [URL Creation Service] -> ID Generator (Snowflake) -> Database
                                    |
                          [Analytics Service] -> Kafka -> ClickHouse (analytics store)`,
    },
    deepDive: {
      sections: [
        {
          title: 'URL Encoding Strategy: Base62 with Snowflake IDs',
          content: `I'd use a Snowflake-style distributed ID generator. Each application server gets a unique worker ID (10 bits = 1024 workers). The generated 64-bit ID is then encoded to base62, producing a 7-character short URL.

Why not MD5 hashing? While hashing gives you deduplication for free, it introduces collision handling complexity. With 7 characters of base62, we have 62^7 = 3.5 trillion possible URLs — more than enough. The Snowflake approach guarantees uniqueness without collision checks.

The ID structure: [1 bit unused][41 bits timestamp][10 bits worker ID][12 bits sequence]. This gives us 4096 IDs per millisecond per worker = 4M IDs/sec per worker. Way more than our 40 writes/sec requirement.`,
        },
        {
          title: 'Database Choice: Cassandra over MySQL',
          content: `For this use case, I'd choose Cassandra (or DynamoDB) over a relational database:

1. The access pattern is simple key-value: shortURL -> longURL. No complex joins needed.
2. We need horizontal scalability — 1.8TB over 5 years with linear growth.
3. Cassandra gives us tunable consistency (we can use ONE for reads since stale data is acceptable for a brief period after creation).
4. Write performance is excellent — Cassandra handles writes at O(1) via LSM trees.

Schema: partition key = short_url, columns: long_url, created_at, expires_at, user_id.
Secondary index on user_id for "my URLs" queries (or maintain a separate table).`,
        },
        {
          title: 'Caching Strategy: Redis with LRU',
          content: `With an 80% cache hit ratio target, we need ~20GB of Redis cache. I'd deploy a Redis cluster with 3 nodes (primary + 2 replicas for HA).

Cache population strategy: Write-through on URL creation, lazy-load on cache miss for reads. TTL matches URL expiration.

Why Redis over Memcached? Redis gives us persistence (RDB snapshots for warm restarts), richer data structures (we can store analytics counters in the same cache), and better cluster management.

Hot URL detection: The top 20% of URLs account for 80% of traffic (Pareto principle). We can identify hot URLs from the analytics stream and pre-warm them in cache across all regions.`,
        },
        {
          title: '301 vs 302 Redirects',
          content: `This is a crucial design decision:

- 301 (Permanent Redirect): Browser caches the redirect. Reduces server load but we lose analytics visibility — subsequent visits bypass our servers entirely.
- 302 (Temporary Redirect): Browser always hits our server. Better for analytics but increases server load.

My recommendation: Use 302 by default (we want analytics), but offer 301 as an option for users who prioritize performance over tracking. For the CDN layer, use short TTLs (60s) to balance between load reduction and analytics freshness.`,
        },
        {
          title: 'Analytics Pipeline',
          content: `Every redirect generates a click event: {short_url, timestamp, ip, user_agent, referrer, geo}. These events are published to Kafka (fire-and-forget from the redirect path — never block a redirect for analytics).

A stream processor (Flink/Spark Streaming) aggregates events into:
- Per-URL counters (total clicks, unique visitors)
- Time-series data (clicks per hour/day)
- Geographic breakdowns (IP -> geo lookup)
- Referrer analysis

Results are stored in ClickHouse (columnar, excellent for time-series aggregation queries). The dashboard queries ClickHouse directly. This gives us near-real-time analytics (30s delay) without impacting redirect latency.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'ID generation strategy',
          option1: 'Base62 encoding of Snowflake ID (guaranteed unique)',
          option2: 'MD5 hash truncation (content-addressable)',
          chosen: 'Snowflake + Base62',
          why: 'No collision handling needed, predictable performance, supports multiple short URLs for the same long URL',
        },
        {
          decision: 'Database choice',
          option1: 'Cassandra (AP system, excellent write throughput)',
          option2: 'PostgreSQL with read replicas (strong consistency)',
          chosen: 'Cassandra',
          why: 'Simple key-value access pattern, horizontal scalability, tunable consistency sufficient for our use case',
        },
        {
          decision: 'Redirect type',
          option1: '301 Permanent (browser caches, lower server load)',
          option2: '302 Temporary (always hits server, better analytics)',
          chosen: '302 Temporary',
          why: 'Analytics is a key feature — we need to see every click. The additional server load is manageable with our caching layer',
        },
        {
          decision: 'Analytics processing',
          option1: 'Synchronous (increment counter in DB on each redirect)',
          option2: 'Asynchronous (stream to Kafka, batch process)',
          chosen: 'Asynchronous via Kafka',
          why: 'Never add latency to the redirect path. Eventual consistency for analytics is acceptable (30s delay)',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Single database becoming a hotspot for viral URLs',
        'ID generator becoming a single point of failure',
        'Cache stampede when a popular URL expires from cache',
        'Geographic latency for global users hitting a single region',
        'Analytics pipeline lag during traffic spikes (viral links)',
      ],
      solutions: [
        'Database sharding by short_url hash — distributes hot URLs across nodes',
        'Distributed ID generation with per-worker sequences (no central coordinator)',
        'Cache stampede protection: use probabilistic early expiration or mutex locks',
        'Multi-region deployment with DNS-based routing (Route53 latency-based routing)',
        'Analytics pipeline auto-scaling with Kafka partition expansion and consumer group scaling',
        'CDN caching of the 302 with short TTL (60s) for extremely viral URLs',
      ],
    },
  },
  externalLinks: [
    { title: 'System Design Interview - URL Shortener', url: 'https://www.youtube.com/watch?v=fMZMm_0ZhK4', type: 'video' },
    { title: 'Bitly Engineering Blog', url: 'https://word.bitly.com/post/28558800777/10-usability-lessons-from-our-url-shortener', type: 'article' },
    { title: 'Snowflake ID Generation', url: 'https://blog.twitter.com/engineering/en_us/a/2010/announcing-snowflake', type: 'article' },
  ],
}
