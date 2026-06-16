import { Topic } from '@/types/domain'

export const realTime: Topic = {
  slug: 'real-time',
  name: 'Real-Time Communication',
  description: 'Design robust real-time systems using WebSockets, SSE, and long polling with proper reconnection, multiplexing, and presence management',
  domainSlug: 'frontend',
  category: 'data-communication',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['state-management', 'data-fetching'],
  relatedTopics: ['offline-first', 'performance', 'frontend-security'],
  tags: ['WebSocket', 'SSE', 'real-time', 'presence', 'Socket.io', 'reconnection', 'multiplexing'],
  learn: {
    sections: [
      {
        id: 'realtime-overview',
        title: 'Real-Time Communication Patterns',
        type: 'text',
        content: {
          body: 'Real-time communication enables instant data delivery from server to client without polling. The choice between WebSockets, Server-Sent Events (SSE), and long polling depends on the communication pattern (bidirectional vs unidirectional), infrastructure constraints, and latency requirements.',
          keyPoints: [
            'WebSocket: full-duplex, bidirectional connection over a single TCP socket. Best for chat, gaming, collaborative editing.',
            'Server-Sent Events (SSE): unidirectional server-to-client stream over HTTP. Built-in reconnection, event IDs, and simpler infrastructure (works with HTTP/2).',
            'Long Polling: client sends a request, server holds it open until data is available. Fallback when WebSocket/SSE are blocked.',
            'HTTP/2 Server Push (deprecated in most browsers) and WebTransport (emerging, UDP-based) are newer alternatives.',
            'The right choice depends on: direction of data flow, message frequency, infrastructure (load balancers, proxies), and browser support requirements.',
          ],
          realWorld: 'Slack uses WebSockets for real-time messaging with SSE fallback. Discord uses WebSockets with ETF (Erlang Term Format) binary encoding for efficiency. GitHub uses SSE for notification updates.',
        },
      },
      {
        id: 'websocket-lifecycle',
        title: 'WebSocket Lifecycle & Management',
        type: 'text',
        content: {
          body: 'A WebSocket connection has a well-defined lifecycle: open, message exchange, and close. Production systems must handle the entire lifecycle including authentication, heartbeats, graceful degradation, and state recovery after disconnection.',
          keyPoints: [
            'Handshake: starts as HTTP Upgrade request. Authentication typically happens via token in the URL query param or first message (cookies work but have CSRF risks).',
            'Connection states: CONNECTING (0), OPEN (1), CLOSING (2), CLOSED (3). Always check readyState before sending.',
            'Heartbeat/ping-pong: send periodic pings to detect dead connections. If no pong within timeout, close and reconnect. Servers also detect stale clients this way.',
            'Graceful close: use close codes (1000 = normal, 1001 = going away, 4000+ = application-specific) to communicate shutdown reason.',
            'Message framing: WebSocket supports text (JSON) and binary (ArrayBuffer/Blob) frames. Binary is 2-10x more efficient for high-throughput scenarios.',
          ],
          realWorld: 'Discord sends a heartbeat every 41.25 seconds (server-specified interval). If the client misses an ACK, it reconnects and resumes from the last sequence number.',
        },
      },
      {
        id: 'reconnection-strategies',
        title: 'Reconnection & Reliability',
        type: 'text',
        content: {
          body: 'Network connections drop. Mobile users switch between WiFi and cellular. Servers restart during deployments. A robust real-time system must reconnect transparently and recover missed messages without data loss or duplicate processing.',
          keyPoints: [
            'Exponential backoff with jitter: reconnect delays grow exponentially (1s, 2s, 4s, 8s...) with random jitter to prevent thundering herd when a server restarts',
            'Resume tokens: server issues a session ID and sequence number. On reconnect, client sends these to receive only missed messages (not full replay).',
            'Offline queue: messages generated while disconnected are queued locally and flushed on reconnect (ordered by sequence number).',
            'Connection state machine: Disconnected -> Connecting -> Connected -> Reconnecting. UI should reflect state without alarming the user.',
            'Maximum reconnect attempts: after N failures, stop reconnecting and prompt the user (avoid infinite battery drain on mobile).',
          ],
          realWorld: 'Figma maintains a sequence number for every operation. On reconnect, the client sends its last seen sequence — the server replays missed operations, ensuring the canvas is always consistent.',
        },
      },
      {
        id: 'multiplexing-and-channels',
        title: 'Multiplexing & Channel Architecture',
        type: 'text',
        content: {
          body: 'A single WebSocket connection can carry multiple logical channels (chat rooms, notification feeds, presence). Multiplexing avoids the overhead of many TCP connections while organizing messages by topic.',
          keyPoints: [
            'Channel-based architecture: messages include a channel/topic identifier. Client subscribes to channels; server routes messages to subscribed clients only.',
            'Protocol design: wrap messages in an envelope { channel, event, payload, id }. This enables routing, acknowledgment, and replay.',
            'Subscription management: subscribe/unsubscribe to channels over the same connection. Server tracks subscriptions per connection.',
            'Backpressure: if the client cannot process messages fast enough, implement flow control (pause/resume) or server-side buffering with TTL.',
            'Socket.io rooms: a popular abstraction — clients join/leave rooms, server broadcasts to all room members. Handles reconnection and fallback to polling automatically.',
          ],
          realWorld: 'Slack multiplexes all workspace activity over a single WebSocket: messages, reactions, typing indicators, and presence updates all share one connection with channel-based routing.',
        },
      },
      {
        id: 'presence-and-typing',
        title: 'Presence Systems & Typing Indicators',
        type: 'text',
        content: {
          body: 'Presence (online/offline/idle status) and typing indicators are staple features of collaborative apps. They require careful design to avoid excessive network traffic, handle edge cases (tab switching, network drops), and scale to thousands of concurrent users.',
          keyPoints: [
            'Presence heartbeat: client sends periodic presence signals (every 30-60s). Server marks user as offline if no heartbeat received within timeout (heartbeat interval + grace period).',
            'Idle detection: use Page Visibility API and user interaction timestamps to transition between active/idle/offline states locally, then propagate to server.',
            'Typing indicators: debounce keystrokes (send "typing" event at most every 2-3 seconds). Auto-expire after 5 seconds of no typing events. Never persist typing state.',
            'Fan-out optimization: for a channel with 1000 members, broadcasting each typing event is expensive. Batch presence updates, use "typing: [user1, user2]" instead of individual events.',
            'Scalability: presence at scale requires distributed state (Redis pub/sub, CRDT counters). A single server cannot track presence for millions of users.',
          ],
          realWorld: 'Discord shows "X is typing..." with a 10-second expiry. Presence is tracked per-guild with efficient fan-out — only members of the same channel receive updates. Figma shows collaborator cursors in real-time using a lightweight position-broadcast protocol.',
        },
      },
    ],
  },
  visualize: {
    type: 'sequence-diagram',
    description: 'Visualize real-time communication flows: connection lifecycle, message routing, reconnection, and presence updates',
    controls: [
      {
        id: 'protocol',
        type: 'select',
        label: 'Protocol',
        options: ['websocket', 'sse', 'long-polling', 'websocket-with-fallback'],
        defaultValue: 'websocket',
      },
      {
        id: 'scenario',
        type: 'select',
        label: 'Scenario',
        options: ['normal-flow', 'reconnection', 'multiplexing', 'presence'],
        defaultValue: 'normal-flow',
      },
      {
        id: 'num-clients',
        type: 'slider',
        label: 'Number of Clients',
        min: 1,
        max: 5,
        defaultValue: 2,
      },
      {
        id: 'show-heartbeats',
        type: 'toggle',
        label: 'Show heartbeats',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Chat Room',
        description: 'Multiple users sending messages in real-time with typing indicators',
        config: { protocol: 'websocket', scenario: 'normal-flow', numClients: 3, showHeartbeats: false },
      },
      {
        name: 'Reconnection After Drop',
        description: 'Client loses connection, reconnects with exponential backoff, resumes from last sequence',
        config: { protocol: 'websocket', scenario: 'reconnection', numClients: 1, showHeartbeats: true },
      },
      {
        name: 'SSE Notification Stream',
        description: 'Server pushes notifications to client via SSE with automatic reconnection',
        config: { protocol: 'sse', scenario: 'normal-flow', numClients: 1, showHeartbeats: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'collaborative-whiteboard',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design the real-time communication architecture for a collaborative whiteboard (like Miro or FigJam). Multiple users can draw, add shapes, and move objects simultaneously. Design the WebSocket protocol, state synchronization, and presence system.',
        requirements: [
          'Design the WebSocket message protocol: define message types, envelope format, and channel structure for the whiteboard',
          'Handle concurrent edits: two users move the same shape simultaneously — define your conflict resolution approach',
          'Design the reconnection flow: what happens when a user disconnects for 30 seconds then reconnects — how is state recovered without full reload',
          'Implement presence: show collaborator cursors, selection highlights, and online indicators. Address performance at 20+ concurrent users.',
          'Address scalability: how does the architecture handle a board with 1000+ objects and 50 concurrent editors without overwhelming client bandwidth',
        ],
        hints: [
          'Use operation-based messages (moveShape, addShape, deleteShape) rather than sending full board state. Each operation includes a vector clock or sequence number for ordering.',
          'For concurrent moves of the same shape: Last-Write-Wins with high-frequency updates (60fps cursor position, throttled to 10-20 updates/sec over the wire) creates smooth enough UX that conflicts are visually imperceptible.',
          'For presence at scale: batch cursor position updates (send every 50ms instead of every frame). Use spatial partitioning — only send cursor positions for users whose viewport overlaps with yours.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'chat-platform-architecture',
        difficulty: 'advanced',
        question: 'You are designing the real-time messaging architecture for a Slack-like team communication platform. Requirements: support 10,000+ concurrent users per workspace, channels with up to 5,000 members, real-time message delivery with <100ms latency, typing indicators, presence (online/idle/offline), read receipts, and message reactions. The system must handle graceful degradation during server deployments and network instability. Design the complete real-time architecture from client to server.',
        rubric: [
          { dimension: 'Protocol Design', criteria: 'Well-structured WebSocket protocol with message envelope, channel multiplexing, acknowledgments, and sequence numbers. Addresses binary vs text encoding trade-offs.' },
          { dimension: 'Connection Management', criteria: 'Robust reconnection with exponential backoff, session resumption, missed message replay, and offline queue. Handles deployment-related disconnections gracefully.' },
          { dimension: 'Presence & Typing at Scale', criteria: 'Efficient presence system that scales to 10K users. Typing indicators with proper debouncing and expiry. Fan-out optimization for large channels.' },
          { dimension: 'Server Architecture', criteria: 'Horizontally scalable WebSocket servers with pub/sub for cross-server message routing. Connection affinity, load balancing for WebSocket connections, and state management.' },
          { dimension: 'Reliability & Ordering', criteria: 'Message ordering guarantees (per-channel causal ordering). Handles duplicates, out-of-order delivery, and exactly-once semantics for critical operations (message send).' },
        ],
        referenceSolution: `**Protocol Design:**
- Envelope format: { type, channel, payload, id, seq, ack }
- Message types: message.new, message.update, message.delete, typing.start, typing.stop, presence.update, channel.subscribe, channel.unsubscribe, ack, heartbeat
- Binary encoding: MessagePack for production (30% smaller than JSON, faster parsing). JSON for debugging.
- Client sends: messages, typing events, presence updates, subscription changes, acks
- Server sends: messages from others, presence diffs, typing indicators, system events, acks

**Connection Management:**
- Single WebSocket per client multiplexing all channels
- Authentication: JWT token in initial HTTP upgrade request. Token refresh via a dedicated message type before expiry.
- Reconnection strategy:
  - Immediate first retry (server might have just restarted)
  - Then exponential backoff: 1s, 2s, 4s, 8s, 16s (cap at 30s)
  - Random jitter: +/- 20% to prevent thundering herd
  - Max attempts: 20, then show "Connection lost" banner with manual retry
- Session resumption: server issues session_id + last_seq on connect. Client sends these on reconnect. Server replays missed messages from a buffer (Redis stream with 5-minute retention).
- Offline queue: messages typed while offline stored in IndexedDB, flushed on reconnect with deduplication by client-generated message ID.

**Presence System:**
- Client state machine: Active -> Idle (5 min no interaction) -> Offline (connection lost)
- Heartbeat: every 30 seconds while active, every 60 seconds while idle
- Server timeout: mark offline after 90 seconds of no heartbeat
- Storage: Redis hash per workspace { userId: { status, lastSeen } }
- Fan-out: presence changes published to workspace channel. Client maintains local presence map.
- Optimization: batch presence updates — send diffs every 5 seconds instead of individual events

**Typing Indicators:**
- Client sends typing.start on first keystroke, then no more than once per 3 seconds while typing continues
- Server broadcasts to channel members (except sender)
- Client-side expiry: remove "typing" indicator after 5 seconds of no typing event from that user
- Large channels (>100 members): only show "N people are typing" instead of individual names. Limit broadcast to users who have the channel visible.

**Server Architecture:**
- WebSocket gateway servers (stateless, horizontally scaled): terminate connections, authenticate, route messages
- Redis Pub/Sub: cross-server message routing. Each gateway subscribes to channels its connected clients care about.
- Channel service: manages membership, permissions, message persistence (write to database + publish to Redis)
- Connection registry: Redis hash mapping userId -> gatewayServerId for targeted delivery (DMs, mentions)
- Load balancing: use layer-7 LB with connection-draining for deployments. During deployment: new connections go to new pods; existing connections are gracefully migrated (server sends "reconnect" message with target).

**Ordering & Reliability:**
- Per-channel message ordering: messages get a monotonically increasing sequence number per channel (generated by channel service, not client)
- Client-side ordering: buffer messages and sort by seq before rendering. Request missing sequences via explicit gap-fill request.
- Exactly-once for sends: client assigns an idempotency key (UUID). Server deduplicates within a 5-minute window.
- Ack mechanism: server acks message receipt with the assigned seq. Client retries unacked messages after 5 seconds.
- Read receipts: batched updates — client sends "read up to seq N" at most once per second. Server stores per-user-per-channel read position.

**Graceful Degradation:**
- Server deployment: connection drain sends "reconnect-to" message 30s before shutdown. Clients reconnect to healthy pods.
- Network degradation: if RTT exceeds 5s, switch to polling mode (long-poll every 10s) automatically. Resume WebSocket when latency improves.
- Server overload: backpressure via message buffering. If buffer exceeds limit, drop typing indicators (lowest priority) first, then presence, messages last.`,
        keyPoints: [
          'A single multiplexed WebSocket per client is more efficient than per-channel connections — reduces TCP overhead and simplifies reconnection',
          'Session resumption with sequence-based replay eliminates message loss during brief disconnections without requiring full state reload',
          'Presence and typing indicators require careful fan-out optimization at scale — batch updates and apply priority-based dropping under load',
          'Horizontal scaling requires a pub/sub layer (Redis) between WebSocket gateway servers for cross-server message routing',
          'Message ordering must be server-assigned (not client timestamps) to guarantee consistent ordering across all participants',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'WebSocket API - MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSocket', type: 'documentation' },
    { title: 'Server-Sent Events - MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events', type: 'documentation' },
    { title: 'Socket.io Documentation', url: 'https://socket.io/docs/v4/', type: 'documentation' },
    { title: 'How Discord Handles Push Request Bursts of Over a Million Per Minute', url: 'https://discord.com/blog/how-discord-handles-push-request-bursts-of-over-a-million-per-minute-with-consistents-hashing', type: 'article' },
  ],
}
