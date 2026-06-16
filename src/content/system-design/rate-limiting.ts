import { Topic } from '@/types/domain'

export const rateLimiting: Topic = {
  slug: 'rate-limiting',
  name: 'Rate Limiting',
  description: 'Control request rates to protect services from abuse and overload',
  domainSlug: 'system-design',
  category: 'core-fundamentals',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: ['load-balancing', 'caching'],
  relatedTopics: ['api-design', 'circuit-breaker'],
  tags: ['reliability', 'security', 'api', 'infrastructure'],
  learn: {
    sections: [
      {
        id: 'why-rate-limit',
        title: 'Why Rate Limiting?',
        type: 'text',
        content: {
          body: 'Rate limiting controls how many requests a client can make in a given time window. Without it, a single misbehaving client (or attacker) can overwhelm your service, affecting all other users.',
          keyPoints: [
            'Prevent DoS/DDoS attacks (intentional abuse)',
            'Protect against misbehaving clients (buggy retry loops)',
            'Ensure fair usage across all clients (prevent resource hogging)',
            'Control costs (limit expensive operations like AI API calls)',
            'Manage downstream dependencies (don\'t overwhelm your database)',
          ],
          realWorld: 'GitHub API: 5000 requests/hour per authenticated user. Stripe: 100 reads/sec, 100 writes/sec per API key. OpenAI: token-per-minute + request-per-minute limits.',
        },
      },
      {
        id: 'token-bucket',
        title: 'Token Bucket Algorithm',
        type: 'text',
        content: {
          body: 'Imagine a bucket that holds tokens. Tokens are added at a fixed rate. Each request consumes one token. If the bucket is empty, the request is rejected. The bucket has a max capacity (burst size).',
          keyPoints: [
            'Bucket refills at a constant rate (e.g., 10 tokens/second)',
            'Bucket has a max capacity (burst size, e.g., 50 tokens)',
            'Request arrives → if token available, consume it and proceed',
            'No token available → reject with 429 Too Many Requests',
            'Allows short bursts (up to bucket capacity) then enforces steady rate',
          ],
          realWorld: 'AWS API Gateway, Nginx (limit_req with burst), and most cloud provider rate limiters use token bucket or a variant.',
        },
      },
      {
        id: 'leaky-bucket',
        title: 'Leaky Bucket Algorithm',
        type: 'text',
        content: {
          body: 'Requests enter a queue (bucket) and are processed at a fixed rate, like water leaking from a bucket. If the queue is full, new requests are dropped. Guarantees a smooth, constant output rate.',
          keyPoints: [
            'Requests join a FIFO queue',
            'Queue drains at a constant rate (e.g., 10 requests/second)',
            'Queue has a max size — overflow requests are dropped',
            'Output rate is perfectly smooth — bursts are absorbed (queued) but processed at constant rate',
            'Different from token bucket: token bucket allows bursty OUTPUT (immediate processing up to capacity), leaky bucket smooths output to a constant rate',
          ],
          realWorld: 'Network traffic shaping (Cisco routers), Shopify API (leaky bucket per store). Good when you need guaranteed smooth throughput.',
        },
      },
      {
        id: 'fixed-sliding-window',
        title: 'Fixed Window vs Sliding Window',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Fixed Window Counter',
              description: 'Divide time into fixed windows (e.g., 1-minute intervals). Count requests per window. Reset count at window boundary.',
              pros: ['Simple to implement (single counter per window)', 'Low memory (just a counter + timestamp)', 'Fast O(1) check'],
              cons: ['Boundary problem: 2x burst at window edge (100 req at 0:59 + 100 at 1:00)', 'Not truly smooth rate limiting'],
              bestFor: 'Simple APIs where occasional 2x bursts at boundaries are acceptable',
            },
            {
              name: 'Sliding Window Log',
              description: 'Store timestamp of every request. Count requests in the last N seconds. Most accurate but memory-intensive.',
              pros: ['Most accurate — no boundary issues', 'Exact rate enforcement'],
              cons: ['High memory (store every timestamp)', 'O(N) cleanup of old entries', 'Not practical at high request rates'],
              bestFor: 'Low-volume, high-value operations (login attempts, expensive API calls)',
            },
            {
              name: 'Sliding Window Counter',
              description: 'Hybrid: combine fixed window counts with weighted average across current and previous window based on overlap.',
              pros: ['Low memory (two counters)', 'Smooth — no boundary spikes', 'Good approximation of true sliding window'],
              cons: ['Slightly approximate (assumes even distribution within previous window)', 'More complex than fixed window'],
              bestFor: 'Production APIs that need smooth rate limiting without memory overhead. The standard choice.',
            },
          ],
        },
      },
      {
        id: 'distributed-rate-limiting',
        title: 'Distributed Rate Limiting',
        type: 'text',
        content: {
          body: 'When your service runs on multiple servers, rate limiting must be coordinated. A user hitting different servers should still be rate-limited correctly.',
          keyPoints: [
            'Centralized store (Redis): all servers check the same counter — accurate but adds latency',
            'Redis INCR + EXPIRE: atomic increment with TTL, perfect for counters',
            'Race conditions: use Redis Lua scripts for atomic check-and-increment',
            'Local + global: local rate limiter handles obvious bursts, Redis handles cross-server coordination',
            'Sticky sessions alternative: route same user to same server (session affinity) — simpler but less resilient',
          ],
          realWorld: 'Cloudflare uses a global rate limiter across their entire edge network (200+ data centers) with <1ms overhead using a probabilistic approach.',
        },
      },
      {
        id: 'response-headers',
        title: 'Client-Facing Design',
        type: 'text',
        content: {
          body: 'Good rate limiting communicates clearly with clients so they can self-regulate.',
          keyPoints: [
            'HTTP 429 Too Many Requests (the standard response code)',
            'Retry-After header: tells client when to retry (seconds or date)',
            'X-RateLimit-Limit: maximum allowed requests in window',
            'X-RateLimit-Remaining: requests left in current window',
            'X-RateLimit-Reset: when the window resets (Unix timestamp)',
            'Include these headers on EVERY response (not just 429s) — helps clients throttle proactively',
          ],
          realWorld: 'GitHub API returns all these headers on every response. Good client libraries (Octokit) automatically respect them and sleep before retry.',
        },
      },
    ],
  },
  visualize: {
    type: 'rate-limiter-simulator',
    description: 'Simulate different rate limiting algorithms and see how they handle traffic bursts',
    controls: [
      {
        id: 'algorithm',
        type: 'select',
        label: 'Algorithm',
        options: ['token-bucket', 'leaky-bucket', 'fixed-window', 'sliding-window'],
        defaultValue: 'token-bucket',
      },
      {
        id: 'rate-limit',
        type: 'slider',
        label: 'Limit (req/window)',
        min: 5,
        max: 50,
        defaultValue: 10,
      },
      {
        id: 'burst-size',
        type: 'slider',
        label: 'Burst Size',
        min: 1,
        max: 30,
        defaultValue: 10,
      },
      {
        id: 'traffic-pattern',
        type: 'select',
        label: 'Traffic Pattern',
        options: ['steady', 'burst', 'spike', 'gradual-increase'],
        defaultValue: 'steady',
      },
    ],
    scenarios: [
      {
        name: 'Normal Traffic',
        description: 'Steady requests at moderate rate — observe the bucket slowly draining and refilling',
        config: { algorithm: 'token-bucket', 'rate-limit': 20, 'burst-size': 10, 'traffic-pattern': 'steady' },
      },
      {
        name: 'Traffic Burst',
        description: 'Sudden spike of requests — see which get through and which are rejected',
        config: { algorithm: 'token-bucket', 'rate-limit': 10, 'burst-size': 15, 'traffic-pattern': 'burst' },
      },
      {
        name: 'Leaky Bucket Smoothing',
        description: 'Leaky bucket absorbs bursts into a queue — requests accepted as long as queue has space',
        config: { algorithm: 'leaky-bucket', 'rate-limit': 10, 'burst-size': 20, 'traffic-pattern': 'spike' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-rate-limiter',
        type: 'text',
        difficulty: 'intermediate',
        prompt: 'Design a rate limiting system for a public API that has 3 tiers: Free (100 req/hour), Pro (1000 req/hour), Enterprise (10000 req/hour). The API runs on 8 servers behind a load balancer. You need to handle both per-user and global rate limits.',
        requirements: [
          'Choose a rate limiting algorithm and justify why',
          'Design the distributed coordination (how 8 servers share state)',
          'Handle the per-user limit (by API key) AND a global limit (protect the system)',
          'Define what happens when a user is rate limited (response, headers, retry guidance)',
          'Address edge cases: clock skew between servers, Redis failure, new user cold start',
        ],
        hints: [
          'Sliding window counter is the sweet spot for APIs — smooth, low memory, good accuracy. Use Redis sorted sets or two counters.',
          'Two-level limiting: local token bucket for obvious abuse (fast, no network hop) + Redis for accurate cross-server counting.',
          'Redis failure: fail open (allow requests) with local fallback limiter at a reduced rate. Never fail closed for rate limiting unless it\'s security-critical.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'rl-open-ended',
        difficulty: 'advanced',
        question: 'You\'re designing the rate limiting system for a large API platform (like Stripe or Twilio) that handles 500K requests/second globally across 20 data centers. Requirements: (1) per-API-key rate limiting with configurable limits, (2) must not add more than 2ms latency to any request, (3) must work correctly even during network partitions between data centers, (4) support for burst allowances, (5) real-time dashboard showing usage per customer. Design the complete system.',
        rubric: [
          { dimension: 'Algorithm choice', criteria: 'Token bucket or sliding window with clear justification for the scale/latency requirements' },
          { dimension: 'Distributed architecture', criteria: 'How rate limit state is shared across 20 DCs within 2ms latency budget' },
          { dimension: 'Network partition handling', criteria: 'What happens when DCs can\'t communicate — local limits, eventual consistency' },
          { dimension: 'Performance', criteria: 'How to stay under 2ms — local caching, async sync, probabilistic approaches' },
          { dimension: 'Observability', criteria: 'Real-time usage dashboard, alerting, customer-facing usage API' },
        ],
        referenceSolution: `**Algorithm: Token Bucket (per API key)**
- Bucket capacity = burst allowance
- Refill rate = sustained limit / time window
- Chosen because: allows bursts (good DX), O(1) check, simple state (tokens + last_refill_time)

**Distributed Architecture (staying under 2ms):**
- Local rate limiter per server (in-process, no network hop): handles 99% of decisions
- Each server tracks tokens locally using token bucket
- Async sync to central store (Redis Cluster) every 100ms
- "Credit system": each server gets 1/N of the total tokens allocated (N = servers in that DC)

**Cross-DC Coordination:**
- Each DC operates independently with its share of the global limit
- DC allocation: proportional to traffic volume (not equal split)
- Periodic rebalancing (every 10s): redistribute credits based on actual usage
- Central "ledger" (eventually consistent) tracks aggregate usage for dashboard

**Network Partition Handling:**
- During partition: each DC uses its LOCAL allocation only
- Conservative: local allocation = total_limit / num_DCs (guaranteed safe)
- Partition detected → stop cross-DC credit rebalancing
- After partition heals: reconcile counters, adjust credits
- Worst case: customer gets slightly LESS than their limit (safe direction)

**Performance (2ms budget):**
- In-process token bucket: <0.01ms (memory lookup + atomic decrement)
- Redis sync: async, every 100ms batch (not in request path)
- Hash ring for Redis key distribution (consistent hashing!)
- Local decision covers 99.9% of cases under the limit
- Only borderline cases (within 5% of limit) do synchronous Redis check

**Observability:**
- Every server emits usage events to Kafka (async, not in request path)
- Stream processing (Flink): real-time aggregation per API key
- Dashboard: pre-computed per-minute usage, queryable via API
- Alerts: when customer hits 80% of limit (proactive notification)
- Customer-facing: X-RateLimit-* headers on every response`,
        keyPoints: [
          'Local-first: in-process decisions stay under 2ms (no network hop for 99% of requests)',
          'Credit distribution: each server gets a share of tokens, not full limit per server',
          'Async sync: periodic batch updates to central store, not per-request',
          'Fail safe during partition: use local allocation only (under-limit, not over-limit)',
          'Observability is separate from enforcement (Kafka stream, not in hot path)',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Scaling Your API with Rate Limiters - Stripe Blog', url: 'https://stripe.com/blog/rate-limiters', type: 'article' },
    { title: 'How We Built Rate Limiting Capable of Scaling to Millions of Domains - Cloudflare Blog', url: 'https://blog.cloudflare.com/counting-things-a-lot-of-different-things/', type: 'article' },
    { title: 'Rate Limiting - System Design Primer', url: 'https://github.com/donnemartin/system-design-primer#rate-limiting', type: 'article' },
  ],
}
