import { Topic } from '@/types/domain'

export const distributedConsensus: Topic = {
  slug: 'distributed-consensus',
  name: 'Distributed Consensus',
  description: 'Understand Paxos, Raft, leader election, and quorum-based replication for building consistent distributed systems',
  domainSlug: 'system-design',
  category: 'core-fundamentals',
  difficulty: 'advanced',
  estimatedMinutes: 45,
  prerequisites: ['cap-theorem'],
  relatedTopics: ['database-sharding', 'consistent-hashing', 'message-queues'],
  tags: ['consensus', 'Raft', 'Paxos', 'leader-election', 'quorum', 'replication'],
  learn: {
    sections: [
      {
        id: 'consensus-problem',
        title: 'The Consensus Problem',
        type: 'text',
        content: {
          body: 'Distributed consensus is the problem of getting multiple nodes to agree on a single value (or sequence of values) despite network partitions, node crashes, and message delays. It is the foundation for building reliable distributed databases, coordination services, and replicated state machines. The FLP impossibility result (1985) proves that deterministic consensus is impossible in asynchronous systems with even one faulty node — practical systems use timeouts and randomization to work around this.',
          keyPoints: [
            'Safety: all nodes that decide must decide on the same value (agreement)',
            'Liveness: the system eventually makes progress (termination) — requires timing assumptions in practice',
            'Fault tolerance: system continues operating as long as majority (quorum) of nodes are alive',
            'Use cases: leader election, distributed locks, atomic broadcast, replicated state machines',
          ],
          realWorld: 'Every distributed database (CockroachDB, Spanner, TiDB), coordination service (ZooKeeper, etcd, Consul), and streaming platform (Kafka) uses consensus internally. Without consensus, you cannot build a consistent distributed system.',
        },
      },
      {
        id: 'paxos',
        title: 'Paxos: The Foundation',
        type: 'text',
        content: {
          body: 'Paxos (Lamport, 1989) is the foundational consensus algorithm. It guarantees agreement among a quorum of nodes through a two-phase protocol: Prepare (establish leadership for a proposal number) and Accept (get quorum to accept a value). Multi-Paxos extends this to a sequence of values (log replication).',
          keyPoints: [
            'Phase 1 (Prepare): proposer picks unique proposal number N, asks acceptors to promise not to accept proposals < N',
            'Phase 2 (Accept): if quorum promises, proposer sends Accept(N, value). Acceptors accept if they haven\'t promised a higher N.',
            'Quorum: any majority (⌊N/2⌋ + 1). Any two quorums overlap, ensuring agreement.',
            'Multi-Paxos: elect a stable leader to skip Phase 1 for subsequent proposals — reduces to single round-trip per consensus',
          ],
          realWorld: 'Google\'s Chubby (distributed lock service) and Megastore use Paxos. Apache Mesos uses Paxos for leader election. Paxos is notoriously difficult to implement correctly — this led to Raft\'s creation.',
        },
      },
      {
        id: 'raft',
        title: 'Raft: Understandable Consensus',
        type: 'text',
        content: {
          body: 'Raft (Ongaro & Ousterhout, 2014) was designed explicitly for understandability while providing the same guarantees as Multi-Paxos. It decomposes consensus into three sub-problems: leader election, log replication, and safety. Raft is now the most widely implemented consensus algorithm in production systems.',
          keyPoints: [
            'Leader election: nodes are Follower, Candidate, or Leader. Election timeout triggers candidacy. Majority vote wins.',
            'Log replication: leader appends entries to its log, replicates to followers. Entry is "committed" when majority acknowledge.',
            'Safety: a candidate cannot win election unless its log is at least as up-to-date as any majority of nodes (Log Matching property)',
            'Term numbers: monotonically increasing epoch. Stale leaders (old term) are rejected. Prevents split-brain.',
          ],
          realWorld: 'etcd (Kubernetes\' brain) uses Raft. CockroachDB uses Raft per range (each shard has its own Raft group). Consul uses Raft. HashiCorp Vault uses Raft for HA. TiKV (TiDB storage) uses Raft.',
        },
      },
      {
        id: 'split-brain-quorum',
        title: 'Split-Brain & Quorum Mechanics',
        type: 'text',
        content: {
          body: 'Split-brain occurs when a network partition divides the cluster into two groups, each believing it is the leader. Quorum-based voting prevents this: only the partition with a majority of nodes can make progress. The minority partition detects it cannot form a quorum and becomes read-only or steps down.',
          keyPoints: [
            'Quorum = ⌊N/2⌋ + 1: for 5 nodes, quorum is 3. Tolerates 2 failures.',
            'No two disjoint groups can both form a quorum — they would need >N nodes total',
            'Odd cluster sizes (3, 5, 7) are standard: 4 nodes has same fault tolerance as 3 (both tolerate 1 failure)',
            'Lease-based leadership: leader holds a time-limited lease. If partition separates leader from quorum, lease expires and new election happens.',
          ],
          realWorld: 'ZooKeeper requires a quorum of 3/5 nodes to accept writes. etcd clusters are typically 3 or 5 nodes. CockroachDB uses 3-replica ranges by default (tolerates 1 node failure per range).',
        },
      },
      {
        id: 'practical-systems',
        title: 'Consensus in Production Systems',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'etcd (Raft)',
              description: 'Key-value store powering Kubernetes. Raft consensus for all writes. Linearizable reads from leader, serializable from any node.',
              pros: ['Simple key-value API (gRPC + HTTP)', 'Watch mechanism for change notifications', 'Battle-tested (every Kubernetes cluster)'],
              cons: ['All data must fit in memory (recommended <8GB)', 'Write throughput limited by Raft (single leader)', 'Not designed for large datasets'],
              bestFor: 'Metadata storage, configuration, service discovery, leader election (small data, strong consistency)',
            },
            {
              name: 'ZooKeeper (ZAB Protocol)',
              description: 'Coordination service using ZooKeeper Atomic Broadcast (similar to Paxos). Provides distributed locks, leader election, and configuration management.',
              pros: ['Proven at massive scale (used by Kafka, HBase, Hadoop)', 'Ephemeral nodes for session tracking', 'Sequential nodes for distributed queues/barriers'],
              cons: ['Complex API (znodes, watchers, sessions)', 'JVM-based (GC pauses can cause leader election storms)', 'Being replaced by etcd/Raft-based systems in new designs'],
              bestFor: 'Legacy systems, Kafka coordination (pre-KRaft), complex distributed coordination recipes',
            },
            {
              name: 'Kafka KRaft (Raft)',
              description: 'Kafka\'s built-in consensus layer (replacing ZooKeeper dependency). Controller quorum manages cluster metadata using Raft.',
              pros: ['Eliminates ZooKeeper dependency', 'Simpler operations (single system)', 'Better scalability for metadata operations'],
              cons: ['Newer (GA in Kafka 3.3+)', 'Only for Kafka metadata (not general-purpose coordination)', 'Migration from ZK-mode requires careful planning'],
              bestFor: 'Kafka clusters (new deployments should use KRaft mode)',
            },
          ],
        },
      },
    ],
  },
  visualize: {
    type: 'raft-consensus-simulator',
    description: 'Simulate Raft leader election, log replication, and network partition recovery',
    controls: [
      {
        id: 'cluster-size',
        type: 'slider',
        label: 'Cluster Nodes',
        min: 3,
        max: 7,
        defaultValue: 5,
      },
      {
        id: 'scenario',
        type: 'select',
        label: 'Scenario',
        options: ['leader-election', 'log-replication', 'network-partition', 'leader-failure'],
        defaultValue: 'leader-election',
      },
      {
        id: 'network-delay',
        type: 'slider',
        label: 'Network Delay (ms)',
        min: 10,
        max: 500,
        defaultValue: 50,
      },
    ],
    scenarios: [
      {
        name: 'Leader Election',
        description: 'Cluster starts fresh — watch election timeout trigger candidacy and majority vote',
        config: { clusterSize: 5, scenario: 'leader-election', networkDelay: 50 },
      },
      {
        name: 'Network Partition',
        description: '5-node cluster splits 3-2 — majority partition elects new leader, minority becomes unavailable',
        config: { clusterSize: 5, scenario: 'network-partition', networkDelay: 100 },
      },
      {
        name: 'Leader Crash & Recovery',
        description: 'Leader crashes mid-replication — followers detect timeout, elect new leader, uncommitted entries rolled back',
        config: { clusterSize: 5, scenario: 'leader-failure', networkDelay: 50 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-consensus-system',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design a distributed configuration service (similar to etcd) that provides strongly consistent key-value storage for a microservices platform. The service must support: linearizable reads and writes, watch/subscribe for key changes, distributed locks with TTL, and leader election primitives. The cluster runs across 3 availability zones with 5 nodes. Design the consensus mechanism, explain how reads and writes work, and address what happens during various failure scenarios.',
        requirements: [
          'Explain the Raft consensus flow for a write operation: client request → leader → replication → commit → response',
          'Design linearizable reads — explain why reading from the leader alone is not sufficient (stale leader problem) and how to solve it',
          'Handle network partition: 3-2 split across AZs. Show which partition can accept writes and what happens to clients connected to the minority partition',
          'Design the watch mechanism: how do clients subscribe to key changes and receive notifications with no missed updates?',
          'Implement distributed locks with TTL: how to handle lock holder crashing without releasing the lock (session/lease concept)',
        ],
        hints: [
          'For linearizable reads: the leader might be stale (partitioned from majority without knowing). Two approaches: (1) ReadIndex — leader confirms it is still leader by getting heartbeat ACK from majority before serving read. (2) Lease-based — leader holds a lease; reads are safe within lease period. etcd uses ReadIndex.',
          'For the watch mechanism: assign each key mutation an increasing revision number (similar to Raft log index). Watch requests include "start_revision". Server streams all mutations with revision > start_revision. Client reconnects with last-seen revision — guaranteed no missed updates.',
          'For distributed locks: use sessions with TTL (like ZooKeeper ephemeral nodes). Lock is a key associated with a session. If session TTL expires (client crashed/partitioned), server automatically deletes the lock key and notifies waiters. Client must periodically refresh session (heartbeat).',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'consensus-assessment',
        difficulty: 'advanced',
        question: 'You are designing the replication layer for a new distributed SQL database (like CockroachDB). The database shards data into "ranges" (64MB chunks), and each range is replicated to 3 nodes using Raft consensus. The cluster has 100 nodes across 3 data centers. With 10,000 ranges, you have 10,000 independent Raft groups running simultaneously. Design: (1) How to efficiently manage 10,000 Raft groups on 100 nodes without overwhelming resources, (2) How to handle "range splits" when a range grows beyond 64MB (must maintain consensus during split), (3) How to implement "follower reads" for read-heavy workloads that can tolerate slightly stale data, and (4) How to place replicas across data centers for both fault tolerance and latency optimization.',
        rubric: [
          { dimension: 'Multi-Raft efficiency', criteria: 'Batches Raft messages across groups sharing same node pair (one RPC carries messages for 100 Raft groups). Shared election timer, coalesced heartbeats. Discusses CPU/memory overhead per Raft group.' },
          { dimension: 'Range split protocol', criteria: 'Atomic split: left range retains Raft group, right range forms new group with same members initially. Uses Raft itself to commit the split decision. No data inconsistency during split.' },
          { dimension: 'Follower reads', criteria: 'Closed timestamp mechanism: leader advances a "closed timestamp" guaranteeing no future writes below it. Followers serve reads at any timestamp ≤ closed_ts. Quantifies staleness (typically 2-5s).' },
          { dimension: 'Replica placement', criteria: 'Constraint-based placement: one replica per DC (survives DC failure), zone-aware (spread across racks within DC). Lease holder placed in DC closest to most clients (latency optimization). Rebalancing when nodes added/removed.' },
          { dimension: 'Failure scenarios', criteria: 'Node failure: affected ranges lose one replica, background repair creates new replica on healthy node. DC failure: ranges with quorum in remaining 2 DCs continue. 2-DC failure: unavailable (by design, need 2/3 DCs).' },
        ],
        referenceSolution: `**Multi-Raft Efficiency (10,000 groups on 100 nodes):**

Each node participates in ~300 Raft groups (10,000 ranges × 3 replicas / 100 nodes):
- Message batching: all Raft messages destined for same node are batched into single gRPC stream
  - Without batching: 300 groups × heartbeat/s = 300 RPCs/s per node pair
  - With batching: 1 RPC/s per node pair carrying 300 heartbeats
- Coalesced heartbeats: leader sends one "I'm alive" per node pair (covers all groups)
- Shared tick mechanism: single timer drives all Raft groups on a node (not one timer per group)
- Memory: ~10KB per Raft group (state machine + in-memory log buffer) = 3MB per node (trivial)
- CPU: most groups are idle (no writes). Only active groups consume CPU for log replication.

**Range Split Protocol:**
1. Range R1 grows beyond 64MB → split key K determined (median key)
2. Leader of R1 proposes split via Raft: "split at key K, creating range R2"
3. Raft commits the split entry — all replicas of R1 execute the split atomically:
   - R1 retains keys [start, K)
   - R2 created with keys [K, end)
   - R2 starts with same replica set as R1 (same 3 nodes)
4. R2 initializes its own Raft group (new Raft log starting at index 0)
5. Post-split: rebalancer may move R2 replicas to different nodes for load distribution
- Safety: split is committed via R1's Raft — either all replicas split or none do. No inconsistency window.

**Follower Reads (Closed Timestamp):**
- Leader maintains a "closed timestamp" Tc: guarantee that no future write will have timestamp ≤ Tc
- Leader advances Tc periodically (every 2 seconds) and propagates to followers via Raft
- Follower can serve any read at timestamp T ≤ Tc without contacting leader:
  - Apply all log entries up to Tc
  - Serve read from local state at timestamp T
- Staleness: reads are at most 2-5 seconds behind (configurable closed_ts interval)
- Use case: analytics queries, dashboards, read replicas in remote DCs
- Tradeoff: 2s staleness in exchange for reading from any replica (3x read throughput, lower latency from nearest replica)

**Replica Placement Strategy:**
- Hard constraint: at most 1 replica per data center (survives full DC failure)
- Soft constraint: spread across failure domains within DC (different racks/power units)
- Lease holder (serves reads/coordinates writes) placed in DC with most clients for that range:
  - Range for US user data → lease holder in US-East DC
  - Range for EU user data → lease holder in EU-West DC
- Rebalancing triggers:
  - New node added: migrate ranges from overloaded nodes (maintain even distribution)
  - Node failure: under-replicated ranges get new replica within 10 minutes
  - Lease transfer: if traffic pattern shifts (more EU users), move lease holder to EU DC

**Failure Scenarios:**
- Single node failure: ~300 ranges lose one replica. Remaining 2 replicas have quorum (2/3). Background job creates replacement replica on healthy node within 10min. Zero unavailability.
- Full DC failure (1 of 3 DCs): each range still has 2/3 replicas (quorum). All ranges remain available. Lease holders in failed DC re-elected in surviving DCs (~2s failover). Read latency increases for ranges whose lease was in failed DC.
- 2 DC failure: ranges have only 1/3 replicas — no quorum, unavailable. This is by design (CAP theorem: chose CP over AP). Recovery requires at least one more DC coming back.
- Network partition between DCs: partition with 2 DCs has quorum and continues. Partition with 1 DC cannot write (no quorum). Reads at closed_timestamp still work on the isolated DC (stale but available).`,
        keyPoints: [
          'Multi-Raft batches messages across groups sharing the same node pair — critical for efficiency at 10,000+ groups',
          'Range splits use Raft itself to commit the split decision atomically — all replicas split or none do',
          'Closed timestamp mechanism enables follower reads with bounded staleness (2-5s) without leader involvement',
          'Replica placement must consider both fault tolerance (one per DC) and latency (lease holder near clients)',
          'Single-DC failure is tolerable (2/3 quorum survives), but 2-DC failure causes unavailability by design (CP system)',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Raft Consensus Algorithm - Original Paper', url: 'https://raft.github.io/raft.pdf', type: 'documentation' },
    { title: 'Raft Interactive Visualization', url: 'https://thesecretlivesofdata.com/raft/', type: 'article' },
    { title: 'CockroachDB Architecture - Replication Layer', url: 'https://www.cockroachlabs.com/docs/stable/architecture/replication-layer.html', type: 'documentation' },
    { title: 'Paxos Made Simple - Leslie Lamport', url: 'https://lamport.azurewebsites.net/pubs/paxos-simple.pdf', type: 'documentation' },
  ],
}
