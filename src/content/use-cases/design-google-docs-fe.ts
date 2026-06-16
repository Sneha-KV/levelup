import { UseCase } from '@/types/domain'

export const designGoogleDocsFe: UseCase = {
  slug: 'design-google-docs-fe',
  name: 'Design Google Docs (Frontend)',
  description: 'Design the frontend architecture of a collaborative real-time document editor — covering CRDTs/OT, cursor presence, offline support, and rich-text rendering.',
  difficulty: 'advanced',
  estimatedMinutes: 60,
  company: ['Google', 'Notion', 'Figma'],
  relatedTopics: ['websockets', 'state-management', 'offline-first', 'data-structures'],
  tags: ['crdt', 'operational-transform', 'collaborative-editing', 'rich-text', 'offline', 'presence'],
  flow: {
    requirements: {
      functional: [
        'Real-time collaborative text editing with multiple cursors',
        'Rich text formatting (bold, italic, headings, lists, tables)',
        'Offline editing with automatic sync on reconnect',
        'Version history with ability to restore previous states',
        'Comments and suggestions inline with document content',
        'Cursor presence showing collaborator positions and selections',
      ],
      nonFunctional: [
        'Keystroke-to-render latency < 16ms (60fps typing)',
        'Remote changes visible within 100ms of server receipt',
        'Conflict-free merging — no user edits are lost',
        'Support 50+ simultaneous editors on one document',
        'Offline edits sync correctly after hours-long disconnection',
        'Document load time < 2s for 100-page documents',
      ],
      clarifyingQuestions: [
        'What level of formatting is needed? (Answer: Full rich text, block-level and inline)',
        'How many simultaneous editors? (Answer: Up to 50 concurrent)',
        'Offline support duration? (Answer: Indefinite — must merge on reconnect)',
        'Do we need real-time cursors or just document sync? (Answer: Both)',
        'Target platforms? (Answer: Web primary, mobile secondary)',
      ],
    },
    estimation: {
      assumptions: [
        'Average document: 50KB of content, 200 blocks',
        'Average typing speed: 5 characters/second per user',
        'WebSocket message size per operation: ~100 bytes',
        '50 concurrent editors = 250 ops/second inbound to client',
      ],
      calculations: [
        { label: 'Ops per second (50 users)', value: '50 * 5 = 250 ops/sec' },
        { label: 'WebSocket bandwidth per client', value: '250 * 100B = 25KB/s inbound' },
        { label: 'CRDT document overhead', value: '~2-3x raw text size (tombstones + metadata)' },
        { label: 'Presence updates', value: '50 users * 10 updates/sec = 500 msgs/sec' },
      ],
    },
    highLevel: {
      components: [
        'Editor Core (ProseMirror/Slate/Tiptap)',
        'CRDT Engine (Yjs/Automerge)',
        'WebSocket Connection Manager',
        'Presence Service (cursors, selections, avatars)',
        'Offline Queue + IndexedDB persistence',
        'Document Renderer (virtual block list)',
        'Toolbar / Formatting Controls',
        'Version History Timeline',
      ],
      description: 'The editor uses a CRDT (Yjs) as the source of truth for document state. Local edits apply instantly to the CRDT and render immediately. A WebSocket connection syncs CRDT updates to the server, which broadcasts to other clients. Offline edits accumulate in the local CRDT and merge automatically on reconnect. Presence (cursors/selections) travels on a separate lightweight channel.',
      diagram: `User Input -> Editor Core (ProseMirror) -> CRDT (Yjs) -> Local Render
                                                          |
                                              WebSocket Sync Provider
                                                          |
                                              Server (y-websocket) -> Other Clients
                                                          |
                                              Presence Channel (cursors/awareness)`,
    },
    deepDive: {
      sections: [
        {
          title: 'CRDT vs Operational Transform',
          content: `I would choose CRDTs (specifically Yjs) over OT for this design. OT requires a central server to transform and order operations — if the server is down, collaboration stops. CRDTs are conflict-free by design: each client can apply edits independently and convergence is guaranteed mathematically. Yjs is compact (uses a YATA-based CRDT), supports rich-text via Y.XmlFragment, and has proven integrations with ProseMirror and Slate. The tradeoff is higher memory overhead (~2-3x) due to tombstones, but for documents under 10MB this is acceptable.`,
        },
        {
          title: 'Rendering Architecture',
          content: `For large documents (100+ pages), we cannot render all blocks in the DOM. I would implement a virtualized block renderer: only blocks within the viewport (plus a buffer of ~10 above/below) are mounted. Each block is a ProseMirror node view that subscribes to its corresponding CRDT fragment. This keeps DOM nodes under 200 even for massive documents. Scroll position is maintained via a sentinel element with calculated height based on block estimates.`,
        },
        {
          title: 'Offline-First Strategy',
          content: `The CRDT (Yjs) state is persisted to IndexedDB on every change using y-indexeddb. On app load, the document hydrates from IndexedDB first (instant load), then connects to the server to pull missing updates. If the network drops, edits continue locally. On reconnect, the sync provider exchanges state vectors — only missing updates are transferred. This handles hours-long offline sessions gracefully because CRDT merge is commutative and idempotent.`,
        },
        {
          title: 'Presence and Cursors',
          content: `Cursor positions are broadcast via Yjs awareness protocol — a lightweight ephemeral state layer. Each client publishes {cursor position, selection range, user info} at ~10Hz. Remote cursors are rendered as colored carets with name labels. To avoid jitter, cursor positions reference CRDT item IDs (stable across edits) rather than absolute offsets. Stale presence entries (no heartbeat for 30s) are automatically removed.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Conflict resolution strategy',
          option1: 'CRDT (Yjs) — decentralized, offline-capable',
          option2: 'OT (ShareDB) — centralized, lower memory',
          chosen: 'CRDT (Yjs)',
          why: 'Offline-first is a hard requirement; CRDTs guarantee convergence without a central server',
        },
        {
          decision: 'Editor framework',
          option1: 'ProseMirror — mature, full control, steep learning curve',
          option2: 'Slate.js — React-native, simpler API, less battle-tested',
          chosen: 'ProseMirror (via Tiptap)',
          why: 'ProseMirror has proven CRDT bindings (y-prosemirror) and handles complex schemas better',
        },
        {
          decision: 'Document persistence',
          option1: 'Store full CRDT state (enables offline merge)',
          option2: 'Store rendered HTML (smaller, simpler)',
          chosen: 'Full CRDT state',
          why: 'Required for correct offline merge and version history with per-character attribution',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'CRDT document size grows unbounded with edit history (tombstones)',
        'WebSocket fanout with 50+ editors creates message storms',
        'Large documents cause slow initial load and high memory usage',
        'Presence updates at 10Hz * 50 users = 500 msgs/sec per client',
      ],
      solutions: [
        'Periodic CRDT garbage collection — compact tombstones for deleted content older than 30 days',
        'Server-side update batching — coalesce rapid edits into fewer broadcasts (50ms window)',
        'Lazy-load document sections — only fetch blocks near the viewport initially',
        'Throttle presence updates to 5Hz and batch multiple cursors per message frame',
      ],
    },
  },
  externalLinks: [
    { title: 'Yjs — Shared Editing CRDT', url: 'https://docs.yjs.dev/', type: 'documentation' },
    { title: 'CRDTs for Mortals (talk)', url: 'https://www.youtube.com/watch?v=DEcwa68f-jY', type: 'video' },
    { title: 'ProseMirror Guide', url: 'https://prosemirror.net/docs/guide/', type: 'documentation' },
  ],
}
