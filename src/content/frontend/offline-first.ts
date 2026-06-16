import { Topic } from '@/types/domain'

export const offlineFirst: Topic = {
  slug: 'offline-first',
  name: 'Offline-First Architecture',
  description: 'Design applications that work seamlessly without network connectivity using service workers, IndexedDB, and conflict resolution strategies',
  domainSlug: 'frontend',
  category: 'architecture',
  difficulty: 'advanced',
  estimatedMinutes: 35,
  prerequisites: ['state-management', 'performance'],
  relatedTopics: ['real-time', 'data-fetching', 'rendering-strategies'],
  tags: ['offline-first', 'service-worker', 'IndexedDB', 'cache-api', 'sync', 'PWA', 'conflict-resolution'],
  learn: {
    sections: [
      {
        id: 'offline-first-philosophy',
        title: 'The Offline-First Mindset',
        type: 'text',
        content: {
          body: 'Offline-first does not mean "works when offline" — it means designing with the assumption that the network is unreliable. The app writes locally first, syncs in the background, and handles conflicts gracefully. This produces faster UIs (no network latency for writes), resilient experiences, and graceful degradation.',
          keyPoints: [
            'Local-first: data is written to a local store (IndexedDB) immediately, then synced to the server asynchronously',
            'Optimistic UI: the interface updates instantly on user action — no spinners for writes. Reconcile if the server rejects the change.',
            'Network as enhancement: core functionality works offline; network adds sync, collaboration, and freshness',
            'Conflict resolution is inevitable: when two clients modify the same data offline, the system needs a merge strategy',
            'Progressive enhancement: start with basic offline support (cache static assets), then add offline writes, then full sync',
          ],
          realWorld: 'Google Docs works offline by writing to a local operation log and syncing via Operational Transform when reconnected. Notion caches pages in IndexedDB for instant load and offline editing. Linear stores the entire workspace locally for sub-millisecond navigation.',
        },
      },
      {
        id: 'service-workers',
        title: 'Service Workers & Cache API',
        type: 'text',
        content: {
          body: 'A service worker is a JavaScript file that runs in a separate thread, intercepting network requests and serving cached responses. Combined with the Cache API, it enables fine-grained control over what is cached, how it is updated, and what happens when the network is unavailable.',
          keyPoints: [
            'Lifecycle: install (precache assets) -> activate (clean old caches) -> fetch (intercept requests). Updates require a new service worker file.',
            'Caching strategies: Cache First (speed, staleness risk), Network First (freshness, offline fallback), Stale-While-Revalidate (balanced), Network Only, Cache Only',
            'Precaching: at install time, cache the app shell (HTML, CSS, JS) so the app loads instantly on repeat visits — even offline',
            'Runtime caching: intercept API responses and cache them dynamically. Use cache expiration and size limits to avoid storage bloat.',
            'Workbox: Google library that abstracts common service worker patterns — precaching manifests, runtime caching strategies, background sync',
          ],
          realWorld: 'Twitter Lite uses a service worker with stale-while-revalidate for the timeline API — users see cached tweets instantly while fresh data loads in the background.',
        },
      },
      {
        id: 'local-storage-indexeddb',
        title: 'IndexedDB & Structured Local Storage',
        type: 'text',
        content: {
          body: 'IndexedDB is a transactional, indexed object store in the browser — the only client-side storage suitable for large structured datasets. It supports indexes, cursors, and transactions, making it the backbone of offline-first data layers.',
          keyPoints: [
            'Capacity: IndexedDB can store hundreds of MB (browser-dependent). localStorage is limited to ~5MB and is synchronous (blocks main thread).',
            'Transactions: all reads/writes happen in transactions (readonly or readwrite). This provides atomicity but means you must handle transaction lifecycle.',
            'Indexes: create indexes on object store properties for efficient querying without scanning all records',
            'Libraries: raw IndexedDB API is callback-based and verbose. Use Dexie.js (promise-based wrapper), idb (lightweight wrapper by Jake Archibald), or localForage.',
            'Schema migrations: IndexedDB has a version-based upgrade mechanism (onupgradeneeded). Design schemas that can evolve without data loss.',
          ],
          realWorld: 'Linear stores the entire workspace (issues, projects, labels) in IndexedDB — their app loads in <100ms because it renders from local data immediately, then syncs deltas from the server.',
        },
      },
      {
        id: 'background-sync',
        title: 'Background Sync & Optimistic Updates',
        type: 'text',
        content: {
          body: 'Background sync allows deferred network operations: when the user performs an action offline, the operation is queued and automatically retried when connectivity is restored — even if the user has closed the tab.',
          keyPoints: [
            'Background Sync API: register a sync event in the service worker. The browser fires the event when connectivity is available.',
            'Queue management: store pending operations in IndexedDB with timestamps, retry counts, and conflict metadata',
            'Optimistic UI pattern: update the local store and UI immediately; mark the change as "pending sync". Show a subtle indicator (not a blocker).',
            'Retry with exponential backoff: failed syncs should retry with increasing delays (1s, 2s, 4s, 8s...) with jitter to avoid thundering herd',
            'Periodic Background Sync: for apps that need to refresh data in the background (e.g., news reader pre-fetching articles) — requires user engagement signals',
          ],
          realWorld: 'Notion shows a "saving..." indicator when online and silently queues changes when offline. When reconnected, changes sync automatically without user intervention.',
        },
      },
      {
        id: 'conflict-resolution',
        title: 'Conflict Resolution Strategies',
        type: 'text',
        content: {
          body: 'When multiple clients modify the same data offline, conflicts are inevitable. The conflict resolution strategy determines whether data is lost, duplicated, or intelligently merged. This is the hardest part of offline-first architecture.',
          keyPoints: [
            'Last-Write-Wins (LWW): simplest strategy — the most recent timestamp wins. Easy to implement but can silently discard user work.',
            'Operational Transform (OT): transforms concurrent operations to preserve intent. Used by Google Docs. Complex to implement correctly (especially for rich text).',
            'CRDTs (Conflict-free Replicated Data Types): mathematically guaranteed to converge without coordination. Types include G-Counter, LWW-Register, OR-Set, RGA for text.',
            'Application-level merge: for domain-specific conflicts (e.g., two users editing different fields of the same record), custom merge logic can resolve most conflicts automatically.',
            'User-facing resolution: when automatic merge is impossible, present both versions to the user and let them choose (Git-style conflict resolution).',
          ],
          realWorld: 'Figma uses CRDTs for real-time collaborative editing — multiple designers can edit the same frame offline, and changes merge without conflicts. Linear uses a custom sync engine with LWW at the field level.',
        },
      },
    ],
  },
  visualize: {
    type: 'flow-diagram',
    description: 'Visualize data flow in offline-first apps: local writes, sync queues, conflict detection, and resolution',
    controls: [
      {
        id: 'sync-strategy',
        type: 'select',
        label: 'Sync Strategy',
        options: ['optimistic-lww', 'crdt', 'operational-transform', 'manual-resolution'],
        defaultValue: 'optimistic-lww',
      },
      {
        id: 'network-state',
        type: 'select',
        label: 'Network State',
        options: ['online', 'offline', 'reconnecting', 'flaky'],
        defaultValue: 'online',
      },
      {
        id: 'concurrent-editors',
        type: 'slider',
        label: 'Concurrent Editors',
        min: 1,
        max: 4,
        defaultValue: 2,
      },
      {
        id: 'show-conflict',
        type: 'toggle',
        label: 'Simulate conflict',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Note-Taking App (Single User)',
        description: 'User edits notes offline, syncs when reconnected — no conflicts expected',
        config: { syncStrategy: 'optimistic-lww', networkState: 'offline', concurrentEditors: 1, showConflict: false },
      },
      {
        name: 'Collaborative Document (CRDT)',
        description: 'Two users edit the same document — CRDT merges changes automatically',
        config: { syncStrategy: 'crdt', networkState: 'online', concurrentEditors: 2, showConflict: true },
      },
      {
        name: 'Flaky Connection (Queue-Based)',
        description: 'Intermittent connectivity with queued operations and retry logic',
        config: { syncStrategy: 'optimistic-lww', networkState: 'flaky', concurrentEditors: 1, showConflict: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'offline-task-manager',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design an offline-first task management app (like Todoist or Linear) that supports: creating/editing/completing tasks offline, syncing across devices, handling conflicts when the same task is edited on two devices simultaneously, and maintaining a responsive UI regardless of network state.',
        requirements: [
          'Design the local data layer: what is stored in IndexedDB, schema design, and how the app renders from local data on load',
          'Specify the sync protocol: how pending changes are queued, batched, and sent to the server; how the server responds with deltas',
          'Handle conflicts: two devices edit the same task title offline — define your conflict resolution strategy with justification',
          'Design the optimistic UI: how the interface updates immediately, how pending/synced/failed states are communicated to the user',
          'Address edge cases: what happens when a task is deleted on one device while being edited on another; how to handle sync failures after max retries',
        ],
        hints: [
          'Field-level LWW (last-write-wins per field) is a pragmatic choice for task managers — if device A changes the title and device B changes the due date, both changes can be applied without conflict.',
          'Store a "change log" in IndexedDB (operation-based sync): each mutation is an entry with timestamp, field, old value, new value. On sync, send the log; the server applies and returns the merged state.',
          'For delete vs edit conflicts: use soft deletes (mark as deleted with timestamp). If an edit arrives for a soft-deleted task, you can either resurrect it or discard the edit — both are valid with clear UX.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'offline-collaborative-editor',
        difficulty: 'advanced',
        question: 'You are building a collaborative document editor (like Notion or Google Docs) that must work fully offline. Users can create and edit documents without connectivity, and changes sync automatically when online. Multiple users may edit the same document simultaneously. Design the complete offline-first architecture including: local storage strategy, sync protocol, conflict resolution, and the user experience for connectivity state transitions.',
        rubric: [
          { dimension: 'Local Data Architecture', criteria: 'Uses IndexedDB for document storage with appropriate schema. Addresses storage limits, schema migrations, and efficient querying. Separates document content from metadata.' },
          { dimension: 'Sync Protocol Design', criteria: 'Defines a clear sync protocol (operation-based or state-based). Handles delta sync (not full document), ordering guarantees, and idempotency. Addresses the initial sync and incremental sync differently.' },
          { dimension: 'Conflict Resolution', criteria: 'Chooses appropriate strategy (OT, CRDT, or custom merge) with clear justification. Explains how concurrent edits to the same paragraph/block are handled. Acknowledges limitations of chosen approach.' },
          { dimension: 'UX During State Transitions', criteria: 'Designs for all states: online, offline, reconnecting, sync conflict. Shows how the UI communicates sync status without being intrusive. Handles the "stale data" problem gracefully.' },
          { dimension: 'Reliability & Edge Cases', criteria: 'Addresses: storage quota exceeded, sync interrupted mid-operation, clock skew between devices, very long offline periods with many accumulated changes, and data corruption recovery.' },
        ],
        referenceSolution: `**Local Data Architecture:**
- Document store in IndexedDB (via Dexie.js):
  - documents table: { id, title, lastModified, syncStatus, version }
  - blocks table: { id, documentId, type, content, order, lastModified }
  - operations table: { id, documentId, blockId, type, payload, timestamp, synced }
  - syncQueue table: { id, operationIds[], status, retryCount, lastAttempt }
- On app load: render immediately from IndexedDB (no network wait)
- Storage budget: monitor via navigator.storage.estimate(), compress old document versions, alert user at 80% capacity

**Sync Protocol:**
- Operation-based sync (not state-based):
  - Every edit generates an operation: { type: 'update-block', blockId, changes: { content: 'new text' }, timestamp, clientId, version }
  - Operations stored locally in operations table immediately
  - Sync process: POST /sync { lastSyncVersion, operations[] } -> Response { serverVersion, remoteOperations[], conflicts[] }
- Delta sync: only send operations since last successful sync (tracked by version vector)
- Initial sync: full document download, stored in IndexedDB, version set to server version
- Idempotency: each operation has a client-generated UUID — server deduplicates on replay

**Conflict Resolution (CRDT-inspired):**
- Block-level granularity: different users editing different blocks = no conflict (parallel apply)
- Same-block conflicts: use a sequence CRDT (Yjs/Automerge) for text content within a block
  - Each character has a unique position ID (fractional indexing)
  - Concurrent inserts at the same position are ordered by clientId (deterministic)
  - Deletions are tombstoned (not physically removed) to prevent resurrection
- Structural conflicts (block reordering, deletion):
  - Reorder vs reorder: LWW with timestamp
  - Delete vs edit: deleted block is resurrected with the edit applied (preserve user intent)
- Server is authoritative for version ordering but does NOT reject client operations — it transforms and merges

**UX Design:**
- Status indicator (subtle, non-blocking):
  - Green dot: synced and online
  - Yellow dot + "Saving locally...": offline, changes queued
  - Spinning: actively syncing
  - Red dot: sync failed after retries — tap for details
- Offline transitions: no modal or toast — the editor continues working identically. Only the status dot changes.
- Reconnection: sync happens automatically in background. If conflicts are detected that cannot be auto-merged (rare with CRDTs), show inline diff markers.
- Collaboration cursors: shown only when online and real-time WebSocket is active. Disappear gracefully when a collaborator goes offline.

**Edge Cases:**
- Storage quota exceeded: alert user, offer to export, compress old versions (keep only latest)
- Sync interrupted: operations are idempotent — retry safely. Partial batch sends tracked by operation-level sync status.
- Clock skew: use Hybrid Logical Clocks (HLC) instead of wall-clock timestamps — combines physical time with logical counters for causal ordering without NTP dependency
- Long offline periods: batch operations into compressed changesets for efficient upload. Server may need to replay many operations — paginate sync.
- Data corruption: checksums on IndexedDB records. If corruption detected, trigger full re-sync from server (last resort).`,
        keyPoints: [
          'Offline-first means local write is the default path — network sync is asynchronous and non-blocking to the user experience',
          'CRDTs (or CRDT-inspired approaches) provide mathematically guaranteed convergence for concurrent edits without a central coordinator',
          'Operation-based sync with version vectors enables efficient delta synchronization and conflict detection',
          'The UX should make offline/online transitions invisible — the app works the same regardless of connectivity state',
          'Edge cases (storage limits, clock skew, corruption) distinguish production-ready architectures from prototypes',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Offline First - A Better User Experience', url: 'https://offlinefirst.org/', type: 'article' },
    { title: 'Service Worker API - MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API', type: 'documentation' },
    { title: 'IndexedDB API - MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API', type: 'documentation' },
    { title: 'Yjs - CRDT Framework', url: 'https://yjs.dev/', type: 'documentation' },
    { title: 'Workbox - Service Worker Tooling', url: 'https://developer.chrome.com/docs/workbox/', type: 'documentation' },
  ],
}
