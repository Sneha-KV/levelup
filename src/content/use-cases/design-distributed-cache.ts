import { UseCase } from '@/types/domain'

export const designDistributedCache: UseCase = {
  slug: 'design-distributed-cache',
  name: 'Design a Distributed Cache',
  description: 'Design a distributed caching system like Redis/Memcached — covering consistent hashing, cache eviction policies, replication strategies, and cluster management.',
  difficulty: 'advanced',
  estimatedMinutes: 45,
  company: ['Amazon', 'Meta', 'Twitter'],
  relatedTopics: ['caching', 'consistent-hashing', 'distributed-cache', 'cap-theorem'],
  tags: ['caching', 'consistent-hashing', 'eviction', 'replication', 'cluster', 'redis', 'memcached'],
  flow: {
    requirements: {
      functional: [
        'Key-value store with GET, SET, DELETE operations',
        'Support TTL (time-to-live) for automatic expiration',
        'Distribute data across multiple nodes (horizontal scaling)',
        'Handle node failures without data loss (replication)',
        'Support various data types (strings, lists, sets, hashes)',
        'Atomic operations (increment, compare-and-swap)',
        'Pub/sub for cache invalidation notifications',
      ],
      nonFunctional: [
        'Sub-millisecond latency for GET/SET operations (<1ms p99)',
        'Support 10M+ operations per second per cluster',
        'Handle 100TB+ of cached data across the cluster',
        'Automatic failover within 5 seconds of node failure',
        'Linear horizontal scalability (add nodes = add throughput)',
        'Memory-efficient — minimize overhead per key-value pair',
      ],
      clarifyingQuestions: [
        'Is this a cache (ephemeral) or a database (durable)? (Answer: Primarily cache with optional persistence for warm restarts)',
        'What consistency model? (Answer: Eventual consistency for replicas, strong consistency for single-node operations)',
        'What is the expected key-value size? (Answer: Keys <1KB, values typically <1MB, some up to 10MB)',
        'Do we need cross-datacenter replication? (Answer: Yes, async replication to a secondary DC for disaster recovery)',
        'What eviction policy? (Answer: Configurable — LRU, LFU, or random)',
        'Should client handle routing or does the cluster? (Answer: Smart clients with cluster topology awareness)',
      ],
    },
    estimation: {
      assumptions: [
        '10M ops/sec total cluster throughput target',
        'Average key size: 100 bytes, average value size: 1KB',
        'Working set: 100TB across the cluster',
        'Each node handles ~500K ops/sec (single-threaded event loop)',
        '20 primary nodes + 20 replica nodes = 40 node cluster',
        'Network: 10Gbps per node',
      ],
      calculations: [
        { label: 'Nodes needed (throughput)', value: '10M ops/sec / 500K per node = 20 primary nodes' },
        { label: 'Memory per node', value: '100TB / 20 nodes = 5TB per node (with compression)' },
        { label: 'Keys per node', value: '5TB / 1.1KB avg = ~4.5B keys per node' },
        { label: 'Network per node', value: '500K ops x 1.1KB = 550MB/sec = 4.4Gbps (within 10Gbps)' },
        { label: 'Replication bandwidth', value: '550MB/sec per primary (async to 1 replica)' },
        { label: 'Memory overhead (metadata)', value: '~100 bytes per key x 4.5B = 450GB overhead per node' },
      ],
    },
    highLevel: {
      components: [
        'Cache Nodes (data storage + processing)',
        'Cluster Manager (topology, health checks)',
        'Consistent Hash Ring (data distribution)',
        'Replication Manager (primary-replica sync)',
        'Client Library (smart routing, connection pooling)',
        'Eviction Engine (LRU/LFU policy enforcement)',
        'Persistence Layer (optional RDB/AOF snapshots)',
        'Monitoring (per-node metrics, cluster health)',
      ],
      description: 'Data is distributed across nodes using a consistent hash ring with virtual nodes. Each key is hashed to determine its primary node. For high availability, each key is replicated to N-1 additional nodes (clockwise on the ring). Clients are "smart" — they cache the cluster topology and route directly to the correct node, avoiding a proxy bottleneck. Each node runs a single-threaded event loop (like Redis) for lock-free operation. The Cluster Manager detects failures via gossip protocol and triggers automatic failover.',
      diagram: `Client (smart routing) -> Hash key -> Determine node from consistent hash ring
                                                        |
                                          Route directly to Primary Node
                                                        |
                                          Single-threaded event loop processes command
                                                        |
                                          [Write?] -> Async replicate to Replica Node(s)
                                                        |
                                          Return response to client

Cluster Manager (gossip protocol):
  Node A <-> Node B <-> Node C <-> ... (all-to-all heartbeats)
  Failure detection: no heartbeat for 5s -> mark suspected -> vote -> failover

Consistent Hash Ring:
  [0...2^32] -> Virtual nodes spread across physical nodes
  Key "user:123" -> hash = 0x4A2F -> maps to Node B (owner of that range)`,
    },
    deepDive: {
      sections: [
        {
          title: 'Consistent Hashing with Virtual Nodes',
          content: `The hash ring distributes keys across nodes while minimizing redistribution on topology changes:

**Basic consistent hashing:** Each node is placed at a position on a hash ring (0 to 2^32). A key is hashed, and the first node clockwise on the ring is its owner. When a node is added/removed, only keys between it and its predecessor are affected (~1/N of total keys).

**Problem with basic approach:** With few nodes, distribution is uneven. Node A might own 40% of the ring, Node B only 10%.

**Virtual nodes (vnodes):** Each physical node gets 150-200 virtual nodes spread across the ring. Physical Node A has positions at hash("A-1"), hash("A-2"), ... hash("A-150"). This gives near-uniform distribution.

**When a node fails:** Its 150 vnodes are distributed to many other nodes (not all to one). This prevents any single node from receiving a "thundering herd" of redirected traffic.

**Replication:** Each key is stored on the primary (first node clockwise) plus the next N-1 distinct physical nodes on the ring (skipping vnodes of the same physical node). With N=3, each key lives on 3 physical nodes.

**Topology changes:** When adding a new node, it claims responsibility for its vnode positions. Data migration happens in the background (streaming from current owner). Reads continue from old owner until migration completes.`,
        },
        {
          title: 'Single-Threaded Event Loop Architecture',
          content: `Like Redis, each cache node uses a single-threaded event loop:

**Why single-threaded?**
1. No locks needed — all operations on a node are serialized
2. No context switching overhead
3. Atomic operations are trivial (no CAS needed within a node)
4. CPU cache-friendly (no false sharing between cores)

**Event loop structure:**
\`\`\`
while (true) {
  events = epoll_wait(fd_set, timeout=1ms)
  for event in events:
    if event.type == READABLE:
      command = parse_command(event.fd)
      result = execute_command(command)
      queue_response(event.fd, result)
    if event.type == WRITABLE:
      flush_response_buffer(event.fd)
  run_time_events()  // TTL expiration, persistence, replication
}
\`\`\`

**Performance:** With non-blocking I/O and memory-only operations, a single thread achieves ~500K ops/sec. The bottleneck is network I/O, not CPU.

**Multi-core utilization:** Run multiple independent cache instances per server (one per core), each managing a partition of the hash ring. 16-core server = 16 instances = 8M ops/sec per machine.

**Pipeline support:** Clients can batch multiple commands in one network round-trip. The server processes the batch sequentially and returns all results at once. This amortizes the network cost and can 10x throughput for batch workloads.`,
        },
        {
          title: 'Cache Eviction Policies',
          content: `When memory is full, we must evict keys to make room for new ones:

**LRU (Least Recently Used):**
- Evict the key that hasn't been accessed for the longest time
- Implementation: doubly-linked list + hash map. Access moves node to head. Eviction removes from tail.
- Problem: exact LRU requires O(1) per operation but adds 16 bytes overhead per key (two pointers)

**Approximated LRU (Redis approach):**
- Sample 5 random keys, evict the one with the oldest access time
- Much less memory overhead (just store last-access timestamp: 4 bytes per key)
- Accuracy: 95% as good as perfect LRU with 5 samples, 99% with 10 samples

**LFU (Least Frequently Used):**
- Evict keys with the lowest access frequency
- Better than LRU for workloads with "one-hit wonders" (keys accessed once then never again)
- Implementation: frequency counter with logarithmic decay (prevents old popular keys from being immortal)

**TTL-based eviction:**
- Keys with TTL are evicted when expired (active: check on access, passive: periodic sweep)
- Lazy expiration: only remove when accessed (saves CPU cycles for the sweep)
- Active expiration: background task samples 20 keys with TTL, removes expired ones. If >25% were expired, sample again immediately.

**My recommendation:** Approximated LRU with 10 samples as default. LFU optional for specific workloads. Always apply TTL-based expiration first.`,
        },
        {
          title: 'Replication and Failover',
          content: `High availability requires replication with fast failover:

**Replication model: Primary-Replica (async)**
- Each primary has 1-2 replicas
- Writes go to primary only, then async-replicated to replicas
- Replicas serve read requests (read scaling)
- Replication lag: typically <1ms for same-rack replicas

**Replication protocol:**
1. Full sync (initial): Primary creates RDB snapshot, streams to replica, then streams write-ahead buffer
2. Partial sync (after brief disconnect): Primary maintains a replication backlog (circular buffer, 1MB default). Replica requests delta from its last offset.
3. Continuous: Every write command is forwarded to replicas in real-time

**Failure detection (gossip protocol):**
- Every node pings every other node every 1 second
- If node A doesn't respond to 3 consecutive pings from node B, B marks A as "suspected failed"
- If majority of nodes mark A as "suspected," consensus declares A failed
- Total detection time: ~5 seconds

**Automatic failover:**
1. Primary fails -> Cluster Manager detects within 5 seconds
2. Among replicas of failed primary, choose one with most up-to-date replication offset
3. Promote chosen replica to primary
4. Update cluster topology (broadcast to all nodes and clients)
5. Remaining replicas re-point to new primary
6. Clients receive topology update, redirect future commands to new primary

**Split-brain prevention:** Require majority of cluster nodes to agree on failover. If network partition isolates a primary with minority, it steps down and stops accepting writes.`,
        },
        {
          title: 'Client-Side Routing and Connection Management',
          content: `Smart clients are key to eliminating proxy overhead:

**Cluster topology awareness:**
- Client bootstraps by connecting to any node, requests full cluster topology (hash slot -> node mapping)
- Client caches topology locally
- For each command, client hashes the key, determines the owning node, routes directly
- No proxy in the hot path = no extra network hop

**MOVED and ASK redirects:**
- If client's cached topology is stale, the node returns MOVED error with correct node address
- Client updates its topology cache and retries
- ASK redirect: for in-progress migrations, temporarily redirect to new owner without updating cache

**Connection pooling:**
- Client maintains a connection pool to each node (typically 4-8 connections per node)
- Connections are multiplexed (pipeline multiple commands on one connection)
- Health checks: ping each connection every 30 seconds, replace dead connections

**Retry logic:**
- On connection error: retry on a different connection to same node (1 attempt)
- On MOVED: update topology, retry on correct node
- On timeout: retry once, then fail (avoid cascading retries)

**Client-side caching (experimental):**
- Cache frequently-read keys locally in the application process
- Subscribe to invalidation notifications (server pushes invalidation when key changes)
- Eliminates network round-trip for hot reads — 100x faster than remote cache
- Risk: memory pressure in application process. Limit to top 1000 hot keys.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Threading model',
          option1: 'Single-threaded event loop (simple, no locks)',
          option2: 'Multi-threaded with fine-grained locking',
          chosen: 'Single-threaded per instance, multiple instances per server',
          why: 'Lock-free design eliminates contention and makes atomic operations trivial. Multiple instances per server still utilize all cores. Redis proved this model works at scale.',
        },
        {
          decision: 'Replication strategy',
          option1: 'Synchronous replication (strong consistency, higher latency)',
          option2: 'Asynchronous replication (eventual consistency, lower latency)',
          chosen: 'Asynchronous',
          why: 'For a cache, availability and latency matter more than strict consistency. Losing a few milliseconds of writes during failover is acceptable. Synchronous replication would double write latency.',
        },
        {
          decision: 'Routing approach',
          option1: 'Proxy-based (simple client, proxy handles routing)',
          option2: 'Smart client (client routes directly to correct node)',
          chosen: 'Smart client',
          why: 'Proxy adds a network hop (0.5ms) to every operation — doubles latency for a cache that targets <1ms. Smart clients have slightly more complexity but eliminate the proxy bottleneck.',
        },
        {
          decision: 'Eviction policy',
          option1: 'Exact LRU (perfect accuracy, 16 bytes overhead per key)',
          option2: 'Approximated LRU (near-perfect, 4 bytes overhead per key)',
          chosen: 'Approximated LRU (10 samples)',
          why: 'With 4.5B keys per node, saving 12 bytes per key = 54GB saved per node. Approximated LRU with 10 samples achieves 99% accuracy vs exact — the 1% difference is not worth 54GB.',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Network bandwidth per node becomes saturated at high throughput (10Gbps limit)',
        'Large values (>1MB) block the event loop for the entire read/write duration',
        'Hot keys: single popular key overwhelms one node while others are idle',
        'Cluster rebalancing during node addition causes temporary performance degradation',
        'Cross-datacenter replication lag during high write throughput',
      ],
      solutions: [
        'Network: use RDMA or kernel bypass (DPDK) for 40Gbps+. Or: smaller values and batch operations to reduce per-op overhead.',
        'Large values: split into chunks (lazy-loading pattern). Or: offload to a separate "big value" service that handles blocking I/O on a thread pool.',
        'Hot keys: replicate hot keys to multiple nodes (read replicas for specific keys). Client-side caching for top-N hot keys. Application-level sharding of hot keys.',
        'Rebalancing: migrate data in the background with rate limiting (don\'t consume more than 20% of node bandwidth for migration). Use virtual nodes to minimize data movement.',
        'Cross-DC replication: batched async replication with compression. Accept higher lag (100ms+) for cross-DC. Use local reads with cross-DC writes for consistency where needed.',
      ],
    },
  },
  externalLinks: [
    { title: 'Redis Internals and Architecture', url: 'https://redis.io/docs/reference/internals/', type: 'documentation' },
    { title: 'Designing a Distributed Cache', url: 'https://www.youtube.com/watch?v=iuqZvajTOyA', type: 'video' },
    { title: 'Consistent Hashing Explained', url: 'https://tom-e-white.com/2007/11/consistent-hashing.html', type: 'article' },
  ],
}
