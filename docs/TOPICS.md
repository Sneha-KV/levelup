# LevelUp — Complete Topic List with Examples & Problems

---

## 1. System Design

### Core Fundamentals

| # | Topic | Key Concepts | Real-World Examples |
|---|-------|-------------|---------------------|
| 1 | Scale From Zero to Millions | Vertical/horizontal scaling, stateless services | Instagram early arch → sharded PostgreSQL; Netflix from monolith to microservices |
| 2 | Back-of-the-Envelope Estimation | QPS, storage, bandwidth, latency numbers | Twitter: 500M tweets/day → ~6000 tweets/sec; YouTube: 500 hrs video uploaded/min → storage estimation |
| 3 | A Framework for System Design Interviews | Requirements, high-level, deep dive, wrap-up | The 4-step framework applied to any problem |
| 4 | Vertical vs Horizontal Scaling | Scale-up limits, shared-nothing, auto-scaling | Stack Overflow (vertical, single server for years) vs Google (horizontal, 1000s of commodity machines) |
| 5 | Load Balancing | Round robin, least connections, L4 vs L7, health checks | AWS ELB/ALB/NLB; Nginx; HAProxy; Google's Maglev (custom L4 LB) |
| 6 | Caching | Cache-aside, write-through, invalidation, thundering herd | Facebook's Memcached (TAO layer); Redis at Twitter; CDN caching at Netflix |
| 7 | CDNs | Push vs pull, edge computing, TTL | CloudFront (AWS); Cloudflare; Akamai; Netflix Open Connect (custom CDN) |
| 8 | DNS & Networking | Resolution, anycast, HTTP/2, HTTP/3, QUIC | Google's public DNS (8.8.8.8); Cloudflare's 1.1.1.1; QUIC adoption by Google/YouTube |
| 9 | Proxies | Forward, reverse, API gateway, service mesh | Nginx (reverse proxy); Envoy (service mesh); Kong/Apigee (API gateway); Istio |
| 10 | Stateless vs Stateful Architecture | Session management, token-based auth | JWT at Auth0; Redis session store at Shopify; Sticky sessions in legacy apps |
| 11 | Database Replication | Leader-follower, multi-leader, leaderless | MySQL primary-replica at Facebook; CockroachDB (multi-active); Cassandra (leaderless) |
| 12 | Database Sharding/Partitioning | Hash-based, range-based, resharding, hotspots | Instagram sharded PostgreSQL by user ID; MongoDB auto-sharding; Vitess (YouTube) |
| 13 | Consistent Hashing | Hash ring, virtual nodes, rebalancing | DynamoDB partition assignment; Cassandra token ring; Memcached client routing |
| 14 | Rate Limiting & Throttling | Token bucket, leaky bucket, sliding window | Stripe API (per-key limits); GitHub API (5000 req/hr); Cloudflare WAF rules |
| 15 | CAP Theorem | Consistency, Availability, Partition tolerance | CP: Google Spanner, HBase; AP: Cassandra, DynamoDB (configurable); MongoDB (configurable) |
| 16 | Consistency Models | Strong, eventual, causal, linearizability | Google Spanner (linearizable via TrueTime); DynamoDB (eventual by default); CockroachDB (serializable) |
| 17 | ACID vs BASE | Transactions, isolation levels | PostgreSQL (ACID); Cassandra (BASE); DynamoDB (both via transactions feature) |
| 18 | Message Queues | Pub/sub, exactly-once, dead letter queues | Kafka at LinkedIn; RabbitMQ; AWS SQS/SNS; Google Pub/Sub |
| 19 | API Design | REST, GraphQL, gRPC, versioning, pagination | GitHub REST + GraphQL APIs; gRPC at Google internally; Stripe's versioned REST API |
| 20 | Unique ID Generation | UUID, Snowflake, ULID, ordering | Twitter Snowflake; Instagram IDs (epoch + shard + sequence); Discord Snowflake; ULID in modern apps |
| 21 | Heartbeat & Health Checks | Liveness, readiness, gossip protocol | Kubernetes liveness/readiness probes; Cassandra gossip protocol; Consul health checks |
| 22 | Bloom Filters | Probabilistic membership, false positives | Google Chrome safe browsing; Cassandra (avoid unnecessary disk reads); Medium (recommend unseen articles) |
| 23 | Quorum & Consensus | W+R>N, sloppy quorum, hinted handoff | DynamoDB (configurable quorum); Cassandra (QUORUM consistency level); Riak |
| 24 | Long Polling, WebSockets, SSE | Real-time communication patterns | Slack (WebSocket); Gmail (long polling → WebSocket); Twitter streaming API (SSE) |
| 25 | Data Encoding & Serialization | Protobuf, Avro, Thrift, schema evolution | gRPC/Protobuf at Google; Avro in Kafka ecosystem; Thrift at Facebook |

### Data & Storage Deep Dive

| # | Topic | Key Concepts | Real-World Examples |
|---|-------|-------------|---------------------|
| 26 | SQL Databases Deep Dive | B-tree indexing, query planning, WAL | PostgreSQL at Instagram; MySQL at Facebook; Aurora at Amazon |
| 27 | NoSQL Databases | Document, key-value, wide-column, graph | MongoDB (Uber driver profiles); Redis (Twitter timeline cache); Cassandra (Instagram DMs); Neo4j (Panama Papers) |
| 28 | Key-Value Store Design | Partitioning, replication, failure handling | DynamoDB; Redis; etcd; Riak |
| 29 | Distributed Storage | Data placement, consistency, repair | HDFS; Google GFS → Colossus; Ceph |
| 30 | Object Storage | S3-like, erasure coding, multipart upload | AWS S3; MinIO; Google Cloud Storage; Azure Blob |
| 31 | Time-Series Databases | Write-optimized, downsampling, retention | InfluxDB (IoT); TimescaleDB (financial); Prometheus (monitoring); QuestDB |
| 32 | Search Systems | Inverted index, BM25, tokenization | Elasticsearch at Wikipedia/GitHub; Solr at Netflix; Algolia (hosted search) |
| 33 | Graph Databases | Property graph, traversal queries | Neo4j (Panama Papers); Amazon Neptune (fraud detection); TigerGraph (supply chain) |
| 34 | Data Lakes & Warehouses | Lake vs warehouse, ETL, columnar | Snowflake; BigQuery; Databricks Lakehouse; Amazon Redshift |
| 35 | LSM Trees vs B-Trees | Write-optimized vs read-optimized | RocksDB (LSM, used in Kafka Streams); PostgreSQL (B-tree); Cassandra (LSM); InnoDB (B+ tree) |

### Communication & Integration

| # | Topic | Key Concepts | Real-World Examples |
|---|-------|-------------|---------------------|
| 36 | Event-Driven Architecture | Event sourcing, CQRS, event stores | Uber trip lifecycle (events); EventStoreDB; Axon Framework |
| 37 | Streaming Systems | Kafka, partitions, consumer groups, stream processing | LinkedIn (Kafka origin); Uber (Kafka for rider-driver matching); Netflix (Flink for real-time personalization) |
| 38 | RPC Frameworks | gRPC, Thrift, IDL, deadline propagation | gRPC at Google/Netflix; Thrift at Facebook; Twirp at Twitch |
| 39 | Service Discovery | Client-side vs server-side, registries | Consul at HashiCorp; Eureka at Netflix; Kubernetes DNS-based; etcd |
| 40 | Distributed Coordination | ZooKeeper, etcd, leader election | Kafka (ZooKeeper → KRaft); Kubernetes (etcd); HBase (ZooKeeper) |

### Reliability & Fault Tolerance

| # | Topic | Key Concepts | Real-World Examples |
|---|-------|-------------|---------------------|
| 41 | Distributed Consensus | Paxos, Raft, leader election | etcd (Raft); Google Chubby (Paxos); CockroachDB (Raft); Kafka KRaft |
| 42 | Fault Tolerance Patterns | Redundancy, failover, graceful degradation | Netflix (graceful degradation during AWS outages); Amazon (multi-AZ); Google (Spanner multi-region) |
| 43 | Circuit Breaker Pattern | Open/closed/half-open, fallbacks | Netflix Hystrix (now Resilience4j); Envoy proxy circuit breaking; AWS App Mesh |
| 44 | Retry Strategies | Exponential backoff, jitter, idempotency | AWS SDK retry behavior; Stripe idempotency keys; gRPC retry policies |
| 45 | Distributed Transactions | 2PC, saga pattern, compensating | Uber saga (trip → payment → receipt); AWS Step Functions; Temporal.io workflow engine |
| 46 | Data Integrity & Checksums | Merkle trees, anti-entropy, read repair | AWS S3 (checksums); DynamoDB (anti-entropy); Git (merkle tree of commits); ZFS (data integrity) |
| 47 | Disaster Recovery | RPO, RTO, backup strategies, chaos engineering | Netflix Chaos Monkey; AWS multi-region DR; Gremlin (chaos engineering platform) |

### Observability & Operations

| # | Topic | Key Concepts | Real-World Examples |
|---|-------|-------------|---------------------|
| 48 | Monitoring & Alerting | RED/USE methods, SLI/SLO/SLA | Datadog; Prometheus + Grafana; New Relic; Google SRE book (SLO framework) |
| 49 | Distributed Tracing | Span propagation, OpenTelemetry, sampling | Jaeger (Uber); Zipkin (Twitter); AWS X-Ray; Honeycomb |
| 50 | Logging at Scale | Structured logging, aggregation, sampling | ELK stack (Elastic/Logstash/Kibana); Splunk; Datadog Logs; Loki (Grafana) |
| 51 | Incident Management | On-call, postmortems, error budgets | PagerDuty; OpsGenie; Google SRE error budget policy; Blameless postmortems |

### Infrastructure & Compute

| # | Topic | Key Concepts | Real-World Examples |
|---|-------|-------------|---------------------|
| 52 | Containers & Orchestration | Docker, Kubernetes, scheduling | Kubernetes at Google (Borg → K8s); Docker at Spotify; ECS at Amazon |
| 53 | Serverless Architecture | FaaS, cold starts, event triggers | AWS Lambda; Cloudflare Workers; Vercel Edge Functions; Serverless Framework |
| 54 | Microservices Architecture | Service boundaries, data ownership | Netflix (700+ microservices); Uber (domain-oriented microservices); Amazon (two-pizza teams) |
| 55 | Monolith to Microservices | Strangler fig, database decomposition | Shopify (modular monolith); Twitter (monolith → microservices); Amazon (2002 mandate) |
| 56 | Multi-Region Architecture | Data replication, routing, failover | Netflix (multi-region on AWS); CockroachDB (multi-region); Cloudflare (anycast global) |
| 57 | Edge Computing | CDN compute, edge functions | Cloudflare Workers; AWS Lambda@Edge; Deno Deploy; Fastly Compute |

### Security

| # | Topic | Key Concepts | Real-World Examples |
|---|-------|-------------|---------------------|
| 58 | Authentication & Authorization | OAuth2, OIDC, JWT, RBAC | Auth0; Okta; AWS Cognito; Google OAuth; Keycloak |
| 59 | Encryption & Data Protection | TLS, envelope encryption, KMS | AWS KMS; HashiCorp Vault; Let's Encrypt; Google's ALTS (mTLS) |
| 60 | DDoS Mitigation | Rate limiting, WAF, scrubbing | Cloudflare (handles some of largest DDoS); AWS Shield; Akamai Prolexic |
| 61 | Zero Trust Architecture | mTLS, identity-aware proxy | Google BeyondCorp; Cloudflare Access; Tailscale; SPIFFE/SPIRE |

### System Design Interview Problems

