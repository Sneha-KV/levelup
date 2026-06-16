import { Topic } from '@/types/domain'

export const capTheorem: Topic = {
  slug: 'cap-theorem',
  name: 'CAP Theorem',
  description: 'Understand the fundamental trade-offs between consistency, availability, and partition tolerance in distributed systems',
  domainSlug: 'system-design',
  category: 'core-fundamentals',
  difficulty: 'advanced',
  estimatedMinutes: 35,
  prerequisites: ['database-sharding'],
  relatedTopics: ['database-sharding', 'message-queues'],
  tags: ['distributed-systems', 'consistency', 'availability', 'databases'],
  learn: {
    sections: [
      {
        id: 'cap-fundamentals',
        title: 'The CAP Theorem Explained',
        type: 'text',
        content: {
          body: 'The CAP theorem (Brewer\'s theorem) states that a distributed data store can provide at most two of three guarantees simultaneously: Consistency, Availability, and Partition Tolerance. Since network partitions are inevitable in distributed systems, the real choice is between consistency and availability during a partition.',
          keyPoints: [
            'Consistency (C): Every read receives the most recent write or an error. All nodes see the same data at the same time.',
            'Availability (A): Every request receives a non-error response, without guarantee that it contains the most recent write.',
            'Partition Tolerance (P): The system continues to operate despite network partitions (messages lost or delayed between nodes).',
            'Since partitions WILL happen in any distributed system, the practical choice is: CP (consistent but may be unavailable during partition) or AP (available but may return stale data during partition).',
          ],
          realWorld: 'During a network partition between AWS regions, DynamoDB (AP) continues serving reads/writes in both regions with eventual consistency, while Google Spanner (CP) may reject writes in the minority partition to maintain global consistency.',
        },
      },
      {
        id: 'cp-vs-ap',
        title: 'CP vs AP Systems',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'CP Systems (Consistency + Partition Tolerance)',
              description: 'During a partition, the system sacrifices availability to maintain consistency. Nodes in the minority partition stop accepting writes (or all requests) to prevent divergence.',
              pros: ['Strong consistency guarantees — no stale reads', 'Simpler application logic (no conflict resolution)', 'Suitable for financial transactions and inventory'],
              cons: ['Unavailable during partitions (returns errors)', 'Higher latency (must coordinate before responding)', 'Write availability depends on majority quorum'],
              bestFor: 'Banking systems, inventory management, leader election, distributed locks, configuration stores',
            },
            {
              name: 'AP Systems (Availability + Partition Tolerance)',
              description: 'During a partition, all nodes continue accepting reads and writes. Data may diverge temporarily but eventually converges (eventual consistency).',
              pros: ['Always available — never returns errors due to partition', 'Lower latency (respond from local node)', 'Better user experience for many workloads'],
              cons: ['May return stale data', 'Requires conflict resolution strategy (LWW, vector clocks, CRDTs)', 'Complex application logic to handle inconsistency'],
              bestFor: 'Social media feeds, DNS, shopping carts, session stores, content delivery',
            },
            {
              name: 'CA Systems (Consistency + Availability)',
              description: 'Provides both consistency and availability but cannot tolerate partitions. Only achievable in a single-node system or a network that never fails.',
              pros: ['Strong consistency with full availability', 'Simple to reason about'],
              cons: ['Impossible in a true distributed system (partitions are inevitable)', 'Only works for single-node databases', 'Cannot scale horizontally'],
              bestFor: 'Single-node PostgreSQL/MySQL — technically CA but not distributed. In practice, CA is a theoretical category.',
            },
          ],
        },
      },
      {
        id: 'consistency-models',
        title: 'Consistency Models Spectrum',
        type: 'text',
        content: {
          body: 'Consistency is not binary — it exists on a spectrum from strong to weak. Each model offers different guarantees with corresponding performance trade-offs.',
          keyPoints: [
            'Strong (Linearizability): Reads always return the latest write. As if there\'s a single copy. Highest latency.',
            'Sequential Consistency: All nodes see operations in the same order, but that order may not match real-time. (Slightly weaker than linearizable.)',
            'Causal Consistency: Operations that are causally related are seen in order; concurrent operations may be seen in any order.',
            'Eventual Consistency: Given enough time without new writes, all replicas converge to the same value. Weakest but fastest.',
          ],
          realWorld: 'Google Spanner provides external consistency (stronger than linearizability) using TrueTime (atomic clocks + GPS). DynamoDB defaults to eventual consistency (reads from any replica) but supports strongly consistent reads (reads from leader) at 2x cost.',
        },
      },
      {
        id: 'pacelc',
        title: 'PACELC: Beyond CAP',
        type: 'text',
        content: {
          body: 'PACELC extends CAP by addressing what happens when there is NO partition (the normal case). It states: if Partition, choose Availability or Consistency; Else (no partition), choose Latency or Consistency. This captures the everyday trade-off that CAP ignores.',
          keyPoints: [
            'PAC: During partition → choose A or C (same as CAP)',
            'ELC: During normal operation → choose L (low latency) or C (strong consistency)',
            'DynamoDB is PA/EL: Available during partitions, low latency during normal operation (eventual consistency default)',
            'Spanner is PC/EC: Consistent during partitions (rejects in minority), consistent during normal operation (Paxos + TrueTime, higher latency)',
          ],
          realWorld: 'MongoDB (default config) is PA/EC: continues accepting writes during partitions (to primary in majority partition), and provides strong consistency normally (reads from primary). With readPreference=secondary it becomes PA/EL.',
        },
      },
      {
        id: 'practical-strategies',
        title: 'Practical Consistency Strategies',
        type: 'text',
        content: {
          body: 'Real systems rarely pick one consistency model for everything. Instead, they apply different consistency levels to different operations based on business requirements.',
          keyPoints: [
            'Per-operation consistency: Read your own writes (user sees their own updates immediately) while others see eventual consistency',
            'Quorum reads/writes: W + R > N guarantees overlap (at least one node has latest write). Tunable: W=1,R=N (fast writes) or W=N,R=1 (fast reads)',
            'Conflict resolution: Last-Writer-Wins (simple, lossy), Vector Clocks (tracks causality), CRDTs (mathematically guaranteed convergence)',
            'Anti-entropy: Background processes (read repair, merkle tree comparison) that detect and fix inconsistencies between replicas',
          ],
          realWorld: 'Amazon\'s shopping cart (Dynamo paper) uses vector clocks for conflict detection and presents conflicting versions to the application layer for resolution. CockroachDB uses Raft consensus per range (partition) to provide serializable isolation without a single leader bottleneck.',
        },
      },
    ],
  },
  visualize: {
    type: 'cap-theorem-viz',
    description: 'Simulate network partitions and observe how CP and AP systems behave differently — watch consistency vs availability trade-offs in real time',
    controls: [
      {
        id: 'system-type',
        type: 'select',
        label: 'System Type',
        options: ['cp-system', 'ap-system', 'tunable-quorum'],
        defaultValue: 'cp-system',
      },
      {
        id: 'node-count',
        type: 'slider',
        label: 'Nodes',
        min: 3,
        max: 7,
        defaultValue: 5,
      },
      {
        id: 'partition-active',
        type: 'toggle',
        label: 'Network partition',
        defaultValue: false,
      },
      {
        id: 'write-rate',
        type: 'slider',
        label: 'Writes/sec',
        min: 1,
        max: 20,
        unit: 'w/s',
        defaultValue: 5,
      },
    ],
    scenarios: [
      {
        name: 'CP During Partition',
        description: 'A CP system (like ZooKeeper) rejects writes in the minority partition to maintain consistency',
        config: { systemType: 'cp-system', nodeCount: 5, partitionActive: true, writeRate: 5 },
      },
      {
        name: 'AP During Partition',
        description: 'An AP system (like DynamoDB) continues serving reads/writes in both partitions, creating temporary divergence',
        config: { systemType: 'ap-system', nodeCount: 5, partitionActive: true, writeRate: 10 },
      },
      {
        name: 'Quorum Tuning',
        description: 'Adjust W and R values to see how quorum overlap affects consistency guarantees without partitions',
        config: { systemType: 'tunable-quorum', nodeCount: 5, partitionActive: false, writeRate: 5 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'consistency-model-selection',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'You\'re designing a ride-sharing platform (like Uber) with these services: Driver Location (real-time GPS updates every 2 seconds from 1M drivers), Ride Matching (assign nearest driver to rider request), Payment Processing (charge rider, pay driver), Ride History (queryable log of all past rides), and Surge Pricing (dynamic multiplier based on supply/demand ratio per zone). For each service, choose an appropriate consistency model and justify your decision.',
        requirements: [
          'Assign a specific consistency model (strong, causal, eventual, or tunable) to each of the 5 services with clear justification',
          'Identify which services are CP vs AP and explain the business impact of that choice during a partition',
          'Design the quorum configuration (N, W, R) for Driver Location where freshness matters more than perfect accuracy',
          'Explain how Ride Matching handles the race condition of two riders requesting the same driver simultaneously',
          'Describe what happens to each service during a network partition between two data centers',
        ],
        hints: [
          'Driver Location is a classic AP/EL case — stale location (2 seconds old) is fine, but unavailability means the entire platform stops. Use eventual consistency with low R (R=1) for reads.',
          'Payment Processing must be CP — double-charging or paying a driver twice is worse than temporarily refusing service. Use strong consistency with distributed transactions (2PC or saga with compensating actions).',
          'For Ride Matching race conditions: use an atomic compare-and-swap on driver status (available → assigned). If the CAS fails, retry with next-nearest driver. This is essentially a distributed lock with short TTL.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'global-database-consistency',
        difficulty: 'advanced',
        question: 'You\'re designing the consistency strategy for a globally distributed database that must support a financial services application. The database has nodes in 5 regions (US-East, US-West, EU, Asia-Pacific, South America). Requirements: (1) Account balance operations must be strictly consistent globally, (2) Transaction history must be durable and ordered, (3) Account metadata (name, email, preferences) can tolerate staleness up to 5 seconds, (4) The system must remain operational (degrade gracefully) if any single region goes offline, (5) Cross-region write latency for balance operations must be under 200ms at p99. Design the complete consistency architecture including: replication topology, consensus protocol choice, handling of different consistency tiers, and behavior during various failure modes (single node, full region, network partition between regions).',
        rubric: [
          { dimension: 'Multi-Tier Consistency Design', criteria: 'Clearly separates data into tiers with different consistency requirements; balance operations get linearizability, metadata gets eventual consistency; justifies each tier with business impact' },
          { dimension: 'Consensus Protocol', criteria: 'Chooses appropriate consensus (Multi-Paxos, Raft, or EPaxos) with understanding of leader placement, quorum size (3/5 regions), and how geographic distribution affects latency; addresses the 200ms constraint' },
          { dimension: 'Replication Topology', criteria: 'Describes synchronous replication for critical path (balance) and asynchronous for non-critical (metadata); explains quorum overlap; rack/region awareness in replica placement' },
          { dimension: 'Failure Mode Handling', criteria: 'Detailed behavior for: single node failure (transparent), region failure (leader re-election, quorum still holds with 4/5), network partition (minority partition behavior); graceful degradation vs hard failure per tier' },
          { dimension: 'Latency Optimization', criteria: 'Addresses 200ms constraint: leader placement strategy (follow-the-sun or geo-aware routing), Flexible Paxos (separate quorums for reads vs writes), witness replicas, or timestamp-based approaches (like Spanner TrueTime)' },
        ],
        referenceSolution: `**Architecture Overview:**
Three consistency tiers, each with different replication and consensus characteristics:

**Tier 1: Account Balances (Linearizable)**
- Consensus: Multi-Paxos with 5 replicas (one per region)
- Quorum: Write requires 3/5 acks (majority); Read requires leader lease or read quorum
- Leader placement: geo-aware — leader placed in region with highest write volume for that account (reduces cross-region hops for common case)
- Latency: US-East to EU is ~80ms RTT; 3/5 quorum achieved within 2 closest regions + local = ~80-160ms (within 200ms budget)
- Conflict avoidance: single-leader per partition (account range) eliminates write conflicts entirely

**Tier 2: Transaction History (Serializable, Durable)**
- Append-only log per account, co-located with balance (same Paxos group)
- Writes committed atomically with balance updates (single Paxos round for both)
- Reads: strongly consistent from leader; for historical queries (older than 5 min), read from any replica (data is immutable once committed)
- Retention: indefinite with cold-tier archival after 7 years

**Tier 3: Account Metadata (Eventual Consistency, 5s bound)**
- Asynchronous replication: write to local region, propagate to others within SLA
- Bounded staleness: if local replica is >5s behind, redirect read to leader (fallback to strong)
- Conflict resolution: Last-Writer-Wins with logical timestamps (metadata rarely has concurrent writes)
- This tier is AP — always available, even during partitions (serves potentially stale data)

**Consensus Protocol Details (Tier 1):**
- Multi-Paxos with stable leader (amortizes election cost over many operations)
- Leader lease: leader holds a time-bounded lease; during lease, serves reads locally without quorum (reduces read latency to 0 cross-region hops)
- Lease duration: 10 seconds; renewed 2 seconds before expiry; if not renewed, leader steps down
- Epoch-based fencing: each leader has monotonic epoch; stale leaders cannot commit (prevents split-brain)
- Optimization: Flexible Paxos — write quorum = 3, read quorum = 3, but since W + R > N (3+3 > 5), reads from quorum guaranteed to include latest write

**Failure Modes:**

*Single node failure:*
- If follower: no impact — quorum still achievable (4/5 nodes, need 3)
- If leader: detect via lease timeout (10s), trigger election, new leader within 2-3 RTTs (~500ms)
- During election: writes queue at client with exponential backoff; reads served from other nodes if quorum read or from old leader if lease hasn't expired

*Full region failure:*
- 4/5 regions remain — quorum (3) still achievable from remaining regions
- If failed region was leader: election in ~500ms, writes resume from new leader
- Accounts whose leader was in failed region: temporary latency spike during re-election, then normal operation
- Tier 3 (metadata): no impact, any region serves reads; writes in failed region are lost but metadata is low-value
- SLA impact: brief unavailability for affected partitions during leader election; overall system remains available

*Network partition (e.g., Asia-Pacific isolated):*
- Majority side (4 regions): continues normally, elects new leaders for any partitions that had leaders in Asia-Pacific
- Minority side (Asia-Pacific alone): Tier 1 — stops accepting writes (cannot reach quorum), returns UNAVAILABLE; Tier 3 — continues serving reads (stale) and accepts writes locally (queued for reconciliation)
- On heal: minority region catches up from leader (Paxos log replay); Tier 3 conflicts resolved via LWW

**Latency Optimizations:**
- Leader affinity: partition assignment routes each account's leader to its "home region" (where most writes originate)
- Cross-region writes (user travels): if write arrives at non-leader, proxy to leader — 1 RTT penalty (~80-160ms)
- Read optimization: leader lease allows local reads without quorum (0 extra RTT) for 90%+ of reads
- Batching: multiple operations within same Paxos round (amortize consensus overhead)
- Witness replicas: lightweight nodes that vote in consensus but don't store full data (faster acks from distant regions)
- p99 < 200ms: achieved for same-region writes (local leader) and most cross-region writes (1 hop to leader + quorum from 2 nearest followers)`,
        keyPoints: [
          'Different data types deserve different consistency levels — one size does NOT fit all in a production system',
          'Linearizability for financial data requires consensus (Paxos/Raft) with majority quorum; 3/5 regions must agree on every write',
          'Leader leases optimize read latency by avoiding quorum for reads during the lease period, but add complexity in failure detection',
          'During a partition, CP tiers must refuse writes in the minority to prevent split-brain; AP tiers continue but accept temporary inconsistency',
          'The 200ms latency constraint drives architectural decisions: leader placement, Flexible Paxos, witness replicas, and geographic quorum selection',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Please stop calling databases CP or AP - Martin Kleppmann', url: 'https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html', type: 'article' },
    { title: 'Spanner: Google\'s Globally-Distributed Database', url: 'https://research.google/pubs/pub39966/', type: 'paper' },
    { title: 'CAP Twelve Years Later: How the "Rules" Have Changed - Eric Brewer', url: 'https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/', type: 'article' },
  ],
}
