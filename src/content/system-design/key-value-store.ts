import { Topic } from '@/types/domain'

export const keyValueStore: Topic = {
  slug: 'key-value-store',
  name: 'Key-Value Store',
  description: 'Design a distributed key-value store with tunable consistency, partitioning, and replication',
  domainSlug: 'system-design',
  category: 'interview-problems',
  difficulty: 'advanced',
  estimatedMinutes: 45,
  prerequisites: ['consistent-hashing', 'cap-theorem'],
  relatedTopics: ['distributed-cache', 'database-sharding', 'distributed-consensus'],
  tags: ['storage', 'distributed-systems', 'consistency', 'replication'],
  learn: {
    sections: [
      {
        id: 'single-node-design',
        title: 'Single-Node Design: Hash Map + WAL',
        type: 'text',
        content: {
          body: 'At its simplest, a key-value store is an in-memory hash map. But memory is volatile — a crash loses all data. The Write-Ahead Log (WAL) solves this: every write is first appended to a sequential log on disk before updating the in-memory hash map. On crash recovery, the WAL is replayed to reconstruct the hash map.',
          keyPoints: [
            'Hash map provides O(1) average-case lookups and inserts',
            'WAL ensures durability — fsync after each append guarantees persistence',
            'Recovery: replay WAL sequentially to rebuild in-memory state',
            'Compaction: periodically snapshot the hash map and truncate the WAL',
            'Trade-off: fsync per write = durability but lower throughput; batching fsync = higher throughput but risk of data loss',
          ],
          realWorld: 'Redis uses an Append-Only File (AOF) as its WAL equivalent. It also supports RDB snapshots for faster recovery at the cost of potential data loss between snapshots.',
        },
      },
      {
        id: 'write-read-paths',
        title: 'Write Path & Read Path (LSM-Tree)',
        type: 'text',
        content: {
          body: 'Modern KV stores (Cassandra, LevelDB, RocksDB) use a Log-Structured Merge-tree (LSM-tree) architecture. The write path: client write → append to WAL → insert into memtable (sorted in-memory structure, e.g., red-black tree). When the memtable reaches a threshold, it is flushed to disk as an immutable Sorted String Table (SSTable). The read path: check memtable first → if miss, consult bloom filters to skip SSTables that definitely lack the key → search candidate SSTables from newest to oldest.',
          keyPoints: [
            'Write path: WAL (durability) → memtable (fast sorted writes) → SSTable flush (persistence)',
            'Read path: memtable → bloom filter check → SSTable scan (newest first)',
            'Bloom filters eliminate ~99% of unnecessary disk reads (tunable false positive rate)',
            'SSTables are immutable — simplifies concurrency and enables efficient compression',
            'Deletes use tombstones — actual removal happens during compaction',
          ],
          realWorld: 'Google\'s LevelDB and Facebook\'s RocksDB both implement LSM-trees. Cassandra uses this architecture for its storage engine, achieving high write throughput.',
        },
      },
      {
        id: 'distributed-partitioning-replication',
        title: 'Distributed Design: Partitioning & Replication',
        type: 'text',
        content: {
          body: 'To scale beyond a single node, data is partitioned (sharded) across multiple nodes using consistent hashing. Each key maps to a position on a hash ring, and the data is stored on the next N nodes clockwise (where N is the replication factor). This provides both capacity scaling and fault tolerance.',
          keyPoints: [
            'Consistent hashing with virtual nodes ensures even data distribution',
            'Replication factor N: each key is stored on N consecutive nodes on the ring',
            'Coordinator node: the first node on the ring that receives the client request',
            'Preference list: the list of N nodes responsible for a key (skips virtual nodes of the same physical node)',
            'Data center awareness: replicas spread across racks/availability zones for fault isolation',
          ],
          realWorld: 'DynamoDB uses consistent hashing with virtual nodes. Cassandra\'s vnodes (default 256 per physical node) provide automatic load balancing when nodes join or leave.',
        },
      },
      {
        id: 'consistency-quorum',
        title: 'Consistency: Quorum Reads & Writes',
        type: 'text',
        content: {
          body: 'In a replicated system, tunable consistency is achieved via quorum parameters. For N replicas, W is the number of nodes that must acknowledge a write, and R is the number of nodes that must respond to a read. When W + R > N, at least one node in the read set will have the latest write — guaranteeing strong consistency. Different W/R configurations trade latency for consistency.',
          keyPoints: [
            'W + R > N guarantees strong consistency (read quorum overlaps write quorum)',
            'W=1, R=N: fast writes, slow reads — optimized for write-heavy workloads',
            'W=N, R=1: slow writes, fast reads — optimized for read-heavy workloads',
            'W=N/2+1, R=N/2+1: balanced — typical default for strong consistency',
            'Eventual consistency (W=1, R=1): fastest but may read stale data',
            'Sloppy quorum + hinted handoff: during partitions, write to available nodes and repair later',
          ],
          realWorld: 'DynamoDB offers strong consistency (R=N) and eventual consistency (R=1). Cassandra exposes consistency levels: ONE, QUORUM, ALL — letting developers tune per-query.',
        },
      },
      {
        id: 'failure-handling-compaction',
        title: 'Failure Handling & Compaction',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Gossip Protocol',
              description: 'Nodes periodically exchange state with random peers to detect failures and propagate membership changes.',
              pros: ['Decentralized — no single point of failure', 'Scalable — O(log N) convergence', 'Tolerates network partitions gracefully'],
              cons: ['Eventually consistent membership view', 'Detection delay (seconds, not milliseconds)'],
              bestFor: 'Failure detection and cluster membership in large distributed KV stores',
            },
            {
              name: 'Merkle Trees (Anti-Entropy)',
              description: 'Each node maintains a Merkle tree over its key range. Nodes compare tree roots to efficiently find and repair divergent data.',
              pros: ['Minimizes data transferred during repair (only divergent subtrees)', 'Detects any inconsistency regardless of cause'],
              cons: ['Recalculation cost when keys are added/removed', 'Memory overhead for tree storage'],
              bestFor: 'Background data synchronization and repair between replicas',
            },
            {
              name: 'Size-Tiered Compaction',
              description: 'SSTables of similar size are merged together. Simple strategy that groups by size tiers.',
              pros: ['High write throughput', 'Simple to implement', 'Good space amplification for write-heavy workloads'],
              cons: ['Temporary space amplification during compaction', 'Higher read amplification (more SSTables to check)'],
              bestFor: 'Write-heavy workloads (e.g., time-series data, logging)',
            },
            {
              name: 'Leveled Compaction',
              description: 'SSTables organized into levels with exponentially increasing size. Each level has non-overlapping key ranges.',
              pros: ['Low read amplification (fewer SSTables per key)', 'Bounded space amplification', 'Predictable read performance'],
              cons: ['Higher write amplification (rewrites data multiple times)', 'More I/O during compaction'],
              bestFor: 'Read-heavy workloads needing predictable latency (e.g., user-facing queries)',
            },
          ],
        },
      },
    ],
  },
  visualize: {
    type: 'key-value-store-viz',
    description: 'Visualize write/read paths, replication across nodes, and consistency trade-offs in a distributed key-value store',
    controls: [
      {
        id: 'operation',
        type: 'select',
        label: 'Operation',
        options: ['write-path', 'read-path', 'replication'],
        defaultValue: 'write-path',
      },
      {
        id: 'replication-factor',
        type: 'slider',
        label: 'Replication Factor (N)',
        min: 1,
        max: 5,
        defaultValue: 3,
      },
      {
        id: 'show-bloom-filter',
        type: 'toggle',
        label: 'Show Bloom Filter',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Write Path',
        description: 'Trace a write from client through WAL, memtable, and SSTable flush',
        config: { operation: 'write-path', replicationFactor: 3, showBloomFilter: false },
      },
      {
        name: 'Read with Bloom Filter',
        description: 'See how bloom filters skip unnecessary SSTable reads',
        config: { operation: 'read-path', replicationFactor: 3, showBloomFilter: true },
      },
      {
        name: 'Replication',
        description: 'Watch data replicate across nodes on the hash ring',
        config: { operation: 'replication', replicationFactor: 3, showBloomFilter: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-distributed-kv',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design a distributed key-value store with configurable consistency levels. The system should support GET, PUT, and DELETE operations. It must handle node failures gracefully and allow operators to tune between strong consistency and high availability.',
        requirements: [
          'Define the write path (WAL → memtable → SSTable)',
          'Define the read path with bloom filter optimization',
          'Implement partitioning using consistent hashing with virtual nodes',
          'Support tunable consistency via quorum parameters (W, R, N)',
          'Handle node failures with gossip protocol and hinted handoff',
          'Include anti-entropy repair using Merkle trees',
          'Choose a compaction strategy and justify your choice',
        ],
        hints: [
          'Start with the single-node storage engine (LSM-tree) before adding distribution.',
          'For partitioning, consistent hashing with virtual nodes handles heterogeneous hardware and minimizes data movement when nodes join/leave.',
          'Quorum math: W+R>N for strong consistency. Consider what happens when W+R<=N.',
          'Hinted handoff provides temporary consistency during node failures — the hint is replayed when the failed node recovers.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'kv-store-scale',
        difficulty: 'advanced',
        question: 'Design a key-value store that handles 1 million operations per second with tunable consistency. The system stores 10TB of data, must survive up to 2 simultaneous node failures, and serves a global user base with p99 read latency under 10ms. Explain your choices for partitioning, replication, consistency model, storage engine, and failure handling.',
        rubric: [
          { dimension: 'Storage engine design', criteria: 'Describes LSM-tree architecture with WAL, memtable, SSTables, and compaction strategy appropriate for the workload' },
          { dimension: 'Partitioning strategy', criteria: 'Uses consistent hashing with virtual nodes, explains data distribution and rebalancing on node add/remove' },
          { dimension: 'Replication & consistency', criteria: 'Clearly explains quorum parameters (N, W, R), how tunable consistency works, and trade-offs between W+R>N and W+R<=N' },
          { dimension: 'Failure handling', criteria: 'Addresses gossip protocol for detection, hinted handoff for temporary failures, Merkle trees for anti-entropy repair' },
          { dimension: 'Performance at scale', criteria: 'Justifies how 1M ops/sec is achieved: partitioning across nodes, bloom filters for reads, batched WAL writes, read replicas or caching' },
        ],
        referenceSolution: `**Storage Engine (per node):**
- LSM-tree with WAL → memtable (skip list, 64MB) → SSTable flush
- Leveled compaction for predictable read latency (p99 requirement)
- Bloom filters (10 bits/key, ~1% FPR) on each SSTable
- Block cache in memory for hot SSTables

**Partitioning:**
- Consistent hashing with 256 virtual nodes per physical node
- ~50 physical nodes for 10TB (200GB/node with headroom)
- Partition-aware client with token map to avoid extra hop

**Replication & Consistency:**
- N=3 replicas across different availability zones
- Default: W=2, R=2 (strong consistency, survives 1 failure per quorum)
- Tunable per-request: W=1/R=1 for eventual, W=3/R=1 for write-heavy
- Vector clocks or last-write-wins for conflict resolution

**Handling 1M ops/sec:**
- 50 nodes, each handles ~20K ops/sec (well within modern hardware)
- Memtable serves recent writes without disk I/O
- Bloom filters eliminate 99% of unnecessary SSTable reads
- Parallel reads from multiple replicas, return first response

**Failure Handling:**
- Gossip protocol: heartbeat every 1s, mark suspected after 3 missed
- Hinted handoff: writes to available node with hint; replayed on recovery
- Merkle tree comparison every hour for anti-entropy
- Survives 2 failures: N=3 means data available on at least 1 node

**Global Distribution:**
- Multi-datacenter replication with async cross-DC writes
- Local quorum for low-latency reads in each region
- Conflict resolution via vector clocks or LWW timestamps`,
        keyPoints: [
          'LSM-tree write path: WAL → memtable → SSTable (optimized for writes)',
          'Bloom filters are critical for read performance at scale',
          'W+R>N guarantees consistency; tune per-request for flexibility',
          'Consistent hashing + vnodes for balanced partitioning',
          'Gossip + hinted handoff + Merkle trees = complete failure handling',
          '1M ops/sec is achievable with ~50 nodes of commodity hardware',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Dynamo: Amazon\'s Highly Available Key-value Store (2007 Paper)', url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf', type: 'documentation' },
    { title: 'Apache Cassandra Architecture Documentation', url: 'https://cassandra.apache.org/doc/latest/cassandra/architecture/index.html', type: 'documentation' },
    { title: 'etcd Documentation - Learning', url: 'https://etcd.io/docs/v3.5/learning/', type: 'documentation' },
    { title: 'Designing Data-Intensive Applications - Chapter 3: Storage and Retrieval', url: 'https://dataintensive.net/', type: 'article' },
  ],
}