| # | Problem | Real-World Reference | Key Design Decisions |
|---|---------|---------------------|---------------------|
| 62 | Design a URL Shortener | bit.ly, TinyURL | Base62 encoding vs hash, read-heavy (100:1), 301 vs 302 redirect, analytics |
| 63 | Design a Web Crawler | Googlebot, Common Crawl | BFS vs DFS, politeness (robots.txt), 10B pages scale, URL dedup with bloom filter |
| 64 | Design a Notification System | Facebook/Apple Push | Multi-channel fan-out, iOS APNs/Android FCM, rate limiting per user, priority queue |
| 65 | Design a News Feed / Twitter Timeline | Twitter, Facebook Feed | Fan-out on write (for <5K followers) vs fan-out on read (celebrities), hybrid approach |
| 66 | Design a Chat System | WhatsApp, Facebook Messenger | WebSocket per device, message ordering (sequence ID), group fan-out, E2E encryption |
| 67 | Design Search Autocomplete | Google Search, YouTube | Trie with top-K per node, data gathering service (weekly aggregation), multi-layer cache |
| 68 | Design YouTube / Netflix | YouTube, Netflix streaming | Transcoding pipeline (DAG), adaptive bitrate (HLS/DASH), CDN (Netflix Open Connect) |
| 69 | Design Google Drive / Dropbox | Dropbox, Google Drive | Block-level sync (4MB chunks), delta sync, conflict resolution (last-write-wins or version fork) |
| 70 | Design a Rate Limiter | Cloudflare, Stripe API limits | Sliding window counter (memory efficient + accurate), distributed via Redis, HTTP 429 response |
| 71 | Design Consistent Hashing | DynamoDB, Cassandra ring | Virtual nodes (150-200 per server), heterogeneous capacity handling, rebalancing on add/remove |
| 72 | Design a Key-Value Store | DynamoDB, Riak, etcd | Write path (WAL → memtable → SSTable), read path (memtable → bloom filter → SSTables) |
| 73 | Design a Unique ID Generator | Twitter Snowflake, Instagram | 64-bit ID: 1 bit sign + 41 bits timestamp + 5 bits datacenter + 5 bits machine + 12 bits sequence |
| 74 | Design a Proximity Service / Yelp | Yelp, Google Maps Places | Geohash (base32 encoding of lat/lng) vs Quadtree, search radius → geohash precision |
| 75 | Design Nearby Friends | Facebook Nearby Friends | Pub/sub per user for location updates, geohash-based channels, privacy (opt-in, fuzzing) |
| 76 | Design Google Maps | Google Maps, Waze | Dijkstra on road graph (preprocessed with contraction hierarchies), tile serving (zoom levels), ETA |
| 77 | Design a Distributed Message Queue | Kafka, RabbitMQ | Append-only log, partitions for parallelism, consumer group rebalancing, retention vs deletion |
| 78 | Design Metrics Monitoring | Datadog, Prometheus + Grafana | Time-series write (append-only), downsampling (1s → 1m → 1h), alerting (threshold, anomaly) |
| 79 | Design Ad Click Aggregation | Google Ads, Facebook Ads | MapReduce for aggregation, exactly-once via Kafka offset, reconciliation between real-time + batch |
| 80 | Design a Hotel Reservation System | Booking.com, Airbnb | Optimistic locking (version column), overbooking buffer (110%), inventory cache with lease |
| 81 | Design a Distributed Email Service | Gmail, Outlook | SMTP receiving, storage (conversation threading), search (Elasticsearch), spam (ML classifier) |
| 82 | Design S3-like Object Storage | AWS S3, MinIO | Metadata service (name → location), data nodes, erasure coding (6+3), garbage collection |
| 83 | Design a Real-Time Gaming Leaderboard | Game leaderboards | Redis sorted set (ZADD/ZRANK), sharded by game, eventual consistency for global |
| 84 | Design a Payment System | Stripe, PayPal | Double-entry ledger, idempotency key per request, PSP integration, reconciliation job |
| 85 | Design a Digital Wallet | Apple Pay, Venmo | Balance as derived (sum of transactions), distributed lock per wallet, audit trail |
| 86 | Design a Stock Exchange | NYSE, NASDAQ matching | Order book (buy/sell heaps), FIFO matching at price level, sequencer for ordering |
| 87 | Design Uber / Lyft | Uber, Lyft | Geospatial index (Google S2), dispatch service (matching algo), ETA (ML + graph), surge pricing |
| 88 | Design Ticket Booking | Ticketmaster, BookMyShow | Seat hold (TTL-based lock), waiting room (queue + FIFO), inventory service, payment timeout |
| 89 | Design a Collaborative Editor | Google Docs, Notion | OT (Google Docs) vs CRDT (Figma), cursor presence, undo (per-user stack), offline queue |
| 90 | Design Instagram | Instagram | Photo upload → S3, CDN, feed (pre-computed for <1000 followers), explore (ML ranking) |
| 91 | Design a Food Delivery System | DoorDash, UberEats | Order state machine, restaurant prep time estimation, driver dispatch (Hungarian algorithm) |
| 92 | Design a Distributed Cache | Redis Cluster, Memcached | Consistent hashing, LRU eviction, replication (primary-replica), hot key detection + local cache |
| 93 | Design an E-Commerce Platform | Amazon, Shopify | Product catalog (search), cart (Redis), inventory (pessimistic lock), checkout (saga) |
| 94 | Design a Social Graph | Facebook, LinkedIn | Adjacency list in distributed store, friend recommendations (mutual friends, graph ML) |
| 95 | Design a File Sharing System | WeTransfer, Google Drive | Chunked resumable upload, virus scanning (async), presigned URLs for download |
| 96 | Design a Logging System | Splunk, ELK, Datadog Logs | Ingestion (Kafka buffer), indexing (inverted index), retention tiers (hot/warm/cold) |
| 97 | Design a URL Redirect at Scale | Bitly at scale | Read:write 100:1, cache 80% of reads, 301 vs 302, analytics pipeline |
| 98 | Design a Distributed Task Scheduler | Airflow, Temporal | Task queue (priority + delay), worker pool, exactly-once execution (lease-based), cron parsing |
| 99 | Design a Content Moderation System | YouTube/TikTok moderation | ML first pass → confidence routing → human review queue, appeal process, SLA per content type |
| 100 | Design a Multi-Tenant SaaS | Salesforce, Slack | Shared DB + tenant_id column vs DB-per-tenant, noisy neighbor prevention, custom domains |

---

## 2. Data Structures & Algorithms

