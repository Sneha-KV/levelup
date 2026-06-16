import { UseCase } from '@/types/domain'

export const designRateLimiter: UseCase = {
  slug: 'design-rate-limiter',
  name: 'Design a Rate Limiter',
  description: 'Design a distributed API rate limiting system — covering token bucket, sliding window algorithms, distributed coordination, and graceful degradation strategies.',
  difficulty: 'intermediate',
  estimatedMinutes: 45,
  company: ['Stripe', 'Cloudflare', 'AWS'],
  relatedTopics: ['rate-limiting', 'caching', 'api-design', 'distributed-cache'],
  tags: ['rate-limiting', 'token-bucket', 'sliding-window', 'distributed-systems', 'api-gateway', 'redis'],
  flow: {
    requirements: {
      functional: [
        'Limit requests per client based on configurable rules (e.g., 100 req/min per API key)',
        'Support multiple rate limit dimensions: per-user, per-IP, per-endpoint, global',
        'Return appropriate HTTP headers (X-RateLimit-Remaining, X-RateLimit-Reset)',
        'Support different rate limit tiers (free: 100/min, pro: 1000/min, enterprise: 10000/min)',
        'Allow rule configuration changes without restart (hot reload)',
        'Provide dashboard showing rate limit usage and throttled requests',
      ],
      nonFunctional: [
        'Decision latency < 1ms (must not add perceptible latency to API calls)',
        'Accurate within 1% — minimal over-counting or under-counting',
        'Handle 1M+ decisions per second across the cluster',
        'Highly available — if rate limiter is down, fail open (allow traffic)',
        'Distributed — work correctly across multiple data centers',
        'Minimal memory footprint per client (millions of tracked clients)',
      ],
      clarifyingQuestions: [
        'Should the rate limiter be an API gateway component or standalone service? (Answer: Middleware in the API gateway, with a shared backend)',
        'What happens when limit is exceeded? (Answer: Return 429 Too Many Requests with Retry-After header)',
        'Do we need burst allowance? (Answer: Yes — allow short bursts above the sustained rate)',
        'Is exact precision required or is approximate OK? (Answer: Approximate is fine — within 1% accuracy)',
        'Should limits be hard or soft? (Answer: Hard limits for free tier, soft limits with degraded service for paid tiers)',
        'How do we handle distributed state? (Answer: Centralized Redis with local approximation for ultra-low latency)',
      ],
    },
    estimation: {
      assumptions: [
        '1M API clients (unique API keys)',
        'Average client makes 50 requests/minute',
        'Peak: 10% of clients at their rate limit simultaneously',
        'Rate limiter decision must happen in <1ms',
        'Each rate limit counter: ~50 bytes (key + count + timestamp)',
        'Multiple rate limit windows per client (per-second, per-minute, per-hour)',
      ],
      calculations: [
        { label: 'Total decisions/second', value: '1M clients x 50 req/min / 60 = ~833K decisions/sec' },
        { label: 'Peak decisions/second', value: '~2M decisions/sec (3x average)' },
        { label: 'Redis operations/second', value: '2M decisions x 2 ops each (read + write) = 4M ops/sec' },
        { label: 'Memory for counters', value: '1M clients x 3 windows x 50B = 150MB' },
        { label: 'Redis cluster size', value: '4M ops/sec / 200K ops/server = 20 Redis shards' },
        { label: 'Network bandwidth', value: '4M ops x 100B avg = 400MB/sec' },
      ],
    },
    highLevel: {
      components: [
        'API Gateway (middleware integration point)',
        'Rate Limit Decision Engine (local + remote)',
        'Redis Cluster (distributed counter store)',
        'Rule Configuration Service (hot-reloadable rules)',
        'Rate Limit Dashboard (monitoring + alerting)',
        'Local Counter Cache (in-process approximation)',
        'Async Sync Agent (reconcile local with central)',
      ],
      description: 'The rate limiter runs as middleware in the API gateway. For each incoming request, it identifies the client (API key, IP, or user ID), looks up applicable rules, and checks the counter. For ultra-low latency, a two-tier approach is used: a local in-memory counter handles the fast path (<0.1ms), while a Redis cluster maintains the authoritative distributed state. Local counters sync with Redis asynchronously every 100ms. This trades perfect accuracy for guaranteed low latency.',
      diagram: `Incoming Request -> API Gateway -> Rate Limit Middleware
                                                      |
                                          Check local counter (in-memory)
                                                      |
                                          [Under limit?] -> Allow request -> Backend service
                                                      |
                                          [Over limit?] -> 429 + headers
                                                      |
                                  Async sync (every 100ms) <-> Redis Cluster
                                                                    |
                                                        Rule Config Service (etcd/consul)

Dashboard <- Prometheus/Grafana <- Rate Limit metrics export`,
    },
    deepDive: {
      sections: [
        {
          title: 'Algorithm Deep Dive: Token Bucket vs Sliding Window',
          content: `Three main algorithms, each with trade-offs:

**1. Token Bucket (chosen for this design):**
- Bucket has capacity C (burst size) and refill rate R tokens/second
- Each request consumes 1 token. If bucket empty, reject.
- Allows bursts up to C, sustained rate of R/sec
- Implementation: store (last_refill_time, token_count). On each request:
  tokens_to_add = (now - last_refill_time) * refill_rate
  current_tokens = min(capacity, stored_tokens + tokens_to_add)
  if current_tokens >= 1: allow, store (now, current_tokens - 1)
  else: reject

**2. Sliding Window Log:**
- Store timestamp of every request in a sorted set
- On each request, remove entries older than window_size, count remaining
- Perfectly accurate but memory-intensive (stores every timestamp)
- Cost: O(n) per lookup where n = requests in window

**3. Sliding Window Counter (hybrid):**
- Combine fixed window counts with interpolation
- Previous window count * overlap % + current window count
- Approximation but memory-efficient (2 counters per window)
- Example: 70 requests in previous minute, 30 in current minute (40% through), estimate = 70 * 0.6 + 30 = 72

**My choice: Token Bucket** for the primary algorithm. It naturally supports bursts (important for API clients that batch requests), is memory-efficient (2 values per client per rule), and computation is O(1).`,
        },
        {
          title: 'Distributed Rate Limiting with Redis',
          content: `The challenge: multiple API gateway instances must enforce a shared rate limit.

**Redis implementation (Lua script for atomicity):**
\`\`\`
-- Token bucket in Redis (atomic via Lua)
local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refill_rate = tonumber(ARGV[2])
local now = tonumber(ARGV[3])

local bucket = redis.call('hmget', key, 'tokens', 'last_refill')
local tokens = tonumber(bucket[1]) or capacity
local last_refill = tonumber(bucket[2]) or now

local elapsed = now - last_refill
local new_tokens = math.min(capacity, tokens + elapsed * refill_rate)

if new_tokens >= 1 then
  redis.call('hmset', key, 'tokens', new_tokens - 1, 'last_refill', now)
  redis.call('expire', key, math.ceil(capacity / refill_rate) * 2)
  return 1  -- allowed
else
  return 0  -- rejected
end
\`\`\`

**Why Lua?** The read-modify-write must be atomic. Without Lua, two concurrent requests could both read "1 token remaining" and both pass. Lua scripts execute atomically on a single Redis node.

**Sharding:** Hash the rate limit key (e.g., API key) to determine the Redis shard. Each key lives on exactly one shard, so atomicity is preserved without cross-shard coordination.

**Failure mode:** If Redis is unreachable, fall back to local counters (fail-open with degraded accuracy). Never block API traffic because the rate limiter is down.`,
        },
        {
          title: 'Two-Tier Architecture: Local + Distributed',
          content: `For sub-millisecond decisions, we cannot always wait for Redis (network round-trip = 0.5-2ms):

**Tier 1: Local in-memory counter (per gateway instance)**
- Each gateway maintains local token buckets for active clients
- Decision is made locally in <0.1ms (no network)
- Problem: with 10 gateway instances, each instance only "sees" 1/10 of traffic

**Tier 2: Redis (distributed truth)**
- Background sync thread pushes local consumption to Redis every 100ms
- Pulls updated token counts from Redis
- Reconciliation: local_tokens = redis_tokens / num_instances (fair share)

**Accuracy vs latency trade-off:**
- With 10 instances syncing every 100ms, worst case over-admission is ~10% (each instance allows requests between syncs)
- For most use cases, this is acceptable. For strict financial APIs, go directly to Redis (accept 1ms latency).

**Adaptive sync frequency:** Under normal load, sync every 100ms. When a client approaches their limit (>80% consumed), increase sync frequency to every 10ms for that specific client. This improves accuracy exactly when it matters most.`,
        },
        {
          title: 'Multi-Dimensional Rate Limiting',
          content: `Real-world APIs need multiple overlapping limits:

**Dimension hierarchy:**
1. Global: 1M requests/second across all clients (protects infrastructure)
2. Per-endpoint: /search limited to 100K req/sec (expensive operation)
3. Per-client: 1000 req/min per API key (tier-based)
4. Per-client-per-endpoint: 10 req/sec for /search per API key

**Evaluation order:** Check from broadest to narrowest. If any dimension exceeds its limit, reject. The rejection response should indicate WHICH limit was hit.

**Rule configuration:**
\`\`\`
rules:
  - dimension: per_client
    key: api_key
    limits:
      free: { rate: 100, period: 60s, burst: 20 }
      pro: { rate: 1000, period: 60s, burst: 200 }
      enterprise: { rate: 10000, period: 60s, burst: 2000 }
  - dimension: per_endpoint
    key: api_key + endpoint
    limits:
      default: { rate: 50, period: 60s, burst: 10 }
      search: { rate: 10, period: 60s, burst: 5 }
\`\`\`

**Hot reload:** Rules stored in etcd/Consul with a watch. Gateway instances subscribe to changes and reload in-memory rule cache within 1 second of a change. No restart needed.`,
        },
        {
          title: 'Client Communication and Graceful Degradation',
          content: `How we communicate limits to clients:

**Response headers (on every response):**
- X-RateLimit-Limit: 1000 (max requests in window)
- X-RateLimit-Remaining: 742 (requests remaining)
- X-RateLimit-Reset: 1640995200 (Unix timestamp when window resets)

**When limit exceeded (429 response):**
- Retry-After: 23 (seconds until safe to retry)
- Body: { "error": "rate_limit_exceeded", "limit": 1000, "reset_at": "2024-01-01T00:01:00Z" }

**Graceful degradation for paid tiers:**
Instead of hard-rejecting paid clients, implement soft limits:
1. 80% of limit: return warning header (X-RateLimit-Warning: approaching_limit)
2. 100% of limit: start degrading (slower responses, simplified results)
3. 150% of limit: hard reject with 429

**Retry strategies guidance:**
Provide client SDKs with built-in retry logic:
- Exponential backoff: 1s, 2s, 4s, 8s, max 60s
- Jitter: randomize delay +-25% to prevent thundering herd
- Queue locally: buffer requests and drain at the allowed rate`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Rate limiting algorithm',
          option1: 'Token bucket (allows bursts, simple state)',
          option2: 'Sliding window log (perfectly accurate, more memory)',
          chosen: 'Token bucket',
          why: 'O(1) computation, 2 values per counter vs storing every timestamp. Burst support is a feature (API clients batch requests). Slight inaccuracy is acceptable.',
        },
        {
          decision: 'Architecture',
          option1: 'Always query Redis (accurate, 1ms latency per decision)',
          option2: 'Local counters + async sync (fast, slightly inaccurate)',
          chosen: 'Two-tier with async sync',
          why: 'Adding 1ms to every API call is unacceptable for high-frequency APIs. 10% over-admission during sync gaps is tolerable. Critical paths can opt into synchronous Redis check.',
        },
        {
          decision: 'Failure mode',
          option1: 'Fail closed (reject all traffic if rate limiter is down)',
          option2: 'Fail open (allow all traffic if rate limiter is down)',
          chosen: 'Fail open',
          why: 'The rate limiter exists to protect the system, but blocking ALL traffic during an outage causes MORE damage than allowing unlimited traffic temporarily.',
        },
        {
          decision: 'Counter granularity',
          option1: 'Exact per-request tracking (sliding window log)',
          option2: 'Fixed window with interpolation (approximate)',
          chosen: 'Token bucket (even simpler than fixed windows)',
          why: 'Exact tracking costs O(n) memory per client where n=requests in window. For 1M clients at 1000 req/min, that is 1B timestamps in memory. Token bucket uses 2 values per client.',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Redis cluster becomes the bottleneck at 4M+ ops/sec',
        'Local counter divergence during network partitions (Redis unreachable)',
        'Rule evaluation latency with many overlapping rules per request',
        'Hot clients (single API key doing 10K req/sec) overwhelming a single Redis shard',
        'Memory growth with millions of inactive clients keeping stale counters',
      ],
      solutions: [
        'Redis scaling: pipeline commands (batch 100 ops into 1 round-trip), use Redis Cluster with 20+ shards, consider KeyDB for multi-threaded performance',
        'Network partitions: each gateway instance independently rate limits at its fair-share allocation. When Redis returns, reconcile. Accept temporary over-admission.',
        'Rule evaluation: pre-compile rules into a decision tree at config load time. Evaluate in O(log n) instead of O(n) linear scan.',
        'Hot clients: use consistent hashing so a hot client always hits the same Redis shard, then vertically scale that shard. Or: rate limit hot clients locally without Redis.',
        'Stale counters: TTL on all Redis keys (2x the rate limit window). Inactive clients auto-expire. On next request, start fresh.',
      ],
    },
  },
  externalLinks: [
    { title: 'Stripe Rate Limiting', url: 'https://stripe.com/blog/rate-limiters', type: 'article' },
    { title: 'Cloudflare Rate Limiting Architecture', url: 'https://blog.cloudflare.com/counting-things-a-lot-of-different-things/', type: 'article' },
    { title: 'Token Bucket Algorithm Explained', url: 'https://www.youtube.com/watch?v=FU4WlwfS3G0', type: 'video' },
  ],
}
