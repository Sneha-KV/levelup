import { Topic } from '@/types/domain'

export const databaseReplication: Topic = {
  slug: 'database-replication',
  name: 'Database Replication',
  description: 'Replicate data across nodes for fault tolerance, read scalability, and geographic distribution',
  domainSlug: 'system-design',
  category: 'core-fundamentals',
  difficulty: 'advanced',
  estimatedMinutes: 40,
  prerequisites: ['cap-theorem', 'database-sharding'],
  relatedTopics: ['distributed-consensus', 'consistent-hashing'],
  tags: ['databases', 'distributed-systems', 'consistency', 'availability'],
  learn: {
    sections: [
      {
        id: 'why-replicate',
        title: 'Why Replicate Data?',
        type: 'text',
        content: {
          body: 'Database replication keeps copies of the same data on multiple machines. This serves three main goals: high availability (system stays up even if nodes crash), read scalability (distribute read queries across replicas), and latency reduction (place data geographically close to users).',
          keyPoints: [
            'High availability — if one node fails, others still serve data',
            'Read scalability — spread read load across multiple replicas',
            'Geographic distribution — reduce latency by placing data near users',
            'Disaster recovery — survive data center or region failures',
          ],
          realWorld: 'MySQL primary-replica setups power most mid-size web apps. A primary handles writes while multiple read replicas handle the much higher read traffic (e.g., product catalog reads vs. order writes).',
        },
      },
      {
        id: 'leader-follower',
        title: 'Leader-Follower (Primary-Replica) Replication',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Synchronous Replication',
              description: 'Leader waits for at least one follower to confirm write before acknowledging to client',
              pros: ['Guaranteed up-to-date copy on follower', 'No data loss on leader failure'],
              cons: ['Higher write latency', 'Write blocked if follower is down'],
              bestFor: 'Financial systems where data loss is unacceptable',
            },
            {
              name: 'Asynchronous Replication',
              description: 'Leader acknowledges write immediately and replicates to followers in background',
              pros: ['Low write latency', 'Leader not blocked by slow followers'],
              cons: ['Followers may lag behind', 'Data loss if leader fails before replication'],
              bestFor: 'High-throughput systems where occasional lag is acceptable (social media feeds)',
            },
            {
              name: 'Semi-Synchronous',
              description: 'One follower is synchronous (guaranteed backup), rest are asynchronous',
              pros: ['Balance between durability and performance', 'At least one up-to-date copy'],
              cons: ['More complex configuration', 'One follower still blocks writes'],
              bestFor: 'Production databases needing durability without full sync overhead (MySQL semi-sync)',
            },
          ],
        },
      },
      {
        id: 'multi-leader-leaderless',
        title: 'Multi-Leader and Leaderless Replication',
        type: 'text',
        content: {
          body: 'Beyond single-leader, two other models exist for scenarios needing multi-region writes or extreme availability.',
          keyPoints: [
            'Multi-leader: each data center has its own leader accepting writes, leaders sync asynchronously (used in multi-DC setups)',
            'Leaderless (Dynamo-style): any replica can accept reads and writes, uses quorum (R + W > N) for consistency',
            'Multi-leader conflict: same row edited in two DCs simultaneously requires conflict resolution',
            'Leaderless uses read-repair and anti-entropy to fix stale replicas',
          ],
          realWorld: 'DynamoDB uses leaderless replication with configurable consistency. CockroachDB uses Raft consensus per range for strong consistency. Google Docs uses a form of multi-leader replication across user sessions.',
        },
      },
      {
        id: 'replication-lag',
        title: 'Replication Lag and Consistency Guarantees',
        type: 'text',
        content: {
          body: 'Asynchronous replication inevitably introduces lag. Several consistency models help applications cope with this reality.',
          keyPoints: [
            'Read-after-write consistency: user always sees their own writes (route user reads to leader for recently written data)',
            'Monotonic reads: user never sees time go backward (stick user to same replica)',
            'Consistent prefix reads: causally related writes appear in order',
            'Eventual consistency: given no new writes, all replicas converge — but "eventually" can be milliseconds or minutes',
          ],
          realWorld: 'Facebook profile updates use read-after-write: after you edit your name, your reads go to the leader for a few seconds to ensure you see the change, even though followers may lag.',
        },
      },
      {
        id: 'conflict-resolution',
        title: 'Conflict Resolution Strategies',
        type: 'text',
        content: {
          body: 'When multiple nodes accept writes (multi-leader or leaderless), conflicts are inevitable. Systems must detect and resolve them.',
          keyPoints: [
            'Last-Writer-Wins (LWW): timestamp-based, simple but loses data silently — used by Cassandra',
            'Vector clocks / version vectors: detect concurrent writes, present conflicts to application for resolution',
            'CRDTs (Conflict-free Replicated Data Types): data structures that merge automatically without conflicts',
            'Application-level resolution: merge conflicting values using domain logic (e.g., union of shopping cart items)',
          ],
          realWorld: 'DynamoDB returns all conflicting versions to the client for resolution. Riak used CRDTs (G-Counters, OR-Sets) for automatic conflict-free merging. CockroachDB avoids conflicts entirely through serializable transactions via Raft.',
        },
      },
    ],
  },
  visualize: {
    type: 'replication-simulator',
    description: 'Observe how data propagates across replicas under different replication models, and how lag and failures affect consistency',
    controls: [
      {
        id: 'replication-mode',
        type: 'select',
        label: 'Replication Mode',
        options: ['leader-follower-sync', 'leader-follower-async', 'multi-leader', 'leaderless-quorum'],
        defaultValue: 'leader-follower-async',
      },
      {
        id: 'replica-count',
        type: 'slider',
        label: 'Replicas',
        min: 2,
        max: 7,
        defaultValue: 3,
      },
      {
        id: 'network-delay',
        type: 'slider',
        label: 'Network Delay (ms)',
        min: 0,
        max: 500,
        unit: 'ms',
        defaultValue: 50,
      },
      {
        id: 'node-failure',
        type: 'toggle',
        label: 'Simulate node failure',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Read-After-Write Problem',
        description: 'User writes to leader then reads from a lagging follower — sees stale data',
        config: { replicationMode: 'leader-follower-async', replicaCount: 3, networkDelay: 200 },
      },
      {
        name: 'Multi-Leader Conflict',
        description: 'Two leaders accept conflicting writes simultaneously — observe conflict detection and resolution',
        config: { replicationMode: 'multi-leader', replicaCount: 4, networkDelay: 100 },
      },
      {
        name: 'Quorum Reads and Writes',
        description: 'Leaderless system with W=2, R=2 out of N=3 — observe how quorum ensures consistency',
        config: { replicationMode: 'leaderless-quorum', replicaCount: 3, networkDelay: 50 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-replication-strategy',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design the replication strategy for a global e-commerce platform with data centers in US, EU, and Asia. The system handles product catalog (read-heavy, tolerates staleness), user orders (strong consistency required), and user sessions (low-latency reads). Choose replication models for each and explain your consistency guarantees.',
        requirements: [
          'Choose appropriate replication model for each data type',
          'Define consistency guarantees per data type',
          'Handle cross-region writes for orders without conflicts',
          'Plan for a full region outage scenario',
          'Address replication lag for the product catalog',
        ],
        hints: [
          'Product catalog is read-heavy and tolerates staleness — leader-follower with async replication works well.',
          'Orders need strong consistency — consider single leader per order with synchronous replication to at least one follower.',
          'User sessions need low-latency reads everywhere — consider leaderless with local quorum reads.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'replication-design',
        difficulty: 'advanced',
        question: 'You are designing a social media platform where users post content and see a personalized feed. The system serves 100M daily active users across 3 regions (US, EU, Asia). Posts must be visible to the author immediately but can appear in followers\' feeds with up to 30 seconds of delay. User profile edits must be strongly consistent. Design the complete replication architecture, addressing: replication model per data type, consistency guarantees, conflict resolution strategy, and behavior during a region outage.',
        rubric: [
          { dimension: 'Data classification', criteria: 'Identifies different consistency requirements for posts vs. profiles vs. feeds' },
          { dimension: 'Replication model choice', criteria: 'Appropriate model per data type — leader-follower for profiles, async multi-region for posts' },
          { dimension: 'Consistency guarantees', criteria: 'Read-after-write for post authors, eventual consistency for feeds, strong for profiles' },
          { dimension: 'Conflict resolution', criteria: 'Clear strategy for multi-region write conflicts (LWW for posts, application-level for profiles)' },
          { dimension: 'Failure handling', criteria: 'Region outage plan — failover, catch-up replication, RPO/RTO targets' },
        ],
        referenceSolution: `**Data Classification & Replication Models:**

1. **User Profiles (strong consistency)**
   - Single-leader replication with semi-synchronous (one sync follower in same region)
   - All writes go to the home region leader
   - Cross-region reads may go to local replica with read-after-write guarantee (route to leader for recent edits)

2. **Posts (read-after-write for author, eventual for followers)**
   - Single-leader per post (leader in author's home region)
   - Async replication to other regions (target <5s lag)
   - Author reads routed to leader for 10s after writing (read-after-write)
   - Follower feeds use local replicas (eventual, within 30s SLA)

3. **Feed Materialization (eventual consistency)**
   - Fan-out-on-write: when a post is written, async workers push to followers' feed caches
   - Each region maintains its own feed cache populated from replicated post data
   - Tolerate 30s staleness — replicate post, then fan out locally

**Conflict Resolution:**
- Posts: LWW by timestamp (posts are append-only, rarely edited)
- Profiles: version vectors — detect concurrent edits, last writer wins with conflict log
- Feed: idempotent — duplicate post in feed is deduplicated by post ID

**Region Outage Handling:**
- Profiles: promote async follower in another region to leader (RPO: ~1s of recent writes may be lost, RTO: 30s)
- Posts: redirect new post writes to nearest available region; catch-up replicate when region recovers
- Feeds: continue serving from local cache; new posts from affected region delayed until recovery
- DNS failover with 60s TTL routes users to healthy regions

**Key Metrics to Monitor:**
- Replication lag per follower (alert if >5s for posts, >1s for profiles)
- Replication slot size (detect followers falling behind)
- Conflict rate (spikes indicate clock skew or application bugs)`,
        keyPoints: [
          'Different data types need different replication models — one size does not fit all',
          'Read-after-write consistency for authors does not require global strong consistency',
          'Async replication means accepting potential data loss during failover (define RPO)',
          'Conflict resolution strategy must match the data semantics (append-only vs. mutable)',
          'Monitor replication lag as a key operational metric',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Replication - Designing Data-Intensive Applications (Martin Kleppmann)', url: 'https://dataintensive.net/', type: 'documentation' },
    { title: 'MySQL Replication Documentation', url: 'https://dev.mysql.com/doc/refman/8.0/en/replication.html', type: 'documentation' },
    { title: 'Dynamo: Amazon\'s Highly Available Key-value Store', url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf', type: 'article' },
    { title: 'CockroachDB Replication Layer Architecture', url: 'https://www.cockroachlabs.com/docs/stable/architecture/replication-layer.html', type: 'documentation' },
  ],
}