### Arrays & Strings

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 1 | Array Basics & Manipulation | [189. Rotate Array](https://leetcode.com/problems/rotate-array/), [283. Move Zeroes](https://leetcode.com/problems/move-zeroes/), [26. Remove Duplicates from Sorted Array](https://leetcode.com/problems/remove-duplicates-from-sorted-array/), [41. First Missing Positive](https://leetcode.com/problems/first-missing-positive/) |
| 2 | Two Pointers (Opposite Direction) | [167. Two Sum II](https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/), [11. Container With Most Water](https://leetcode.com/problems/container-with-most-water/), [42. Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water/), [15. 3Sum](https://leetcode.com/problems/3sum/) |
| 3 | Two Pointers (Same Direction) | [27. Remove Element](https://leetcode.com/problems/remove-element/), [80. Remove Duplicates II](https://leetcode.com/problems/remove-duplicates-from-sorted-array-ii/), [75. Sort Colors](https://leetcode.com/problems/sort-colors/) |
| 4 | Sliding Window (Fixed Size) | [643. Maximum Average Subarray I](https://leetcode.com/problems/maximum-average-subarray-i/), [239. Sliding Window Maximum](https://leetcode.com/problems/sliding-window-maximum/), [1456. Maximum Number of Vowels](https://leetcode.com/problems/maximum-number-of-vowels-in-a-substring-of-given-length/) |
| 5 | Sliding Window (Variable Size) | [3. Longest Substring Without Repeating](https://leetcode.com/problems/longest-substring-without-repeating-characters/), [76. Minimum Window Substring](https://leetcode.com/problems/minimum-window-substring/), [209. Minimum Size Subarray Sum](https://leetcode.com/problems/minimum-size-subarray-sum/), [424. Longest Repeating Character Replacement](https://leetcode.com/problems/longest-repeating-character-replacement/) |
| 6 | Prefix Sums | [560. Subarray Sum Equals K](https://leetcode.com/problems/subarray-sum-equals-k/), [238. Product of Array Except Self](https://leetcode.com/problems/product-of-array-except-self/), [303. Range Sum Query](https://leetcode.com/problems/range-sum-query-immutable/), [525. Contiguous Array](https://leetcode.com/problems/contiguous-array/) |
| 7 | Kadane's Algorithm | [53. Maximum Subarray](https://leetcode.com/problems/maximum-subarray/), [918. Maximum Sum Circular Subarray](https://leetcode.com/problems/maximum-sum-circular-subarray/), [152. Maximum Product Subarray](https://leetcode.com/problems/maximum-product-subarray/) |
| 8 | String Manipulation | [151. Reverse Words in a String](https://leetcode.com/problems/reverse-words-in-a-string/), [125. Valid Palindrome](https://leetcode.com/problems/valid-palindrome/), [49. Group Anagrams](https://leetcode.com/problems/group-anagrams/), [271. Encode and Decode Strings](https://leetcode.com/problems/encode-and-decode-strings/) |
| 9 | String Matching Basics | [28. Find the Index of First Occurrence](https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/), [459. Repeated Substring Pattern](https://leetcode.com/problems/repeated-substring-pattern/) |
| 10 | Subarray & Subsequence Problems | [300. Longest Increasing Subsequence](https://leetcode.com/problems/longest-increasing-subsequence/), [128. Longest Consecutive Sequence](https://leetcode.com/problems/longest-consecutive-sequence/), [674. Longest Continuous Increasing Subsequence](https://leetcode.com/problems/longest-continuous-increasing-subsequence/) |

### Hash Maps & Sets

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 11 | Hash Map Fundamentals | [1. Two Sum](https://leetcode.com/problems/two-sum/), [706. Design HashMap](https://leetcode.com/problems/design-hashmap/), [205. Isomorphic Strings](https://leetcode.com/problems/isomorphic-strings/), [290. Word Pattern](https://leetcode.com/problems/word-pattern/) |
| 12 | Frequency Counting | [347. Top K Frequent Elements](https://leetcode.com/problems/top-k-frequent-elements/), [387. First Unique Character](https://leetcode.com/problems/first-unique-character-in-a-string/), [451. Sort Characters By Frequency](https://leetcode.com/problems/sort-characters-by-frequency/), [692. Top K Frequent Words](https://leetcode.com/problems/top-k-frequent-words/) |
| 13 | Hash Map + Sliding Window | [340. Longest Substring with At Most K Distinct](https://leetcode.com/problems/longest-substring-with-at-most-k-distinct-characters/), [159. Longest Substring with At Most Two Distinct](https://leetcode.com/problems/longest-substring-with-at-most-two-distinct-characters/), [438. Find All Anagrams](https://leetcode.com/problems/find-all-anagrams-in-a-string/) |
| 14 | Hash Set Applications | [217. Contains Duplicate](https://leetcode.com/problems/contains-duplicate/), [202. Happy Number](https://leetcode.com/problems/happy-number/), [128. Longest Consecutive Sequence](https://leetcode.com/problems/longest-consecutive-sequence/), [36. Valid Sudoku](https://leetcode.com/problems/valid-sudoku/) |
| 15 | Custom Hashing | [187. Repeated DNA Sequences](https://leetcode.com/problems/repeated-dna-sequences/), [1044. Longest Duplicate Substring](https://leetcode.com/problems/longest-duplicate-substring/) |

### Linked Lists

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 16 | Singly Linked List Operations | [206. Reverse Linked List](https://leetcode.com/problems/reverse-linked-list/), [25. Reverse Nodes in k-Group](https://leetcode.com/problems/reverse-nodes-in-k-group/), [92. Reverse Linked List II](https://leetcode.com/problems/reverse-linked-list-ii/), [203. Remove Linked List Elements](https://leetcode.com/problems/remove-linked-list-elements/) |
| 17 | Fast/Slow Pointers (Floyd's) | [141. Linked List Cycle](https://leetcode.com/problems/linked-list-cycle/), [142. Linked List Cycle II](https://leetcode.com/problems/linked-list-cycle-ii/), [876. Middle of the Linked List](https://leetcode.com/problems/middle-of-the-linked-list/), [19. Remove Nth Node From End](https://leetcode.com/problems/remove-nth-node-from-end-of-list/) |
| 18 | Merge & Sort Operations | [21. Merge Two Sorted Lists](https://leetcode.com/problems/merge-two-sorted-lists/), [23. Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists/), [148. Sort List](https://leetcode.com/problems/sort-list/) |
| 19 | Doubly Linked List & Applications | [146. LRU Cache](https://leetcode.com/problems/lru-cache/), [460. LFU Cache](https://leetcode.com/problems/lfu-cache/), [432. All O(1) Data Structure](https://leetcode.com/problems/all-oone-data-structure/) |
| 20 | Advanced Linked List | [138. Copy List with Random Pointer](https://leetcode.com/problems/copy-list-with-random-pointer/), [160. Intersection of Two Linked Lists](https://leetcode.com/problems/intersection-of-two-linked-lists/), [430. Flatten a Multilevel Doubly Linked List](https://leetcode.com/problems/flatten-a-multilevel-doubly-linked-list/) |

### Stacks & Queues

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 21 | Stack Fundamentals | [20. Valid Parentheses](https://leetcode.com/problems/valid-parentheses/), [150. Evaluate Reverse Polish Notation](https://leetcode.com/problems/evaluate-reverse-polish-notation/), [224. Basic Calculator](https://leetcode.com/problems/basic-calculator/), [227. Basic Calculator II](https://leetcode.com/problems/basic-calculator-ii/) |
| 22 | Monotonic Stack | [496. Next Greater Element I](https://leetcode.com/problems/next-greater-element-i/), [84. Largest Rectangle in Histogram](https://leetcode.com/problems/largest-rectangle-in-histogram/), [739. Daily Temperatures](https://leetcode.com/problems/daily-temperatures/), [85. Maximal Rectangle](https://leetcode.com/problems/maximal-rectangle/) |
| 23 | Min/Max Stack | [155. Min Stack](https://leetcode.com/problems/min-stack/), [716. Max Stack](https://leetcode.com/problems/max-stack/) |
| 24 | Queue Fundamentals | [232. Implement Queue using Stacks](https://leetcode.com/problems/implement-queue-using-stacks/), [225. Implement Stack using Queues](https://leetcode.com/problems/implement-stack-using-queues/), [346. Moving Average from Data Stream](https://leetcode.com/problems/moving-average-from-data-stream/) |
| 25 | Monotonic Deque | [239. Sliding Window Maximum](https://leetcode.com/problems/sliding-window-maximum/), [862. Shortest Subarray with Sum at Least K](https://leetcode.com/problems/shortest-subarray-with-sum-at-least-k/) |
| 26 | Priority Queue / Heap Basics | [215. Kth Largest Element](https://leetcode.com/problems/kth-largest-element-in-an-array/), [1046. Last Stone Weight](https://leetcode.com/problems/last-stone-weight/), [703. Kth Largest Element in a Stream](https://leetcode.com/problems/kth-largest-element-in-a-stream/) |

### Trees

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 27 | Binary Tree Traversals | [94. Inorder](https://leetcode.com/problems/binary-tree-inorder-traversal/), [144. Preorder](https://leetcode.com/problems/binary-tree-preorder-traversal/), [145. Postorder](https://leetcode.com/problems/binary-tree-postorder-traversal/), [102. Level Order](https://leetcode.com/problems/binary-tree-level-order-traversal/), [103. Zigzag Level Order](https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/) |
| 28 | Binary Tree Properties | [104. Maximum Depth](https://leetcode.com/problems/maximum-depth-of-binary-tree/), [543. Diameter](https://leetcode.com/problems/diameter-of-binary-tree/), [110. Balanced Binary Tree](https://leetcode.com/problems/balanced-binary-tree/), [101. Symmetric Tree](https://leetcode.com/problems/symmetric-tree/), [226. Invert Binary Tree](https://leetcode.com/problems/invert-binary-tree/) |
| 29 | Binary Tree Construction | [105. From Preorder and Inorder](https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/), [106. From Inorder and Postorder](https://leetcode.com/problems/construct-binary-tree-from-inorder-and-postorder-traversal/), [297. Serialize and Deserialize](https://leetcode.com/problems/serialize-and-deserialize-binary-tree/) |
| 30 | Binary Search Tree (BST) | [98. Validate BST](https://leetcode.com/problems/validate-binary-search-tree/), [230. Kth Smallest](https://leetcode.com/problems/kth-smallest-element-in-a-bst/), [173. BST Iterator](https://leetcode.com/problems/binary-search-tree-iterator/), [700. Search in BST](https://leetcode.com/problems/search-in-a-binary-search-tree/) |
| 31 | Lowest Common Ancestor | [236. LCA of Binary Tree](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/), [235. LCA of BST](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/), [1644. LCA II](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree-ii/) |
| 32 | Path Problems in Trees | [112. Path Sum](https://leetcode.com/problems/path-sum/), [113. Path Sum II](https://leetcode.com/problems/path-sum-ii/), [124. Binary Tree Maximum Path Sum](https://leetcode.com/problems/binary-tree-maximum-path-sum/), [257. Binary Tree Paths](https://leetcode.com/problems/binary-tree-paths/) |
| 33 | Tree Views & Boundaries | [199. Right Side View](https://leetcode.com/problems/binary-tree-right-side-view/), [314. Vertical Order Traversal](https://leetcode.com/problems/binary-tree-vertical-order-traversal/), [545. Boundary of Binary Tree](https://leetcode.com/problems/boundary-of-binary-tree/) |
| 34 | BST Operations | [108. Convert Sorted Array to BST](https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/), [99. Recover BST](https://leetcode.com/problems/recover-binary-search-tree/), [450. Delete Node in BST](https://leetcode.com/problems/delete-node-in-a-bst/), [701. Insert into BST](https://leetcode.com/problems/insert-into-a-binary-search-tree/) |
| 35 | N-ary & General Trees | [429. N-ary Tree Level Order](https://leetcode.com/problems/n-ary-tree-level-order-traversal/), [559. Maximum Depth of N-ary Tree](https://leetcode.com/problems/maximum-depth-of-n-ary-tree/), [431. Encode N-ary to Binary](https://leetcode.com/problems/encode-n-ary-tree-to-binary-tree/) |

### Heaps / Priority Queues

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 36 | Heap Operations | [215. Kth Largest Element](https://leetcode.com/problems/kth-largest-element-in-an-array/), [451. Sort Characters By Frequency](https://leetcode.com/problems/sort-characters-by-frequency/), [1167. Minimum Cost to Connect Sticks](https://leetcode.com/problems/minimum-cost-to-connect-sticks/) |
| 37 | Top-K Problems | [692. Top K Frequent Words](https://leetcode.com/problems/top-k-frequent-words/), [973. K Closest Points](https://leetcode.com/problems/k-closest-points-to-origin/), [658. Find K Closest Elements](https://leetcode.com/problems/find-k-closest-elements/) |
| 38 | Merge K Sorted | [23. Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists/), [632. Smallest Range Covering Elements from K Lists](https://leetcode.com/problems/smallest-range-covering-elements-from-k-lists/), [378. Kth Smallest Element in Sorted Matrix](https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/) |
| 39 | Two Heaps (Median) | [295. Find Median from Data Stream](https://leetcode.com/problems/find-median-from-data-stream/), [480. Sliding Window Median](https://leetcode.com/problems/sliding-window-median/) |
| 40 | Interval/Schedule with Heaps | [253. Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii/), [621. Task Scheduler](https://leetcode.com/problems/task-scheduler/), [767. Reorganize String](https://leetcode.com/problems/reorganize-string/), [1353. Maximum Number of Events](https://leetcode.com/problems/maximum-number-of-events-that-can-be-attended/) |

### Graphs

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 41 | Graph Representations | [133. Clone Graph](https://leetcode.com/problems/clone-graph/), [261. Graph Valid Tree](https://leetcode.com/problems/graph-valid-tree/), [332. Reconstruct Itinerary](https://leetcode.com/problems/reconstruct-itinerary/) |
| 42 | BFS | [994. Rotting Oranges](https://leetcode.com/problems/rotting-oranges/), [1091. Shortest Path in Binary Matrix](https://leetcode.com/problems/shortest-path-in-binary-matrix/), [127. Word Ladder](https://leetcode.com/problems/word-ladder/), [286. Walls and Gates](https://leetcode.com/problems/walls-and-gates/) |
| 43 | DFS | [200. Number of Islands](https://leetcode.com/problems/number-of-islands/), [417. Pacific Atlantic Water Flow](https://leetcode.com/problems/pacific-atlantic-water-flow/), [695. Max Area of Island](https://leetcode.com/problems/max-area-of-island/), [547. Number of Provinces](https://leetcode.com/problems/number-of-provinces/) |
| 44 | Topological Sort | [207. Course Schedule](https://leetcode.com/problems/course-schedule/), [210. Course Schedule II](https://leetcode.com/problems/course-schedule-ii/), [269. Alien Dictionary](https://leetcode.com/problems/alien-dictionary/), [2115. Find All Possible Recipes](https://leetcode.com/problems/find-all-possible-recipes-from-given-supplies/) |
| 45 | Shortest Path — Dijkstra | [743. Network Delay Time](https://leetcode.com/problems/network-delay-time/), [787. Cheapest Flights Within K Stops](https://leetcode.com/problems/cheapest-flights-within-k-stops/), [1514. Path with Maximum Probability](https://leetcode.com/problems/path-with-maximum-probability/), [1631. Path With Minimum Effort](https://leetcode.com/problems/path-with-minimum-effort/) |
| 46 | Shortest Path — Bellman-Ford | [787. Cheapest Flights Within K Stops](https://leetcode.com/problems/cheapest-flights-within-k-stops/), [505. The Maze II](https://leetcode.com/problems/the-maze-ii/) |
| 47 | Shortest Path — Floyd-Warshall | [1334. Find the City](https://leetcode.com/problems/find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance/), [399. Evaluate Division](https://leetcode.com/problems/evaluate-division/) |
| 48 | Minimum Spanning Tree | [1584. Min Cost to Connect All Points](https://leetcode.com/problems/min-cost-to-connect-all-points/), [1489. Find Critical and Pseudo-Critical Edges](https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/) |
| 49 | Union-Find (Disjoint Set) | [323. Number of Connected Components](https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/), [684. Redundant Connection](https://leetcode.com/problems/redundant-connection/), [721. Accounts Merge](https://leetcode.com/problems/accounts-merge/), [1971. Find if Path Exists](https://leetcode.com/problems/find-if-path-exists-in-graph/) |
| 50 | Bipartite Graphs | [785. Is Graph Bipartite?](https://leetcode.com/problems/is-graph-bipartite/), [886. Possible Bipartition](https://leetcode.com/problems/possible-bipartition/) |
| 51 | Strongly Connected Components | [1192. Critical Connections (Bridges)](https://leetcode.com/problems/critical-connections-in-a-network/) |
| 52 | Eulerian Path | [332. Reconstruct Itinerary](https://leetcode.com/problems/reconstruct-itinerary/), [753. Cracking the Safe](https://leetcode.com/problems/cracking-the-safe/) |
| 53 | Network Flow | [1066. Campus Bikes II](https://leetcode.com/problems/campus-bikes-ii/) (bipartite matching concept) |
| 54 | A* Search | [773. Sliding Puzzle](https://leetcode.com/problems/sliding-puzzle/), [1293. Shortest Path in a Grid with Obstacles](https://leetcode.com/problems/shortest-path-in-a-grid-with-obstacles-elimination/) |
| 55 | Graph Coloring | [1042. Flower Planting](https://leetcode.com/problems/flower-planting-with-no-adjacent/) |
| 56 | Multi-Source BFS | [286. Walls and Gates](https://leetcode.com/problems/walls-and-gates/), [542. 01 Matrix](https://leetcode.com/problems/01-matrix/), [934. Shortest Bridge](https://leetcode.com/problems/shortest-bridge/) |
| 57 | Graph on Grid/Matrix | [200. Number of Islands](https://leetcode.com/problems/number-of-islands/), [130. Surrounded Regions](https://leetcode.com/problems/surrounded-regions/), [79. Word Search](https://leetcode.com/problems/word-search/), [1162. As Far from Land as Possible](https://leetcode.com/problems/as-far-from-land-as-possible/) |

### Tries

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 58 | Trie Implementation | [208. Implement Trie](https://leetcode.com/problems/implement-trie-prefix-tree/), [1268. Search Suggestions System](https://leetcode.com/problems/search-suggestions-system/) |
| 59 | Trie Applications | [212. Word Search II](https://leetcode.com/problems/word-search-ii/), [472. Concatenated Words](https://leetcode.com/problems/concatenated-words/), [336. Palindrome Pairs](https://leetcode.com/problems/palindrome-pairs/), [139. Word Break](https://leetcode.com/problems/word-break/) |
| 60 | Compressed Trie | [14. Longest Common Prefix](https://leetcode.com/problems/longest-common-prefix/), [720. Longest Word in Dictionary](https://leetcode.com/problems/longest-word-in-dictionary/) |

### Segment Trees & Binary Indexed Trees

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 61 | Segment Tree (Range Query) | [307. Range Sum Query - Mutable](https://leetcode.com/problems/range-sum-query-mutable/), [315. Count of Smaller Numbers After Self](https://leetcode.com/problems/count-of-smaller-numbers-after-self/) |
| 62 | Segment Tree (Lazy Propagation) | [699. Falling Squares](https://leetcode.com/problems/falling-squares/), [218. The Skyline Problem](https://leetcode.com/problems/the-skyline-problem/) |
| 63 | Binary Indexed Tree (Fenwick) | [307. Range Sum Query - Mutable](https://leetcode.com/problems/range-sum-query-mutable/), [493. Reverse Pairs](https://leetcode.com/problems/reverse-pairs/), [327. Count of Range Sum](https://leetcode.com/problems/count-of-range-sum/) |
| 64 | Merge Sort Tree | [315. Count of Smaller Numbers After Self](https://leetcode.com/problems/count-of-smaller-numbers-after-self/) |

### Sorting & Searching

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 65 | Comparison Sorts | [912. Sort an Array](https://leetcode.com/problems/sort-an-array/), [148. Sort List](https://leetcode.com/problems/sort-list/) |
| 66 | Non-Comparison Sorts | [164. Maximum Gap](https://leetcode.com/problems/maximum-gap/) (radix/bucket), [75. Sort Colors](https://leetcode.com/problems/sort-colors/) (counting) |
| 67 | Binary Search — Classic | [33. Search in Rotated Sorted Array](https://leetcode.com/problems/search-in-rotated-sorted-array/), [34. Find First and Last Position](https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/), [153. Find Minimum in Rotated Sorted Array](https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/), [81. Search in Rotated II](https://leetcode.com/problems/search-in-rotated-sorted-array-ii/) |
| 68 | Binary Search — On Answer Space | [875. Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas/), [410. Split Array Largest Sum](https://leetcode.com/problems/split-array-largest-sum/), [1552. Magnetic Force](https://leetcode.com/problems/magnetic-force-between-two-balls/), [1011. Capacity To Ship Packages](https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/) |
| 69 | Binary Search — On Matrix | [74. Search a 2D Matrix](https://leetcode.com/problems/search-a-2d-matrix/), [240. Search a 2D Matrix II](https://leetcode.com/problems/search-a-2d-matrix-ii/), [378. Kth Smallest in Sorted Matrix](https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/) |
| 70 | Quick Select | [215. Kth Largest Element](https://leetcode.com/problems/kth-largest-element-in-an-array/), [347. Top K Frequent Elements](https://leetcode.com/problems/top-k-frequent-elements/) |
| 71 | Custom Sort / Comparators | [179. Largest Number](https://leetcode.com/problems/largest-number/), [56. Merge Intervals](https://leetcode.com/problems/merge-intervals/), [252. Meeting Rooms](https://leetcode.com/problems/meeting-rooms/) |

### Dynamic Programming

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 72 | DP Fundamentals | [509. Fibonacci](https://leetcode.com/problems/fibonacci-number/), [70. Climbing Stairs](https://leetcode.com/problems/climbing-stairs/), [746. Min Cost Climbing Stairs](https://leetcode.com/problems/min-cost-climbing-stairs/) |
| 73 | 1D DP — Linear | [198. House Robber](https://leetcode.com/problems/house-robber/), [213. House Robber II](https://leetcode.com/problems/house-robber-ii/), [91. Decode Ways](https://leetcode.com/problems/decode-ways/), [139. Word Break](https://leetcode.com/problems/word-break/) |
| 74 | 1D DP — Coin/Knapsack | [322. Coin Change](https://leetcode.com/problems/coin-change/), [279. Perfect Squares](https://leetcode.com/problems/perfect-squares/), [416. Partition Equal Subset Sum](https://leetcode.com/problems/partition-equal-subset-sum/), [518. Coin Change II](https://leetcode.com/problems/coin-change-ii/) |
| 75 | 2D DP — Grid | [62. Unique Paths](https://leetcode.com/problems/unique-paths/), [64. Minimum Path Sum](https://leetcode.com/problems/minimum-path-sum/), [174. Dungeon Game](https://leetcode.com/problems/dungeon-game/), [221. Maximal Square](https://leetcode.com/problems/maximal-square/) |
| 76 | 2D DP — Two Strings | [1143. Longest Common Subsequence](https://leetcode.com/problems/longest-common-subsequence/), [72. Edit Distance](https://leetcode.com/problems/edit-distance/), [10. Regular Expression Matching](https://leetcode.com/problems/regular-expression-matching/), [97. Interleaving String](https://leetcode.com/problems/interleaving-string/) |
| 77 | 2D DP — Knapsack Variants | [494. Target Sum](https://leetcode.com/problems/target-sum/), [474. Ones and Zeroes](https://leetcode.com/problems/ones-and-zeroes/), [879. Profitable Schemes](https://leetcode.com/problems/profitable-schemes/) |
| 78 | Interval DP | [312. Burst Balloons](https://leetcode.com/problems/burst-balloons/), [1130. Minimum Cost Tree From Leaf Values](https://leetcode.com/problems/minimum-cost-tree-from-leaf-values/), [132. Palindrome Partitioning II](https://leetcode.com/problems/palindrome-partitioning-ii/) |
| 79 | Tree DP | [337. House Robber III](https://leetcode.com/problems/house-robber-iii/), [968. Binary Tree Cameras](https://leetcode.com/problems/binary-tree-cameras/), [543. Diameter of Binary Tree](https://leetcode.com/problems/diameter-of-binary-tree/) |
| 80 | Bitmask DP | [1879. Minimum XOR Sum of Two Arrays](https://leetcode.com/problems/minimum-xor-sum-of-two-arrays/), [698. Partition to K Equal Sum Subsets](https://leetcode.com/problems/partition-to-k-equal-sum-subsets/), [943. Find the Shortest Superstring](https://leetcode.com/problems/find-the-shortest-superstring/) |
| 81 | Digit DP | [902. Numbers At Most N Given Digit Set](https://leetcode.com/problems/numbers-at-most-n-given-digit-set/), [357. Count Numbers with Unique Digits](https://leetcode.com/problems/count-numbers-with-unique-digits/), [233. Number of Digit One](https://leetcode.com/problems/number-of-digit-one/) |
| 82 | State Machine DP | [121. Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/), [122. Stock II](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/), [123. Stock III](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/), [309. With Cooldown](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/), [714. With Fee](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-transaction-fee/) |
| 83 | String DP | [516. Longest Palindromic Subsequence](https://leetcode.com/problems/longest-palindromic-subsequence/), [44. Wildcard Matching](https://leetcode.com/problems/wildcard-matching/), [115. Distinct Subsequences](https://leetcode.com/problems/distinct-subsequences/) |
| 84 | DP on Subsequences | [300. Longest Increasing Subsequence](https://leetcode.com/problems/longest-increasing-subsequence/), [673. Number of LIS](https://leetcode.com/problems/number-of-longest-increasing-subsequence/), [354. Russian Doll Envelopes](https://leetcode.com/problems/russian-doll-envelopes/), [1964. Find the Longest Valid Obstacle Course](https://leetcode.com/problems/find-the-longest-valid-obstacle-course-at-each-position/) |
| 85 | DP Optimization | [Space optimization of all 2D → 1D], [1235. Maximum Profit in Job Scheduling](https://leetcode.com/problems/maximum-profit-in-job-scheduling/) (binary search + DP) |
| 86 | Game Theory DP | [877. Stone Game](https://leetcode.com/problems/stone-game/), [486. Predict the Winner](https://leetcode.com/problems/predict-the-winner/), [1140. Stone Game II](https://leetcode.com/problems/stone-game-ii/), [292. Nim Game](https://leetcode.com/problems/nim-game/) |

### Greedy Algorithms

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 87 | Interval Greedy | [435. Non-overlapping Intervals](https://leetcode.com/problems/non-overlapping-intervals/), [452. Minimum Number of Arrows](https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/), [56. Merge Intervals](https://leetcode.com/problems/merge-intervals/) |
| 88 | Huffman / Greedy Construction | [1167. Minimum Cost to Connect Sticks](https://leetcode.com/problems/minimum-cost-to-connect-sticks/), [1000. Minimum Cost to Merge Stones](https://leetcode.com/problems/minimum-cost-to-merge-stones/) |
| 89 | Jump / Reach Problems | [55. Jump Game](https://leetcode.com/problems/jump-game/), [45. Jump Game II](https://leetcode.com/problems/jump-game-ii/), [1326. Minimum Number of Taps](https://leetcode.com/problems/minimum-number-of-taps-to-open-to-water-a-garden/) |
| 90 | Assignment / Matching | [455. Assign Cookies](https://leetcode.com/problems/assign-cookies/), [881. Boats to Save People](https://leetcode.com/problems/boats-to-save-people/), [870. Advantage Shuffle](https://leetcode.com/problems/advantage-shuffle/) |
| 91 | Greedy + Heap | [502. IPO](https://leetcode.com/problems/ipo/), [253. Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii/), [621. Task Scheduler](https://leetcode.com/problems/task-scheduler/) |
| 92 | Greedy Proof Techniques | Exchange argument, stays-ahead — applied to problems above |

### Recursion & Backtracking

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 93 | Subsets & Power Sets | [78. Subsets](https://leetcode.com/problems/subsets/), [90. Subsets II](https://leetcode.com/problems/subsets-ii/) |
| 94 | Permutations | [46. Permutations](https://leetcode.com/problems/permutations/), [47. Permutations II](https://leetcode.com/problems/permutations-ii/), [31. Next Permutation](https://leetcode.com/problems/next-permutation/) |
| 95 | Combinations | [39. Combination Sum](https://leetcode.com/problems/combination-sum/), [40. Combination Sum II](https://leetcode.com/problems/combination-sum-ii/), [216. Combination Sum III](https://leetcode.com/problems/combination-sum-iii/), [377. Combination Sum IV](https://leetcode.com/problems/combination-sum-iv/) |
| 96 | Constraint Satisfaction | [51. N-Queens](https://leetcode.com/problems/n-queens/), [37. Sudoku Solver](https://leetcode.com/problems/sudoku-solver/), [79. Word Search](https://leetcode.com/problems/word-search/) |
| 97 | Partition Problems | [131. Palindrome Partitioning](https://leetcode.com/problems/palindrome-partitioning/), [698. Partition to K Equal Sum Subsets](https://leetcode.com/problems/partition-to-k-equal-sum-subsets/) |
| 98 | Generate Valid Structures | [22. Generate Parentheses](https://leetcode.com/problems/generate-parentheses/), [93. Restore IP Addresses](https://leetcode.com/problems/restore-ip-addresses/), [17. Letter Combinations of a Phone Number](https://leetcode.com/problems/letter-combinations-of-a-phone-number/) |

### Divide and Conquer

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 99 | Classic Divide & Conquer | [315. Count of Smaller Numbers After Self](https://leetcode.com/problems/count-of-smaller-numbers-after-self/), [493. Reverse Pairs](https://leetcode.com/problems/reverse-pairs/) |
| 100 | Quick Select & Median | [215. Kth Largest Element](https://leetcode.com/problems/kth-largest-element-in-an-array/), [4. Median of Two Sorted Arrays](https://leetcode.com/problems/median-of-two-sorted-arrays/) |
| 101 | Matrix Divide & Conquer | [240. Search a 2D Matrix II](https://leetcode.com/problems/search-a-2d-matrix-ii/) |

### Math & Bit Manipulation

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 102 | Bit Manipulation Fundamentals | [136. Single Number](https://leetcode.com/problems/single-number/), [338. Counting Bits](https://leetcode.com/problems/counting-bits/), [231. Power of Two](https://leetcode.com/problems/power-of-two/), [191. Number of 1 Bits](https://leetcode.com/problems/number-of-1-bits/) |
| 103 | XOR Tricks | [137. Single Number II](https://leetcode.com/problems/single-number-ii/), [260. Single Number III](https://leetcode.com/problems/single-number-iii/), [268. Missing Number](https://leetcode.com/problems/missing-number/), [287. Find the Duplicate Number](https://leetcode.com/problems/find-the-duplicate-number/) |
| 104 | Bit Masks for State | [78. Subsets (bitmask approach)](https://leetcode.com/problems/subsets/), [2275. Largest Combination With Bitwise AND](https://leetcode.com/problems/largest-combination-with-bitwise-and-greater-than-zero/) |
| 105 | Number Theory | [204. Count Primes](https://leetcode.com/problems/count-primes/), [263. Ugly Number](https://leetcode.com/problems/ugly-number/), [50. Pow(x, n)](https://leetcode.com/problems/powx-n/), [372. Super Pow](https://leetcode.com/problems/super-pow/) |
| 106 | Combinatorics | [96. Unique BSTs (Catalan)](https://leetcode.com/problems/unique-binary-search-trees/), [118. Pascal's Triangle](https://leetcode.com/problems/pascals-triangle/), [62. Unique Paths](https://leetcode.com/problems/unique-paths/) |
| 107 | Geometry | [149. Max Points on a Line](https://leetcode.com/problems/max-points-on-a-line/), [223. Rectangle Area](https://leetcode.com/problems/rectangle-area/) |

### Intervals & Sweep Line

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 108 | Interval Merge & Insert | [56. Merge Intervals](https://leetcode.com/problems/merge-intervals/), [57. Insert Interval](https://leetcode.com/problems/insert-interval/), [986. Interval List Intersections](https://leetcode.com/problems/interval-list-intersections/) |
| 109 | Sweep Line | [253. Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii/), [218. The Skyline Problem](https://leetcode.com/problems/the-skyline-problem/), [850. Rectangle Area II](https://leetcode.com/problems/rectangle-area-ii/) |
| 110 | Interval Scheduling | [435. Non-overlapping Intervals](https://leetcode.com/problems/non-overlapping-intervals/), [1235. Maximum Profit in Job Scheduling](https://leetcode.com/problems/maximum-profit-in-job-scheduling/) |

### Matrix Problems

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 111 | Matrix Traversal | [54. Spiral Matrix](https://leetcode.com/problems/spiral-matrix/), [498. Diagonal Traverse](https://leetcode.com/problems/diagonal-traverse/) |
| 112 | Matrix Rotation & Transformation | [48. Rotate Image](https://leetcode.com/problems/rotate-image/), [566. Reshape the Matrix](https://leetcode.com/problems/reshape-the-matrix/) |
| 113 | Matrix Search | [74. Search a 2D Matrix](https://leetcode.com/problems/search-a-2d-matrix/), [240. Search a 2D Matrix II](https://leetcode.com/problems/search-a-2d-matrix-ii/) |

### Advanced Data Structures

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 114 | Skip Lists | [1206. Design Skiplist](https://leetcode.com/problems/design-skiplist/) |
| 115 | Bloom Filters | Conceptual — used in [706. Design HashMap](https://leetcode.com/problems/design-hashmap/) optimizations |
| 116 | LRU / LFU Cache Design | [146. LRU Cache](https://leetcode.com/problems/lru-cache/), [460. LFU Cache](https://leetcode.com/problems/lfu-cache/) |
| 117 | Balanced BSTs (Conceptual) | [729. My Calendar I](https://leetcode.com/problems/my-calendar-i/), [731. My Calendar II](https://leetcode.com/problems/my-calendar-ii/), [715. Range Module](https://leetcode.com/problems/range-module/) |
| 118 | Suffix Array & Suffix Tree | [1044. Longest Duplicate Substring](https://leetcode.com/problems/longest-duplicate-substring/) |
| 119 | Persistent Data Structures | Conceptual — undo/redo in [1146. Snapshot Array](https://leetcode.com/problems/snapshot-array/) |

### Advanced Algorithms

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 120 | KMP | [214. Shortest Palindrome](https://leetcode.com/problems/shortest-palindrome/), [28. Find the Index](https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/), [459. Repeated Substring Pattern](https://leetcode.com/problems/repeated-substring-pattern/) |
| 121 | Rabin-Karp / Rolling Hash | [1044. Longest Duplicate Substring](https://leetcode.com/problems/longest-duplicate-substring/), [187. Repeated DNA Sequences](https://leetcode.com/problems/repeated-dna-sequences/) |
| 122 | Manacher's Algorithm | [5. Longest Palindromic Substring](https://leetcode.com/problems/longest-palindromic-substring/), [647. Palindromic Substrings](https://leetcode.com/problems/palindromic-substrings/) |
| 123 | Reservoir Sampling | [382. Linked List Random Node](https://leetcode.com/problems/linked-list-random-node/), [398. Random Pick Index](https://leetcode.com/problems/random-pick-index/) |
| 124 | Fisher-Yates Shuffle | [384. Shuffle an Array](https://leetcode.com/problems/shuffle-an-array/) |
| 125 | Mo's Algorithm | Offline range queries — competitive programming |
| 126 | Heavy-Light Decomposition | Tree path queries — competitive programming |

### Concurrency & System-Adjacent

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 127 | Producer-Consumer | [1188. Design Bounded Blocking Queue](https://leetcode.com/problems/design-bounded-blocking-queue/) |
| 128 | Readers-Writers | [1226. The Dining Philosophers](https://leetcode.com/problems/the-dining-philosophers/) (similar concurrency) |
| 129 | Dining Philosophers | [1226. The Dining Philosophers](https://leetcode.com/problems/the-dining-philosophers/) |
| 130 | Thread-Safe Data Structures | [1242. Web Crawler Multithreaded](https://leetcode.com/problems/web-crawler-multithreaded/) |
| 131 | Rate Limiter | [359. Logger Rate Limiter](https://leetcode.com/problems/logger-rate-limiter/) |
| 132 | External Sort | Conceptual — [23. Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists/) (same k-way merge idea) |

### Complexity Analysis

| # | Topic | LeetCode Problems |
|---|-------|------------------|
| 133 | Time Complexity | Analyze all above problems |
| 134 | Space Complexity | Optimize DP problems (2D → 1D) |
| 135 | Amortized Analysis | Dynamic arrays, [232. Queue using Stacks](https://leetcode.com/problems/implement-queue-using-stacks/) (amortized O(1)) |
| 136 | NP-Completeness | Recognize when to use approximation/heuristics vs exact solutions |

---

## 3. Design Patterns (with Code Examples)

### Creational Patterns

| # | Pattern | Real-World Example | Code Sketch |
|---|---------|-------------------|-------------|
| 1 | Singleton | Database connection pool, Redux store | `class DB { static instance; static getInstance() { if (!this.instance) this.instance = new DB(); return this.instance; } }` |
| 2 | Factory Method | React.createElement, document.createElement | `createNotification(type) → returns EmailNotification or SMSNotification based on type` |
| 3 | Abstract Factory | Material UI vs Ant Design theme provider | `createUIKit('material') → returns { Button, Input, Modal } family` |
| 4 | Builder | Knex.js query builder, Axios request config | `new QueryBuilder().select('*').from('users').where('age', '>', 18).limit(10).build()` |
| 5 | Prototype | Object.create(), structuredClone() | `const clone = Object.create(Object.getPrototypeOf(original), Object.getOwnPropertyDescriptors(original))` |
| 6 | Object Pool | pg connection pool, thread pools | `pool.acquire() → connection; pool.release(connection)` — reuse instead of create/destroy |

### Structural Patterns

| # | Pattern | Real-World Example | Code Sketch |
|---|---------|-------------------|-------------|
| 7 | Adapter | Moment.js → Day.js migration wrapper | `class DayjsAdapter { constructor(dayjs) {...} format(f) { return this.dayjs.format(convertFormat(f)); } }` |
| 8 | Bridge | React Native (JS abstraction → native implementation) | `Renderer { platform: Platform } → platform.drawButton() vs platform.drawInput()` |
| 9 | Composite | React component tree, file system | `class Directory { children: (File|Directory)[]; getSize() { return children.reduce((s, c) => s + c.getSize(), 0); } }` |
| 10 | Decorator | Express middleware, Higher-Order Components | `withAuth(withLogging(BaseComponent))` — each adds behavior without modifying original |
| 11 | Facade | jQuery ($), Axios (wraps XMLHttpRequest) | `class PaymentFacade { charge(amount) { validate(); processPayment(); sendReceipt(); } }` |
| 12 | Flyweight | Text editor character objects, React keys | Shared `CharFormat` objects for styling, unique per combination not per character |
| 13 | Proxy | ES6 Proxy, React.lazy(), virtual scroll | `new Proxy(target, { get(obj, prop) { log(`accessed ${prop}`); return obj[prop]; } })` |

### Behavioral Patterns

| # | Pattern | Real-World Example | Code Sketch |
|---|---------|-------------------|-------------|
| 14 | Observer | addEventListener, React useState/useEffect, RxJS | `eventEmitter.on('userCreated', sendEmail); eventEmitter.on('userCreated', logActivity);` |
| 15 | Strategy | Array.sort(compareFn), passport.js strategies | `class Shipper { constructor(strategy) {...} calculate(pkg) { return this.strategy.getRate(pkg); } }` |
| 16 | Command | Redux actions, Ctrl+Z undo stack | `class Command { execute(); undo(); } → history.push(cmd); cmd.execute();` |
| 17 | State | TCP connection (LISTEN→SYN_SENT→ESTABLISHED), Promise (pending→fulfilled→rejected) | `class Order { state: OrderState; ship() { this.state = this.state.ship(); } }` |
| 18 | Template Method | React class component lifecycle, Express route handler | `class ETL { run() { extract(); transform(); load(); } } // subclass overrides transform()` |
| 19 | Iterator | for...of, generator functions, Symbol.iterator | `function* range(start, end) { for (let i = start; i < end; i++) yield i; }` |
| 20 | Mediator | Air traffic control, Redux store, chat room | `class ChatRoom { sendMessage(msg, user) { this.users.filter(u => u !== user).forEach(u => u.receive(msg)); } }` |
| 21 | Chain of Responsibility | Express/Koa middleware, DOM event bubbling | `app.use(cors()); app.use(auth()); app.use(validate()); app.use(handler());` |
| 22 | Visitor | Babel AST transforms, ESLint rules | `class TypeChecker { visitFunctionDecl(node) {...} visitVariableDecl(node) {...} }` |
| 23 | Memento | JSON.stringify/parse for state snapshots, Git commits | `class Editor { save() { return new Snapshot(this.content); } restore(s) { this.content = s.content; } }` |
| 24 | Interpreter | RegExp, math expression evaluators, GraphQL parsers | `parse("3 + 5 * 2") → AST → evaluate(ast) → 13` |
| 25 | Null Object | Array.prototype.flat() returning [] not null | `class NullLogger { log() {} warn() {} error() {} } // no-op, no null checks needed` |
| 26 | Specification | Query filters, permission checks | `const spec = new AgeSpec(18).and(new CountrySpec('US')); users.filter(u => spec.isSatisfiedBy(u));` |

### Architectural Patterns

| # | Pattern | Real-World Example | When to Choose |
|---|---------|-------------------|----------------|
| 27 | MVC | Ruby on Rails, Spring MVC, Django | Traditional server-rendered web apps with clear model/view separation |
| 28 | MVP | Android (legacy), WinForms | When views need to be completely passive/testable |
| 29 | MVVM | Angular, SwiftUI, WPF, Vue.js | When two-way data binding simplifies UI development |
| 30 | Clean Architecture | Enterprise Java, mobile apps (Uncle Bob) | When business rules must survive framework changes |
| 31 | Hexagonal (Ports & Adapters) | Microservices, DDD-driven services | When you need to swap infrastructure (DB, messaging) without touching business logic |
| 32 | Repository | TypeORM, Spring Data, Prisma | Always — abstract data access for testability |
| 33 | CQRS | High-read services, event-sourced systems | Read/write have very different performance characteristics or models |
| 34 | Event Sourcing | Financial ledgers, audit systems, collaborative tools | When you need complete history, temporal queries, or event replay |
| 35 | Dependency Injection | Spring, Angular, NestJS, InversifyJS | Always in large applications — enables testing and loose coupling |
| 36 | Service Locator | Legacy systems, plugin frameworks | Last resort when DI container isn't available |
| 37 | Microkernel / Plugin | VS Code extensions, webpack loaders, ESLint plugins | When core must be stable but features must be extensible by third parties |
| 38 | Layered Architecture | Traditional enterprise, N-tier | Simple CRUD apps, when team is organized by layer |
| 39 | DDD (Tactical) | Complex business domains (insurance, banking) | When domain complexity is the primary challenge, not technical complexity |
| 40 | Event-Driven | Microservices communication, real-time systems | When services need loose coupling and eventual consistency is acceptable |

### Resilience & Distributed Patterns

| # | Pattern | Real-World Example | Implementation Hint |
|---|---------|-------------------|---------------------|
| 41 | Circuit Breaker | Netflix Hystrix → Resilience4j, Envoy proxy | Track failure count → open circuit → timer → half-open → test request → close/open |
| 42 | Saga (Choreography) | E-commerce: Order → Payment → Inventory → Shipping (each listens to prev event) | Each service emits event; next service reacts; compensating events for rollback |
| 43 | Saga (Orchestration) | Booking system: central orchestrator calls services in sequence | Central coordinator tracks state; calls compensate on failure |
| 44 | Retry with Backoff | AWS SDK, Stripe API client, gRPC | `delay = min(base * 2^attempt + random_jitter, max_delay)` |
| 45 | Bulkhead | Separate thread pools per dependency (Hystrix) | Isolate resources so one slow dependency doesn't starve others |
| 46 | Strangler Fig | Shopify monolith decomposition | Route % of traffic to new service; gradually increase; kill old when 100% |
| 47 | Sidecar | Envoy proxy, Datadog agent, Fluentd log collector | Separate process/container handles cross-cutting concerns |
| 48 | Ambassador | Azure Ambassador pattern, connection proxy | Proxy in same pod handles retries, circuit breaking, monitoring for outbound calls |
| 49 | Anti-Corruption Layer | Legacy banking system integration | Translation layer between your clean domain and messy external API |
| 50 | Outbox Pattern | Debezium CDC, transactional outbox | Write event to outbox table in same DB transaction; separate process publishes |
| 51 | Inbox Pattern | Idempotent consumer with message_id dedup table | Store processed message IDs; skip duplicates; enables exactly-once semantics |
| 52 | Backend for Frontend | Netflix (mobile/TV/web each have own BFF) | Tailored aggregation API per client; avoids over/under-fetching |

### Concurrency Patterns

| # | Pattern | Real-World Example | Language/Framework Example |
|---|---------|-------------------|---------------------------|
| 53 | Producer-Consumer | Kafka (producers → topic → consumers) | `BlockingQueue` in Java; `asyncio.Queue` in Python; Go channels |
| 54 | Read-Write Lock | Database concurrent access, in-memory cache | `ReadWriteLock` in Java; `sync.RWMutex` in Go |
| 55 | Thread Pool | Web server request handling (Tomcat, Node.js worker_threads) | `ExecutorService` in Java; `concurrent.futures` in Python |
| 56 | Future/Promise | JS `Promise.all()`, Java `CompletableFuture` | `async/await` in JS/Python; `Future` in Rust/Java |
| 57 | Actor Model | Akka (Scala/Java), Erlang/OTP, Orleans (.NET) | Each actor has mailbox; processes one message at a time; no shared state |
| 58 | Monitor | Java `synchronized`, Python `threading.Condition` | Mutex + condition variable; `wait()` / `notify()` |
| 59 | Active Object | Android `HandlerThread`, actor-like in OOP | Decouple method invocation from execution via message queue |
| 60 | Half-Sync/Half-Async | Node.js (async I/O + sync JS), Nginx | Async layer handles I/O; sync layer handles business logic |

### Functional & Modern Patterns

| # | Pattern | Real-World Example | Code Sketch |
|---|---------|-------------------|-------------|
| 61 | Monad / Railway | Rust `Result<T,E>`, Haskell Maybe, fp-ts Either | `fetchUser().andThen(validateAge).andThen(createAccount).mapErr(handleError)` |
| 62 | Lens | Ramda.js lenses, Immer produce | `const nameLens = lens(prop('name'), assoc('name')); view(nameLens, user); set(nameLens, 'Bob', user);` |
| 63 | Higher-Order Function | Array.map/filter/reduce, Express middleware factories | `const withRetry = (fn, n) => async (...args) => { for(let i=0; i<n; i++) try { return await fn(...args) } catch(e) {...} }` |
| 64 | Currying & Partial Application | Lodash _.curry, React event handlers | `const add = a => b => a + b; const add5 = add(5); add5(3); // 8` |
| 65 | Memoization | React.memo, useMemo, reselect selectors | `const memo = fn => { const cache = new Map(); return (...args) => { const key = JSON.stringify(args); ... } }` |
| 66 | Immutable Object | Immer, Immutable.js, Redux reducers | `const next = { ...state, users: [...state.users, newUser] }` — never mutate |

### Anti-Patterns

| # | Anti-Pattern | Symptoms | Fix |
|---|-------------|----------|-----|
| 67 | God Object | 2000+ line class, everything depends on it | Extract classes by responsibility (SRP) |
| 68 | Singleton Abuse | Global state everywhere, untestable code | Dependency injection, pass dependencies explicitly |
| 69 | Circular Dependencies | A imports B imports A, initialization errors | Dependency inversion, extract shared interface |
| 70 | Premature Optimization | Complex caching/pooling before measuring bottleneck | Profile first (Chrome DevTools, flamegraph), then optimize |
| 71 | Golden Hammer | "We use Redux for everything" | Right tool for the job; local state is fine for local concerns |
| 72 | Leaky Abstraction | ORM generates bad SQL, HTTP details leak into business logic | Clean interface boundary, integration tests at boundary |
| 73 | Spaghetti Code | 500-line functions, deeply nested if/else | Extract functions, use early returns, state machines |
| 74 | Lava Flow | Dead code nobody removes because "it might break something" | Good test coverage → confident deletion |

---

## 4. Front End System Design (with Real Product Examples)

### Rendering & Performance

| # | Topic | Real Products Using This |
|---|-------|------------------------|
| 1 | CSR | Gmail, Figma, Spotify Web, most SPAs |
| 2 | SSR | Airbnb (Next.js), Walmart (improved TTI 50%), Netflix landing page |
| 3 | SSG | Vercel docs, GitHub Pages, marketing sites (Gatsby) |
| 4 | Partial Hydration & Islands | Astro (docs sites), Fresh (Deno), eBay (Marko) |
| 5 | Virtual DOM & Reconciliation | React (fiber), Vue (patch), Inferno (fastest vdom) |
| 6 | Performance Budgets | Walmart (every 1s load time = 2% conversion), Pinterest (40% reduction = 15% sign-up increase) |
| 7 | Critical Rendering Path | Google Search (minimal critical CSS), AMP pages |
| 8 | Core Web Vitals | Google Search ranking factor; Chrome UX Report; tools: Lighthouse, WebPageTest |
| 9 | Image Optimization | Netflix (AVIF adoption), Shopify (automatic responsive images), Cloudinary/imgix |
| 10 | JavaScript Performance | Facebook (code splitting reduced bundle 30%), Airbnb (web worker for search) |
| 11 | Memory Management | Gmail (long-lived app, careful DOM cleanup), Google Maps (tile recycling) |
| 12 | Animation Performance | Stripe homepage (GPU-composited animations), Linear app (60fps transitions) |
| 13 | Font Optimization | Google Fonts (swap default), GitHub (system fonts = 0 font requests) |
| 14 | Resource Loading | Twitter (preconnect to API), Next.js (automatic prefetch on viewport) |
| 15 | Third-Party Scripts | NY Times (30+ trackers managed via GTM), PartyTown (off-main-thread scripts) |

### State Management

| # | Topic | Real Products Using This |
|---|-------|------------------------|
| 16 | Client State Patterns | React Context (small apps), Zustand (Bear app, simple global) |
| 17 | Server State Management | TanStack Query (Vercel dashboard), SWR (Next.js apps), RTK Query (large Redux apps) |
| 18 | Flux/Redux | Facebook (original Flux), Instagram web (Redux), Notion (Redux) |
| 19 | Atomic State | Recoil (Facebook experimental), Jotai (Hacker News clone), Signals (Angular 17+) |
| 20 | Proxy-Based State | MobX (Mendix), Valtio (small apps), Vue 3 reactivity system |
| 21 | URL as State | Google Search (all query params in URL), Algolia InstantSearch, Notion (page state in URL) |
| 22 | Form State | React Hook Form (performant forms), Formik (Airbnb), Zod (validation) |
| 23 | Real-Time State Sync | Figma (CRDT-based), Google Docs (OT), Linear (real-time sync), Liveblocks |
| 24 | State Machines | XState (Stately.ai visual editor), Uber (ride state machine), Stripe (payment flow) |
| 25 | Undo/Redo | Figma (command pattern), VS Code, Google Docs, Notion |

### Architecture & Patterns

| # | Topic | Real Products Using This |
|---|-------|------------------------|
| 26 | Component Architecture | Radix UI (headless), Chakra UI (compound components), shadcn/ui (copy-paste) |
| 27 | Micro-Frontends | IKEA (module federation), Spotify (iframes → module federation), Amazon (teams own pages) |
| 28 | Design System Architecture | Shopify Polaris, Adobe Spectrum, GitHub Primer, IBM Carbon |
| 29 | Monorepo Strategies | Google (monorepo), Vercel (Turborepo), Nx (Nrwl) |
| 30 | Plugin / Extension Systems | VS Code extensions, Figma plugins, Chrome extensions, Obsidian plugins |
| 31 | Islands Architecture | Astro (docs.astro.build), Deno Fresh, eBay Marko |
| 32 | Module System Design | Webpack 5 Module Federation, Vite dynamic imports, Next.js barrel file optimization |
| 33 | Dependency Injection in Frontend | Angular (built-in DI), InversifyJS, NestJS (server-side) |
| 34 | Event-Driven Frontend | CustomEvents in web components, EventEmitter in Electron, RxJS in Angular |

### Data & Communication

| # | Topic | Real Products Using This |
|---|-------|------------------------|
| 35 | REST API Client | Axios (most popular), ky (modern fetch wrapper), Stripe.js (API client) |
| 36 | GraphQL Client | Apollo Client (Airbnb, GitHub), Relay (Facebook), urql (Formidable) |
| 37 | Client Caching | Workbox (Google PWA toolkit), TanStack Query cache, Apollo normalized cache |
| 38 | Offline-First | Google Docs (offline editing), Notion (offline mode), Linear (offline-first PWA) |
| 39 | Real-Time Communication | Slack (WebSocket), Discord (WebSocket + WebRTC), Figma (WebSocket multiplayer) |
| 40 | Pagination & Virtualization | Twitter feed (virtualized), VS Code file explorer (virtual list), react-window (Airbnb) |
| 41 | Data Fetching Patterns | Next.js (parallel data fetching), Remix (loader pattern), React Suspense |
| 42 | File Upload | Dropzone.js, tus.io (resumable), Uppy (Transloadit), Filepond |
| 43 | Web Storage | localStorage (simple prefs), IndexedDB (Notion offline), BroadcastChannel (multi-tab sync) |

### Security

| # | Topic | Real Incidents/Examples |
|---|-------|------------------------|
| 44 | XSS Prevention | MySpace Samy worm (2005), British Airways (Magecart), React auto-escaping |
| 45 | CSRF Protection | Django CSRF middleware, SameSite=Lax (Chrome default), Stripe double-submit |
| 46 | Authentication Flows | Auth0 PKCE flow, Clerk.dev, NextAuth.js, Supabase Auth |
| 47 | Authorization in UI | LaunchDarkly (feature flags), Casl.js (RBAC), Next.js middleware (route protection) |
| 48 | Iframe Security | Stripe Elements (isolated payment iframe), CodeSandbox (sandboxed preview) |
| 49 | Supply Chain Security | event-stream incident (2018), ua-parser-js hijack (2021), npm audit, Socket.dev |
| 50 | Secure Headers | SecurityHeaders.com, Helmet.js (Express), Next.js security headers config |

### Testing & Quality

| # | Topic | Tools & Examples |
|---|-------|-----------------|
| 51 | Testing Strategy | Testing Trophy (Kent C. Dodds), Shopify (heavy integration), Stripe (heavy E2E) |
| 52 | Component Testing | React Testing Library, Storybook interaction tests, Vue Test Utils |
| 53 | Integration Testing | MSW (Mock Service Worker), Nock, Supertest, Cypress component testing |
| 54 | E2E Testing | Playwright (Microsoft), Cypress (Cypress.io), Puppeteer (Google) |
| 55 | Performance Testing | Lighthouse CI (automated budgets), Calibre, SpeedCurve, bundlesize |
| 56 | Error Handling | Sentry (error tracking), LogRocket (session replay), React Error Boundaries |

### Infrastructure & Tooling

| # | Topic | Real Products/Tools |
|---|-------|-------------------|
| 57 | Build Systems | Vite (Evan You), Webpack 5 (Vercel), Turbopack (Next.js 14), esbuild (Go-based) |
| 58 | CI/CD for Frontend | Vercel (preview deploys), Netlify, Chromatic (Storybook visual testing) |
| 59 | Feature Flags | LaunchDarkly, Split.io, Unleash, Statsig, GrowthBook |
| 60 | Internationalization | FormatJS/react-intl (Airbnb), next-intl, i18next, Crowdin (translation mgmt) |
| 61 | Logging & Observability | Datadog RUM, LogRocket, FullStory, Sentry Performance, OpenTelemetry web |
| 62 | Edge Deployment | Vercel Edge Functions, Cloudflare Workers, Deno Deploy, Fastly Compute |
| 63 | Asset Pipeline | Vite asset handling, Next.js Image component, Cloudinary (transforms) |

### Accessibility

| # | Topic | Examples & Tools |
|---|-------|-----------------|
| 64 | Accessibility Architecture | WAI-ARIA authoring practices, React Aria (Adobe), Radix UI (accessible primitives) |
| 65 | Inclusive Design | Apple (VoiceOver integration), GOV.UK (gold standard a11y), prefers-reduced-motion in Linear |
| 66 | Screen Reader Compatibility | NVDA (free), VoiceOver (Mac), JAWS (enterprise), aria-live for dynamic content |
| 67 | Testing Accessibility | axe-core (Deque), Pa11y, Lighthouse a11y audit, Storybook a11y addon |

### Advanced Topics

| # | Topic | Real Products Using This |
|---|-------|------------------------|
| 68 | Web Workers | Figma (heavy computation off-main), Google Sheets (calculation worker), Partytown |
| 69 | WebAssembly | Figma (C++ → Wasm), AutoCAD Web, Google Earth, Photoshop Web |
| 70 | Canvas & WebGL | Figma (WebGL), Google Maps (WebGL tiles), Three.js (3D web), Excalidraw (canvas) |
| 71 | PWA Architecture | Twitter Lite (PWA, 65% increase in pages/session), Starbucks, Pinterest |
| 72 | Streaming & Partial Rendering | Next.js 13+ (React Server Components), Remix (streaming), Shopify Hydrogen |
| 73 | Signals & Fine-Grained Reactivity | Solid.js, Angular 17+ Signals, Preact Signals, Svelte 5 runes |
| 74 | Compiler-Based Frameworks | Svelte (compile-time), Qwik (resumability), Million.js (virtual DOM compiler) |

### Classic FE System Design Problems

| # | Problem | Key Decisions to Discuss |
|---|---------|------------------------|
| 75 | Design Google Search Frontend | Debounce (150-300ms), autocomplete cache (LRU), keyboard nav, accessibility, instant rendering |
| 76 | Design Facebook News Feed | Virtualized list (only render visible + buffer), skeleton loading, optimistic likes, infinite scroll with IntersectionObserver |
| 77 | Design Google Docs | CRDT vs OT (Google chose OT), cursor awareness via presence channel, contenteditable vs custom text engine |
| 78 | Design Gmail | Conversation threading (in-memory graph), offline (IndexedDB + service worker), search (server-side + local cache) |
| 79 | Design Instagram Stories | Preload next story (1 ahead), gesture detection (touch events), video (HLS adaptive), progress bar (CSS animation) |
| 80 | Design Figma | WebGL renderer + C++ Wasm for computation, multiplayer (WebSocket + CRDT), plugin sandbox (iframe + postMessage) |
| 81 | Design E-Commerce Product Page | SSR/SSG for SEO, image zoom (high-res lazy load), reviews (pagination), add-to-cart (optimistic + queue) |
| 82 | Design Chat App (Frontend) | Message ordering (server sequence ID), typing indicator (debounced WebSocket events), file upload (chunked + preview) |
| 83 | Design Real-Time Dashboard | WebSocket for data stream, chart library (D3/Chart.js), time window selector, responsive grid layout |
| 84 | Design Component Library | Compound component pattern, CSS-in-JS vs CSS variables for theming, tree-shakeable exports, Storybook docs |
| 85 | Design Spreadsheet | Canvas-based cell rendering (DOM too slow for 1M cells), formula parser (recursive descent), cell dependency graph |
| 86 | Design Video Player | Custom controls over HTML5 video, adaptive bitrate (dash.js/hls.js), keyboard a11y, PiP API |
| 87 | Design Calendar App | CSS Grid for month/week/day views, timezone (Intl.DateTimeFormat), recurring events (RRule), drag-to-resize |
| 88 | Design Kanban Board | react-beautiful-dnd or dnd-kit, optimistic reorder, WebSocket sync, accessibility (keyboard DnD) |
| 89 | Design Image Editor | Canvas 2D context, layers (offscreen canvases), undo (command stack), export (canvas.toBlob) |
| 90 | Design Autocomplete | Debounce + cache (Map<query, results>), keyboard navigation, ARIA combobox role, recent searches (localStorage) |
| 91 | Design Infinite Scroll | IntersectionObserver trigger, virtualization (react-window), scroll restoration on back-nav, error retry |
| 92 | Design Form Builder | Schema-driven rendering, conditional logic (dependency graph), validation (Zod/Yup), preview mode |
| 93 | Design Notification System | Toast queue (max 3 visible), notification center (dropdown), permission API, service worker push |
| 94 | Design File Manager | Tree structure (recursive component), multi-select (shift+click range), context menu (Portal), breadcrumb navigation |
| 95 | Design Map Application | Tile-based rendering (Leaflet/Mapbox), marker clustering (for 1000s of markers), viewport-based data fetching |

---

## 5. AI Proficiency (with Tools & Product Examples)

### Foundations & Model Understanding

| # | Topic | Tools & Examples |
|---|-------|-----------------|
| 1 | Transformer Architecture | Original "Attention Is All You Need" paper; Hugging Face Transformers library; Andrej Karpathy's minGPT |
| 2 | LLM Training Pipeline | Llama 2 training paper; Chinchilla scaling laws; The Pile (training dataset) |
| 3 | Tokenization | OpenAI tiktoken; SentencePiece (Google); Hugging Face tokenizers (Rust); cl100k_base (GPT-4 tokenizer) |
| 4 | Context Windows | Claude (200K), GPT-4 (128K), Gemini 1.5 (1M); ALiBi (BLOOM), RoPE (Llama), sliding window (Mistral) |
| 5 | Model Sizes & Trade-offs | GPT-4 (~1.8T params), Llama 3 70B, Mistral 7B, Phi-3 Mini (3.8B) — cost vs quality vs speed |
| 6 | Model Families & Selection | Claude 4 (Opus/Sonnet/Haiku), GPT-4o, Gemini 2.0, Llama 3.1, Mistral Large, Cohere Command R+ |
| 7 | Embeddings | OpenAI text-embedding-3-large, Cohere embed-v3, BGE (BAAI), E5 (Microsoft), Voyage AI |
| 8 | Multimodal Models | GPT-4o (text+image+audio), Claude (vision), Gemini (native multimodal), LLaVA (open source) |
| 9 | Small Language Models | Phi-3 (Microsoft), Gemma 2B (Google), Mistral 7B, Qwen 2.5, on-device via CoreML/ONNX |
| 10 | Open Source vs Proprietary | Llama 3 (Meta, permissive), Mistral (Apache), vs Claude/GPT-4 (API-only); vLLM/TGI for self-hosting |

### Prompt Engineering

| # | Topic | Tools & Examples |
|---|-------|-----------------|
| 11 | Prompt Design Fundamentals | Anthropic prompt engineering guide; OpenAI best practices; Claude system prompt conventions |
| 12 | Few-Shot & In-Context Learning | GPT-3 paper (few-shot emergence); KATE (kNN-Augmented); choosing diverse examples |
| 13 | Chain-of-Thought (CoT) | "Let's think step by step" (Kojima et al.); Self-Consistency (Wang et al.); Claude extended thinking |
| 14 | Tree of Thought | ToT paper (Yao et al.); used in complex reasoning, game playing, creative writing |
| 15 | Structured Output | Anthropic tool use; OpenAI JSON mode; Instructor library; Outlines (constrained generation) |
| 16 | Prompt Chaining | LangChain chains; Anthropic prompt chains; multi-step document analysis |
| 17 | System Prompt Design | Anthropic's Claude system prompt guide; OpenAI's GPTs configuration; Cursor/Copilot system prompts |
| 18 | Prompt Injection Defense | OWASP LLM Top 10; Simon Willison's research; input/output guardrails; delimiter strategies |
| 19 | Prompt Optimization | DSPy (Stanford); PromptFoo (testing); Humanloop (versioning); OPRO (LLM-based optimization) |
| 20 | Meta-Prompting | APE (Automatic Prompt Engineer); self-refine; prompt generation agents |

### RAG (Retrieval-Augmented Generation)

| # | Topic | Tools & Examples |
|---|-------|-----------------|
| 21 | RAG Architecture Overview | LlamaIndex, LangChain, Haystack; Perplexity AI (production RAG); ChatGPT with browsing |
| 22 | Document Ingestion | Unstructured.io, LlamaParse, Apache Tika; PyMuPDF, python-docx; Docling (IBM) |
| 23 | Chunking Strategies | LangChain RecursiveCharacterTextSplitter; semantic chunking (embedding-based); LlamaIndex node parsers |
| 24 | Embedding Models | OpenAI text-embedding-3-small/large; Cohere embed-v3; BGE-M3 (multilingual); MTEB benchmark |
| 25 | Vector Databases | Pinecone (managed), Weaviate (open), pgvector (PostgreSQL extension), Chroma (local dev), Qdrant (Rust) |
| 26 | Hybrid Search | Elasticsearch (BM25 + vector), Weaviate hybrid search, reciprocal rank fusion, Cohere rerank |
| 27 | Reranking | Cohere Rerank, cross-encoders (sentence-transformers), ColBERT, FlashRank |
| 28 | Context Assembly | LlamaIndex response synthesizer; LangChain stuff/map-reduce/refine chains; citation with source indices |
| 29 | Query Transformation | HyDE (hypothetical doc embeddings), multi-query (LangChain), sub-question decomposition |
| 30 | Multi-Index RAG | LlamaIndex multi-index querying; metadata filtering; router-based index selection |
| 31 | Conversational RAG | LangChain ConversationalRetrievalChain; history-aware retriever; standalone question reformulation |
| 32 | RAG Evaluation | RAGAS (framework), DeepEval, LlamaIndex evaluation module; context relevance, faithfulness, answer relevance |
| 33 | Advanced RAG Patterns | Self-RAG (Asai et al.), CRAG (Corrective RAG), RAPTOR (tree summarization), GraphRAG (Microsoft) |
| 34 | RAG Failure Modes | Lost-in-the-middle (Liu et al.); irrelevant retrieval → hallucination; chunk boundary splitting entities |

### AI Agents

| # | Topic | Tools & Examples |
|---|-------|-----------------|
| 35 | Agent Architecture | LangChain agents, CrewAI, AutoGen (Microsoft), Claude computer use, Devin (Cognition) |
| 36 | Tool/Function Calling | Claude tool use, OpenAI function calling, Gemini function declarations; Composio (tool integration) |
| 37 | Agent Planning | AutoGPT planning, BabyAGI task decomposition, Plan-and-Solve prompting paper |
| 38 | Agent Memory | Mem0 (long-term memory), LangChain memory types, Zep (session memory), MemGPT (virtual context) |
| 39 | Multi-Agent Systems | CrewAI (role-based), AutoGen (conversation agents), LangGraph, MetaGPT (software team simulation) |
| 40 | Agent Orchestration | LangGraph (stateful graphs), Temporal (durable workflows), Prefect, AWS Step Functions |
| 41 | Code Generation Agents | GitHub Copilot, Cursor, Claude Code, Devin, Aider, SWE-Agent (Princeton) |
| 42 | Browser/Computer Use | Claude computer use, Playwright MCP, Browser Use (open source), WebArena benchmark |
| 43 | Agent Guardrails | Guardrails AI, NeMo Guardrails (NVIDIA), Rebuff (prompt injection), LLM Guard |
| 44 | Agent Evaluation | SWE-bench (coding), WebArena (browser), AgentBench, GAIA benchmark, HumanEval |
| 45 | Agent Error Recovery | LangGraph conditional edges, retry with different tools, human escalation, self-reflection |
| 46 | Autonomous vs Assistive | Claude Code (assistive), Devin (autonomous), Cursor (copilot mode vs agent mode) |

### Fine-Tuning & Training

| # | Topic | Tools & Examples |
|---|-------|-----------------|
| 47 | When to Fine-Tune | Anthropic's guidance (prompting first); OpenAI fine-tuning; cost comparison calculator |
| 48 | Fine-Tuning Approaches | OpenAI fine-tuning API, Hugging Face PEFT (LoRA/QLoRA), Axolotl, Unsloth (fast LoRA) |
| 49 | Training Data Preparation | Argilla (annotation), Label Studio, Prodigy (Explosion); JSONL format; quality > quantity |
| 50 | RLHF & Alignment | Anthropic's RLHF process, OpenAI's InstructGPT paper, DPO (Rafailov et al.), TRL library |
| 51 | Distillation | OpenAI distillation API; DistilBERT (Hugging Face); Alpaca (distilled from GPT-3.5); Orca papers |
| 52 | Continued Pre-Training | Domain-adaptive pretraining (Gururangan et al.); BloombergGPT; BioMedLM; CodeLlama |
| 53 | Synthetic Data | Alpaca (GPT-3.5 generated), Evol-Instruct (WizardLM), self-instruct, Magpie (alignment data) |
| 54 | Evaluation of Fine-Tuned Models | lm-evaluation-harness (EleutherAI), OpenAI Evals, custom benchmark suites, A/B testing in production |

### ML System Design

| # | Topic | Tools & Examples |
|---|-------|-----------------|
| 55 | End-to-End ML Pipeline | Kubeflow, MLflow, Vertex AI (Google), SageMaker (AWS), Databricks |
| 56 | Feature Stores | Feast (open source), Tecton (managed), Hopsworks; online vs offline serving |
| 57 | Model Training Infrastructure | A100/H100 clusters, DeepSpeed, FSDP (PyTorch), Ray Train, distributed training |
| 58 | Model Serving | TorchServe, TensorRT, vLLM, TGI (Hugging Face), Triton (NVIDIA), BentoML |
| 59 | A/B Testing for ML | Statsig, Optimizely, LaunchDarkly; interleaving for search; guardrail metrics |
| 60 | Model Monitoring | Evidently AI, WhyLabs, Arize AI, Fiddler; data drift detection; performance dashboards |
| 61 | MLOps & CI/CD | MLflow (experiment tracking), DVC (data versioning), CML (CI for ML), Weights & Biases |
| 62 | Recommendation Systems | Netflix (matrix factorization + DL), YouTube (two-tower), Spotify (collaborative filtering), TikTok (real-time) |
| 63 | Search & Ranking | Google (BERT in search), Airbnb (learning to rank), LinkedIn (personalized feed), Elastic Learned Sparse |
| 64 | Classification & NLP | Hugging Face models, spaCy, BERT/RoBERTa for classification, Named Entity Recognition |
| 65 | Computer Vision | YOLO (real-time detection), SAM (Meta segmentation), OCR (Tesseract, PaddleOCR), CLIP |
| 66 | Fraud Detection | Stripe Radar (ML fraud), PayPal (real-time scoring), feature engineering (velocity, device fingerprint) |

### Evaluation & Safety

| # | Topic | Tools & Examples |
|---|-------|-----------------|
| 67 | LLM Evaluation Frameworks | MMLU, HellaSwag, HumanEval, GPQA, MATH; lm-evaluation-harness; Chatbot Arena (LMSYS) |
| 68 | LLM-as-Judge | MT-Bench (pairwise), AlpacaEval, Claude as evaluator, G-Eval paper |
| 69 | Human Evaluation | Scale AI (data labeling), Surge AI, Amazon MTurk; annotation guidelines; inter-rater agreement (Cohen's kappa) |
| 70 | Hallucination Detection | FActScore, SelfCheckGPT, HHEM (Vectara), retrieval-grounded generation, citation forcing |
| 71 | Red Teaming | HarmBench, Anthropic's red team, Microsoft's PyRIT, Haize Labs, Garak (LLM vulnerability scanner) |
| 72 | Safety & Content Filtering | OpenAI Moderation API, Perspective API (Google), LlamaGuard (Meta), content policy engines |
| 73 | Bias & Fairness | BBQ benchmark, WinoBias, BOLD (bias in open-ended LM generation), fairness metrics |
| 74 | Responsible AI | Model cards (Hugging Face), Google's AI Principles, EU AI Act compliance, impact assessments |

### Production AI Systems

| # | Topic | Tools & Examples |
|---|-------|-----------------|
| 75 | AI Application Architecture | Vercel AI SDK, LangServe, FastAPI + Claude, Next.js + AI SDK; typical latency budget (2-5s total) |
| 76 | Scaling LLM Inference | vLLM (PagedAttention), TGI, NVIDIA TensorRT-LLM, quantization (GPTQ, AWQ, GGML/GGUF via llama.cpp) |
| 77 | Caching for AI | Anthropic prompt caching (prefix matching), GPTCache, Redis semantic cache, LangChain caching |
| 78 | Streaming & UX | Vercel AI SDK (streaming React), SSE (Server-Sent Events), token-by-token rendering, ChatGPT UX |
| 79 | Cost Optimization | Anthropic Haiku for classification + Opus for generation; semantic caching (50-70% hit rate); batch API (50% off) |
| 80 | Multi-Model Architecture | OpenRouter (model routing), Martian (auto-routing), cheap→expensive cascade, ensemble for critical tasks |
| 81 | AI Gateway | Portkey AI, Helicone, LiteLLM (proxy), custom gateway with fallback/retry/rate-limiting |
| 82 | Observability for AI | Langfuse, LangSmith, Braintrust, Helicone; token tracking, latency percentiles, quality scores |
| 83 | Compliance & Privacy | Microsoft Presidio (PII), AWS Comprehend (PII detection), DLP policies, data residency (EU models) |
| 84 | Human-in-the-Loop | Labelbox, Scale AI; confidence thresholds → escalation; active learning (uncertainty sampling) |
| 85 | Multi-Modal Pipelines | GPT-4o (native multi-modal), document processing (Textract + LLM), Whisper + LLM (voice) |
| 86 | Batch Processing | Anthropic Message Batches API (50% off), OpenAI Batch API, offline processing for analytics |
| 87 | AI Feature Flags | LaunchDarkly (A/B prompt versions), Statsig, custom: model_version + prompt_version in config |

### Emerging Topics

| # | Topic | Tools & Examples |
|---|-------|-----------------|
| 88 | MCP (Model Context Protocol) | Anthropic MCP spec; Claude Code MCP servers; Cursor MCP; community servers (GitHub, Slack, DB) |
| 89 | Structured Generation | Outlines (dottxt), Guidance (Microsoft), Instructor (Python), JSON mode (OpenAI/Anthropic) |
| 90 | Long-Context Strategies | Claude 200K (full repo in context), Gemini 1M, map-reduce summarization, needle-in-haystack tests |
| 91 | AI Coding Assistants | GitHub Copilot, Cursor, Claude Code, Codeium, Tabnine; context gathering strategies |
| 92 | Voice & Conversational AI | GPT-4o realtime API, ElevenLabs, Deepgram, Play.ht; Voice agents (Bland AI, Retell) |
| 93 | AI in Edge/Mobile | CoreML (Apple), MediaPipe (Google), ONNX Runtime, TFLite; Phi-3 on-device |
| 94 | Synthetic Data & Data Flywheel | Anthropic's RLAIF, self-play data, constitutional AI training; production → fine-tuning loop |
| 95 | AI Orchestration Frameworks | LangChain/LangGraph, LlamaIndex, Semantic Kernel (Microsoft), Haystack (deepset), DSPy (Stanford) |

### Classic AI System Design Problems

| # | Problem | Reference Implementation / Company |
|---|---------|-----------------------------------|
| 96 | Customer Support Bot | Intercom Fin (RAG-based), Zendesk AI, Klarna (resolved 2/3 of chats); multi-turn + escalation |
| 97 | Code Review Agent | CodeRabbit, GitHub Copilot PR review, Graphite AI; diff understanding + suggestion quality |
| 98 | Document Q&A System | Anthropic Claude + PDF, ChatGPT with file upload, Glean (enterprise search); citation accuracy |
| 99 | Content Moderation | YouTube (ML + human review queue), OpenAI Moderation, Meta's AI moderation (99% auto) |
| 100 | Recommendation with LLMs | Amazon (hybrid traditional + LLM), Netflix (LLM for diversity), Spotify DJ (LLM narration) |
| 101 | AI Search Engine | Perplexity AI, You.com, Bing Chat, Google AI Overviews; query → retrieve → rank → generate |
| 102 | Multi-Agent Orchestrator | CrewAI, AutoGen task solving, LangGraph supervisor pattern; cost management + error recovery |
| 103 | AI Analytics Dashboard | Julius AI, ChatGPT Advanced Data Analysis, Hex AI; NL-to-SQL + chart generation |
| 104 | Real-Time Translation | Google Translate (NLLB), DeepL, Meta SeamlessM4T; streaming + low latency |
| 105 | AI Writing Assistant | Jasper, Copy.ai, Notion AI, Grammarly; style matching + context awareness |
| 106 | Knowledge Graph Builder | Google Knowledge Graph, Diffbot, Microsoft Academic; entity extraction + dedup |
| 107 | Medical Diagnosis Support | PathAI, Paige.ai, Google DeepMind Health; safety-critical + explainability |
| 108 | Personalized Learning | Khan Academy Khanmigo, Duolingo (GPT-4 powered); knowledge modeling + difficulty adaptation |
| 109 | Autonomous Testing Agent | Meticulous.ai, QA Wolf, Testim; test generation + flaky detection |
| 110 | Data Extraction Pipeline | Docugami, Reducto, AnyParser; schema mapping + validation + human review |

---

## Summary

| Domain | Topic Count |
|--------|-------------|
| System Design | 100 |
| DSA | 136 |
| Design Patterns | 74 |
| FE System Design | 95 |
| AI Proficiency | 110 |
| **Total** | **515** |
