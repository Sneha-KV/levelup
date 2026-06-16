import { UseCase } from '@/types/domain'

export const designChatAppFe: UseCase = {
  slug: 'design-chat-app-fe',
  name: 'Design Chat Application (Frontend)',
  description: 'Design the frontend of a real-time messaging app — covering WebSocket management, typing indicators, message ordering, and offline message queuing.',
  difficulty: 'intermediate',
  estimatedMinutes: 45,
  company: ['Slack', 'Discord', 'Meta'],
  relatedTopics: ['websockets', 'state-management', 'virtualization', 'offline-first'],
  tags: ['websocket', 'real-time', 'typing-indicators', 'message-ordering', 'presence', 'notifications'],
  flow: {
    requirements: {
      functional: [
        'Send and receive messages in real-time (text, emoji, files)',
        'Typing indicators showing who is currently composing',
        'Message status: sent, delivered, read receipts',
        'Channel/DM list with unread counts and last message preview',
        'Message threading and replies',
        'Search across message history',
      ],
      nonFunctional: [
        'Message delivery latency < 200ms end-to-end',
        'Typing indicator appears within 100ms of first keystroke',
        'Support 500+ channels without performance degradation',
        'Smooth scrolling through 100K+ message history',
        'Offline: queue messages, deliver on reconnect',
        'Reconnection with zero message loss (gap detection)',
      ],
      clarifyingQuestions: [
        'Scale of channels per user? (Answer: 50-500 channels)',
        'Message history depth needed client-side? (Answer: Last 50 per channel, paginate on scroll)',
        'File sharing requirements? (Answer: Images, PDFs, up to 100MB via pre-signed URLs)',
        'End-to-end encryption? (Answer: Not for v1, server can read messages)',
        'Notification strategy? (Answer: Push + in-app badge, respect mute settings)',
      ],
    },
    estimation: {
      assumptions: [
        'Active user receives ~200 messages/hour across all channels',
        'Average message payload: 500 bytes (text + metadata)',
        'Typing events: throttled to 1 per 3 seconds per user',
        '50 channels active simultaneously on WebSocket',
      ],
      calculations: [
        { label: 'Inbound messages per second', value: '200/3600 = ~0.06/sec per user (bursty)' },
        { label: 'WebSocket bandwidth (messages)', value: '200 msgs/hr * 500B = 100KB/hr' },
        { label: 'Typing indicator bandwidth', value: '50 channels * 5 users typing * 100B/3s = 8KB/s peak' },
        { label: 'Channel list DOM nodes', value: '500 channels * ~5 nodes = 2500 (needs virtualization at this scale)' },
      ],
    },
    highLevel: {
      components: [
        'WebSocket Connection Manager (reconnection, heartbeat)',
        'Message Store (per-channel normalized cache)',
        'Real-time Event Router (dispatch by event type)',
        'Typing Indicator Service (debounced publishing)',
        'Channel List (virtualized, sorted by activity)',
        'Message List (virtualized, bi-directional scroll)',
        'Notification Manager (badge counts, push)',
        'Offline Queue (IndexedDB + retry logic)',
      ],
      description: 'A single multiplexed WebSocket connection handles all real-time events (messages, typing, presence, read receipts). Events are dispatched by type to handlers that update the normalized store. The message list uses bi-directional virtualization (scroll up for history, new messages append at bottom). Channel list subscribes to unread count updates. Offline messages are queued in IndexedDB and flushed with ordering guarantees on reconnect.',
      diagram: `WebSocket (multiplexed) -> Event Router -> Message Handler -> Message Store -> Message List UI
                                              |-> Typing Handler -> Typing State -> Typing Indicator UI
                                              |-> Presence Handler -> Presence State -> Channel List UI
                                              |-> Read Receipt Handler -> Message Status UI
                     Offline Queue (IndexedDB) <-> Connection Manager (reconnect + gap fill)`,
    },
    deepDive: {
      sections: [
        {
          title: 'WebSocket Connection Management',
          content: `A single WebSocket connection multiplexes all channels via a subscription model. On connect, the client sends a subscribe message listing active channel IDs. Connection management handles: (1) Exponential backoff reconnection (1s, 2s, 4s... max 30s). (2) Heartbeat ping/pong every 30s to detect dead connections. (3) Gap detection on reconnect — client sends last-received message timestamp; server replays missed messages. (4) Connection state machine: CONNECTING -> CONNECTED -> SUBSCRIBING -> ACTIVE -> DISCONNECTED. The UI shows connection status and disables send during reconnection.`,
        },
        {
          title: 'Message Ordering and Consistency',
          content: `Messages must appear in consistent order across clients. Each message gets a server-assigned monotonic sequence number per channel. Client displays messages sorted by sequence number. Optimistic messages (sent but not yet acknowledged) get a temporary client-generated ID and sort at the end. On ACK, the optimistic message is replaced with the server-confirmed version (potentially reordered if other messages arrived first). This handles clock skew between clients.`,
        },
        {
          title: 'Typing Indicators',
          content: `Typing is a lightweight presence signal. On keypress in the input, publish a "typing" event — but throttle to max once per 3 seconds per channel. Stop-typing triggers after 5 seconds of inactivity or on message send. Server broadcasts typing events only to users currently viewing that channel (not all subscribers). Client-side, typing state auto-expires after 6 seconds without a refresh (handles cases where stop-typing is lost). Display logic: show up to 3 names, then "X others are typing...".`,
        },
        {
          title: 'Bi-directional Virtualized Message List',
          content: `The message list scrolls up for history and appends new messages at the bottom. This requires bi-directional virtualization: (1) Only render messages in/near viewport (~30 items with overscan). (2) Scroll-up triggers pagination API call, prepends messages without jumping scroll position (maintain scrollTop relative to first visible item). (3) New messages append at bottom; if user is scrolled to bottom, auto-scroll; if scrolled up, show "X new messages" badge. (4) Variable height messages require measuring after render and caching heights.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Real-time transport',
          option1: 'WebSocket (persistent, bidirectional, low latency)',
          option2: 'Server-Sent Events + REST POST (simpler, HTTP-native)',
          chosen: 'WebSocket',
          why: 'Chat requires bidirectional low-latency communication; SSE is receive-only and adds REST overhead for sends',
        },
        {
          decision: 'Message storage on client',
          option1: 'In-memory only (simple, lost on refresh)',
          option2: 'IndexedDB persistence (offline access, faster reload)',
          chosen: 'IndexedDB with in-memory cache',
          why: 'Enables offline message viewing and instant channel switching without re-fetching from server',
        },
        {
          decision: 'Channel subscription model',
          option1: 'Subscribe to all channels on connect (simple, more bandwidth)',
          option2: 'Subscribe only to visible channel (complex, less bandwidth)',
          chosen: 'Subscribe to all for metadata, full stream only for active channel',
          why: 'Need unread counts for all channels, but full message content only for the channel being viewed',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'WebSocket connection drops under poor network (mobile)',
        'Channel list performance with 500+ channels and frequent updates',
        'Message history fetch latency when scrolling up rapidly',
        'Memory usage with many channels holding cached messages',
      ],
      solutions: [
        'Implement connection resilience: offline queue, gap detection, and progressive reconnection with jitter',
        'Virtualize channel list and batch unread count updates (coalesce within 500ms window)',
        'Prefetch 2 pages of history when user starts scrolling up; cache in IndexedDB for instant re-access',
        'LRU eviction of message caches — keep last 50 messages for recent 20 channels, evict others to IndexedDB',
      ],
    },
  },
  externalLinks: [
    { title: 'Slack Architecture (Real-time Messaging)', url: 'https://slack.engineering/flannel-an-application-level-edge-cache-to-make-slack-scale/', type: 'article' },
    { title: 'Discord Engineering - Message Rendering', url: 'https://discord.com/blog/how-discord-stores-trillions-of-messages', type: 'article' },
    { title: 'WebSocket API (MDN)', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSocket', type: 'documentation' },
  ],
}
