import { Topic } from '@/types/domain'

export const notificationSystem: Topic = {
  slug: 'notification-system',
  name: 'Design Notification System',
  description: 'Design a multi-channel notification system with priority queues, rate limiting, and delivery tracking',
  domainSlug: 'system-design',
  category: 'interview-problems',
  difficulty: 'intermediate',
  estimatedMinutes: 40,
  prerequisites: ['message-queues', 'rate-limiting'],
  relatedTopics: ['api-design', 'caching'],
  tags: ['notifications', 'push', 'email', 'SMS', 'priority-queue', 'rate-limiting'],
  learn: {
    sections: [
      {
        id: 'notification-overview',
        title: 'Notification System Architecture',
        type: 'text',
        content: {
          body: 'A notification system delivers messages to users across multiple channels: push notifications (mobile/web), SMS, email, and in-app. The system must handle diverse delivery requirements — from real-time alerts (security codes) to batched digests (weekly summaries) — while respecting user preferences and preventing notification fatigue.',
          keyPoints: [
            'Multi-channel: push (APNs/FCM), SMS (Twilio/SNS), email (SES/SendGrid), in-app, webhook',
            'Priority levels: critical (2FA code, immediately), high (new message, <30s), medium (like, <5min), low (digest, batched)',
            'Rate limiting per user: prevent notification spam that drives users to disable notifications',
            'Delivery guarantee varies by channel: push is best-effort, email is store-and-forward, SMS is carrier-dependent',
          ],
          realWorld: 'Uber sends 1B+ push notifications/day across riders and drivers. Slack delivers notifications across push, email, and desktop with intelligent deduplication. Amazon sends 100M+ order notification emails daily.',
        },
      },
      {
        id: 'priority-routing',
        title: 'Priority Queue & Routing',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Priority-based Queues',
              description: 'Separate queues per priority level. Critical queue is always drained first, low-priority can be delayed or batched.',
              pros: ['Critical notifications never delayed by bulk sends', 'Can independently scale workers per priority', 'Easy to implement rate limiting per tier'],
              cons: ['Priority inversion possible (low priority starved)', 'Need to manage multiple queue configurations'],
              bestFor: 'Systems with clear priority tiers (security alerts vs marketing emails)',
            },
            {
              name: 'Channel-based Routing',
              description: 'Separate queues per delivery channel (push queue, email queue, SMS queue). Each has its own workers and rate limits.',
              pros: ['Channel-specific rate limits respected', 'Provider outage isolated to one channel', 'Different retry strategies per channel'],
              cons: ['Cross-channel coordination harder', 'A notification to all channels creates multiple queue entries'],
              bestFor: 'Systems where each channel has very different characteristics and providers',
            },
            {
              name: 'Hybrid (Priority × Channel)',
              description: 'Matrix of queues: critical-push, critical-email, high-push, high-email, etc. Gives finest-grained control.',
              pros: ['Maximum control over delivery ordering', 'Channel outage + priority both handled', 'Precise SLA per combination'],
              cons: ['Queue proliferation (priorities × channels)', 'Operational complexity'],
              bestFor: 'Large-scale systems (>1B notifications/day) needing strict SLAs per notification type',
            },
          ],
        },
      },
      {
        id: 'rate-limiting',
        title: 'Per-User Rate Limiting',
        type: 'text',
        content: {
          body: 'Rate limiting notifications per user is critical for retention. Users who receive too many notifications disable them entirely (or uninstall). The system must enforce limits while ensuring critical notifications always get through.',
          keyPoints: [
            'Rate limit by category: max 3 marketing/day, max 20 social/day, unlimited for security/transactional',
            'Frequency capping: "do not disturb" hours, max 1 notification per conversation per 5 minutes',
            'Batching/digesting: aggregate similar notifications ("5 people liked your post" instead of 5 separate pushes)',
            'Smart suppression: if user has app open and is reading the conversation, suppress the push notification',
          ],
          realWorld: 'Instagram batches "X and Y others liked your post" to reduce notification volume. Slack suppresses mobile push if desktop is active. Netflix limits promotional pushes to 1/day per user.',
        },
      },
      {
        id: 'template-engine',
        title: 'Template Engine & Personalization',
        type: 'text',
        content: {
          body: 'Notification content is generated from templates with dynamic variables. Templates are versioned, localized, and support A/B testing. The template engine handles rendering for each channel (HTML for email, short text for push, structured data for in-app).',
          keyPoints: [
            'Templates stored centrally with version control: {template_id, version, locale, channel, body}',
            'Variable interpolation: "Hi {{user.first_name}}, {{actor.name}} liked your {{content_type}}"',
            'Channel-specific rendering: rich HTML for email, 120-char limit for push, deep-link URL for in-app',
            'A/B testing: multiple template variants with traffic splitting to optimize click-through rate',
          ],
          realWorld: 'Airbnb uses a centralized notification template service supporting 60+ languages. Spotify personalizes push notifications based on listening history. Duolingo A/B tests notification copy extensively.',
        },
      },
      {
        id: 'delivery-tracking',
        title: 'Delivery Tracking & Retry Strategy',
        type: 'text',
        content: {
          body: 'Each notification must be tracked through its lifecycle: created → queued → sent → delivered → opened/clicked. Failed deliveries require intelligent retry with exponential backoff, and permanent failures (invalid token, unsubscribed) must update user preferences.',
          keyPoints: [
            'Lifecycle states: created → queued → processing → sent → delivered → opened → clicked',
            'Retry with exponential backoff: 1s → 5s → 30s → 5min → 1hr (max 5 retries for non-critical)',
            'Permanent failure handling: invalid push token → remove device, email bounce → mark undeliverable',
            'Delivery webhooks from providers: APNs feedback service, SES bounce notifications, SMS delivery receipts',
          ],
          realWorld: 'APNs returns HTTP 410 for invalid device tokens (app uninstalled). SES provides bounce and complaint notifications via SNS. Twilio provides SMS delivery status callbacks.',
        },
      },
    ],
  },
  visualize: {
    type: 'notification-pipeline',
    description: 'Trace a notification from trigger event through priority routing, rate limiting, and multi-channel delivery',
    controls: [
      {
        id: 'priority',
        type: 'select',
        label: 'Priority Level',
        options: ['critical', 'high', 'medium', 'low'],
        defaultValue: 'high',
      },
      {
        id: 'channel',
        type: 'select',
        label: 'Delivery Channel',
        options: ['push', 'email', 'sms', 'in-app'],
        defaultValue: 'push',
      },
      {
        id: 'rate-limited',
        type: 'toggle',
        label: 'User at Rate Limit',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Critical Security Alert',
        description: '2FA code — bypasses rate limits, sent immediately via SMS with 10s delivery SLA',
        config: { priority: 'critical', channel: 'sms', rateLimited: false },
      },
      {
        name: 'Social Notification (Rate Limited)',
        description: 'User hit daily notification cap — notification batched into next digest',
        config: { priority: 'medium', channel: 'push', rateLimited: true },
      },
      {
        name: 'Push Delivery Failure',
        description: 'APNs returns error — retry with backoff, fall back to email after 3 failures',
        config: { priority: 'high', channel: 'push', rateLimited: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-notification-system',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design a notification system for a social media platform with 100M DAU. The system sends push notifications, emails, and SMS. It must handle: real-time social notifications (likes, comments, follows), transactional notifications (password reset, security alerts), and marketing notifications (weekly digest, re-engagement). Users can configure preferences per channel and category. Design the end-to-end system from event trigger to delivery confirmation.',
        requirements: [
          'Design the event ingestion and routing layer — how do service events (like, comment, follow) trigger the correct notification with appropriate priority?',
          'Implement priority-based processing that guarantees critical notifications (security) are never delayed by bulk marketing sends',
          'Design per-user rate limiting that prevents spam while never blocking security-critical notifications',
          'Handle delivery failures gracefully: retries with backoff, fallback channels, and permanent failure detection',
          'Design the user preference system: per-channel, per-category opt-in/out with inheritance (global disable overrides all)',
        ],
        hints: [
          'For event-to-notification mapping: use a rules engine. Define rules like {event: "post_liked", template: "like_notification", channels: ["push", "in-app"], priority: "medium", rate_limit_category: "social"}. This decouples event producers from notification logic.',
          'For rate limiting: maintain per-user counters in Redis with sliding window. Key pattern: "ratelimit:{user_id}:{category}:{hour}". Critical notifications skip the rate limit check entirely — they have their own dedicated queue that cannot be blocked.',
          'For delivery failure: after 3 failed push attempts, check if token is invalid (permanent failure → remove token) vs provider outage (transient → continue retrying). Consider fallback: if push fails for 24h, send email digest of missed notifications.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'notification-system-assessment',
        difficulty: 'advanced',
        question: 'You are designing the notification system for a ride-sharing app (like Uber) that sends 2B notifications/day across 50M daily active riders and drivers. Notifications include: ride matched (critical, <3s), driver arriving (time-sensitive), trip receipt (transactional), promotions (marketing). The system must handle geographic diversity (users in 70+ countries with different SMS providers), and a "surge" scenario where a concert ends and 50K users in one area all request rides simultaneously, generating 200K+ notifications in 60 seconds. Design the system architecture including how you handle the surge scenario without notification delays for other users globally.',
        rubric: [
          { dimension: 'Multi-channel architecture', criteria: 'Separate processing per channel with appropriate providers per region. Handles APNs/FCM for push, region-specific SMS providers, email ESP selection.' },
          { dimension: 'Priority isolation', criteria: 'Critical notifications (ride matched) are never impacted by bulk sends. Separate queue/worker pools with resource isolation. Quantifies SLA per priority level.' },
          { dimension: 'Surge handling', criteria: 'Geographic surge doesn\'t impact other regions. Uses sharding by region/city, auto-scaling workers, back-pressure mechanisms. Calculates if 200K notifications in 60s is achievable.' },
          { dimension: 'Rate limiting & batching', criteria: 'Smart rate limiting for marketing (per-user caps), batching for non-urgent (trip summary), no limiting for ride-critical notifications.' },
          { dimension: 'Reliability & observability', criteria: 'End-to-end delivery tracking, SLA monitoring (% delivered within target time), alerting on delivery rate drops, dead letter queue for investigation.' },
        ],
        referenceSolution: `**Architecture Overview:**
- Event Sources: Ride Service, Payment Service, Marketing Service → publish to Kafka topics
- Notification Service: consumes events, resolves templates, applies preferences, routes to channel workers
- Channel Workers: Push Worker (APNs/FCM), SMS Worker (per-region providers), Email Worker (SES)
- Tracking DB: notification lifecycle events for analytics and debugging

**Priority Queue Design:**
- 4 priority levels with isolated resources:
  - P0 (Critical): ride-matched, safety alerts. Dedicated worker pool (never shared). SLA: <3s delivery.
  - P1 (Time-sensitive): driver arriving, ETA updates. SLA: <30s.
  - P2 (Transactional): receipt, payment confirmation. SLA: <5min.
  - P3 (Marketing): promotions, re-engagement. SLA: <1hr, subject to rate limiting.
- Isolation: P0 queue has reserved capacity that cannot be consumed by lower priorities.

**Surge Handling (Concert scenario — 200K notifications in 60s):**
- Geographic sharding: notifications partitioned by city/region in Kafka
- Surge in NYC doesn't affect Tokyo workers — independent consumer groups per region
- Auto-scaling: Kubernetes HPA scales workers based on queue depth (target: <100 messages in P0 queue)
- Pre-scaled during known events: concert end time known → pre-warm 10x workers in that region 5min before
- Back-pressure: if queue depth > threshold, P3 notifications are delayed (not P0/P1)
- Math: 200K notifications / 60s = 3,333/s. Single push worker handles ~500/s → need 7 workers minimum. Pre-scale to 20 for safety.

**Multi-Region SMS:**
- Provider router: maps user's country → SMS provider (Twilio US, MessageBird EU, Kaleyra India)
- Failover: if primary provider errors > 5% in 1min window, route to backup provider
- Cost optimization: route non-urgent SMS via cheapest provider, critical via most reliable
- Compliance: respect country-specific regulations (GDPR consent, India DND registry, TCPA in US)

**Rate Limiting:**
- Per-user limits stored in Redis:
  - Marketing: max 2 push/day, max 3 emails/week
  - Social: max 30 push/day
  - Transactional/Critical: unlimited
- Smart batching: "Your driver is 3 min away" → suppress "2 min away" if sent <60s ago
- Frequency capping: max 1 notification per 30s per user (except P0)

**Delivery Tracking & Observability:**
- Every notification gets a unique trace_id, tracked through: created → queued → sent → provider_ack → delivered → opened
- Real-time dashboard: delivery rate, latency percentiles (p50/p95/p99) per priority × channel
- Alerting: page oncall if P0 delivery rate drops below 99.5% or p99 latency exceeds 5s
- Dead letter queue: notifications that fail after all retries → investigated weekly, patterns feed back into system improvements`,
        keyPoints: [
          'Priority isolation is non-negotiable: critical ride notifications must never be delayed by marketing sends',
          'Geographic sharding prevents local surges from impacting global delivery latency',
          'Per-user rate limiting preserves user trust while smart batching reduces notification fatigue',
          'Multi-region SMS requires provider routing, failover, and compliance with local regulations',
          'End-to-end delivery tracking with SLA monitoring enables proactive issue detection',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Scaling Push Notifications at Uber', url: 'https://www.uber.com/blog/how-uber-manages-push-notifications-at-scale/', type: 'article' },
    { title: 'Apple Push Notification Service (APNs) Documentation', url: 'https://developer.apple.com/documentation/usernotifications', type: 'documentation' },
    { title: 'Designing Notification Systems - System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', type: 'article' },
    { title: 'Firebase Cloud Messaging Architecture', url: 'https://firebase.google.com/docs/cloud-messaging/concept-options', type: 'documentation' },
  ],
}
