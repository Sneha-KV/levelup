import { Topic } from '@/types/domain'

export const messageQueues: Topic = {
  slug: 'message-queues',
  name: 'Message Queues',
  description: 'Decouple services with asynchronous messaging for reliability and scalability',
  domainSlug: 'system-design',
  category: 'core-fundamentals',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['load-balancing'],
  relatedTopics: ['database-sharding', 'cap-theorem'],
  tags: ['distributed-systems', 'async', 'reliability', 'scalability'],
  learn: {
    sections: [
      {
        id: 'what-are-mqs',
        title: 'What are Message Queues?',
        type: 'text',
        content: {
          body: 'A message queue is a form of asynchronous service-to-service communication. Messages are stored in the queue until the receiving service (consumer) is ready to process them. This decouples producers from consumers, enabling independent scaling and fault tolerance.',
          keyPoints: [
            'Producers enqueue messages without knowing who will consume them or when',
            'Consumers process messages at their own pace — no tight coupling to producer speed',
            'Messages persist in the queue, surviving transient consumer failures',
            'Enables temporal decoupling — producer and consumer don\'t need to be online simultaneously',
          ],
          realWorld: 'Amazon SQS processes billions of messages per day. Uber uses Kafka to coordinate ride matching, pricing, and dispatch across thousands of microservices.',
        },
      },
      {
        id: 'messaging-models',
        title: 'Pub/Sub vs Point-to-Point',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Point-to-Point (Queue)',
              description: 'Each message is consumed by exactly one consumer. Once processed and acknowledged, the message is removed from the queue.',
              pros: ['Simple work distribution', 'Natural load balancing across consumers', 'Guaranteed single processing (with proper acks)'],
              cons: ['Only one consumer per message', 'No fan-out capability without duplication'],
              bestFor: 'Task distribution, job processing, order fulfillment — where each item needs exactly one handler',
            },
            {
              name: 'Pub/Sub (Topic)',
              description: 'Messages are published to a topic and delivered to ALL subscribers. Each subscriber gets its own copy of every message.',
              pros: ['Fan-out to multiple services', 'Loose coupling — publishers don\'t know subscribers', 'Easy to add new consumers without changing producer'],
              cons: ['More complex delivery guarantees', 'Higher resource usage (message duplication)', 'Ordering harder to guarantee across subscribers'],
              bestFor: 'Event broadcasting, notifications, analytics pipelines — where multiple services react to the same event',
            },
            {
              name: 'Consumer Groups (Hybrid)',
              description: 'A topic is partitioned, and consumers within a group share partitions. Different groups each get all messages (pub/sub), but within a group messages are distributed (point-to-point).',
              pros: ['Combines fan-out with parallel processing', 'Scalable consumption within a group', 'Supports both broadcast and load-balanced patterns'],
              cons: ['Partition assignment complexity', 'Rebalancing during scaling', 'Ordering only guaranteed per partition'],
              bestFor: 'Kafka-style streaming where multiple teams consume the same data but each team parallelizes internally',
            },
          ],
        },
      },
      {
        id: 'delivery-semantics',
        title: 'Delivery Guarantees',
        type: 'text',
        content: {
          body: 'Message delivery semantics define how many times a message will be delivered. The choice profoundly affects system design, performance, and correctness.',
          keyPoints: [
            'At-most-once: Fire and forget. Message may be lost but never duplicated. Fastest but least reliable.',
            'At-least-once: Message is redelivered until acknowledged. May produce duplicates — consumers must be idempotent.',
            'Exactly-once: Each message processed exactly once. Requires distributed transactions or idempotency + deduplication. Most expensive.',
            'Most production systems use at-least-once with idempotent consumers — simpler than exactly-once with nearly the same outcome.',
          ],
          realWorld: 'Kafka provides exactly-once semantics via idempotent producers + transactional consumers (introduced in 0.11). SQS provides at-least-once by default; FIFO queues provide exactly-once via message deduplication IDs.',
        },
      },
      {
        id: 'dlq-backpressure',
        title: 'Dead Letter Queues & Backpressure',
        type: 'text',
        content: {
          body: 'Production messaging systems need mechanisms to handle failures and prevent overload. Dead letter queues capture poison messages, and backpressure protects consumers from being overwhelmed.',
          keyPoints: [
            'Dead Letter Queue (DLQ): After N failed processing attempts, move the message to a separate queue for inspection',
            'DLQs prevent poison messages from blocking the entire queue indefinitely',
            'Backpressure: When consumers are overwhelmed, signal producers to slow down (TCP-style flow control)',
            'Strategies: consumer pull (Kafka), credit-based flow (RabbitMQ), visibility timeout (SQS)',
          ],
          realWorld: 'Stripe uses DLQs extensively — if a webhook delivery fails 3 times, it enters a DLQ for manual investigation. Kafka consumer lag is a key backpressure indicator monitored at LinkedIn.',
        },
      },
      {
        id: 'real-world-systems',
        title: 'Real-World Message Queue Systems',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Apache Kafka',
              description: 'Distributed log-based streaming platform. Messages are persisted to disk in ordered, immutable partitions. Consumers track their own offset.',
              pros: ['Extremely high throughput (millions msg/sec)', 'Persistent replay — consumers can rewind', 'Strong ordering within partitions', 'Horizontal scaling via partitions'],
              cons: ['Operational complexity (ZooKeeper/KRaft)', 'Not ideal for single-message routing', 'Higher latency than in-memory brokers'],
              bestFor: 'Event streaming, log aggregation, real-time analytics pipelines at massive scale',
            },
            {
              name: 'RabbitMQ',
              description: 'Traditional AMQP message broker with rich routing (exchanges, bindings). Messages are push-delivered to consumers.',
              pros: ['Flexible routing (direct, topic, fanout, headers exchanges)', 'Low latency for small messages', 'Mature protocol (AMQP) with wide language support', 'Built-in DLQ and TTL'],
              cons: ['Lower throughput than Kafka', 'Messages deleted after consumption (no replay)', 'Single-node bottleneck without clustering'],
              bestFor: 'Complex routing requirements, RPC patterns, moderate-scale task queues',
            },
            {
              name: 'Amazon SQS',
              description: 'Fully managed queue service. Standard queues offer best-effort ordering with at-least-once delivery. FIFO queues guarantee ordering and exactly-once.',
              pros: ['Zero operational overhead (fully managed)', 'Virtually unlimited throughput (standard)', 'Pay-per-message pricing', 'Native DLQ support'],
              cons: ['Limited to AWS ecosystem', 'No consumer groups or complex routing', '256KB message size limit', 'FIFO limited to 3000 msg/sec per queue'],
              bestFor: 'AWS-native architectures, simple task queues, serverless event-driven workflows',
            },
          ],
        },
      },
    ],
  },
  visualize: {
    type: 'message-queue-viz',
    description: 'See how messages flow through queues, observe delivery semantics, backpressure, and DLQ behavior in real time',
    controls: [
      {
        id: 'messaging-model',
        type: 'select',
        label: 'Model',
        options: ['point-to-point', 'pub-sub', 'consumer-groups'],
        defaultValue: 'point-to-point',
      },
      {
        id: 'delivery-semantic',
        type: 'select',
        label: 'Delivery',
        options: ['at-most-once', 'at-least-once', 'exactly-once'],
        defaultValue: 'at-least-once',
      },
      {
        id: 'consumer-count',
        type: 'slider',
        label: 'Consumers',
        min: 1,
        max: 6,
        defaultValue: 3,
      },
      {
        id: 'failure-rate',
        type: 'slider',
        label: 'Failure Rate',
        min: 0,
        max: 50,
        unit: '%',
        defaultValue: 10,
      },
    ],
    scenarios: [
      {
        name: 'Normal Processing',
        description: 'Messages flow from producer to consumers with at-least-once delivery and low failure rate',
        config: { messagingModel: 'point-to-point', deliverySemantic: 'at-least-once', consumerCount: 3, failureRate: 5 },
      },
      {
        name: 'Poison Messages',
        description: 'High failure rate causes messages to move to the dead letter queue after retries',
        config: { messagingModel: 'point-to-point', deliverySemantic: 'at-least-once', consumerCount: 2, failureRate: 40 },
      },
      {
        name: 'Fan-out Broadcasting',
        description: 'Messages published to a topic are delivered to all subscriber groups independently',
        config: { messagingModel: 'pub-sub', deliverySemantic: 'at-least-once', consumerCount: 4, failureRate: 10 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'async-order-processing',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design an asynchronous order processing system for an e-commerce platform. When a customer places an order, multiple downstream services must react: payment processing, inventory reservation, shipping label generation, email confirmation, and analytics tracking. The system handles 10K orders/minute at peak.',
        requirements: [
          'Choose between point-to-point and pub/sub for different stages and justify the choice',
          'Define delivery guarantees for each message type (payment requires exactly-once, analytics can tolerate at-most-once)',
          'Design a dead letter queue strategy with alerting and manual replay capability',
          'Handle backpressure when downstream services (e.g., payment gateway) are slow',
          'Ensure the system recovers gracefully from consumer crashes mid-processing (partial order completion)',
        ],
        hints: [
          'Consider a hybrid approach: the order event fans out via pub/sub to multiple services, but payment and inventory use point-to-point queues for single-processing guarantees.',
          'For exactly-once payment processing, use an idempotency key (order_id) combined with at-least-once delivery rather than true distributed transactions.',
          'For crash recovery, implement the Outbox Pattern: write the order + its events to the database atomically, then a separate process publishes events from the outbox table.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'event-streaming-platform',
        difficulty: 'advanced',
        question: 'You\'re tasked with designing a distributed event streaming platform (similar to Kafka) from scratch. The platform must handle 2 million events/second across 500 topics, support consumer replay (read from any past offset), guarantee ordering within a topic partition, provide at-least-once delivery with exactly-once semantics as an opt-in feature, and survive the loss of any 2 nodes simultaneously. Detail the architecture including storage, replication, consumer coordination, and exactly-once implementation.',
        rubric: [
          { dimension: 'Storage Architecture', criteria: 'Explains log-structured storage with segmented, append-only files per partition; discusses retention policies, compaction, and efficient sequential I/O' },
          { dimension: 'Replication & Durability', criteria: 'Describes leader-follower replication per partition with ISR (in-sync replicas), acknowledgment levels (acks=all), and how 2-node failure is tolerated (replication factor >= 3)' },
          { dimension: 'Consumer Coordination', criteria: 'Details consumer group protocol: partition assignment strategies (range, round-robin, sticky), offset commit mechanism, rebalancing on join/leave, and how replay is achieved by resetting offsets' },
          { dimension: 'Exactly-Once Semantics', criteria: 'Explains idempotent producers (sequence numbers per partition), transactional writes across partitions, and read-committed isolation for consumers' },
          { dimension: 'Scalability & Operations', criteria: 'Addresses partition as unit of parallelism, topic expansion, rack-aware placement, zero-downtime rolling upgrades, and monitoring (consumer lag, under-replicated partitions)' },
        ],
        referenceSolution: `**Storage Layer:**
- Each topic is divided into N partitions, each partition is an ordered, append-only log
- Partitions are split into segments (e.g., 1GB each). Active segment receives writes; closed segments are immutable
- Messages within a segment are indexed by offset (monotonically increasing 64-bit integer)
- Two index files per segment: offset → physical position, timestamp → offset (for time-based lookup)
- Retention: time-based (7 days default) or size-based; log compaction retains latest value per key

**Replication:**
- Each partition has 1 leader and R-1 followers (R=3 for 2-node fault tolerance)
- Writes go to leader only; followers pull from leader and maintain an in-sync replica set (ISR)
- A follower is in ISR if it's within maxLagMessages or maxLagTime of the leader
- Producer acks: 0 (fire-forget), 1 (leader only), all (all ISR). For durability, acks=all + min.insync.replicas=2
- On leader failure: controller elects new leader from ISR; unclean election (non-ISR) disabled by default to prevent data loss

**Consumer Coordination:**
- Consumers in a group are assigned partitions via a group coordinator (a designated broker)
- Assignment strategies: Range (ordered split), RoundRobin (interleaved), Sticky (minimize reassignment)
- Offsets committed to an internal __consumer_offsets topic (compacted)
- Replay: consumer seeks to any offset (earliest, latest, specific timestamp, or exact offset)
- Rebalancing: triggered on consumer join/leave/crash; uses heartbeat + session timeout detection

**Exactly-Once (Opt-in):**
- Idempotent producer: each producer gets a PID; each message carries (PID, sequence_number) per partition; broker deduplicates
- Transactions: producer begins txn, writes to multiple partitions + commits offsets atomically; writes a COMMIT/ABORT marker to a transaction log
- Consumers with isolation.level=read_committed only see messages from committed transactions
- End-to-end exactly-once: consume → process → produce + commit offsets in a single transaction

**Scalability & Operations:**
- Partition count determines max consumer parallelism per group
- Adding partitions: new data goes to new partitions; existing data stays (no automatic rebalancing of data)
- Rack-aware replica placement: replicas spread across racks/AZs
- Rolling upgrades: upgrade followers first, then gracefully transfer leadership before upgrading leaders
- Key metrics: consumer lag (offset delta), under-replicated partitions, request latency p99, disk utilization`,
        keyPoints: [
          'Append-only log with offset-based addressing is the key abstraction enabling replay and high throughput',
          'Replication factor of 3 with ISR and acks=all tolerates 2 node failures without data loss',
          'Consumer groups + partition assignment provide both pub/sub fan-out and parallel processing',
          'Exactly-once requires coordination between idempotent producers, transactions, and read-committed consumers',
          'Partition is the unit of parallelism, ordering, and replication — partition count is the most critical capacity decision',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Apache Kafka Documentation', url: 'https://kafka.apache.org/documentation/', type: 'documentation' },
    { title: 'RabbitMQ Concepts', url: 'https://www.rabbitmq.com/tutorials/amqp-concepts', type: 'documentation' },
    { title: 'Choosing Between Messaging Systems: Kafka vs RabbitMQ vs Amazon SQS', url: 'https://www.confluent.io/blog/kafka-fastest-messaging-system/', type: 'article' },
  ],
}
