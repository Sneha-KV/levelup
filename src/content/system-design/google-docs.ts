import { Topic } from '@/types/domain'

export const googleDocs: Topic = {
  slug: 'google-docs',
  name: 'Design Google Docs',
  description: 'Design a real-time collaborative document editor supporting concurrent editing, conflict resolution, and offline mode',
  domainSlug: 'system-design',
  category: 'interview-problems',
  difficulty: 'advanced',
  estimatedMinutes: 50,
  prerequisites: ['message-queues', 'distributed-consensus'],
  relatedTopics: ['database-replication', 'distributed-transactions'],
  tags: ['collaboration', 'real-time', 'CRDTs', 'conflict-resolution'],
  learn: {
    sections: [
      {
        id: 'problem-space',
        title: 'The Collaborative Editing Problem',
        type: 'text',
        content: {
          body: 'Real-time collaborative editing is one of the hardest distributed systems problems. Multiple users type simultaneously into the same document, each seeing changes in real-time. The core challenge: when two users edit the same paragraph at the same time, how do you merge their changes without losing either one and keep all clients converged to the same document state?',
          keyPoints: [
            'Concurrent edits must be merged without data loss',
            'All clients must converge to the same document state',
            'Edits must appear in real-time (low latency)',
            'The system must handle network partitions (offline editing)',
            'Undo/redo must be per-user (not undo someone else\'s work)',
          ],
          realWorld: 'Google Docs supports 100 simultaneous editors per document. Figma handles real-time collaboration on complex design files. Notion uses CRDTs for their block-based editor.',
        },
      },
      {
        id: 'operational-transform',
        title: 'Operational Transform (OT)',
        type: 'text',
        content: {
          body: 'OT is the classical algorithm behind Google Docs. It works by transforming operations against each other so they can be applied in any order and still converge.',
          keyPoints: [
            'Operations: insert(pos, char), delete(pos) — describing changes to the document',
            'Transform function: given two concurrent operations A and B, compute A\' that achieves A\'s intent after B has been applied',
            'Example: User1 inserts "X" at position 3, User2 deletes char at position 1 — User1\'s insert must shift to position 2',
            'Server acts as central sequencer — establishes a total order of operations',
            'Complexity: transform functions grow quadratically with operation types (insert, delete, format, move, etc.)',
          ],
          realWorld: 'Google Docs (Wave/Jupiter protocol), Apache Wave, and Microsoft Office Online all use OT variants. Google\'s implementation required 2+ years of engineering to get right.',
        },
      },
      {
        id: 'crdts',
        title: 'CRDTs for Collaborative Editing',
        type: 'text',
        content: {
          body: 'CRDTs (Conflict-free Replicated Data Types) are an alternative to OT. They assign unique, ordered IDs to each character so that merging is always deterministic without a central server.',
          keyPoints: [
            'Each character gets a unique ID that determines its position (e.g., fractional indexing or tree-based)',
            'Insert: generate an ID between two adjacent characters; Delete: mark character as tombstone',
            'No central server needed — peers can sync directly (better for P2P and offline)',
            'Popular algorithms: YATA (used in Yjs), RGA, Logoot, LSEQ',
            'Trade-off: higher memory overhead (storing IDs and tombstones) but simpler correctness guarantees',
          ],
          realWorld: 'Figma uses a custom CRDT for multiplayer editing. Yjs (CRDT library) powers collaborative features in VSCode Live Share, JupyterLab, and many others. Apple Notes uses CRDTs for cross-device sync.',
        },
      },
      {
        id: 'cursor-presence-undo',
        title: 'Cursor Presence and Per-User Undo',
        type: 'text',
        content: {
          body: 'Beyond text merging, a collaborative editor needs presence awareness and correct undo behavior.',
          keyPoints: [
            'Cursor presence: broadcast each user\'s cursor position via WebSocket; transform cursor positions as edits arrive',
            'Selection highlighting: show colored selections for each active user',
            'Per-user undo: pressing Ctrl+Z undoes YOUR last operation, not the last global operation',
            'Undo in OT: maintain per-user operation history; invert the operation and transform against subsequent ops',
            'Undo in CRDTs: simpler — each character has an author; undo removes/reinserts the user\'s characters',
          ],
          realWorld: 'Google Docs shows colored cursors with user names. Figma shows user avatars at their viewport position. Notion shows a colored bar next to the block being edited.',
        },
      },
      {
        id: 'offline-architecture',
        title: 'Offline Editing and System Architecture',
        type: 'text',
        content: {
          body: 'A production collaborative editor must handle users going offline, document storage, and scale to millions of documents.',
          keyPoints: [
            'Offline: buffer operations locally in IndexedDB; sync when reconnected using operation log',
            'Document storage: periodic snapshots (full document state) + operation log since last snapshot',
            'Server architecture: WebSocket connection per document session, document server shard per doc (or serverless via CRDTs)',
            'Scaling: partition by document ID; each document lives on one server (OT) or no server (CRDT P2P)',
            'Access control: permission checked on connection; operations validated server-side before broadcast',
          ],
          realWorld: 'Google Docs stores documents as a sequence of revisions (snapshots + ops). Offline edits are rebased on reconnect. Notion uses a hybrid: server-authoritative with local-first CRDT buffering for offline.',
        },
      },
    ],
  },
  visualize: {
    type: 'collaborative-editor-simulator',
    description: 'Watch two users edit the same document simultaneously and observe how OT or CRDTs resolve conflicts in real-time',
    controls: [
      {
        id: 'algorithm',
        type: 'select',
        label: 'Algorithm',
        options: ['operational-transform', 'crdt-yata', 'crdt-rga'],
        defaultValue: 'operational-transform',
      },
      {
        id: 'user-count',
        type: 'slider',
        label: 'Concurrent Users',
        min: 2,
        max: 5,
        defaultValue: 2,
      },
      {
        id: 'network-latency',
        type: 'slider',
        label: 'Network Latency (ms)',
        min: 0,
        max: 1000,
        unit: 'ms',
        defaultValue: 100,
      },
      {
        id: 'offline-mode',
        type: 'toggle',
        label: 'Simulate user going offline',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Concurrent Same-Line Edit',
        description: 'Two users type into the same line simultaneously — watch how operations transform',
        config: { algorithm: 'operational-transform', userCount: 2, networkLatency: 200 },
      },
      {
        name: 'Offline Sync',
        description: 'One user goes offline, both edit, then reconnect — observe merge behavior',
        config: { algorithm: 'crdt-yata', userCount: 2, networkLatency: 100, offlineMode: true },
      },
      {
        name: 'Multi-User Storm',
        description: 'Five users editing different parts of the document — observe convergence',
        config: { algorithm: 'crdt-yata', userCount: 5, networkLatency: 50 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-collaborative-editor',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design a collaborative document editor (like Google Docs) that supports: real-time co-editing by up to 50 users per document, rich text formatting, offline editing with sync, per-user undo/redo, and version history. The system should handle 10M documents with 1M concurrent editing sessions. Detail the architecture, conflict resolution approach, and data model.',
        requirements: [
          'Choose and justify OT vs CRDT for conflict resolution',
          'Design the real-time communication layer (WebSocket management, fan-out)',
          'Handle offline editing and reconnection sync',
          'Implement per-user undo that works correctly with concurrent edits',
          'Design document storage for version history and fast loading',
          'Plan for scaling to 1M concurrent sessions',
        ],
        hints: [
          'OT is simpler if you have a central server per document; CRDTs are better for offline-first or P2P.',
          'Partition documents across servers by document ID. Each document needs a single authority (OT) or can be truly distributed (CRDT).',
          'Version history: store periodic snapshots + operation log. Reconstruct any version by replaying ops from nearest snapshot.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'google-docs-design',
        difficulty: 'advanced',
        question: 'Design a real-time collaborative document editor from scratch. Cover: the conflict resolution algorithm, system architecture (client, server, storage), how you handle 50 simultaneous editors on one document, offline support, per-user undo, and version history. Discuss trade-offs between OT and CRDTs. How would you scale to support millions of documents?',
        rubric: [
          { dimension: 'Conflict resolution', criteria: 'Clear explanation of OT or CRDT with understanding of convergence guarantees and trade-offs' },
          { dimension: 'Architecture', criteria: 'Client-server design with WebSocket layer, document server sharding, and storage layer' },
          { dimension: 'Offline support', criteria: 'Local operation buffering, rebasing/merging on reconnect, handling divergent states' },
          { dimension: 'Undo/Redo', criteria: 'Per-user undo that correctly handles concurrent operations from other users' },
          { dimension: 'Scale', criteria: 'Partition strategy for millions of documents, connection management for concurrent sessions' },
        ],
        referenceSolution: `**Conflict Resolution: Operational Transform (OT) with central sequencer**

Chosen over CRDTs because:
- Central server simplifies consistency (single source of truth per document)
- Lower memory overhead (no character IDs / tombstones)
- Google Docs validates this approach at scale
- Trade-off: requires a server per active document (but manageable with sharding)

**Operations:** insert(pos, char, attrs), delete(pos, len), format(pos, len, attrs)
**Transform:** Server assigns sequential version numbers. When a client's op arrives at version V but server is at V+3, transform the op against the 3 intervening ops.

**Architecture:**

Client Layer:
- Rich text editor (ProseMirror/Slate) with OT plugin
- WebSocket connection to document server
- Local operation buffer + undo stack
- IndexedDB for offline operation queue

Document Server (one per active document):
- Maintains canonical operation log and current document state
- Receives ops from clients, transforms, applies, broadcasts
- Stateful — pinned to document until all users leave
- Sharded by document ID (consistent hashing across server fleet)

Storage Layer:
- Periodic snapshots to object storage (S3) every 100 ops or 30 seconds
- Operation log in append-only log store (Kafka or DynamoDB stream)
- Version history: snapshot + ops = any historical version

**50 Concurrent Editors:**
- WebSocket fan-out: server receives op, transforms, broadcasts to 49 other clients
- Batching: aggregate ops over 50ms window before broadcast (reduces message count)
- Cursor presence: separate lightweight channel (broadcast every 100ms, coalesced)

**Offline Support:**
- Client buffers ops in IndexedDB when disconnected
- On reconnect: send client's latest known server version + buffered ops
- Server transforms buffered ops against all ops since that version
- Conflict resolution happens server-side; client receives transformed ops and applies

**Per-User Undo:**
- Each client maintains its own operation stack
- Undo = generate inverse operation (insert→delete, delete→insert)
- Inverse op is transformed against all subsequent ops (from all users) before applying
- Ensures undoing your bold doesn't undo someone else's typing

**Scaling to Millions of Documents:**
- Most documents are idle — only active documents need a server
- Document server fleet with consistent hash routing
- Auto-scale based on active WebSocket connections
- Cold documents: load from snapshot on first user connection
- Hot documents (viral shared docs): single server per doc is the bottleneck — vertical scaling or doc-splitting for extreme cases

**Version History:**
- Snapshot every N ops (configurable, e.g., every 100 ops)
- "Show version history" = load nearest snapshot + replay ops to desired point
- Named versions (user-triggered "save") = flagged snapshots`,
        keyPoints: [
          'OT vs CRDT is the fundamental architectural decision — OT needs a server per document, CRDTs can be P2P',
          'The document server is stateful and sharded by document — this is the key scaling unit',
          'Offline sync is essentially a rebase operation — transform buffered ops against what happened while offline',
          'Per-user undo requires tracking operation authorship and transforming inverse ops',
          'Most documents are idle — only allocate resources to actively-edited documents',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Operational Transformation - Wikipedia', url: 'https://en.wikipedia.org/wiki/Operational_transformation', type: 'article' },
    { title: 'Yjs - CRDT Framework for Shared Editing', url: 'https://docs.yjs.dev/', type: 'documentation' },
    { title: 'Real Differences Between OT and CRDT for Co-Editors (Seph Gentle)', url: 'https://blog.kevinjahns.de/are-crdts-suitable-for-shared-editing/', type: 'article' },
    { title: 'Building a Collaborative Text Editor - Figma Engineering', url: 'https://www.figma.com/blog/how-figmas-multiplayer-technology-works/', type: 'article' },
  ],
}
