import { UseCase } from '@/types/domain'

export const designChatSystem: UseCase = {
  slug: 'design-chat-system',
  name: 'Design a Chat System',
  description: 'Design a real-time messaging platform like WhatsApp/Messenger — covering WebSocket connections, message delivery guarantees, group chat, and end-to-end encryption.',
  difficulty: 'advanced',
  estimatedMinutes: 45,
  company: ['Meta', 'Microsoft', 'Uber'],
  relatedTopics: ['message-queues', 'real-time', 'consistent-hashing'],
  tags: ['websocket', 'real-time', 'messaging', 'presence', 'e2e-encryption', 'delivery-guarantees'],
  flow: {
    requirements: {
      functional: [
        'One-on-one messaging between users',
        'Group chat (up to 500 members)',
        'Message delivery indicators (sent, delivered, read)',
        'Online/offline presence indicators',
        'Media sharing (images, videos, documents)',
        'Message history and search',
        'Push notifications for offline users',
      ],
      nonFunctional: [
        'Real-time delivery — message arrives within 100ms for online users',
        'Message ordering guaranteed within a conversation',
        'No message loss — at-least-once delivery guarantee',
        'Support 1B monthly active users, 100M concurrent connections',
        'End-to-end encryption for 1:1 chats',
        'Minimal battery/data usage on mobile clients',
      ],
      clarifyingQuestions: [
        'Do we need end-to-end encryption? (Answer: Yes for 1:1, server-side encryption for groups)',
        'What is the maximum group size? (Answer: 500 members)',
        'Should we support message editing/deletion? (Answer: Yes, with "message deleted" placeholder)',
        'How long should we retain messages? (Answer: Forever for personal chats, 1 year for groups)',
        'Do we need voice/video calling? (Answer: Out of scope for this design, focus on text messaging)',
        'What happens when a user is offline for days? (Answer: Messages queued, delivered on reconnect + push notification)',
      ],
    },
    estimation: {
      assumptions: [
        '1B MAU, 100M concurrent connections at peak',
        'Average user sends 40 messages/day',
        'Average message size: 100 bytes (text) to 1MB (media)',
        'Each user is in 10 group chats on average',
        'Average group size: 20 members',
        '70% of messages are 1:1, 30% are group messages',
      ],
      calculations: [
        { label: 'Messages/day', value: '1B users x 40 msgs = 40B messages/day' },
        { label: 'Messages/second', value: '40B / 86400 = ~460K messages/sec' },
        { label: 'Concurrent WebSocket connections', value: '100M (peak)' },
        { label: 'Storage/day (text only)', value: '40B x 100B = 4TB/day' },
        { label: 'Storage/day (with media)', value: '~60TB/day (assuming 5% messages have media)' },
        { label: 'WebSocket servers needed', value: '100M connections / 100K per server = 1,000 servers' },
      ],
    },
    highLevel: {
      components: [
        'WebSocket Gateway (connection management)',
        'Chat Service (message routing)',
        'Message Queue (Kafka for async delivery)',
        'Message Storage (Cassandra for chat history)',
        'Presence Service (online/offline status)',
        'Group Service (membership management)',
        'Notification Service (push for offline users)',
        'Media Service (upload/download + CDN)',
        'Session Service (maps user to WebSocket server)',
      ],
      description: 'Users maintain persistent WebSocket connections to gateway servers. When User A sends a message to User B, the Chat Service looks up which gateway server B is connected to (via Session Service) and routes the message there. If B is offline, the message is queued and a push notification is sent. Messages are stored in Cassandra partitioned by conversation_id for efficient history retrieval. A presence service tracks online/offline status using heartbeats.',
      diagram: `User A (WebSocket) -> Gateway Server 1 -> Chat Service -> Session Service (find User B's server)
                                                              |
                                                    [User B online?]
                                                    /              \\
                                              [Yes]                [No]
                                                |                    |
                                    Route to Gateway         Queue in Kafka +
                                    Server 2 -> User B       Push Notification
                                                              |
                                                    Message Storage (Cassandra)
                                                    (write for both paths)

Presence Service <- heartbeats from all connected clients (every 30s)
Group Service -> fan-out group messages to all online members`,
    },
    deepDive: {
      sections: [
        {
          title: 'WebSocket Connection Management',
          content: `Each client maintains a persistent WebSocket connection to a gateway server. Connection assignment uses consistent hashing on user_id, so reconnections usually hit the same server (preserving in-memory session state).

**Connection lifecycle:**
1. Client connects via WebSocket to a gateway (load balanced)
2. Gateway authenticates the connection (JWT token)
3. Gateway registers (user_id -> gateway_server_id) in the Session Service (Redis)
4. Client sends a heartbeat every 30 seconds
5. If no heartbeat for 90 seconds, mark user offline and clean up

**Scaling:** Each gateway server handles ~100K concurrent WebSocket connections (limited by file descriptors and memory). With 100M concurrent users, we need ~1,000 gateway servers. Auto-scaling based on connection count.

**Reconnection:** Client libraries implement exponential backoff with jitter. On reconnect, the client sends its last received message sequence number, and the server replays any missed messages.`,
        },
        {
          title: 'Message Delivery Guarantees',
          content: `We implement at-least-once delivery with client-side deduplication:

**Message flow (1:1):**
1. Sender sends message with client-generated UUID
2. Server ACKs receipt immediately (tick 1: "sent")
3. Server routes to recipient's gateway
4. Recipient's device ACKs receipt (tick 2: "delivered")
5. Recipient opens the conversation (tick 3: "read")

**Ordering:** Messages within a conversation use a server-assigned monotonically increasing sequence number. The client renders messages ordered by sequence number, not by arrival time. This handles out-of-order delivery from retries.

**Deduplication:** Each message has a unique client-generated UUID. If the server receives a duplicate (due to client retry), it returns the same ACK without re-processing. The recipient also deduplicates by UUID before displaying.

**Offline delivery:** When the recipient comes online, the server delivers all queued messages in sequence order. We use Kafka as the queue — messages are retained for 30 days. After 30 days, they're only retrievable from the persistent store (Cassandra).`,
        },
        {
          title: 'Group Chat Message Fan-out',
          content: `Group messages require fan-out to all online group members:

**Small groups (<100 members):** Fan-out on write. The Chat Service looks up all group members, checks which are online (Session Service), and routes the message to each online member's gateway. Offline members get queued messages + push notification.

**Large groups (100-500 members):** The same approach but with parallelized fan-out. A dedicated group fan-out worker pool handles the distribution. We accept slightly higher latency (200ms vs 100ms) for large groups.

**Message storage for groups:** Instead of storing N copies (one per member), we store one copy partitioned by (group_id, sequence_number). Each member has a pointer tracking their last-read sequence number. This saves massive storage.

**Membership changes:** When a user joins a group, they get access to messages from that point forward only (not historical messages, by default). When removed, their client deletes the local cache.`,
        },
        {
          title: 'Presence System Design',
          content: `The presence system tracks who is online/offline/typing:

**Heartbeat approach:** Each connected client sends a lightweight heartbeat every 30 seconds. The Presence Service stores: {user_id: last_heartbeat_timestamp} in Redis with a 90-second TTL. If TTL expires, user is "offline."

**Presence fan-out problem:** If User A has 500 contacts, do we notify all 500 every time A comes online? No — that's expensive. Instead:

1. Presence is only pushed to users who have the chat open with User A
2. For the contact list, presence is fetched on-demand (pull model) with a 30-second cache
3. "Last seen at" timestamp is updated when a user goes offline

**Typing indicators:** Ephemeral — sent via WebSocket, never stored. Only forwarded to users in the active conversation. Auto-expires after 3 seconds if no new typing event.

**Battery optimization:** On mobile, heartbeat interval increases to 5 minutes when app is backgrounded. The OS push notification channel handles wake-up for new messages.`,
        },
        {
          title: 'End-to-End Encryption (Signal Protocol)',
          content: `For 1:1 chats, we implement the Signal Protocol (Double Ratchet):

**Key exchange:** When two users first chat, they perform an X3DH (Extended Triple Diffie-Hellman) key agreement. Each user has a long-term identity key and ephemeral pre-keys uploaded to the server.

**Message encryption:** Each message is encrypted with a unique message key derived from the ratchet state. Even if one key is compromised, past and future messages remain secure (forward secrecy + future secrecy).

**Server's role:** The server NEVER sees plaintext. It stores and forwards encrypted blobs. The server stores public pre-keys to facilitate initial key exchange between users who haven't communicated before.

**Group chats:** E2E encryption for groups uses Sender Keys (each member has a symmetric key for sending). When membership changes, all sender keys are rotated. For groups >100, we use server-side encryption instead (performance tradeoff).

**Key verification:** Users can verify each other's identity keys via QR code scanning (out-of-band verification).`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Connection protocol',
          option1: 'WebSocket (persistent, bidirectional)',
          option2: 'Long polling (simpler, more firewall-friendly)',
          chosen: 'WebSocket',
          why: 'Lower latency (no HTTP overhead per message), lower battery usage (no repeated connection setup), true bidirectional communication needed for typing indicators and presence',
        },
        {
          decision: 'Message ordering',
          option1: 'Client timestamps (simple but unreliable)',
          option2: 'Server-assigned sequence numbers (reliable but adds latency)',
          chosen: 'Server-assigned sequence numbers',
          why: 'Client clocks can be wrong. Sequence numbers guarantee total ordering within a conversation. The ~5ms additional latency for server assignment is acceptable.',
        },
        {
          decision: 'Group message storage',
          option1: 'Store one copy per member (fan-out on write to storage)',
          option2: 'Store one copy per group (members read from shared store)',
          chosen: 'One copy per group',
          why: 'A 500-member group would need 500x storage otherwise. Single copy with per-member read pointers is far more efficient.',
        },
        {
          decision: 'Presence propagation',
          option1: 'Push presence to all contacts immediately',
          option2: 'Pull-based presence with caching',
          chosen: 'Hybrid (push to active conversations, pull for contact list)',
          why: 'Pushing to 500 contacts for every online/offline transition is wasteful. Most contacts don\'t care in real-time. Push only where users are actively looking.',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'WebSocket gateway servers — 100M concurrent connections require 1,000+ servers',
        'Session Service (Redis) — hot key problem for celebrity accounts',
        'Group fan-out for large groups (500 members x 460K msgs/sec)',
        'Message storage growth — 60TB/day including media',
        'Cross-datacenter message routing latency',
      ],
      solutions: [
        'Gateway auto-scaling based on connection count, with graceful connection draining during scale-in',
        'Session Service: shard Redis by user_id hash, replicate across regions for low-latency lookups',
        'Group fan-out: dedicated worker pool with priority queuing (small groups first, large groups batched)',
        'Storage tiering: hot messages (7 days) in SSD-backed Cassandra, cold messages in S3 with a retrieval layer',
        'Multi-region deployment: route messages within the same region when possible, async replication for cross-region conversations',
      ],
    },
  },
  externalLinks: [
    { title: 'WhatsApp Architecture at Scale', url: 'https://www.youtube.com/watch?v=vvhC64hQZMk', type: 'video' },
    { title: 'Signal Protocol Documentation', url: 'https://signal.org/docs/', type: 'documentation' },
    { title: 'Facebook Messenger Engineering', url: 'https://engineering.fb.com/2014/10/09/production-engineering/building-mobile-first-infrastructure-for-messenger/', type: 'article' },
  ],
}
