import { Topic } from '@/types/domain'

export const consistentHashing: Topic = {
  slug: 'consistent-hashing',
  name: 'Consistent Hashing',
  description: 'Distribute data across nodes while minimizing redistribution when nodes join or leave',
  domainSlug: 'system-design',
  category: 'core-fundamentals',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: ['load-balancing'],
  relatedTopics: ['caching', 'database-sharding'],
  tags: ['distributed-systems', 'partitioning', 'scalability'],
  learn: {
    sections: [
      {
        id: 'the-problem',
        title: 'The Problem with Simple Hashing',
        type: 'text',
        content: {
          body: 'Imagine you have N cache servers and you assign keys using `hash(key) % N`. This works until you add or remove a server — then N changes and almost ALL keys remap to different servers. Your entire cache is effectively invalidated.',
          keyPoints: [
            'Simple modulo hashing: hash(key) % N → server index',
            'Add 1 server (N → N+1): ~80-100% of keys remap (cache miss storm)',
            'Remove 1 server (N → N-1): same problem — massive remapping',
            'In production, this means a thundering herd hitting your database',
          ],
          realWorld: 'Memcached at early Facebook hit this problem. Adding a single server caused a cascade of cache misses that nearly took down their database.',
        },
      },
      {
        id: 'hash-ring',
        title: 'The Hash Ring',
        type: 'text',
        content: {
          body: 'Consistent hashing arranges the hash space as a ring (0 to 2^32-1, wrapping around). Both servers and keys are hashed onto this ring. Each key is assigned to the first server found clockwise from its position.',
          keyPoints: [
            'Hash space forms a ring: 0 → 2^32 → wraps back to 0',
            'Servers are placed on the ring at hash(server_id) positions',
            'Keys are placed on the ring at hash(key) positions',
            'Each key belongs to the first server encountered going clockwise',
            'Adding a server: only keys between the new server and its predecessor remap (~1/N keys)',
            'Removing a server: only its keys remap to the next server (~1/N keys)',
          ],
          realWorld: 'Originally proposed by Karger et al. (1997) for distributed caching. Now used in DynamoDB, Cassandra, Riak, and Discord.',
        },
      },
      {
        id: 'virtual-nodes',
        title: 'Virtual Nodes (vNodes)',
        type: 'text',
        content: {
          body: 'With few physical servers, the ring can be unbalanced (one server responsible for a large arc). Virtual nodes solve this by placing each physical server at multiple points on the ring.',
          keyPoints: [
            'Each physical server gets 100-200 virtual nodes on the ring',
            'Virtual node positions: hash(server_id + "_" + vnode_index)',
            'More points = more uniform distribution (law of large numbers)',
            'Heterogeneous capacity: give powerful servers more virtual nodes',
            'When a server leaves, its load spreads across MANY servers (not just the next one)',
          ],
          realWorld: 'Cassandra uses virtual nodes (historically 256, modern versions recommend 16 with improved token allocation). DynamoDB uses a similar approach with "tokens" per partition.',
        },
      },
      {
        id: 'rebalancing',
        title: 'Adding & Removing Nodes',
        type: 'text',
        content: {
          body: 'The key property: when a node joins or leaves, only K/N keys need to move (where K is total keys, N is total nodes). Compare this to simple hashing where nearly ALL keys move.',
          keyPoints: [
            'Node joins: takes responsibility for keys in its range from its clockwise successor',
            'Node leaves: its keys transfer to its clockwise successor',
            'Only 1/N fraction of keys move (minimal disruption)',
            'Data transfer happens in the background — the system stays available',
            'With virtual nodes, even this 1/N redistribution is spread across many physical servers',
          ],
          realWorld: 'When Cassandra adds a node, it "streams" data from neighbors while continuing to serve reads. Zero downtime scaling.',
        },
      },
      {
        id: 'applications',
        title: 'Where Consistent Hashing is Used',
        type: 'text',
        content: {
          body: 'Consistent hashing appears wherever data must be distributed across nodes that can change.',
          keyPoints: [
            'Distributed caches (Memcached client routing, Redis Cluster)',
            'Distributed databases (DynamoDB partition placement, Cassandra token ring)',
            'CDNs (request routing to edge servers)',
            'Load balancers (consistent connection routing for WebSocket servers)',
            'Distributed storage (Amazon S3 partition placement, Ceph CRUSH algorithm)',
          ],
          realWorld: 'Discord uses consistent hashing to route users to specific WebSocket gateway servers. When a server restarts, only users on that server reconnect — others are unaffected.',
        },
      },
    ],
  },
  visualize: {
    type: 'consistent-hashing-ring',
    description: 'Visualize the hash ring, add/remove nodes, and see how keys redistribute',
    controls: [
      {
        id: 'node-count',
        type: 'slider',
        label: 'Physical Nodes',
        min: 2,
        max: 8,
        defaultValue: 3,
      },
      {
        id: 'vnodes-per-node',
        type: 'slider',
        label: 'Virtual Nodes (per server)',
        min: 1,
        max: 20,
        defaultValue: 1,
      },
      {
        id: 'key-count',
        type: 'slider',
        label: 'Keys',
        min: 5,
        max: 50,
        defaultValue: 12,
      },
      {
        id: 'show-add-remove',
        type: 'toggle',
        label: 'Simulate node change',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'No Virtual Nodes',
        description: 'See uneven distribution with only physical nodes on the ring',
        config: { 'node-count': 3, 'vnodes-per-node': 1, 'key-count': 20 },
      },
      {
        name: 'With Virtual Nodes',
        description: 'Same setup but with virtual nodes — much more even',
        config: { 'node-count': 3, 'vnodes-per-node': 10, 'key-count': 20 },
      },
      {
        name: 'Node Removal',
        description: '4 nodes with 5 vNodes each — remove a node to see how few keys actually move',
        config: { 'node-count': 4, 'vnodes-per-node': 5, 'key-count': 30, 'show-add-remove': true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-consistent-hash',
        type: 'text',
        difficulty: 'intermediate',
        prompt: 'You\'re building a distributed cache cluster with 5 servers. The cluster needs to handle server additions during peak hours (scaling up) and server failures (unexpected removal). Design how you\'d implement consistent hashing for this system.',
        requirements: [
          'Explain your hash ring implementation (hash function choice, ring size)',
          'Determine how many virtual nodes per server and justify the number',
          'Describe what happens step-by-step when a new server is added',
          'Describe what happens when a server crashes unexpectedly',
          'Handle the "hot key" problem (one key gets 100x more traffic)',
        ],
        hints: [
          'For the hash function: MD5 or SHA-1 for uniform distribution, use first 32 bits as ring position. Ring size is 2^32.',
          'Virtual nodes: 150-200 per server gives good balance. Fewer = uneven distribution. More = higher lookup overhead (binary search on sorted ring).',
          'Hot key problem: consistent hashing alone doesn\'t solve this. You need replication — the hot key lives on N successive nodes, and reads are spread across replicas.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'ch-open-ended',
        difficulty: 'advanced',
        question: 'You\'re designing the data partitioning layer for a distributed key-value store (think DynamoDB). The system stores 50TB of data across 100 nodes, handles 1M reads/sec and 100K writes/sec. Requirements: (1) minimal data movement when nodes are added/removed, (2) even load distribution, (3) support for heterogeneous hardware (some nodes have 2x storage/CPU), (4) replication factor of 3 for durability. Design the complete partitioning strategy using consistent hashing.',
        rubric: [
          { dimension: 'Ring design', criteria: 'Hash function choice, ring size, how nodes and keys are placed' },
          { dimension: 'Virtual nodes', criteria: 'vNode count, how heterogeneous hardware gets more vNodes, impact on distribution' },
          { dimension: 'Replication', criteria: 'How replicas are placed (next N distinct physical nodes clockwise), rack/AZ awareness' },
          { dimension: 'Rebalancing', criteria: 'What happens on node add/remove, how data transfers, impact on availability during rebalancing' },
          { dimension: 'Hot partition handling', criteria: 'How to detect and handle uneven load, splitting strategies' },
        ],
        referenceSolution: `**Ring Design:**
- Hash function: MurmurHash3 or xxHash (non-cryptographic, fast, uniform distribution), use 32-bit output for ring position (2^32 ring)
- Nodes placed at hash(node_id + "_" + vnode_index) positions
- Keys placed at hash(key) — first node clockwise owns the key

**Virtual Nodes:**
- Base: 256 vNodes per standard node
- 2x hardware: 512 vNodes (proportional to capacity)
- Total ring positions: 100 nodes × 256 avg = ~25,600 points
- Distribution variance: <5% with this many vNodes (empirically verified)

**Replication (Factor = 3):**
- Key's primary: first node clockwise on ring
- Replica 2: next DISTINCT physical node clockwise (skip same-rack)
- Replica 3: next distinct node in a DIFFERENT availability zone
- This ensures surviving any single-rack or single-AZ failure

**Rebalancing (Node Addition):**
1. New node placed on ring (256 vNode positions)
2. Identifies key ranges it now owns (from predecessors)
3. Background streaming: pulls data from predecessors while they continue serving
4. Once streaming complete, new node takes ownership (atomic swap)
5. Impact: ~1% of keys move (1/100 nodes), spread across many predecessors

**Rebalancing (Node Removal — Planned):**
1. Node announces departure, stops accepting new writes
2. Transfers its key ranges to successors (already have replicas — just promote)
3. Once confirmed, node leaves ring
4. If unplanned crash: successors already have replicas, promote immediately

**Hot Partition:**
- Monitor per-vNode request rate
- If hot: split the key range into sub-ranges (like DynamoDB adaptive capacity)
- Alternatively: add read replicas for hot range (N > 3 temporarily)
- Application-level: add local cache in front of the hot key`,
        keyPoints: [
          'vNodes enable proportional capacity (2x hardware = 2x vNodes)',
          'Replication must skip same physical node AND same rack/AZ',
          'Rebalancing is background streaming — system stays available throughout',
          'Only 1/N keys move on add/remove — this is the core property',
          'Hot partitions need detection + splitting/replication beyond basic consistent hashing',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Consistent Hashing and Random Trees (Karger et al.)', url: 'https://www.cs.princeton.edu/courses/archive/fall09/cos518/papers/chash.pdf', type: 'paper' },
    { title: 'Dynamo: Amazon\'s Highly Available Key-value Store', url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf', type: 'paper' },
    { title: 'Consistent Hashing - System Design', url: 'https://www.toptal.com/big-data/consistent-hashing', type: 'article' },
  ],
}
