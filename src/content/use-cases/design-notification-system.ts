import { UseCase } from '@/types/domain'

export const designNotificationSystem: UseCase = {
  slug: 'design-notification-system',
  name: 'Design a Notification System',
  description: 'Design a multi-channel notification platform supporting push, email, SMS, and in-app notifications with priority routing, user preferences, and delivery guarantees.',
  difficulty: 'intermediate',
  estimatedMinutes: 45,
  company: ['Apple', 'Google', 'Amazon'],
  relatedTopics: ['message-queues', 'notification-system', 'microservices'],
  tags: ['notifications', 'push', 'email', 'sms', 'priority-queue', 'template-engine', 'delivery-guarantee'],
  flow: {
    requirements: {
      functional: [
        'Send notifications via multiple channels: push (iOS/Android), email, SMS, in-app',
        'User preference management (opt-in/out per channel, per notification type)',
        'Template system for notification content (with variable substitution)',
        'Priority levels (critical, high, normal, low) with different delivery guarantees',
        'Rate limiting per user (no notification flooding)',
        'Delivery tracking and analytics (sent, delivered, opened, clicked)',
        'Scheduling (send at optimal time for user timezone)',
      ],
      nonFunctional: [
        'Deliver critical notifications within 30 seconds',
        'Handle 1B+ notifications per day',
        'At-least-once delivery guarantee for critical notifications',
        'Graceful degradation — if one channel is down, try alternate channels',
        'Support 500M registered devices',
        'Low false-positive rate for duplicate suppression (<0.1%)',
      ],
      clarifyingQuestions: [
        'What channels do we need to support? (Answer: Push, email, SMS, in-app, webhook)',
        'How do we determine which channel to use? (Answer: User preferences + notification type defaults + fallback chain)',
        'Should we support batching (digest mode)? (Answer: Yes — low-priority notifications can be batched hourly/daily)',
        'Do we handle internationalization? (Answer: Yes — templates in multiple languages, selected by user locale)',
        'What about time-sensitive notifications? (Answer: Critical notifications bypass quiet hours and digest batching)',
        'How do we prevent notification fatigue? (Answer: Per-user rate limits + smart suppression based on engagement)',
      ],
    },
    estimation: {
      assumptions: [
        '1B notifications/day across all channels',
        'Channel breakdown: 60% push, 25% email, 10% in-app, 5% SMS',
        'Average notification payload: 500 bytes',
        '500M registered devices (many users have multiple devices)',
        'Peak traffic: 3x average (during marketing campaigns, breaking news)',
        'Template rendering: ~1ms per notification',
      ],
      calculations: [
        { label: 'Notifications/second (avg)', value: '1B / 86400 = ~11,600/sec' },
        { label: 'Notifications/second (peak)', value: '~35,000/sec' },
        { label: 'Push notifications/day', value: '600M (via APNs + FCM)' },
        { label: 'Email/day', value: '250M (via SES/SendGrid)' },
        { label: 'Storage for tracking', value: '1B x 200B metadata = 200GB/day' },
        { label: 'Template renders/sec', value: '11,600 (trivial CPU with pre-compiled templates)' },
      ],
    },
    highLevel: {
      components: [
        'Notification API (ingestion endpoint)',
        'Priority Router (assigns priority queue)',
        'User Preference Service (channel selection)',
        'Template Engine (content rendering)',
        'Channel Adapters (push, email, SMS, in-app)',
        'Delivery Tracker (sent/delivered/opened status)',
        'Scheduler (timezone-aware delayed delivery)',
        'Rate Limiter (per-user flood protection)',
        'Dead Letter Queue (failed delivery retry)',
      ],
      description: 'When a service wants to send a notification, it publishes to the Notification API with a user ID, notification type, and template variables. The system looks up user preferences to determine which channels to use, renders the template, applies rate limiting, and routes to the appropriate channel adapter. Each adapter handles the protocol-specific delivery (APNs for iOS push, FCM for Android, SMTP for email, etc.). Failed deliveries are retried with exponential backoff via a dead letter queue.',
      diagram: `Producer Service -> Notification API -> Validation + Dedup
                                                          |
                                                  Priority Router
                                                    /    |    \\
                                            [Critical] [High] [Normal/Low]
                                                    \\    |    /
                                              User Preference Service
                                              (which channels? which locale?)
                                                          |
                                                  Template Engine (render content)
                                                          |
                                                  Rate Limiter (per user)
                                                          |
                                          Channel Router -> [Push Adapter] -> APNs / FCM
                                                        -> [Email Adapter] -> SES / SendGrid
                                                        -> [SMS Adapter] -> Twilio / SNS
                                                        -> [In-App Adapter] -> WebSocket / Polling

                                          Delivery Tracker <- delivery receipts from all channels
                                          Dead Letter Queue <- failed deliveries (retry with backoff)`,
    },
    deepDive: {
      sections: [
        {
          title: 'Priority Queuing and Processing Order',
          content: `Not all notifications are equal. A security alert must be delivered instantly; a marketing email can wait.

**Priority levels:**
- **Critical (P0):** Security alerts, OTP codes, payment confirmations. Delivered within 30 seconds. Bypass rate limits and quiet hours.
- **High (P1):** Direct messages, order updates. Delivered within 2 minutes. Respect quiet hours but not digest batching.
- **Normal (P2):** Social notifications (likes, comments). Delivered within 5 minutes. Subject to batching and rate limits.
- **Low (P3):** Marketing, recommendations, weekly digests. Can be delayed hours. Always batched.

**Implementation:** Separate Kafka topics per priority level. Critical has dedicated consumer groups with guaranteed resources. Normal/Low share consumer groups that auto-scale.

**Starvation prevention:** Even during peak load, critical notifications get dedicated processing capacity. We reserve 30% of workers exclusively for P0/P1, with the remaining 70% handling all priorities (preferring higher priority).

**SLA monitoring:** Alert if P0 delivery exceeds 30s, P1 exceeds 2min. These are operational metrics on our dashboards.`,
        },
        {
          title: 'User Preference and Channel Selection',
          content: `The preference system determines HOW to reach a user:

**Preference hierarchy:**
1. User explicit preference (user opted out of email for marketing -> respect it)
2. Notification type default (OTP always goes to SMS + push)
3. Channel availability (user has no phone number -> skip SMS)
4. Fallback chain (push failed -> try email -> try SMS)

**Preference schema:**
\`\`\`
user_preferences:
  user_id: "abc123"
  channels:
    push: { enabled: true, quiet_hours: "22:00-08:00", timezone: "US/Pacific" }
    email: { enabled: true, digest: "daily", frequency_cap: 10/day }
    sms: { enabled: false }
    in_app: { enabled: true }
  notification_types:
    security: { channels: [push, sms, email], priority: critical }
    marketing: { channels: [email], priority: low, unsubscribed: false }
    social: { channels: [push, in_app], priority: normal }
\`\`\`

**Channel selection algorithm:**
1. Get notification type -> find configured channels
2. Filter by user opt-in status
3. Filter by quiet hours (unless critical)
4. Order by user's preferred channel priority
5. Send to primary channel, set up fallback chain for delivery failure

**Caching:** Preferences are hot data — cached in Redis (TTL 5 min). Invalidated on preference update via pub/sub.`,
        },
        {
          title: 'Template Engine and Internationalization',
          content: `Every notification is rendered from a template — never hardcoded:

**Template structure:**
\`\`\`
template:
  id: "order_shipped"
  channels:
    push:
      title: "Your order is on its way!"
      body: "{{item_name}} shipped via {{carrier}}. Arriving {{eta}}."
    email:
      subject: "Order #{{order_id}} has shipped"
      html_body: "<h1>Great news, {{first_name}}!</h1>..."
    sms:
      body: "Your order shipped. Track: {{tracking_url}}"
  locales:
    es:
      push:
        title: "Tu pedido esta en camino!"
        body: "{{item_name}} enviado por {{carrier}}. Llega {{eta}}."
\`\`\`

**Rendering pipeline:**
1. Select template by notification_type + channel
2. Select locale from user preferences (fallback: en)
3. Substitute variables (Mustache/Handlebars style)
4. Validate output (length limits for push: 178 chars iOS, SMS: 160 chars)
5. If too long, truncate intelligently (preserve URLs, add "...")

**Template versioning:** Templates are versioned. In-flight notifications use the template version at send time (not the latest). A/B testing: route 10% of users to template variant B, measure engagement.

**Performance:** Pre-compile templates at deploy time. Variable substitution is a simple string replace — sub-millisecond per render.`,
        },
        {
          title: 'Delivery Guarantees and Retry Logic',
          content: `Different channels have different reliability characteristics:

**Push (APNs/FCM):**
- Fire and forget to Apple/Google servers
- APNs returns immediate error if device token invalid (remove token from registry)
- FCM provides delivery receipts for some messages
- Retry: 3 attempts with 1s, 5s, 30s backoff

**Email (SES/SendGrid):**
- Accepted for delivery != delivered to inbox
- Track: sent -> delivered -> opened -> clicked (via tracking pixels and redirect links)
- Bounces: hard bounce = remove address, soft bounce = retry 3x
- Retry: 3 attempts over 30 minutes

**SMS (Twilio/SNS):**
- Most expensive channel — use sparingly
- Delivery receipts available (carrier-dependent)
- Retry: 2 attempts only (SMS is costly)

**Fallback chain:** If push fails after 3 retries AND notification is P0/P1, escalate to next channel:
push -> email -> SMS (for critical security notifications)

**Deduplication:** Before sending, check dedup cache (Redis SET with 24h TTL) using notification_id. Prevents double-sends during retries or producer duplicates.

**Dead Letter Queue:** After all retries exhausted, move to DLQ. Separate DLQ per channel. Operations team monitors DLQ depth — sustained growth indicates channel outage.`,
        },
        {
          title: 'Rate Limiting and Anti-Fatigue',
          content: `Notification fatigue is a real problem — users disable push notifications entirely if overwhelmed:

**Per-user rate limits:**
- Maximum 5 push notifications per hour (configurable per user engagement level)
- Maximum 2 emails per day (excluding transactional)
- Maximum 1 SMS per day (excluding OTP)
- Critical notifications bypass ALL limits

**Smart suppression:**
- If user hasn't opened the last 5 push notifications, reduce frequency by 50%
- If user has "Do Not Disturb" active (OS-level), defer notifications
- Cluster similar notifications: "3 people liked your post" instead of 3 separate notifications

**Digest/batching for low priority:**
- Accumulate P3 notifications in a per-user buffer
- At user's preferred digest time (default: 9am local), send a single email summarizing all buffered notifications
- Users can choose: real-time, hourly digest, daily digest, or weekly digest

**Engagement tracking feedback loop:**
- Track open rates per user per notification type
- If open rate < 5% for a notification type, suggest the user unsubscribe (proactive churn prevention)
- Feed engagement data back to the priority/channel selection algorithm`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Notification processing architecture',
          option1: 'Synchronous (process inline during API call)',
          option2: 'Asynchronous (queue-based with workers)',
          chosen: 'Asynchronous with priority queues',
          why: 'Producer services should not wait for notification delivery. Async decouples sender from channel latency. Priority queues ensure critical notifications are not blocked behind bulk sends.',
        },
        {
          decision: 'Channel adapter deployment',
          option1: 'Single service handles all channels',
          option2: 'Separate microservice per channel',
          chosen: 'Separate microservice per channel',
          why: 'Each channel has different scaling needs (email is bursty, push is steady), different failure modes, and different rate limits from vendors. Independent scaling and deployment.',
        },
        {
          decision: 'Delivery guarantee',
          option1: 'At-most-once (fast, may miss notifications)',
          option2: 'At-least-once (may duplicate, needs dedup)',
          chosen: 'At-least-once with deduplication',
          why: 'Missing a security alert is worse than receiving a duplicate. Dedup via notification_id in Redis is cheap insurance against double-sends.',
        },
        {
          decision: 'Template storage',
          option1: 'Database (flexible, hot-reloadable)',
          option2: 'Code repository (versioned with deploys)',
          chosen: 'Database with version control sync',
          why: 'Product teams need to update copy without engineering deploys. Templates in DB with an approval workflow + audit log. Sync to git for disaster recovery.',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Third-party rate limits: APNs (10K concurrent connections), FCM (600K/sec), SES (sending quota)',
        'Fan-out for broadcast notifications: "Send to all 500M users" takes hours',
        'User preference lookups: 11,600 Redis reads/sec for preferences',
        'Template rendering for bulk campaigns (millions with personalization)',
        'Tracking storage growth: 200GB/day of delivery events',
      ],
      solutions: [
        'Vendor rate limits: connection pooling, multiple provider accounts, queue with token bucket draining at vendor limits',
        'Broadcast fan-out: pre-segment users, parallel worker pools per segment, progressive rollout (1% -> 10% -> 100%)',
        'Preference lookups: batch prefetch for bulk sends, local cache with 5-min TTL, default preferences for users without explicit settings',
        'Template rendering: pre-compile templates, batch variable substitution, skip rendering for identical payloads in broadcast',
        'Tracking storage: time-series database (InfluxDB/TimescaleDB) with automatic rollup (raw for 7 days, hourly aggregates forever)',
      ],
    },
  },
  externalLinks: [
    { title: 'Designing Notification Systems at Scale', url: 'https://www.youtube.com/watch?v=bBTPZ9NdSk8', type: 'video' },
    { title: 'Apple Push Notification Service Documentation', url: 'https://developer.apple.com/documentation/usernotifications', type: 'documentation' },
    { title: 'How Airbnb Built Their Notification Platform', url: 'https://medium.com/airbnb-engineering/building-an-effective-notification-platform-2de60f7ca1c4', type: 'article' },
  ],
}
