import { Topic } from '@/types/domain'

export const observerPattern: Topic = {
  slug: 'observer-pattern',
  name: 'Observer Pattern',
  description: 'Establish one-to-many dependencies so that when one object changes state, all dependents are notified automatically',
  domainSlug: 'design-patterns',
  category: 'behavioral',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: [],
  relatedTopics: ['strategy-pattern', 'cqrs-event-sourcing'],
  tags: ['behavioral', 'event-driven', 'pub-sub', 'decoupling'],
  learn: {
    sections: [
      {
        id: 'observer-concept',
        title: 'The Observer Pattern & Pub/Sub Concept',
        type: 'text',
        content: {
          body: 'The Observer pattern defines a one-to-many dependency between objects: when the Subject (publisher) changes state, all registered Observers (subscribers) are notified and updated automatically. This is the backbone of event-driven architecture.',
          keyPoints: [
            'Subject maintains a list of observers and notifies them of state changes',
            'Observers register/unregister themselves dynamically at runtime',
            'Promotes loose coupling — the subject does not need to know what the observers do',
            'Enables the Open/Closed Principle — add new reactions without modifying the subject',
          ],
          realWorld: 'DOM addEventListener is the Observer pattern. React\'s useState + useEffect is a reactive variation. Node.js EventEmitter powers the entire I/O model. RxJS Observables extend this with operators for transformation, filtering, and composition.',
        },
      },
      {
        id: 'observer-vs-pubsub',
        title: 'Observer vs Pub/Sub vs Event Bus',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Observer (Direct)',
              description: 'Observers register directly with the subject. Subject holds references to observers and calls their update() method.',
              pros: ['Simple to implement', 'Synchronous by default — easy to reason about', 'Direct references allow type safety'],
              cons: ['Tight coupling to the Subject interface', 'Subject must manage observer lifecycle', 'Does not scale across process boundaries'],
              bestFor: 'In-process notifications where subject and observers share a module boundary (e.g., UI component state)',
            },
            {
              name: 'Pub/Sub (Message Broker)',
              description: 'Publishers emit events to a channel/topic. Subscribers listen on channels. A broker mediates — neither side knows the other.',
              pros: ['Full decoupling — publisher and subscriber never reference each other', 'Works across processes/services', 'Supports filtering by topic/channel'],
              cons: ['Indirection makes debugging harder', 'Potential message loss without delivery guarantees', 'Ordering is not guaranteed without extra work'],
              bestFor: 'Microservices, distributed systems, cross-module communication (e.g., Kafka, RabbitMQ, Redis Pub/Sub)',
            },
            {
              name: 'Event Bus (In-Process Broker)',
              description: 'A singleton bus within an application. Components emit and listen to named events through the bus rather than referencing each other.',
              pros: ['Decouples components within a single app', 'Simple global access', 'Good for legacy codebases where refactoring is costly'],
              cons: ['Global state — hard to trace event flow', 'Memory leaks if listeners are not removed', 'Often becomes an anti-pattern in large apps (invisible dependencies)'],
              bestFor: 'Medium-sized single-page apps, plugin architectures, or migration stepping-stone before full pub/sub',
            },
          ],
        },
      },
      {
        id: 'implementation-patterns',
        title: 'Implementation Patterns in Practice',
        type: 'text',
        content: {
          body: 'The Observer pattern manifests differently across languages and frameworks, but the core mechanics remain: register, notify, react.',
          keyPoints: [
            'Node.js EventEmitter: emitter.on("event", handler) / emitter.emit("event", data) — push-based, synchronous within the event loop',
            'React useState/useEffect: state changes trigger re-renders of subscribing components — pull-based reconciliation',
            'RxJS Observable: observable.pipe(filter(), map()).subscribe(observer) — lazy, composable, supports backpressure',
            'DOM Events: element.addEventListener("click", handler) — browser-native, bubbling/capturing phases add complexity',
          ],
          realWorld: 'In a React app, lifting state up and passing callbacks is the Observer pattern. Context API + useContext is a built-in pub/sub within the component tree. Redux takes it further with a single store (subject) and connected components (observers).',
        },
      },
      {
        id: 'when-not-to-use',
        title: 'When NOT to Use Observer',
        type: 'text',
        content: {
          body: 'The Observer pattern introduces indirection that can make systems harder to understand. Recognize these anti-pattern signals:',
          keyPoints: [
            'Event storms: cascading notifications where observer A triggers observer B which triggers observer C — leads to infinite loops or unpredictable order',
            'Memory leaks: forgotten subscriptions (especially in SPAs) keep objects alive via closure references',
            'Debugging difficulty: stack traces do not reveal WHY a handler was called — you must trace the event origin manually',
            'Performance: notifying hundreds of observers synchronously blocks the thread. Consider batching or async dispatch.',
            'Prefer direct method calls when the relationship is 1:1 and stable — Observer adds overhead for no benefit in that case',
          ],
          realWorld: 'Angular moved from two-way data binding (implicit observers everywhere) to OnPush change detection to avoid the performance cost of observing too many things. Vue 3 uses a Proxy-based reactivity system that only tracks dependencies actually read during render.',
        },
      },
      {
        id: 'advanced-considerations',
        title: 'Advanced: Ordering, Delivery Guarantees & Backpressure',
        type: 'text',
        content: {
          body: 'Senior/Staff-level discussions go beyond basic pub/sub into reliability and performance under load.',
          keyPoints: [
            'Notification ordering: observers are typically notified in registration order, but this is an implementation detail — do not depend on it',
            'At-least-once vs at-most-once delivery: choose based on whether you can tolerate duplicates or missed events',
            'Backpressure: when observers cannot keep up, you need strategies — buffering, dropping, sampling, or signaling the producer to slow down (RxJS operators like throttleTime, debounceTime)',
            'Weak references: use WeakRef or WeakMap to allow garbage collection of observers without explicit unsubscribe (supported in modern JS engines)',
          ],
          realWorld: 'Kafka guarantees ordering within a partition and at-least-once delivery. RxJS provides backpressure operators. The TC39 Observable proposal (Stage 1) aims to bring native observable support to JavaScript.',
        },
      },
    ],
  },
  visualize: {
    type: 'observer-viz',
    description: 'Watch events flow from a subject to multiple observers in real-time, with subscription/unsubscription dynamics',
    controls: [
      {
        id: 'observer-count',
        type: 'slider',
        label: 'Observers',
        min: 1,
        max: 8,
        defaultValue: 4,
      },
      {
        id: 'event-rate',
        type: 'slider',
        label: 'Events/sec',
        min: 1,
        max: 20,
        unit: 'evt/s',
        defaultValue: 5,
      },
      {
        id: 'pattern-type',
        type: 'select',
        label: 'Pattern Variant',
        options: ['direct-observer', 'pub-sub-broker', 'event-bus'],
        defaultValue: 'direct-observer',
      },
    ],
    scenarios: [
      {
        name: 'Basic Notification',
        description: 'Subject emits state changes and all observers receive updates synchronously',
        config: { observerCount: 4, eventRate: 3, patternType: 'direct-observer' },
      },
      {
        name: 'Dynamic Subscription',
        description: 'Observers subscribe and unsubscribe at runtime — watch the active set change',
        config: { observerCount: 6, eventRate: 5, patternType: 'direct-observer', dynamicSubscription: true },
      },
      {
        name: 'Pub/Sub with Topics',
        description: 'Events are routed through a broker to only subscribers of matching topics',
        config: { observerCount: 6, eventRate: 8, patternType: 'pub-sub-broker' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'custom-event-emitter',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Implement a custom EventEmitter class that supports on(), off(), emit(), and once(). It should handle multiple listeners per event, proper removal, and once() listeners that auto-remove after first invocation. Add error handling for the "error" event (throw if no listener registered).',
        requirements: [
          'on(event, listener) registers a callback — returns an unsubscribe function for convenience',
          'off(event, listener) removes a specific listener; off(event) removes all listeners for that event',
          'emit(event, ...args) calls all registered listeners with the provided arguments, in registration order',
          'once(event, listener) registers a listener that is automatically removed after its first invocation',
          'If "error" event is emitted with no listeners, throw the error argument (matching Node.js EventEmitter behavior)',
        ],
        hints: [
          'Store listeners in a Map<string, Set<Function>> or Map<string, Function[]> — Set gives O(1) removal but loses insertion order; Array preserves order.',
          'For once(), wrap the listener in a function that calls off() then invokes the original. Be careful: the wrapper must be the one stored, but off() should also work with the original reference.',
          'Return `this` from on/off/once to enable method chaining: emitter.on("a", fn1).on("b", fn2)',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'notification-system-design',
        difficulty: 'advanced',
        question: 'Design a notification system for a social media platform using the Observer pattern. The system must support multiple channels (in-app, email, push, SMS), user preferences (which channels per event type), rate limiting (no more than 5 push notifications/hour), batching (digest emails), and guaranteed delivery. Address: How do you handle a channel being temporarily unavailable? How do you avoid notification storms when a viral post gets 10K likes in a minute? How would you test this system?',
        rubric: [
          { dimension: 'Pattern application', criteria: 'Clear subject/observer roles. Events are well-defined (like, comment, follow, mention). Observers are channel handlers.' },
          { dimension: 'User preferences', criteria: 'Preference-aware routing — filter events before dispatching to channel observers. Handles opt-in/opt-out per event type per channel.' },
          { dimension: 'Rate limiting & batching', criteria: 'Token bucket or sliding window per user per channel. Digest aggregation with configurable windows (e.g., 15-min email batches).' },
          { dimension: 'Reliability & failure handling', criteria: 'Dead letter queue for failed deliveries. Retry with exponential backoff. Circuit breaker for unavailable channels. Idempotency keys to prevent duplicates.' },
          { dimension: 'Scale & performance', criteria: 'Addresses 10K likes/min scenario — fan-out on read vs fan-out on write trade-off. Async processing via message queue. Considers eventual consistency.' },
        ],
        referenceSolution: `**Architecture:**
- NotificationService (Subject) receives events from the application layer
- ChannelHandlers (Observers): InAppHandler, EmailHandler, PushHandler, SMSHandler
- UserPreferenceService: filters which channels receive which event types per user
- Message Queue (Kafka/SQS) decouples event emission from delivery

**Event Flow:**
1. Action occurs (user likes a post) → NotificationEvent created
2. NotificationService publishes to message queue topic
3. Router consumer reads event, checks user preferences
4. Eligible channels receive the event for delivery

**Code Structure:**
\`\`\`typescript
interface NotificationEvent {
  type: 'like' | 'comment' | 'follow' | 'mention';
  actorId: string;
  targetUserId: string;
  entityId: string;
  timestamp: Date;
  metadata: Record<string, unknown>;
}

interface ChannelHandler {
  channel: 'in-app' | 'email' | 'push' | 'sms';
  send(event: NotificationEvent): Promise<DeliveryResult>;
  canSend(event: NotificationEvent, userPrefs: UserPrefs): boolean;
}

class NotificationRouter {
  private handlers: Map<string, ChannelHandler> = new Map();
  private rateLimiter: RateLimiter;
  private batcher: NotificationBatcher;

  async route(event: NotificationEvent): Promise<void> {
    const prefs = await this.prefsService.get(event.targetUserId);
    for (const [channel, handler] of this.handlers) {
      if (!handler.canSend(event, prefs)) continue;
      if (!this.rateLimiter.allow(event.targetUserId, channel)) {
        this.batcher.add(event, channel); // batch for digest
        continue;
      }
      await this.dispatchWithRetry(handler, event);
    }
  }
}
\`\`\`

**Rate Limiting:**
- Sliding window per (userId, channel): max 5 push/hour, 20 email/day
- Exceeded notifications go to batcher → delivered as digest

**Viral Post (10K likes/min):**
- Fan-out on read: store a counter, notify once with "X and 9,999 others liked your post"
- Aggregation window: collect likes for 30 seconds, then send one notification
- Priority queue: immediate for mentions/comments, batched for likes/follows

**Failure Handling:**
- Each channel handler wraps delivery in try/catch
- Failed deliveries → Dead Letter Queue with retry metadata
- Exponential backoff: 1s, 5s, 30s, 5min, 1hr
- Circuit breaker: after 5 consecutive failures to a channel, stop attempting for 60s
- Idempotency key = hash(eventType + entityId + targetUserId + channel)

**Testing Strategy:**
- Unit: each handler in isolation with mocked external services
- Integration: full flow with test message queue, verify delivery order
- Load: simulate viral scenario (10K events/min), verify aggregation kicks in
- Chaos: kill a channel service, verify DLQ captures and retries succeed`,
        keyPoints: [
          'Decouple emission from delivery using a message queue — synchronous observer notification does not scale for viral content',
          'User preferences act as a filter layer between subject and observers — not every observer gets every event',
          'Rate limiting and batching are essential — naive observer notification leads to spam',
          'Fan-out on write (notify each liker) vs fan-out on read (aggregate then notify once) is the key scaling decision',
          'Circuit breakers and DLQs handle channel unavailability without losing notifications',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Observer Pattern - Refactoring Guru', url: 'https://refactoring.guru/design-patterns/observer', type: 'article' },
    { title: 'Node.js EventEmitter Documentation', url: 'https://nodejs.org/api/events.html', type: 'documentation' },
    { title: 'RxJS Observable Fundamentals', url: 'https://rxjs.dev/guide/observable', type: 'documentation' },
    { title: 'Observer Pattern in TypeScript - patterns.dev', url: 'https://www.patterns.dev/posts/observer-pattern', type: 'article' },
  ],
}
