import { Topic } from '@/types/domain'

export const databaseSharding: Topic = {
  slug: 'database-sharding',
  name: 'Database Sharding',
  description: 'Horizontally partition data across multiple database instances for massive scale',
  domainSlug: 'system-design',
  category: 'core-fundamentals',
  difficulty: 'advanced',
  estimatedMinutes: 35,
  prerequisites: ['load-balancing'],
  relatedTopics: ['cap-theorem', 'message-queues'],
  tags: ['databases', 'scalability', 'distributed-systems', 'partitioning'],
  learn: {
    sections: [
      {
        id: 'what-is-sharding',
        title: 'What is Database Sharding?',
        type: 'text',
        content: {
          body: 'Sharding is a horizontal partitioning strategy where data is split across multiple database instances (shards). Each shard holds a subset of the total data and operates independently. Unlike vertical scaling (bigger machine), sharding enables near-linear horizontal scalability.',
          keyPoints: [
            'Each shard is a fully functional database instance holding a disjoint subset of data',
            'A shard key determines which shard a given row belongs to',
            'Enables scaling beyond the limits of a single machine (storage, IOPS, connections)',
            'Introduces complexity: cross-shard queries, distributed transactions, rebalancing',
          ],
          realWorld: 'Instagram shards their PostgreSQL databases by user ID. At their scale (2B+ users), a single database instance cannot handle the write volume. Each shard cluster handles ~10M users.',
        },
      },
      {
        id: 'sharding-strategies',
        title: 'Sharding Strategies',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Hash-Based Sharding',
              description: 'Apply a hash function to the shard key, then modulo by number of shards: shard = hash(key) % N',
              pros: ['Even data distribution (assuming good hash function)', 'Simple to implement', 'Prevents hotspots for uniform access patterns'],
              cons: ['Resharding requires rehashing all data (unless consistent hashing)', 'Range queries span all shards', 'Adding/removing shards invalidates all mappings'],
              bestFor: 'Key-value lookups where data should be evenly distributed (user profiles, session stores)',
            },
            {
              name: 'Range-Based Sharding',
              description: 'Partition data by value ranges: shard 1 holds A-F, shard 2 holds G-M, etc.',
              pros: ['Efficient range queries within a shard', 'Simple to understand and debug', 'Easy to add new shards for new ranges'],
              cons: ['Prone to hotspots (recent timestamps, popular letter ranges)', 'Uneven data distribution over time', 'Requires manual monitoring and splitting'],
              bestFor: 'Time-series data, alphabetical lookups, or data with natural range-based access patterns',
            },
            {
              name: 'Directory-Based Sharding',
              description: 'A lookup table (directory) maps each key or key range to a specific shard. Maximum flexibility.',
              pros: ['Complete control over placement', 'Can rebalance without algorithmic constraints', 'Handles irregular distribution well'],
              cons: ['Directory is a SPOF and potential bottleneck', 'Extra lookup on every query', 'Directory must be highly available and low-latency'],
              bestFor: 'Complex multi-tenant systems where tenants vary wildly in size (enterprise SaaS)',
            },
            {
              name: 'Geo-Based Sharding',
              description: 'Data is partitioned by geographic region — users in EU go to EU shard, US users to US shard.',
              pros: ['Low latency for region-local queries', 'Supports data residency compliance (GDPR)', 'Natural isolation of regional traffic'],
              cons: ['Cross-region queries are expensive', 'Uneven distribution if regions differ in size', 'Complicates global features (search, analytics)'],
              bestFor: 'Global applications with data sovereignty requirements or latency-sensitive regional access',
            },
          ],
        },
      },
      {
        id: 'resharding',
        title: 'Resharding & Rebalancing',
        type: 'text',
        content: {
          body: 'As data grows, shards become unbalanced or overloaded. Resharding redistributes data across a new shard configuration. This is one of the most operationally challenging aspects of sharding.',
          keyPoints: [
            'Consistent hashing minimizes data movement when adding/removing shards (only K/N keys move)',
            'Virtual nodes: each physical shard owns multiple points on the hash ring for better balance',
            'Online resharding: dual-write to old and new shard, backfill, then cut over (zero-downtime)',
            'Split-merge: split a hot shard into two, or merge underutilized shards to reduce overhead',
          ],
          realWorld: 'Vitess (YouTube\'s sharding middleware) supports online resharding with zero downtime. It creates new shards, sets up replication streams to backfill, verifies data integrity, then atomically cuts traffic over.',
        },
      },
      {
        id: 'hotspots-cross-shard',
        title: 'Hotspots & Cross-Shard Queries',
        type: 'text',
        content: {
          body: 'Sharding introduces two fundamental challenges: hotspots (uneven load on one shard) and cross-shard operations (queries that span multiple shards).',
          keyPoints: [
            'Hotspots: celebrity users, viral content, or temporal patterns (all "today" data on one shard)',
            'Mitigation: add randomness to shard key (user_id + random_suffix), or use dedicated shards for hot keys',
            'Cross-shard queries: scatter-gather pattern — query all shards, merge results application-side',
            'Cross-shard transactions: 2PC (two-phase commit) or saga pattern — both add latency and complexity',
          ],
          realWorld: 'Twitter adds a random suffix to tweet IDs for hot users (celebrities). Instagram handles cross-shard "following feed" by pre-computing fan-out — writing to each follower\'s shard at post time.',
        },
      },
      {
        id: 'when-to-shard',
        title: 'When (and When Not) to Shard',
        type: 'text',
        content: {
          body: 'Sharding is a last resort, not a first choice. The operational complexity is substantial — exhaust simpler scaling options before committing to a sharded architecture.',
          keyPoints: [
            'First: vertical scaling, read replicas, caching, query optimization, connection pooling',
            'Shard when: single-node writes are maxed, dataset exceeds single-machine storage, or latency requirements demand data locality',
            'Consider managed solutions first: Aurora (128TB), Spanner (auto-sharding), DynamoDB (automatic partitioning)',
            'The shard key choice is nearly irreversible — changing it later means migrating all data',
          ],
          realWorld: 'Slack initially ran on a single MySQL instance. They delayed sharding until absolutely necessary, then chose workspace_id as the shard key — a natural isolation boundary that eliminated most cross-shard queries.',
        },
      },
    ],
  },
  visualize: {
    type: 'database-sharding-viz',
    description: 'Visualize how data distributes across shards with different strategies and observe hotspot formation and resharding',
    controls: [
      {
        id: 'strategy',
        type: 'select',
        label: 'Sharding Strategy',
        options: ['hash-based', 'range-based', 'directory-based', 'consistent-hashing'],
        defaultValue: 'hash-based',
      },
      {
        id: 'shard-count',
        type: 'slider',
        label: 'Shards',
        min: 2,
        max: 8,
        defaultValue: 4,
      },
      {
        id: 'data-skew',
        type: 'slider',
        label: 'Data Skew',
        min: 0,
        max: 100,
        unit: '%',
        defaultValue: 0,
      },
      {
        id: 'show-resharding',
        type: 'toggle',
        label: 'Simulate resharding',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Uniform Distribution',
        description: 'Hash-based sharding with uniform key distribution — observe even load across shards',
        config: { strategy: 'hash-based', shardCount: 4, dataSkew: 0, showResharding: false },
      },
      {
        name: 'Hotspot Formation',
        description: 'Range-based sharding with skewed access pattern — one shard becomes a bottleneck',
        config: { strategy: 'range-based', shardCount: 4, dataSkew: 80, showResharding: false },
      },
      {
        name: 'Online Resharding',
        description: 'Watch data redistribute when adding a new shard with consistent hashing (minimal movement)',
        config: { strategy: 'consistent-hashing', shardCount: 4, dataSkew: 20, showResharding: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'shard-user-database',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design a sharding strategy for a social media platform\'s user database. The platform has 500M users, growing 10% yearly. The user table includes: user_id, username, email, country, created_at, last_active. Access patterns: user profile lookups by user_id (80%), username search (15%), admin queries by country/date range (5%). The current single PostgreSQL instance is hitting write IOPS limits.',
        requirements: [
          'Choose a shard key and sharding strategy — justify why it handles the primary and secondary access patterns',
          'Design the routing layer that directs queries to the correct shard(s)',
          'Plan for the username search access pattern across shards (global secondary index or alternative approach)',
          'Define the resharding strategy for when individual shards outgrow their machines',
          'Address operational concerns: backups, schema migrations across shards, and monitoring shard health',
        ],
        hints: [
          'user_id with hash-based sharding handles the 80% lookup case perfectly. For username search, consider a lightweight global index (username → user_id) in a separate store like Redis or a replicated lookup table.',
          'For routing, a shard map in application config or a coordination service (ZooKeeper/etcd) that maps hash ranges to physical shard addresses avoids a single point of failure.',
          'For resharding, consistent hashing with virtual nodes lets you split a hot shard by assigning half its virtual nodes to a new physical shard — only 50% of that shard\'s data moves.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'social-media-sharding',
        difficulty: 'advanced',
        question: 'You\'re the tech lead for a social media platform with 1 billion users. The platform has these data entities: Users (profile data), Posts (100 posts/user average), Relationships (follows/friends, avg 500 connections/user), Messages (DMs between users), and a Feed (timeline of posts from followed users). The current monolithic database is failing. Design a comprehensive sharding strategy covering: shard key selection for each entity, how cross-entity queries work (e.g., "show me my feed" requires posts from 500 followed users who may be on different shards), handling of hot users (celebrities with 100M followers), and the migration plan from monolithic to sharded without downtime.',
        rubric: [
          { dimension: 'Shard Key Selection', criteria: 'Chooses appropriate shard keys per entity with clear rationale: user_id for Users/Posts (co-location), both participant IDs for Messages (dual-write or separate inboxes), relationship graph considerations' },
          { dimension: 'Cross-Shard Query Design', criteria: 'Addresses the feed generation problem: fan-out-on-write vs fan-out-on-read trade-offs, pre-materialized timelines, hybrid approach for celebrities vs normal users' },
          { dimension: 'Hot User Mitigation', criteria: 'Specific strategy for celebrities: dedicated shards, fan-out-on-read for hot users (pull model), rate limiting, or separate celebrity tier' },
          { dimension: 'Data Co-location', criteria: 'Discusses co-locating related data on same shard (user + their posts) to minimize cross-shard joins, and trade-offs when co-location is impossible (messages between users on different shards)' },
          { dimension: 'Migration Strategy', criteria: 'Detailed zero-downtime migration: shadow writes, backfill, verification, gradual cutover with rollback capability; addresses the chicken-and-egg ordering problem' },
        ],
        referenceSolution: `**Shard Key Selection:**
- Users: hash(user_id) — even distribution, primary access pattern is by user_id
- Posts: hash(author_user_id) — co-locates a user's posts with their profile on the same shard
- Relationships: hash(user_id) — each user's follow list is local; "followers of X" requires scatter-gather but is less frequent
- Messages: hash(conversation_id) — keeps full conversation thread on one shard; each user maintains a conversation index on their shard
- Feed: hash(user_id) — pre-materialized timeline stored on the reader's shard

**Cross-Shard Feed Generation (Hybrid Fan-Out):**
- Normal users (< 10K followers): Fan-out-on-write. When user posts, asynchronously write post reference to each follower's feed shard. Message queue distributes fan-out work.
- Celebrity users (> 10K followers): Fan-out-on-read. Don't pre-compute. When reading feed, merge celebrity posts at read time from a dedicated celebrity post cache.
- Feed assembly: read pre-computed entries from local shard + merge hot-user posts from cache + rank/sort in application layer
- This hybrid limits the "thundering herd" problem of celebrity posts while keeping normal-user feeds fast

**Hot User Mitigation:**
- Dedicated shard(s) for top 1000 accounts (celebrity tier) — isolated from normal user traffic
- Celebrity posts cached in distributed cache (Redis cluster) with high TTL
- Rate limiting on fan-out: if follower count > threshold, switch to pull model
- Separate write path: celebrity posts go to a "hot posts" service that serves them directly, bypassing per-follower fan-out

**Data Co-location Strategy:**
- User + Posts + Outgoing Relationships on same shard (access together 90% of the time)
- Messages: conversation_id sharding means both parties read from same shard; conversation index (list of conversation_ids) stored on each participant's shard
- Trade-off: "followers of X" scatter-gathers across all shards, but this is a rare admin/analytics query, not user-facing

**Zero-Downtime Migration Plan:**
1. Deploy shard-aware application code behind a feature flag (reads from monolith, writes to both)
2. Set up target shards and begin shadow-writing all new writes to both monolith and shards
3. Run backfill job: copy historical data from monolith to shards (batch, idempotent, checkpointed)
4. Verification phase: read from both, compare results, alert on divergence (run for 1 week)
5. Gradual cutover: route 1% → 10% → 50% → 100% of reads to shards (per-user percentage)
6. Once 100% reads from shards with no issues for 48h, stop writes to monolith
7. Keep monolith in read-only mode for 30 days as rollback safety net
8. Decommission monolith

Order: Users first (simplest, no cross-entity dependencies), then Posts (depends on Users), then Relationships, then Messages, then Feed (depends on all others).`,
        keyPoints: [
          'Co-locate related entities (user + posts) on the same shard to minimize cross-shard operations',
          'Hybrid fan-out (write for normal users, read for celebrities) balances write amplification against read latency',
          'The shard key choice is entity-specific — there is no single "best" key for all data',
          'Migration requires dual-write + backfill + verification + gradual cutover — never a single big-bang switch',
          'Hot users need special treatment (dedicated shards, caching, pull-based fan-out) — a general strategy won\'t handle 100M-follower accounts',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Vitess Documentation - Sharding', url: 'https://vitess.io/docs/concepts/shard/', type: 'documentation' },
    { title: 'Sharding Instagram\'s Data - Instagram Engineering', url: 'https://instagram-engineering.com/sharding-ids-at-instagram-1cf5a71e5a5c', type: 'article' },
    { title: 'Database Sharding Explained', url: 'https://www.digitalocean.com/community/tutorials/understanding-database-sharding', type: 'article' },
  ],
}
