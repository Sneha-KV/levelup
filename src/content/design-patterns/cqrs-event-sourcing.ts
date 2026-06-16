import { Topic } from '@/types/domain'

export const cqrsEventSourcing: Topic = {
  slug: 'cqrs-event-sourcing',
  name: 'CQRS & Event Sourcing',
  description: 'Separate read and write models for scalability, and use event stores as the source of truth for system state',
  domainSlug: 'design-patterns',
  category: 'architectural',
  difficulty: 'advanced',
  estimatedMinutes: 35,
  prerequisites: ['observer-pattern'],
  relatedTopics: ['observer-pattern', 'strategy-pattern'],
  tags: ['architectural', 'event-driven', 'scalability', 'audit', 'distributed-systems'],
  learn: {
    sections: [
      {
        id: 'cqrs-concept',
        title: 'Command/Query Responsibility Segregation',
        type: 'text',
        content: {
          body: 'CQRS separates a system into two distinct models: a Command model (writes/mutations) and a Query model (reads). Instead of one model doing both, you optimize each side independently. Commands change state but return no data. Queries return data but cause no side effects.',
          keyPoints: [
            'Command side: validates, enforces business rules, persists state changes. Optimized for consistency and correctness.',
            'Query side: serves read requests from denormalized, pre-computed views. Optimized for speed and flexibility.',
            'The two sides can use different databases, different schemas, different scaling strategies',
            'Eventual consistency between write and read models — reads may lag behind writes by milliseconds to seconds',
          ],
          realWorld: 'Twitter/X: writing a tweet (command) goes through validation, rate limiting, and storage. Reading the timeline (query) serves from a pre-computed, denormalized feed cache. These are entirely different code paths with different databases and scaling characteristics.',
        },
      },
      {
        id: 'event-sourcing-concept',
        title: 'Event Sourcing: Events as the Source of Truth',
        type: 'text',
        content: {
          body: 'Event Sourcing stores all state changes as an immutable, append-only sequence of events. Instead of storing current state, you store the history of what happened. Current state is derived by replaying events from the beginning (or from a snapshot).',
          keyPoints: [
            'Events are immutable facts: "OrderPlaced", "ItemAdded", "PaymentReceived" — they describe what happened, past tense',
            'Current state = replay all events from the beginning (or from last snapshot + subsequent events)',
            'Complete audit trail for free — you know exactly what happened, when, and in what order',
            'Temporal queries: "what was the account balance at 3pm yesterday?" — replay events up to that timestamp',
            'Event replay enables: debugging (reproduce exact state), migration (rebuild read models), analytics (new projections from old events)',
          ],
          realWorld: 'Banking systems are inherently event-sourced — your balance is the sum of all transactions (deposits, withdrawals, fees). Git is event-sourced — repository state is the sequence of commits. Accounting ledgers have been event-sourced for centuries.',
        },
      },
      {
        id: 'cqrs-vs-alternatives',
        title: 'CQRS vs Traditional CRUD vs Event Sourcing Alone',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Traditional CRUD',
              description: 'Single model for reads and writes. Same database schema, same service, same API. Update-in-place mutations.',
              pros: ['Simple — one model, one database, one truth', 'Strong consistency (read your own writes)', 'Less infrastructure', 'Familiar to all developers'],
              cons: ['Read and write optimizations conflict (normalize for writes vs denormalize for reads)', 'Scaling reads and writes together is wasteful', 'No history — once updated, old state is gone', 'Complex queries slow down writes (locks)'],
              bestFor: 'Simple domains where read/write patterns are similar and audit trails are not needed (CRUD admin panels, simple APIs)',
            },
            {
              name: 'CQRS (without Event Sourcing)',
              description: 'Separate read and write models, but writes still mutate state in place. Read model is a denormalized projection updated via change events or CDC.',
              pros: ['Independent scaling of reads and writes', 'Optimized query models (denormalized, pre-computed)', 'Can use different tech per side (SQL for writes, Elasticsearch for reads)'],
              cons: ['Eventual consistency complexity', 'Synchronization logic between models', 'More infrastructure to maintain', 'Overkill for simple domains'],
              bestFor: 'Systems with asymmetric read/write loads (e.g., 95% reads), complex query requirements, or need for multiple read representations',
            },
            {
              name: 'CQRS + Event Sourcing',
              description: 'Commands produce events stored in an append-only log. Read models (materialized views) are built by projecting events. Full history preserved.',
              pros: ['Complete audit trail', 'Temporal queries (state at any point in time)', 'Rebuild read models from events (add new projections retroactively)', 'Natural fit for event-driven architectures'],
              cons: ['Highest complexity — event schemas, versioning, snapshots, projection rebuilds', 'Eventually consistent by nature', 'Event schema evolution is hard (backward compatibility)', 'Steep learning curve for teams'],
              bestFor: 'Domains where history IS the product (finance, legal, healthcare, collaborative editing) or where auditability is a hard requirement',
            },
          ],
        },
      },
      {
        id: 'materialized-views',
        title: 'Materialized Views & Projections',
        type: 'text',
        content: {
          body: 'In CQRS, the read side builds materialized views — pre-computed query results stored for fast retrieval. Projections are the functions that consume events and update these views.',
          keyPoints: [
            'A projection is a function: (currentView, event) => updatedView — it folds events into a read-optimized shape',
            'Multiple projections from the same event stream: one for search (Elasticsearch), one for reporting (data warehouse), one for API responses (Redis)',
            'Rebuilding: if a projection has a bug, fix it, delete the view, replay all events from the start — the view rebuilds correctly',
            'Snapshots: for long event streams, periodically save the current state as a snapshot. Replay only events after the snapshot.',
          ],
          realWorld: 'An e-commerce order service might have projections for: (1) order detail page (full order with items), (2) admin dashboard (aggregated stats), (3) search index (order summaries), (4) reporting (revenue by category). All built from the same OrderPlaced, ItemAdded, PaymentReceived events.',
        },
      },
      {
        id: 'challenges-and-pitfalls',
        title: 'Challenges: Event Versioning, Idempotency & Consistency',
        type: 'text',
        content: {
          body: 'Event Sourcing introduces unique challenges that traditional CRUD does not have. Understanding these is critical for Staff-level discussions.',
          keyPoints: [
            'Event schema evolution: events are immutable, but your domain model evolves. Use upcasting (transform old events to new schema on read) or versioned event types (OrderPlacedV1, OrderPlacedV2).',
            'Idempotent projections: events may be delivered more than once (at-least-once). Projections must handle duplicates gracefully (use event sequence numbers).',
            'Eventual consistency UX: after placing an order, the read model may not reflect it immediately. Strategies: read-your-own-writes (route to write DB), optimistic UI, polling/websockets.',
            'Event store performance: streams with millions of events are slow to replay. Snapshots every N events + incremental replay. Or use category streams for cross-aggregate projections.',
            'GDPR & the right to be forgotten: events are immutable, but users can request deletion. Strategies: crypto-shredding (encrypt PII with per-user key, delete key on request) or event tombstones.',
          ],
          realWorld: 'EventStoreDB (purpose-built event store) handles subscriptions, projections, and stream management natively. Kafka can serve as an event store with compacted topics and infinite retention, though it lacks some event-sourcing-specific features like optimistic concurrency per stream.',
        },
      },
    ],
  },
  visualize: {
    type: 'cqrs-viz',
    description: 'Watch commands produce events, events flow into projections, and queries read from materialized views',
    controls: [
      {
        id: 'architecture',
        type: 'select',
        label: 'Architecture',
        options: ['traditional-crud', 'cqrs-only', 'cqrs-event-sourcing'],
        defaultValue: 'cqrs-event-sourcing',
      },
      {
        id: 'command-rate',
        type: 'slider',
        label: 'Commands/sec',
        min: 1,
        max: 20,
        unit: 'cmd/s',
        defaultValue: 5,
      },
      {
        id: 'show-consistency-lag',
        type: 'toggle',
        label: 'Show read model lag',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Order Lifecycle',
        description: 'Place an order — watch OrderPlaced, PaymentReceived, OrderShipped events flow to multiple read projections',
        config: { architecture: 'cqrs-event-sourcing', commandRate: 3, showConsistencyLag: true },
      },
      {
        name: 'Projection Rebuild',
        description: 'A read model is rebuilt by replaying all events from the event store — watch it catch up in real time',
        config: { architecture: 'cqrs-event-sourcing', commandRate: 10, showConsistencyLag: true },
      },
      {
        name: 'CRUD vs CQRS',
        description: 'Side-by-side comparison of traditional CRUD vs CQRS handling the same operations',
        config: { architecture: 'traditional-crud', commandRate: 5, showConsistencyLag: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'order-system-cqrs',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design an order management system using CQRS and Event Sourcing. The system handles: placing orders, adding/removing items, applying discounts, processing payments, and shipping. The read side must support: order detail view, customer order history, real-time order tracking dashboard, and monthly revenue reporting. Design the event schema, aggregates, projections, and show how the system handles a customer viewing their order immediately after placing it (eventual consistency challenge).',
        requirements: [
          'Define the Order aggregate with its commands (PlaceOrder, AddItem, ApplyDiscount, ProcessPayment, ShipOrder) and the events each command produces',
          'Design at least 4 projections (order detail, customer history, tracking dashboard, revenue report) showing the denormalized read model schema for each',
          'Handle the read-your-own-writes problem — customer must see their order immediately after placing it, despite eventual consistency',
          'Include event versioning strategy for when the OrderPlaced event needs a new field (e.g., adding "source" channel)',
          'Design the idempotency mechanism — what happens if ProcessPayment event is delivered twice to the revenue projection?',
        ],
        hints: [
          'For read-your-own-writes: after a successful command, return the event sequence number. The read API accepts an "after" parameter — if the projection has not caught up, either wait (with timeout) or read directly from the event store.',
          'For event versioning, use upcasting: store events as-is, but when loading, run them through an upcaster pipeline: OrderPlacedV1 → OrderPlacedV2 (adds default source: "web"). This avoids rewriting the event store.',
          'For idempotency, each projection tracks the last processed event sequence number. If it receives an event with a sequence <= last processed, skip it. Store this in the same transaction as the projection update.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'collaborative-editor-event-sourcing',
        difficulty: 'advanced',
        question: 'Design event sourcing for a collaborative document editor (like Google Docs). Multiple users edit the same document simultaneously. You must handle: concurrent edits without conflicts, undo/redo per user, document version history with time-travel, offline editing with sync on reconnect, and real-time presence (cursors, selections). Address: How do you handle conflicting edits (user A inserts at position 5 while user B deletes position 3-7)? What is your event schema? How do you keep the event stream from growing unbounded? How do you handle a user going offline for an hour and then reconnecting with 200 local edits?',
        rubric: [
          { dimension: 'Conflict resolution strategy', criteria: 'Addresses OT (Operational Transformation) or CRDT approach. Explains how concurrent position-based edits are transformed to maintain consistency. References vector clocks or lamport timestamps for ordering.' },
          { dimension: 'Event schema design', criteria: 'Well-defined events: TextInserted{position, text, userId, timestamp}, TextDeleted{range, userId}, CursorMoved{position, userId}. Granularity trade-off (character-level vs operation-level) discussed.' },
          { dimension: 'Unbounded growth management', criteria: 'Snapshotting strategy (full document state every N operations). Event compaction (merge consecutive same-user inserts). Archival of old events beyond retention window.' },
          { dimension: 'Offline sync', criteria: 'Local event log during offline. On reconnect: send local events, server rebases/transforms against concurrent server events. Conflict markers for irreconcilable conflicts. Client replays transformed events.' },
          { dimension: 'Real-time architecture', criteria: 'WebSocket for live updates. Presence channel for cursors/selections. Event broadcasting to all connected clients. Handles network partitions and reconnection gracefully.' },
        ],
        referenceSolution: `**Event Schema:**

\`\`\`typescript
type DocumentEvent =
  | { type: 'TextInserted'; position: number; text: string; userId: string;
      lamportTs: number; clientSeq: number }
  | { type: 'TextDeleted'; range: { start: number; end: number }; userId: string;
      lamportTs: number; clientSeq: number }
  | { type: 'TextReplaced'; range: { start: number; end: number }; text: string;
      userId: string; lamportTs: number; clientSeq: number }
  | { type: 'CursorMoved'; position: number; userId: string; lamportTs: number }
  | { type: 'SelectionChanged'; range: { start: number; end: number };
      userId: string; lamportTs: number }
  | { type: 'SnapshotTaken'; content: string; atSequence: number; timestamp: Date }
\`\`\`

**Conflict Resolution (OT Approach):**

\`\`\`typescript
// Operational Transformation: transform concurrent operations against each other
function transform(op1: Operation, op2: Operation): [Operation, Operation] {
  // op1 and op2 are concurrent (neither causally depends on the other)
  // Returns [op1', op2'] where:
  //   apply(apply(state, op1), op2') === apply(apply(state, op2), op1')

  if (op1.type === 'insert' && op2.type === 'insert') {
    if (op1.position <= op2.position) {
      // op1 is before op2 — shift op2 right by op1's length
      return [op1, { ...op2, position: op2.position + op1.text.length }];
    } else {
      return [{ ...op1, position: op1.position + op2.text.length }, op2];
    }
  }

  if (op1.type === 'insert' && op2.type === 'delete') {
    if (op1.position <= op2.range.start) {
      // Insert before delete range — shift delete range right
      return [op1, { ...op2, range: {
        start: op2.range.start + op1.text.length,
        end: op2.range.end + op1.text.length
      }}];
    }
    // ... handle insert within/after delete range
  }
  // ... other combinations
}

// Server maintains a linear event sequence
class DocumentServer {
  private events: DocumentEvent[] = [];
  private serverSeq = 0;

  receiveOperation(clientOp: Operation, clientBaseSeq: number): Operation {
    // Transform against all operations since client's base
    let transformedOp = clientOp;
    for (let i = clientBaseSeq; i < this.serverSeq; i++) {
      [transformedOp] = transform(transformedOp, this.events[i]);
    }
    // Apply and broadcast
    this.events.push(transformedOp);
    this.serverSeq++;
    this.broadcast(transformedOp);
    return transformedOp; // ACK to client
  }
}
\`\`\`

**Unbounded Growth (Snapshots + Compaction):**

\`\`\`typescript
class EventStreamManager {
  private snapshotInterval = 1000; // snapshot every 1000 events

  async appendEvent(event: DocumentEvent): Promise<void> {
    await this.eventStore.append(event);
    this.eventCount++;

    if (this.eventCount % this.snapshotInterval === 0) {
      const currentState = this.getDocumentContent();
      await this.eventStore.saveSnapshot({
        type: 'SnapshotTaken',
        content: currentState,
        atSequence: this.eventCount,
        timestamp: new Date(),
      });
    }
  }

  // Compaction: merge consecutive single-char inserts from same user
  compact(events: DocumentEvent[]): DocumentEvent[] {
    const compacted: DocumentEvent[] = [];
    let buffer: TextInserted | null = null;

    for (const event of events) {
      if (event.type === 'TextInserted' && buffer &&
          buffer.userId === event.userId &&
          buffer.position + buffer.text.length === event.position) {
        // Merge consecutive inserts
        buffer = { ...buffer, text: buffer.text + event.text };
      } else {
        if (buffer) compacted.push(buffer);
        buffer = event.type === 'TextInserted' ? event : null;
        if (!buffer) compacted.push(event);
      }
    }
    return compacted;
  }

  // Load state: snapshot + replay events after snapshot
  async loadDocument(): Promise<string> {
    const snapshot = await this.eventStore.getLatestSnapshot();
    const eventsAfter = await this.eventStore.getEventsAfter(snapshot.atSequence);
    return eventsAfter.reduce(applyEvent, snapshot.content);
  }
}
\`\`\`

**Offline Sync:**

\`\`\`typescript
class OfflineClient {
  private localOps: Operation[] = []; // accumulated while offline
  private lastServerSeq: number; // last known server sequence

  // User edits while offline — store locally
  applyLocal(op: Operation): void {
    this.localOps.push(op);
    this.applyToLocalDocument(op); // optimistic local apply
  }

  // Reconnect: send local ops, receive transformed versions
  async reconnect(): Promise<void> {
    const serverOps = await this.fetchOpsSince(this.lastServerSeq);

    // Transform local ops against server ops (OT)
    let transformedLocal = this.localOps;
    for (const serverOp of serverOps) {
      transformedLocal = transformedLocal.map(localOp => {
        const [transformed] = transform(localOp, serverOp);
        return transformed;
      });
    }

    // Send transformed local ops to server
    for (const op of transformedLocal) {
      await this.sendToServer(op);
    }

    // Rebuild local document from server state
    this.rebuildFromServer();
    this.localOps = [];
  }
}
\`\`\`

**Real-Time Architecture:**

\`\`\`
Client A ←WebSocket→ Server ←WebSocket→ Client B
                       ↓
              Event Store (append-only)
                       ↓
              Presence Service (Redis pub/sub)
                       ↓
              Snapshot Worker (periodic)
\`\`\`

- WebSocket per connected client. Server broadcasts transformed ops to all others.
- Presence: cursor/selection events on a separate high-frequency channel (not persisted to event store — ephemeral).
- Heartbeat: detect disconnected clients, remove their cursors after 10s timeout.
- Reconnection: client sends lastSeq, server replays missed events since then.`,
        keyPoints: [
          'Concurrent edit conflicts require either OT (transform operations) or CRDTs (conflict-free data types) — simple last-write-wins is not acceptable for collaborative editing',
          'Event granularity is a trade-off: character-level gives precision but massive event volume; operation-level (word/line) reduces volume but loses detail',
          'Snapshots are mandatory for performance — replaying millions of character-level events to load a document is not viable',
          'Offline sync requires the client to maintain a local event log and transform/rebase against server events on reconnection',
          'Presence (cursors, selections) is ephemeral and should use a separate real-time channel, not the persistent event store',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'CQRS - Martin Fowler', url: 'https://martinfowler.com/bliki/CQRS.html', type: 'article' },
    { title: 'Event Sourcing - Martin Fowler', url: 'https://martinfowler.com/eaaDev/EventSourcing.html', type: 'article' },
    { title: 'EventStoreDB Documentation', url: 'https://developers.eventstore.com/', type: 'documentation' },
    { title: 'CQRS & Event Sourcing in Practice - Greg Young', url: 'https://cqrs.files.wordpress.com/2010/11/cqrs_documents.pdf', type: 'paper' },
  ],
}
