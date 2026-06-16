import { Topic } from '@/types/domain'

export const chatSystem: Topic = {
  slug: 'chat-system',
  name: 'Design Chat System',
  description: 'Design a real-time messaging system with delivery guarantees, presence, and end-to-end encryption',
  domainSlug: 'system-design',
  category: 'interview-problems',
  difficulty: 'advanced',
  estimatedMinutes: 50,
  prerequisites: ['message-queues', 'load-balancing'],
  relatedTopics: ['rate-limiting', 'database-sharding', 'consistent-hashing'],
  tags: ['real-time', 'websocket', 'messaging', 'presence', 'encryption'],
  learn: {
    sections: [
      {
        id: 'chat-fundamentals',
        title: 'Chat System Fundamentals',
        type: 'text',
        content: {
          body: 'A real-time chat system (like WhatsApp, Slack, or Discord) must deliver messages with minimal latency, guarantee ordering, handle offline users, and scale to millions of concurrent connections. The core challenge is maintaining persistent bidirectional connections while ensuring no message is ever lost.',
          keyPoints: [
            'WebSocket is the primary protocol — persistent bidirectional connection over a single TCP socket',
            'Polling/long-polling are fallbacks for environments where WebSocket is unavailable',
            'Message ordering is guaranteed per-conversation using monotonically increasing sequence IDs',
            'At-least-once delivery with client-side deduplication ensures no message loss',
          ],
          realWorld: 'WhatsApp handles 100B+ messages/day with only 50 engineers. Discord maintains 10M+ concurrent WebSocket connections. Slack processes 1B+ messages/week.',
        },
      },
      {
        id: 'websocket-gateway',
        title: 'WebSocket Gateway Architecture',
        type: 'text',
        content: {
          body: 'The WebSocket gateway is a stateful service that maintains persistent connections with clients. Unlike stateless HTTP services, each gateway server holds thousands of active connections in memory, making load balancing and failover more complex.',
          keyPoints: [
            'Gateway servers maintain connection registry: user_id → connection object mapping',
            'Horizontal scaling requires a service discovery layer to locate which gateway holds a user\'s connection',
            'Connection registry stored in Redis: {user_id: gateway_server_id} for O(1) routing',
            'Heartbeat mechanism (ping/pong every 30s) detects dead connections and triggers cleanup',
          ],
          realWorld: 'Discord uses Elixir/Erlang for their gateway — one process per connection, millions of lightweight processes per node. WhatsApp uses Erlang with 2M+ connections per server.',
        },
      },
      {
        id: 'message-ordering',
        title: 'Message Ordering & Sequence IDs',
        type: 'text',
        content: {
          body: 'In distributed systems, clock skew makes timestamp-based ordering unreliable. Instead, chat systems use per-conversation monotonically increasing sequence IDs to establish a total order of messages within each conversation.',
          keyPoints: [
            'Each conversation has its own sequence counter — message N+1 always follows message N',
            'Server assigns sequence IDs on receipt (not client timestamps) to prevent clock skew issues',
            'Clients request messages since last_seen_sequence_id to sync missed messages',
            'For group chats: single sequence per group ensures all members see same order',
          ],
          realWorld: 'Slack uses per-channel sequence IDs (ts field). WhatsApp uses per-chat sequence numbers. Discord uses Snowflake IDs (roughly ordered by time, unique across the platform).',
        },
      },
      {
        id: 'delivery-receipts',
        title: 'Delivery Receipts: Sent/Delivered/Read',
        type: 'text',
        content: {
          body: 'Modern chat apps show message status: single check (sent to server), double check (delivered to recipient device), blue check (read by recipient). Each state transition requires a separate acknowledgment flow.',
          keyPoints: [
            'Sent: server ACKs receipt to sender — message is persisted and will be delivered',
            'Delivered: recipient device ACKs to server when message is received (even if app is in background)',
            'Read: recipient app sends read-receipt when message is displayed on screen',
            'Group chats: track per-member delivery/read status (fan-out of receipts)',
          ],
          realWorld: 'WhatsApp shows per-message status (sent/delivered/read). iMessage shows "Delivered" and "Read" timestamps. Slack shows "seen by N people" for channels.',
        },
      },
      {
        id: 'offline-e2e',
        title: 'Offline Queue & E2E Encryption',
        type: 'text',
        content: {
          body: 'When a user is offline, messages must be queued reliably and delivered when they reconnect. End-to-end encryption ensures even the server cannot read message content — only the sender and recipient hold decryption keys.',
          keyPoints: [
            'Offline message queue: persist messages in DB, deliver in-order on reconnect (pull model with sequence sync)',
            'E2E encryption: Signal Protocol (Double Ratchet) — each message uses a unique key derived from shared secret',
            'Server stores encrypted blobs — cannot decrypt content even if compromised',
            'Key exchange: X3DH (Extended Triple Diffie-Hellman) for initial session setup without both parties online',
          ],
          realWorld: 'WhatsApp and Signal use the Signal Protocol. iMessage uses a custom protocol based on RSA/AES. Telegram offers optional E2E encryption (Secret Chats) but regular chats are server-encrypted only.',
        },
      },
    ],
  },
  visualize: {
    type: 'chat-message-flow',
    description: 'Trace a message from sender to recipient through WebSocket gateways, message service, and offline queue',
    controls: [
      {
        id: 'chat-type',
        type: 'select',
        label: 'Chat Type',
        options: ['one-to-one', 'group-small', 'group-large'],
        defaultValue: 'one-to-one',
      },
      {
        id: 'recipient-status',
        type: 'select',
        label: 'Recipient Status',
        options: ['online', 'offline', 'reconnecting'],
        defaultValue: 'online',
      },
      {
        id: 'encryption',
        type: 'toggle',
        label: 'E2E Encryption',
        defaultValue: true,
      },
      {
        id: 'show-receipts',
        type: 'toggle',
        label: 'Show Delivery Receipts',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Online 1:1 Message',
        description: 'Both users online — message flows through WebSocket gateways with delivery receipt',
        config: { chatType: 'one-to-one', recipientStatus: 'online', encryption: true, showReceipts: true },
      },
      {
        name: 'Offline User',
        description: 'Recipient offline — message queued in persistent storage, delivered on reconnect',
        config: { chatType: 'one-to-one', recipientStatus: 'offline', encryption: true, showReceipts: true },
      },
      {
        name: 'Group Fan-out',
        description: 'Message sent to 50-member group — fan-out to each member\'s gateway or offline queue',
        config: { chatType: 'group-large', recipientStatus: 'online', encryption: false, showReceipts: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-chat-system',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design a chat system supporting 50M DAU with 1:1 and group chats (up to 500 members). The system must guarantee message ordering, handle offline delivery, and support typing indicators and presence (online/offline/last seen). Consider how to handle a user who is a member of 1000 groups.',
        requirements: [
          'Design the WebSocket gateway layer with connection routing and failover when a gateway server crashes',
          'Implement message ordering guarantees using sequence IDs — handle the edge case of split-brain between gateway servers',
          'Design the group message fan-out strategy — explain tradeoffs between write-time fan-out vs read-time fan-out for large groups',
          'Handle offline message delivery with guaranteed ordering and no duplicates on reconnect',
          'Design presence system (online/offline/last-seen) that scales without broadcasting to all contacts on every status change',
        ],
        hints: [
          'For gateway failover: store connection registry in Redis with TTL. When a gateway crashes, heartbeat timeout triggers reconnect. Client maintains last_sequence_id and requests missed messages on reconnect — this handles the gap automatically.',
          'For large group fan-out: use write-time fan-out for small groups (<100 members) where latency matters, and read-time fan-out (pull model) for large groups/channels where write amplification is too expensive.',
          'For presence at scale: use a pub/sub model where clients subscribe only to contacts they are actively viewing. Batch presence updates and send every 30s instead of real-time per-event to reduce WebSocket traffic.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'chat-system-assessment',
        difficulty: 'advanced',
        question: 'You are building a WhatsApp-scale messaging system (2B users, 100B messages/day). A key requirement is end-to-end encryption with perfect forward secrecy — even if a user\'s long-term keys are compromised, past messages remain secure. Design the message delivery pipeline including: key exchange for new conversations, message encryption/decryption flow, handling multi-device (same user on phone + laptop), and group key management for groups up to 1000 members. How do you handle a user changing devices (new phone) without losing message history?',
        rubric: [
          { dimension: 'E2E architecture', criteria: 'Describes Signal Protocol or equivalent: X3DH for key exchange, Double Ratchet for forward secrecy, session keys that rotate per message' },
          { dimension: 'Multi-device handling', criteria: 'Each device has its own key pair. Sender encrypts message N times (once per recipient device). Discusses key synchronization between own devices.' },
          { dimension: 'Group encryption', criteria: 'Sender Keys protocol for groups: sender creates a shared key, distributes to all members. Key rotation when members leave. Tradeoff vs pairwise encryption.' },
          { dimension: 'Device change', criteria: 'New device generates new keys, uploads to server. Old messages not accessible (forward secrecy tradeoff) OR optional encrypted backup (iCloud/Google Drive with user-held key).' },
          { dimension: 'Scale & performance', criteria: 'Addresses computational cost of encryption at 100B msg/day, key storage per user, prekey bundle management, and handling offline key exchange.' },
        ],
        referenceSolution: `**Key Exchange (X3DH Protocol):**
- Each user registers: Identity Key (IK, long-term), Signed Pre-Key (SPK, rotated weekly), One-Time Pre-Keys (OPK, single-use)
- To start conversation: Alice fetches Bob's key bundle from server, computes shared secret via X3DH
- First message includes Alice's ephemeral key so Bob can derive same shared secret
- Server never sees the shared secret — only public keys are stored

**Message Encryption (Double Ratchet):**
- Symmetric ratchet: each message uses a unique key derived from chain key (hash ratchet)
- DH ratchet: on each reply, new DH exchange updates the root key
- Perfect forward secrecy: compromising current key cannot decrypt past messages (keys are deleted after use)
- At 100B msgs/day: AES-256-GCM encryption is <1μs per message — negligible overhead

**Multi-Device:**
- Each device (phone, laptop, tablet) has its own identity key pair
- Sending a message to Bob: encrypt once per Bob-device (e.g., Bob has 3 devices → 3 encrypted copies)
- Own-device sync: use Sender Keys within own device group, or re-encrypt from primary device
- Tradeoff: storage increases linearly with devices (typically 2-5 per user)

**Group Chat (Sender Keys Protocol):**
- Each group member generates a Sender Key for that group
- Sender Key distributed to all members via pairwise encrypted messages (one-time setup)
- Subsequent messages: encrypt once with Sender Key (O(1) vs O(N) for pairwise)
- Member removal: rotate all Sender Keys (removed member cannot decrypt new messages)
- For 1000-member groups: Sender Keys essential — pairwise would mean 1000 encryptions per message

**Device Change:**
- New phone: generate new key pairs, upload to server, notify contacts (key change warning)
- Old messages: NOT accessible on new device (forward secrecy design choice)
- Optional: encrypted backup to cloud (user-provided passphrase → PBKDF2 → AES key)
- WhatsApp approach: optional Google Drive/iCloud backup encrypted with 64-digit key or password
- Contacts see "security code changed" notification — user can verify via QR code

**Scale Considerations:**
- Pre-key replenishment: server alerts client when OPK supply < 100 (batch upload)
- Key storage: ~2KB per user (IK + SPK + 100 OPKs) × 2B users = ~4TB
- Message storage: only encrypted blobs + metadata, deleted after delivery confirmation
- Connection: 2B users × 30% concurrent = 600M WebSocket connections across gateway fleet`,
        keyPoints: [
          'Signal Protocol (X3DH + Double Ratchet) is the gold standard for E2E encrypted messaging',
          'Each device has independent keys — messages are encrypted per-device, not per-user',
          'Sender Keys protocol makes group encryption O(1) instead of O(N) per message',
          'Forward secrecy means past messages are safe even if current keys are compromised, but new devices cannot access old messages',
          'Encrypted cloud backup is the pragmatic solution for device changes — user holds the backup key',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'WhatsApp Encryption Overview - Signal Protocol', url: 'https://signal.org/docs/specifications/x3dh/', type: 'documentation' },
    { title: 'How Discord Stores Trillions of Messages', url: 'https://discord.com/blog/how-discord-stores-trillions-of-messages', type: 'article' },
    { title: 'Scaling Slack - Real-time Messaging Architecture', url: 'https://slack.engineering/flannel-an-application-level-edge-cache-to-make-slack-scale/', type: 'article' },
    { title: 'The Double Ratchet Algorithm', url: 'https://signal.org/docs/specifications/doubleratchet/', type: 'documentation' },
  ],
}
