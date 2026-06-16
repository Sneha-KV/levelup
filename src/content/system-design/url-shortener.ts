import { Topic } from '@/types/domain'

export const urlShortener: Topic = {
  slug: 'url-shortener',
  name: 'Design URL Shortener',
  description: 'Design a scalable URL shortening service handling billions of redirects with analytics',
  domainSlug: 'system-design',
  category: 'interview-problems',
  difficulty: 'intermediate',
  estimatedMinutes: 40,
  prerequisites: ['caching', 'database-sharding'],
  relatedTopics: ['rate-limiting', 'api-design', 'consistent-hashing'],
  tags: ['url-shortening', 'base62', 'read-heavy', 'caching', 'analytics'],
  learn: {
    sections: [
      {
        id: 'problem-scope',
        title: 'Problem Scope & Requirements',
        type: 'text',
        content: {
          body: 'A URL shortener (like bit.ly or tinyurl) converts long URLs into short, shareable links. The system is heavily read-biased — for every URL created, it may be read/redirected 100+ times. Key functional requirements: shorten a URL, redirect short URL to original, optional custom aliases, link expiration, and click analytics.',
          keyPoints: [
            'Read-to-write ratio is approximately 100:1 — optimize for reads',
            'Short URLs should be as short as possible (7 characters = 3.5 trillion unique URLs)',
            'System must handle 100M+ URLs with 10B+ redirects/month at scale',
            'Latency for redirect must be <10ms at p99 — users expect instant redirects',
          ],
          realWorld: 'Bitly processes 10B+ clicks/month. TinyURL has shortened 1B+ URLs. Twitter uses t.co for every link shared on the platform.',
        },
      },
      {
        id: 'encoding-strategy',
        title: 'URL Encoding: Base62 & ID Generation',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Base62 Encoding (Counter-based)',
              description: 'Use an auto-incrementing counter, convert the integer to base62 (a-z, A-Z, 0-9). ID 1000000 → "4c92".',
              pros: ['Guaranteed unique — no collisions', 'Short URLs grow predictably', 'Simple to implement'],
              cons: ['Sequential IDs are predictable/enumerable', 'Single counter is a bottleneck', 'Requires distributed ID generator at scale'],
              bestFor: 'High-throughput systems needing guaranteed uniqueness (use Snowflake-style IDs)',
            },
            {
              name: 'MD5/SHA256 Hash + Truncation',
              description: 'Hash the long URL with MD5, take first 7 characters of base62-encoded hash.',
              pros: ['Same URL always produces same short link (deduplication)', 'No central counter needed', 'Stateless generation'],
              cons: ['Collisions possible — need collision resolution', 'Cannot support custom expiration per duplicate URL', '7-char truncation increases collision probability'],
              bestFor: 'Systems prioritizing deduplication over uniqueness guarantees',
            },
            {
              name: 'Pre-generated Key Service (KGS)',
              description: 'Pre-generate millions of unique short keys offline, hand them out on demand from a key pool.',
              pros: ['Zero collision at runtime', 'No computation at write time', 'Scales horizontally'],
              cons: ['Requires key management service', 'Wasted keys if reserved but unused', 'Added infrastructure complexity'],
              bestFor: 'Ultra-low-latency write path where you cannot afford encoding computation',
            },
          ],
        },
      },
      {
        id: 'redirect-semantics',
        title: '301 vs 302 Redirects',
        type: 'text',
        content: {
          body: 'The choice between HTTP 301 (Permanent) and 302 (Temporary) redirect has significant implications for analytics and caching.',
          keyPoints: [
            '301 Permanent: Browser caches redirect — subsequent clicks bypass your server entirely',
            '302 Temporary: Browser always hits your server first — enables accurate click analytics',
            'Most URL shorteners use 302 to capture every click for analytics',
            '301 reduces server load but makes analytics incomplete — tradeoff depends on use case',
          ],
          realWorld: 'Bitly uses 301 for performance (CDN caches redirects) but tracks analytics via JavaScript beacon on landing page. TinyURL uses 301. Most analytics-focused shorteners use 302.',
        },
      },
      {
        id: 'database-design',
        title: 'Database Choice & Schema',
        type: 'text',
        content: {
          body: 'The URL mapping table is simple (short_url → long_url) but must handle billions of rows with sub-millisecond lookups. This is a classic case where NoSQL shines due to key-value access pattern.',
          keyPoints: [
            'Primary access pattern is key-value lookup: given short_url, return long_url',
            'DynamoDB/Cassandra excel here: partition by short_url, single-digit ms latency at any scale',
            'Schema: {short_url (PK), long_url, user_id, created_at, expires_at, click_count}',
            'Shard by short_url hash for even distribution across nodes',
          ],
          realWorld: 'Bitly migrated from MySQL to a custom storage engine for O(1) lookups. Instagram uses Cassandra for their URL shortener (ig.me). DynamoDB is common in AWS-based implementations.',
        },
      },
      {
        id: 'caching-analytics',
        title: 'Caching Layer & Analytics Pipeline',
        type: 'text',
        content: {
          body: 'Given the 100:1 read-to-write ratio, a caching layer is essential. Hot URLs (trending content) may receive millions of hits. Analytics requires capturing click metadata without adding latency to the redirect path.',
          keyPoints: [
            'Cache hot URLs in Redis/Memcached — cache hit rate can exceed 80% for popular links',
            'Use LRU eviction since URL popularity follows power-law distribution',
            'Analytics: log clicks asynchronously via Kafka — do NOT block the redirect response',
            'Click event schema: {short_url, timestamp, user_agent, referrer, geo_ip, device_type}',
          ],
          realWorld: 'Bitly processes analytics asynchronously via Kafka, aggregates in real-time with Apache Flink, and stores time-series data in ClickHouse for dashboard queries.',
        },
      },
    ],
  },
  visualize: {
    type: 'url-shortener-flow',
    description: 'Visualize the write path (URL creation) and read path (redirect) through the system',
    controls: [
      {
        id: 'encoding',
        type: 'select',
        label: 'Encoding Strategy',
        options: ['base62-counter', 'md5-hash', 'pre-generated-keys'],
        defaultValue: 'base62-counter',
      },
      {
        id: 'cache-enabled',
        type: 'toggle',
        label: 'Redis Cache Layer',
        defaultValue: true,
      },
      {
        id: 'redirect-type',
        type: 'select',
        label: 'Redirect Code',
        options: ['301-permanent', '302-temporary'],
        defaultValue: '302-temporary',
      },
    ],
    scenarios: [
      {
        name: 'Cache Hit (Hot URL)',
        description: 'Popular URL found in Redis — redirect in <2ms without hitting database',
        config: { encoding: 'base62-counter', cacheEnabled: true, redirectType: '302-temporary' },
      },
      {
        name: 'Cache Miss',
        description: 'Cold URL requires database lookup, then populates cache for next request',
        config: { encoding: 'base62-counter', cacheEnabled: true, redirectType: '302-temporary' },
      },
      {
        name: 'Hash Collision',
        description: 'MD5 truncation produces existing key — watch collision resolution with appended counter',
        config: { encoding: 'md5-hash', cacheEnabled: true, redirectType: '302-temporary' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-url-shortener',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design a URL shortening service that handles 100M new URLs/month and 10B redirects/month. The system must support analytics (clicks per URL, geographic breakdown) and custom short URLs. Consider how to handle expiration of old links.',
        requirements: [
          'Choose an ID generation strategy that avoids collisions and scales horizontally',
          'Design the read path to achieve <10ms p99 latency for redirects',
          'Implement a caching strategy appropriate for the 100:1 read-write ratio',
          'Design an analytics pipeline that captures click data without adding redirect latency',
          'Handle link expiration with cleanup of expired entries from both cache and database',
        ],
        hints: [
          'For ID generation at scale, consider a Snowflake-style distributed ID generator (timestamp + worker_id + sequence) that avoids single-counter bottleneck while remaining roughly sortable.',
          'The analytics pipeline should be fully asynchronous: redirect responds immediately, then a click event is published to Kafka for downstream aggregation. Never block the redirect on analytics writes.',
          'For expiration cleanup, use a background job that scans by created_at + TTL. Add a Bloom filter in front of the cache to quickly reject lookups for expired/non-existent URLs without hitting the database.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'url-shortener-assessment',
        difficulty: 'advanced',
        question: 'You are designing the URL shortener for a social media platform with 500M daily active users. Every link shared on the platform is shortened. Peak events (celebrity posts, breaking news) can generate 1M+ clicks on a single short URL within seconds. Design the complete system including write path, read path, analytics, and abuse prevention. How do you handle a single URL receiving 1M clicks/second?',
        rubric: [
          { dimension: 'Scale estimation', criteria: 'Calculates QPS correctly (~500K writes/s, ~50M reads/s peak), derives storage needs, identifies read-heavy nature' },
          { dimension: 'Hot key handling', criteria: 'Addresses thundering herd on viral URLs — CDN caching, Redis replication, local in-memory cache, or consistent hashing with replicas' },
          { dimension: 'ID generation', criteria: 'Chooses appropriate distributed ID strategy (Snowflake, KGS, or hash with collision handling) and explains tradeoffs' },
          { dimension: 'Analytics at scale', criteria: 'Asynchronous pipeline (Kafka → Flink/Spark → OLAP store), handles counting at 1M events/sec without losing data' },
          { dimension: 'Abuse prevention', criteria: 'Rate limiting on creation, spam/phishing detection, blocklist checking, CAPTCHA for anonymous users' },
        ],
        referenceSolution: `**Scale Estimation:**
- 500M DAU, avg 2 links shared/day = 1B new URLs/day (~12K writes/sec avg, 50K peak)
- Each URL clicked avg 100x = 100B reads/day (~1.2M reads/sec avg, 50M peak during viral events)
- Storage: 1B URLs × 500 bytes = 500GB/day → ~180TB/year (need sharding)

**Write Path:**
1. Client → API Gateway (rate limiting: 100 URLs/user/hour)
2. Snowflake ID generator (timestamp + datacenter_id + worker_id + sequence)
3. Base62 encode the 64-bit ID → 7-character short URL
4. Write to Cassandra (partition key = short_url, replication factor = 3)
5. Async: URL safety scan (Google Safe Browsing API, internal blocklist)

**Read Path (Optimized for 1M clicks/sec on single URL):**
1. CDN layer (CloudFront/Fastly): cache 302 redirects with 5-min TTL for hot URLs
2. Application-level local cache (Caffeine/Guava): 10K hottest URLs per server
3. Redis Cluster: partitioned by short_url, read replicas for hot keys
4. Database (Cassandra): fallback for cold URLs only
- Hot key mitigation: detect keys >10K rpm, replicate to all Redis nodes, add jitter to TTL

**Analytics Pipeline:**
1. On redirect: publish click event to Kafka (partitioned by short_url)
2. Kafka → Flink (real-time): 1-minute tumbling windows for live dashboard
3. Kafka → Spark (batch): hourly aggregation for historical analytics
4. Storage: ClickHouse for time-series queries, pre-aggregated in Redis for real-time counters
5. At 1M events/sec: Kafka partition by URL hash, multiple consumer groups

**Abuse Prevention:**
- Rate limiting: Token bucket per user (creation) and per IP (redirects)
- URL safety: async scan against phishing databases, ML-based spam classifier
- CAPTCHA: required for anonymous URL creation
- Monitoring: alert on URLs with abnormal click patterns (bot detection)`,
        keyPoints: [
          'CDN is the first line of defense for viral URLs — cache redirects at the edge',
          'Multiple cache layers (CDN → local → Redis → DB) handle 1M clicks/sec on a single key',
          'Analytics must be async — never block the redirect response on analytics writes',
          'Distributed ID generation (Snowflake) eliminates single-point-of-failure counter',
          'Abuse prevention is critical for public URL shorteners — rate limit both creation and access',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Designing a URL Shortener - System Design Primer', url: 'https://github.com/donnemartin/system-design-primer#design-pastebin', type: 'article' },
    { title: 'How Bitly Handles 10 Billion Clicks/Month', url: 'https://highscalability.com/bitly-lessons-learned-building-a-distributed-system-that-han/', type: 'article' },
    { title: 'Snowflake ID Generation at Twitter', url: 'https://blog.twitter.com/engineering/en_us/a/2010/announcing-snowflake', type: 'article' },
    { title: 'Base62 Encoding Explained', url: 'https://en.wikipedia.org/wiki/Base62', type: 'documentation' },
  ],
}
