import { Topic } from '@/types/domain'

export const stateManagement: Topic = {
  slug: 'state-management',
  name: 'State Management',
  description: 'Master local vs global state, Flux/Redux patterns, server state, URL state, and state machines for scalable frontend architectures',
  domainSlug: 'frontend',
  category: 'state',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['javascript-essentials', 'react-fundamentals'],
  relatedTopics: ['component-architecture', 'rendering-strategies', 'performance'],
  tags: ['state', 'Redux', 'React Query', 'Zustand', 'state machines', 'architecture'],
  learn: {
    sections: [
      {
        id: 'state-categories',
        title: 'Categories of Frontend State',
        type: 'text',
        content: {
          body: 'Not all state is equal. Misidentifying what kind of state you have leads to over-engineering (global store for local state) or bugs (duplicating server state in client). The first step in state architecture is classifying your state.',
          keyPoints: [
            'UI state: ephemeral, component-local (modal open, input value, hover). Lives in component useState/useReducer.',
            'Client state: app-wide but not persisted server-side (theme, sidebar collapsed, selected tab). Small global store or context.',
            'Server state: data owned by the backend (user profile, product list, messages). Needs caching, invalidation, optimistic updates.',
            'URL state: current route, query params, hash. The most shareable state — bookmarkable, back-button friendly.',
            'Form state: complex validation, dirty tracking, field dependencies. Specialized libraries (React Hook Form, Formik) manage this best.',
          ],
          realWorld: 'Instagram (Meta) categorizes state into Relay-managed server state, Recoil atoms for client state, and local component state. This separation prevents prop drilling and avoids stale cache bugs.',
        },
      },
      {
        id: 'state-patterns',
        title: 'State Management Patterns',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Flux / Redux (Unidirectional)',
              description: 'Single global store. State is read-only. Changes happen through dispatched actions processed by pure reducer functions.',
              pros: ['Predictable state transitions', 'Time-travel debugging', 'Excellent devtools', 'Serializable state/actions'],
              cons: ['Boilerplate-heavy (actions, reducers, selectors)', 'All state updates are indirect (dispatch → reducer)', 'Overkill for simple apps'],
              bestFor: 'Large teams needing strict predictability — financial dashboards, complex forms, apps with undo/redo',
            },
            {
              name: 'Atomic / Signal-based (Recoil, Jotai, Zustand)',
              description: 'State split into independent atoms. Components subscribe only to atoms they use. Derived state computed automatically.',
              pros: ['Minimal boilerplate', 'Fine-grained reactivity (no wasted re-renders)', 'Easy code-splitting of state'],
              cons: ['Scattered state harder to reason about globally', 'Less built-in structure for large teams', 'Debugging can require tracing atom dependencies'],
              bestFor: 'Medium-complexity apps wanting simplicity with performance — dashboards, configurators, interactive tools',
            },
            {
              name: 'Server State Libraries (React Query, SWR)',
              description: 'Treats server data as a cache with automatic fetching, revalidation, and synchronization. Not a general state manager.',
              pros: ['Handles loading/error/stale states automatically', 'Background refetching keeps data fresh', 'Deduplicates identical requests', 'Optimistic updates built-in'],
              cons: ['Only for async server state — still need something for client state', 'Cache invalidation logic can get complex', 'Learning curve for cache key design'],
              bestFor: 'Any app that fetches data — replace manual useEffect + useState patterns entirely',
            },
            {
              name: 'State Machines (XState)',
              description: 'Model state as finite states with explicit transitions. Impossible states become impossible to represent.',
              pros: ['Eliminates impossible state combinations', 'Visual state charts for documentation', 'Handles complex async flows elegantly'],
              cons: ['Steeper learning curve', 'Verbose for simple toggle states', 'Team needs to understand FSM concepts'],
              bestFor: 'Complex UI workflows — multi-step forms, media players, connection status, payment flows',
            },
          ],
        },
      },
      {
        id: 'server-state-deep-dive',
        title: 'Server State: The Biggest Shift in Frontend',
        type: 'text',
        content: {
          body: 'The realization that 80% of "global state" in most apps is actually cached server data transformed frontend state management. Libraries like TanStack Query (React Query) and SWR treat server data as an external cache rather than owned state — with stale-while-revalidate semantics, background refetching, and automatic garbage collection.',
          keyPoints: [
            'Cache keys identify data — query invalidation targets specific keys after mutations',
            'Stale time vs cache time: stale data is shown immediately while refetching, garbage-collected after cache time',
            'Optimistic updates: update the UI immediately, roll back on server error',
            'Infinite queries and pagination built-in — no manual offset/cursor management',
            'Prefetching: fetch data before the user navigates (on hover, on route prefetch)',
          ],
          realWorld: 'Vercel adopted TanStack Query across their dashboard, eliminating 40% of their Redux store. Server state that previously required actions, reducers, thunks, and selectors became a single useQuery hook with automatic caching.',
        },
      },
      {
        id: 'url-as-state',
        title: 'URL as the Single Source of Truth',
        type: 'text',
        content: {
          body: 'The URL is the most underutilized state manager. Query parameters, path segments, and hash fragments are inherently shareable, bookmarkable, and back-button compatible. For any state that should survive a page refresh or be shareable via link, the URL is the right home.',
          keyPoints: [
            'Search filters, sort order, pagination — all belong in URL query params',
            'Modal/dialog open state: use a URL hash or query param so deep-linking works',
            'Tab/accordion selection: path segment or query param enables sharing specific views',
            'URL state syncs automatically with browser history (back/forward buttons work)',
            'Libraries like nuqs (Next.js), useSearchParams (React Router) make URL state as easy as useState',
          ],
          realWorld: 'Airbnb encodes all search filters (dates, guests, price range, amenities) in URL params. Users can share exact search results, and the back button correctly reverts filter changes.',
        },
      },
      {
        id: 'architecture-decisions',
        title: 'Designing State Architecture',
        type: 'text',
        content: {
          body: 'State architecture decisions should be made early but remain evolvable. The key principle: keep state as local as possible, lift only when necessary, and never duplicate server data into client stores.',
          keyPoints: [
            'Start local (useState), lift to parent when siblings need it, go global only when distant components share state',
            'Separate concerns: server state library + tiny client store + URL state. Never one monolithic store.',
            'Colocation: state lives next to the component that uses it. Reduces cognitive load and improves code-splitting.',
            'Derived state: compute from source state, never store separately (avoids sync bugs)',
            'State ownership: one source of truth per piece of data. If server owns it, client holds a cache — not a copy.',
          ],
          realWorld: 'Redux at Instagram evolved from a monolithic store to colocated Recoil atoms + Relay for server state. This reduced bundle size (code-split state) and eliminated categories of stale-data bugs.',
        },
      },
    ],
  },
  visualize: {
    type: 'state-management-viz',
    description: 'Visualize state flow, re-render cascades, and cache invalidation in different state management architectures',
    controls: [
      {
        id: 'pattern',
        type: 'select',
        label: 'State Pattern',
        options: ['redux', 'atomic', 'server-state', 'state-machine'],
        defaultValue: 'redux',
      },
      {
        id: 'component-count',
        type: 'slider',
        label: 'Component Tree Depth',
        min: 3,
        max: 8,
        defaultValue: 5,
      },
      {
        id: 'show-rerenders',
        type: 'toggle',
        label: 'Highlight re-renders',
        defaultValue: true,
      },
      {
        id: 'mutation-type',
        type: 'select',
        label: 'Trigger Action',
        options: ['local-update', 'global-update', 'server-mutation', 'optimistic-update'],
        defaultValue: 'global-update',
      },
    ],
    scenarios: [
      {
        name: 'Redux Prop Drilling Problem',
        description: 'Global update causes re-renders through entire tree — see the cascade',
        config: { pattern: 'redux', componentCount: 6, showRerenders: true, mutationType: 'global-update' },
      },
      {
        name: 'Atomic Fine-Grained Updates',
        description: 'Only components subscribed to changed atom re-render',
        config: { pattern: 'atomic', componentCount: 6, showRerenders: true, mutationType: 'local-update' },
      },
      {
        name: 'Optimistic Server Mutation',
        description: 'UI updates immediately, then reconciles with server response',
        config: { pattern: 'server-state', componentCount: 5, showRerenders: true, mutationType: 'optimistic-update' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'chat-app-state',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design the state architecture for a real-time chat application (like Slack or Discord). The app has: a channel list sidebar, a message feed with infinite scroll, message composition with typing indicators, user presence (online/offline/away), unread counts per channel, and message reactions. Define what state management solution handles each category and how they interact.',
        requirements: [
          'Classify each piece of state (UI, client, server, URL, real-time) and assign appropriate management approach',
          'Design the real-time synchronization strategy — how WebSocket events update local state/cache',
          'Handle optimistic updates for message sending (show immediately, reconcile with server)',
          'Address the unread count problem — how counts stay accurate across tabs and reconnections',
          'Design the state shape for the message feed supporting infinite scroll, new messages, and gap detection',
        ],
        hints: [
          'Messages are server state — use React Query/SWR with infinite query for history, but WebSocket pushes for new messages. The tricky part is merging paginated cache with real-time additions.',
          'Typing indicators and presence are ephemeral real-time state. They do not belong in a persistent store. A lightweight pub/sub or context scoped to the active channel works well.',
          'Unread counts need a reconciliation strategy: on reconnect, fetch server-authoritative counts. During active connection, increment locally on message events and reset on channel read.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'collaborative-editor-state',
        difficulty: 'advanced',
        question: 'You are designing the state management architecture for a collaborative document editor (like Google Docs or Notion). Multiple users edit simultaneously with real-time cursors and selections visible. The editor supports: rich text with formatting, embedded blocks (images, tables, code), comments/suggestions, version history, offline editing with sync-on-reconnect, and undo/redo that respects collaboration (my undo only undoes my changes). Design the complete state architecture. Address: the data model for document state, conflict resolution strategy, how local edits propagate to remote users, offline queue/sync, and the undo model.',
        rubric: [
          { dimension: 'Document state model', criteria: 'Uses appropriate CRDT or OT data structure. Explains trade-offs. Document state is not a simple string but a structured tree of operations/nodes.' },
          { dimension: 'Conflict resolution', criteria: 'Clear strategy for concurrent edits — either OT with central server ordering or CRDT with eventual consistency. Handles edge cases (concurrent delete + edit of same text).' },
          { dimension: 'Real-time propagation', criteria: 'Efficient sync protocol — batched operations, delta-only transmission, awareness protocol for cursors/selections separate from document ops.' },
          { dimension: 'Offline & reconnection', criteria: 'Operations queued locally during offline. On reconnect, rebases local changes against missed remote changes. Handles conflicts gracefully.' },
          { dimension: 'Undo model', criteria: 'Implements selective undo (undo only own operations) using operation inversion on the local operation stack, not global state snapshots.' },
        ],
        referenceSolution: `**Document State Model:**
- Tree-based CRDT (Yjs or Automerge) as the source of truth
- Document = tree of blocks (paragraph, heading, image, table, code)
- Each block contains inline content as a CRDT text sequence
- Metadata (comments, suggestions) stored as annotations with positional anchors
- Two layers: content layer (CRDT) + presentation layer (React component tree derived from CRDT)

**State Categories:**
- Document content: Yjs Y.Doc (CRDT) — single shared type, reactive bindings to React
- Cursors & selections: Y.Awareness protocol (ephemeral, not persisted)
- UI state: local useState/Zustand (toolbar state, sidebar open, zoom level)
- Server state: React Query for non-collaborative data (file list, permissions, version history)
- URL state: document ID in path, block anchor in hash for deep-linking

**Conflict Resolution:**
- CRDT (Yjs) provides automatic conflict-free merging
- No central ordering server needed — operations commute by design
- Concurrent insert at same position: resolved by client ID ordering (deterministic)
- Concurrent delete + format of same range: delete wins (text gone = formatting irrelevant)
- Block-level operations (move, nest): tree CRDT handles parent pointer conflicts

**Real-time Propagation:**
- WebSocket connection to sync server (y-websocket or Hocuspocus)
- Protocol: awareness updates (cursors) sent every 100ms, document ops batched every 50ms
- Binary encoding (Yjs update format) — typically 10-100 bytes per keystroke batch
- Awareness state: { user, cursor: { anchor, head }, color, name }
- Server acts as relay + persistence layer, not authority (CRDT is peer-to-peer capable)

**Offline & Reconnection:**
- All edits apply to local Yjs doc immediately (always writable offline)
- Operations stored in IndexedDB (y-indexeddb provider) for persistence
- On reconnect: Yjs sync protocol exchanges state vectors, sends only missing updates
- No rebase needed — CRDT merges automatically regardless of arrival order
- Conflict indicator UI for cases where merged result looks unexpected (user can review)

**Undo Model:**
- Yjs UndoManager tracks local operations per client in a stack
- Undo inverts only operations from the local client (selective undo)
- Remote operations that arrive between local ops are not affected by undo
- Stack captures operation ranges (not snapshots) — memory efficient
- Redo works as inverse of undo — pushing inverted ops back
- Undo scope can be configured per block or per transaction (e.g., one undo = one typing burst)

**Performance Considerations:**
- Virtualized rendering for long documents (only render visible blocks)
- React state derived from CRDT via observer pattern — fine-grained updates per block
- Awareness updates throttled and batched (cursor position every 100ms, not every keypress)
- Large binary assets (images) stored externally, referenced by URL in document tree`,
        keyPoints: [
          'CRDTs (Yjs/Automerge) eliminate conflict resolution complexity — operations merge automatically without central coordination',
          'Separate document state (CRDT) from UI state (local) from ephemeral state (awareness/cursors) — each has different lifetime and sync requirements',
          'Offline support is natural with CRDTs — local edits apply immediately, sync happens whenever connection resumes',
          'Selective undo requires tracking per-client operation stacks, not global state snapshots',
          'Performance at scale requires virtualized rendering, batched sync, and fine-grained reactive bindings from CRDT to component tree',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Redux Essentials - Redux Documentation', url: 'https://redux.js.org/tutorials/essentials/part-1-overview-concepts', type: 'documentation' },
    { title: 'TanStack Query Documentation', url: 'https://tanstack.com/query/latest/docs/framework/react/overview', type: 'documentation' },
    { title: 'XState Documentation', url: 'https://xstate.js.org/docs/', type: 'documentation' },
    { title: 'Application State Management with React - Kent C. Dodds', url: 'https://kentcdodds.com/blog/application-state-management-with-react', type: 'article' },
  ],
}
