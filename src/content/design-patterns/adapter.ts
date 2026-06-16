import { Topic } from '@/types/domain'

export const adapterPattern: Topic = {
  slug: 'adapter-pattern',
  name: 'Adapter Pattern',
  description: 'Convert the interface of a class into another interface clients expect, enabling incompatible interfaces to work together',
  domainSlug: 'design-patterns',
  category: 'structural',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: [],
  relatedTopics: ['decorator-pattern', 'factory-pattern'],
  tags: ['structural', 'wrapper', 'interface-compatibility', 'integration'],
  learn: {
    sections: [
      {
        id: 'adapter-concept',
        title: 'The Adapter Pattern & Interface Incompatibility',
        type: 'text',
        content: {
          body: 'The Adapter pattern allows objects with incompatible interfaces to collaborate by wrapping one interface to make it conform to another. It acts as a translator between two systems that were not designed to work together, without modifying either system\'s source code.',
          keyPoints: [
            'Wraps an existing class (adaptee) to present a different interface (target) expected by the client',
            'Follows the Open/Closed Principle — adapts without modifying the adaptee or client code',
            'Two variants: Object Adapter (composition — adapter holds a reference to adaptee) and Class Adapter (inheritance — adapter extends adaptee)',
            'Object Adapter is strongly preferred in JavaScript/TypeScript since multiple inheritance is not supported and composition is more flexible',
          ],
          realWorld: 'Third-party API wrappers that normalize different vendor APIs behind a unified interface. SDK adapters that translate between your domain models and external service DTOs. Database driver adapters (e.g., Sequelize adapts PostgreSQL, MySQL, SQLite behind one ORM interface).',
        },
      },
      {
        id: 'class-vs-object-adapter',
        title: 'Class Adapter vs Object Adapter',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Object Adapter (Composition)',
              description: 'The adapter holds a reference to the adaptee and delegates calls. The adapter implements the target interface and translates method calls to the adaptee\'s interface.',
              pros: ['Works with any subclass of the adaptee (polymorphic)', 'Can adapt multiple adaptees by holding multiple references', 'Preferred in languages without multiple inheritance (JS/TS, Java)', 'Easier to test — adaptee can be mocked'],
              cons: ['Extra indirection (one more object allocation)', 'Must explicitly delegate all needed methods', 'Cannot override adaptee behavior without subclassing it separately'],
              bestFor: 'Almost all cases in JavaScript/TypeScript. Use when you need to adapt third-party libraries, legacy code, or multiple implementations behind one interface.',
            },
            {
              name: 'Class Adapter (Inheritance)',
              description: 'The adapter extends the adaptee class and implements the target interface. It inherits adaptee behavior and adds/overrides methods to match the target.',
              pros: ['No extra object — slightly more efficient', 'Can override adaptee methods directly', 'Access to protected members of adaptee'],
              cons: ['Requires multiple inheritance (not available in JS/TS/Java)', 'Tightly coupled to one specific adaptee class', 'Cannot adapt subclasses of the adaptee'],
              bestFor: 'Languages with multiple inheritance (C++, Python). Rarely used in TypeScript/Java ecosystems.',
            },
            {
              name: 'Interface Adapter (TypeScript-specific)',
              description: 'Use TypeScript utility types (Pick, Omit, mapped types) to transform interfaces at compile time, with a thin runtime adapter for method renaming.',
              pros: ['Minimal runtime overhead', 'Full type safety', 'IDE autocompletion for both source and target interfaces'],
              cons: ['Only works for structural typing — does not handle behavioral differences', 'Limited to TypeScript ecosystem', 'Complex generics can reduce readability'],
              bestFor: 'When interfaces are structurally similar but have different naming conventions (e.g., camelCase API to snake_case database layer)',
            },
          ],
        },
      },
      {
        id: 'adapter-implementation',
        title: 'Implementation Patterns & Migration Strategies',
        type: 'text',
        content: {
          body: 'Adapters are essential during library migrations, API versioning, and third-party integrations. They enable gradual transitions without big-bang rewrites.',
          keyPoints: [
            'Migration adapter: when replacing Moment.js with Day.js, create an adapter that exposes the Moment API but delegates to Day.js internally — migrate consumers gradually',
            'Anti-corruption layer (DDD): adapter at the boundary between bounded contexts prevents one domain\'s model from polluting another',
            'API versioning: adapters translate between v1 and v2 request/response formats, allowing both versions to coexist',
            'Two-way adapter: implements both interfaces, enabling bidirectional translation (useful for event format conversion between systems)',
          ],
          realWorld: 'AWS SDK v2 to v3 migration uses adapter patterns internally. React Testing Library wraps DOM testing utilities behind a React-friendly interface. Prisma adapts different database protocols behind a unified query interface.',
        },
      },
      {
        id: 'when-not-to-use',
        title: 'When NOT to Use Adapter',
        type: 'text',
        content: {
          body: 'Adapters add a layer of indirection. They should be a conscious architectural choice, not a reflex reaction to interface differences:',
          keyPoints: [
            'If you control both interfaces, redesign them to be compatible instead of adding an adapter layer',
            'Adapter chains (adapting an adapter) signal architectural rot — refactor the underlying design instead',
            'If the adaptee interface changes frequently, maintaining the adapter becomes a constant tax — consider a facade or full abstraction instead',
            'Performance-critical paths: adapter delegation adds function call overhead that may matter in tight loops (measure first)',
            'If only one method needs translation, a simple wrapper function is clearer than a full adapter class',
          ],
          realWorld: 'Over-abstracting database access with adapters can prevent you from using database-specific features efficiently. GraphQL resolvers are often better served by direct data source access than layered adapters.',
        },
      },
      {
        id: 'advanced-adapter-patterns',
        title: 'Advanced: Adapter Registries, Plugin Systems & Runtime Adaptation',
        type: 'text',
        content: {
          body: 'At Staff level, adapters become architectural building blocks for plugin systems, driver-based architectures, and runtime-configurable integrations.',
          keyPoints: [
            'Adapter registry: Map<string, AdapterFactory> allows runtime selection of the correct adapter based on input format, protocol, or configuration',
            'Self-describing adapters: adapters expose metadata about what they adapt (supported versions, capabilities) enabling automated compatibility checking',
            'Composable adapters: chain small single-responsibility adapters (format adapter → protocol adapter → auth adapter) using function composition',
            'Proxy + Adapter: combine ES6 Proxy with adapter logic for transparent interception and interface translation without explicit wrapper classes',
          ],
          realWorld: 'Passport.js uses adapter (strategy) registry for authentication providers. Webpack loaders are adapters that transform file formats into JavaScript modules. VS Code extension API uses adapters to expose editor functionality to plugins.',
        },
      },
    ],
  },
  visualize: {
    type: 'adapter-viz',
    description: 'See how adapters translate between incompatible interfaces, showing request transformation in real-time',
    controls: [
      {
        id: 'adapter-type',
        type: 'select',
        label: 'Adapter Variant',
        options: ['object-adapter', 'class-adapter', 'two-way-adapter'],
        defaultValue: 'object-adapter',
      },
      {
        id: 'interface-complexity',
        type: 'slider',
        label: 'Interface Methods',
        min: 2,
        max: 8,
        defaultValue: 4,
      },
      {
        id: 'show-translation',
        type: 'select',
        label: 'Show Details',
        options: ['method-mapping', 'data-transformation', 'full-flow'],
        defaultValue: 'method-mapping',
      },
    ],
    scenarios: [
      {
        name: 'Payment Gateway Migration',
        description: 'Adapter translates between old Stripe v2 API and new v3 interface without changing client code',
        config: { adapterType: 'object-adapter', complexity: 5, showTranslation: 'full-flow' },
      },
      {
        name: 'Legacy System Integration',
        description: 'Adapter wraps a SOAP/XML service to present a REST/JSON interface to modern clients',
        config: { adapterType: 'object-adapter', complexity: 6, showTranslation: 'data-transformation' },
      },
      {
        name: 'Two-Way Event Adapter',
        description: 'Bidirectional adapter translates events between two systems with different event formats',
        config: { adapterType: 'two-way-adapter', complexity: 4, showTranslation: 'method-mapping' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'storage-adapter',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Implement a StorageAdapter system that provides a unified interface for different storage backends (localStorage, sessionStorage, and an in-memory fallback). Each adapter must implement the same IStorage interface: get(key), set(key, value), remove(key), clear(), and keys(). Add a StorageAdapterFactory that returns the appropriate adapter based on environment capabilities (e.g., falls back to in-memory when localStorage is unavailable in SSR).',
        requirements: [
          'Define an IStorage interface with get<T>(key: string): T | null, set<T>(key: string, value: T): void, remove(key: string): void, clear(): void, keys(): string[]',
          'LocalStorageAdapter implements IStorage by delegating to window.localStorage with JSON serialization/deserialization',
          'MemoryStorageAdapter implements IStorage using an internal Map<string, string> — used as fallback when browser APIs are unavailable',
          'StorageAdapterFactory.create(preference?: "local" | "session" | "memory") returns the appropriate adapter with automatic fallback',
          'All adapters handle errors gracefully (e.g., QuotaExceededError from localStorage) by logging and falling back to the memory adapter',
        ],
        hints: [
          'Use a try/catch around localStorage.setItem to detect QuotaExceededError — when caught, either throw a domain-specific error or silently fall back',
          'Feature detection for localStorage: try { localStorage.setItem("__test__", "1"); localStorage.removeItem("__test__"); } catch { /* unavailable */ }',
          'Consider a TTL (time-to-live) extension: store { value, expiry } and check expiry on get() — this works uniformly across all adapter implementations',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'multi-provider-adapter',
        difficulty: 'advanced',
        question: 'Design an adapter layer for a notification service that must integrate with multiple providers (SendGrid for email, Twilio for SMS, Firebase for push, Slack for webhooks). Each provider has a completely different API, authentication mechanism, rate limit, and error format. Requirements: unified send() interface, provider-specific configuration, automatic failover to backup providers, rate limiting per provider, and structured error normalization. How do you handle a provider adding a new capability (e.g., SendGrid adds template versioning) without breaking existing adapters? How do you test adapters in isolation?',
        rubric: [
          { dimension: 'Interface design', criteria: 'Clean INotificationAdapter interface with send(), getStatus(), getCapabilities(). Discriminated union for notification types. Provider-agnostic error types.' },
          { dimension: 'Provider isolation', criteria: 'Each provider adapter encapsulates its SDK, auth, and error mapping. Adding a new provider requires only implementing the interface — no changes to core.' },
          { dimension: 'Failover & resilience', criteria: 'Provider chain with priority ordering. Health checks determine availability. Circuit breaker per provider. Fallback does not lose the notification.' },
          { dimension: 'Extensibility', criteria: 'Capability discovery pattern — adapters declare what they support. New capabilities added via interface extension without breaking existing adapters. Feature flags per provider.' },
          { dimension: 'Testability', criteria: 'Adapter contract tests — same test suite runs against all implementations. Mock adapters for integration testing. Provider sandbox/test modes for E2E.' },
        ],
        referenceSolution: `**Architecture:**
- INotificationAdapter: core interface all providers implement
- ProviderRegistry: Map<ProviderType, INotificationAdapter> with priority ordering
- NotificationRouter: selects provider based on notification type, availability, and rate limits
- ErrorNormalizer: maps provider-specific errors to domain error types

**Code Structure:**
\`\`\`typescript
interface INotificationAdapter {
  readonly provider: string;
  readonly capabilities: Set<Capability>;

  send(notification: Notification): Promise<SendResult>;
  getStatus(messageId: string): Promise<DeliveryStatus>;
  healthCheck(): Promise<HealthStatus>;
}

type Capability = 'email' | 'sms' | 'push' | 'webhook' | 'template' | 'batch' | 'scheduling';

interface Notification {
  type: 'email' | 'sms' | 'push' | 'webhook';
  recipient: Recipient;
  content: Content;
  metadata?: Record<string, unknown>;
}

// Provider-specific adapter
class SendGridAdapter implements INotificationAdapter {
  readonly provider = 'sendgrid';
  readonly capabilities = new Set<Capability>(['email', 'template', 'batch']);

  constructor(private config: SendGridConfig, private client: SendGridClient) {}

  async send(notification: Notification): Promise<SendResult> {
    try {
      const sgMessage = this.toSendGridFormat(notification);
      const response = await this.client.send(sgMessage);
      return { success: true, messageId: response.headers['x-message-id'] };
    } catch (error) {
      throw this.normalizeError(error);
    }
  }

  private toSendGridFormat(notification: Notification): SendGridMessage {
    // Adapter logic: transform unified format to provider-specific format
  }

  private normalizeError(error: unknown): NotificationError {
    // Map SendGrid error codes to domain errors
  }
}

// Router with failover
class NotificationRouter {
  private providers: Map<string, INotificationAdapter[]>; // type -> prioritized list
  private circuitBreakers: Map<string, CircuitBreaker>;
  private rateLimiters: Map<string, RateLimiter>;

  async send(notification: Notification): Promise<SendResult> {
    const candidates = this.providers.get(notification.type) ?? [];
    for (const adapter of candidates) {
      const breaker = this.circuitBreakers.get(adapter.provider)!;
      const limiter = this.rateLimiters.get(adapter.provider)!;

      if (breaker.isOpen()) continue;
      if (!limiter.allow()) continue;

      try {
        const result = await breaker.execute(() => adapter.send(notification));
        return result;
      } catch (error) {
        continue; // try next provider
      }
    }
    throw new AllProvidersFailedError(notification);
  }
}
\`\`\`

**Handling New Capabilities:**
- Capability discovery: adapters declare supported capabilities via readonly Set
- Optional interface extension: ITemplateCapable extends INotificationAdapter { sendTemplate(...) }
- Type guard: if (hasCapability(adapter, 'template')) { adapter.sendTemplate(...) }
- Existing adapters unchanged — they simply don't include new capabilities in their set

**Testing Strategy:**
- Contract tests: abstract test class with tests for INotificationAdapter — each provider adapter runs the same suite
- Mock adapter: InMemoryNotificationAdapter for integration tests
- Provider sandboxes: SendGrid/Twilio offer test API keys — use in CI
- Adapter unit tests: mock the underlying SDK client, verify format transformation
- Router tests: inject mock adapters with controlled failure modes, verify failover behavior`,
        keyPoints: [
          'The Adapter pattern is essential for multi-provider integrations — it isolates vendor-specific complexity behind a stable interface',
          'Capability discovery (adapters declare what they support) allows graceful degradation when providers differ in features',
          'Circuit breakers and failover chains built on top of adapters provide resilience without leaking provider details to clients',
          'Contract testing (same test suite for all adapter implementations) ensures behavioral consistency across providers',
          'Error normalization is critical — provider-specific error codes must be mapped to domain-meaningful error types that clients can act on',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Adapter Pattern - Refactoring Guru', url: 'https://refactoring.guru/design-patterns/adapter', type: 'article' },
    { title: 'Adapter Pattern in TypeScript - patterns.dev', url: 'https://www.patterns.dev/posts/adapter-pattern', type: 'article' },
    { title: 'Anti-Corruption Layer (Microsoft)', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/anti-corruption-layer', type: 'documentation' },
    { title: 'Passport.js Strategy Pattern (Adapter Registry)', url: 'https://www.passportjs.org/concepts/authentication/strategies/', type: 'documentation' },
  ],
}
