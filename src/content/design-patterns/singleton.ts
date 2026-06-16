import { Topic } from '@/types/domain'

export const singletonPattern: Topic = {
  slug: 'singleton-pattern',
  name: 'Singleton Pattern',
  description: 'Ensure a class has only one instance and provide a global point of access to it',
  domainSlug: 'design-patterns',
  category: 'creational',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: [],
  relatedTopics: ['factory-pattern', 'observer-pattern'],
  tags: ['creational', 'global-state', 'anti-pattern', 'dependency-injection'],
  learn: {
    sections: [
      {
        id: 'singleton-concept',
        title: 'Single Instance Guarantee & Lazy Initialization',
        type: 'text',
        content: {
          body: 'The Singleton pattern ensures a class has exactly one instance throughout the application lifecycle and provides a global access point. The instance is typically created lazily (on first access) rather than eagerly (at startup), conserving resources until needed.',
          keyPoints: [
            'Private constructor prevents external instantiation — only the class itself creates the instance',
            'Static getInstance() method returns the single instance, creating it on first call (lazy initialization)',
            'The instance persists for the application lifetime — state accumulates across all usages',
            'In JavaScript/TypeScript, ES modules are inherently singletons — module-level state is shared across all importers',
          ],
          realWorld: 'Redux store is a singleton — one store per application. Database connection pools (pg.Pool, mongoose.connection) are singletons. Logger instances (winston.createLogger) are typically singletons. Node.js module cache ensures require("x") returns the same object every time.',
        },
      },
      {
        id: 'singleton-controversy',
        title: 'Why Singletons Are Often an Anti-Pattern',
        type: 'text',
        content: {
          body: 'The Singleton is the most controversial GoF pattern. In modern software, it is frequently considered an anti-pattern because it introduces hidden global state and makes systems harder to test, reason about, and evolve.',
          keyPoints: [
            'Hidden dependencies: code that uses Singleton.getInstance() has an invisible dependency — not visible in function signatures or constructors',
            'Testing nightmare: singletons carry state between tests, causing flaky test suites. You cannot easily substitute a mock without modifying the singleton class.',
            'Violates Single Responsibility: the class manages its own lifecycle AND its domain logic',
            'Concurrency issues: in multi-threaded environments (or concurrent async operations), lazy initialization has race conditions without synchronization',
            'Prevents scaling: "one instance" assumption breaks when you need multiple configurations (multi-tenant, multiple databases, testing in parallel)',
          ],
          realWorld: 'Google\'s C++ style guide explicitly warns against singletons. The Angular team deprecated their singleton-based AngularJS services in favor of hierarchical dependency injection. Java\'s Runtime.getRuntime() is a singleton that makes the JVM essentially untestable for runtime behavior.',
        },
      },
      {
        id: 'singleton-vs-alternatives',
        title: 'Singleton vs Dependency Injection vs Module Scope',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Singleton Pattern',
              description: 'Class controls its own instantiation. Global access via static method. Instance created lazily.',
              pros: ['Guaranteed single instance', 'Lazy initialization saves resources', 'Simple access from anywhere (no wiring needed)'],
              cons: ['Global mutable state', 'Untestable without workarounds', 'Hidden dependencies', 'Cannot have multiple instances (multi-tenant)'],
              bestFor: 'Truly global infrastructure with no conceivable need for multiple instances (process-level lock, hardware interface)',
            },
            {
              name: 'Dependency Injection (DI)',
              description: 'A container creates and wires dependencies. Classes receive collaborators via constructor/parameters. Container manages lifecycle (singleton, transient, scoped).',
              pros: ['Explicit dependencies (visible in constructor)', 'Easily testable (inject mocks)', 'Lifecycle managed externally (singleton scope when needed)', 'Supports multi-tenant and parallel testing'],
              cons: ['Requires DI container or manual wiring', 'More setup/boilerplate', 'Learning curve for team'],
              bestFor: 'Production applications of any complexity — services, controllers, repositories. This is the modern best practice.',
            },
            {
              name: 'Module-Level Scope',
              description: 'In JS/TS, a module-level variable is a singleton by default (module cache). Export the instance directly: export const db = new Database().',
              pros: ['Zero ceremony — just export a value', 'Naturally lazy in ESM (module evaluated on first import)', 'Idiomatic JavaScript'],
              cons: ['Hard to reset in tests (module cache)', 'Initialization order depends on import graph', 'Cannot parameterize per-environment easily'],
              bestFor: 'Simple utilities, loggers, config objects in small-to-medium projects where DI is overkill',
            },
          ],
        },
      },
      {
        id: 'when-appropriate',
        title: 'When Singleton IS Appropriate',
        type: 'text',
        content: {
          body: 'Despite the criticism, there are legitimate use cases where a single instance is a hard requirement, not just a convenience.',
          keyPoints: [
            'Hardware interfaces: there is physically ONE printer spooler, ONE GPU context, ONE file system. Multiple instances would cause corruption.',
            'Connection pools: creating multiple pools defeats the purpose of pooling. A single pool manages N connections efficiently.',
            'Configuration: application config is loaded once and shared. Multiple configs would be inconsistent. (But prefer DI-managed singleton scope.)',
            'Caches: a shared in-memory cache (LRU, Redis client) benefits from a single instance to maximize hit rates.',
            'Logging: a single logger instance ensures consistent formatting, destination, and buffer management.',
          ],
          realWorld: 'Even in these cases, prefer DI container with singleton scope (container creates one instance and injects it everywhere) over the GoF Singleton (class controls its own creation). You get the single-instance guarantee without the testing pain.',
        },
      },
      {
        id: 'modern-alternatives',
        title: 'Advanced: Module Singletons, Scoped Singletons & Thread Safety',
        type: 'text',
        content: {
          body: 'Modern approaches give you singleton behavior without the pattern\'s downsides.',
          keyPoints: [
            'DI container singleton scope: register(DatabasePool).asSingleton() — container creates once, injects everywhere. Easy to override in tests.',
            'Scoped singletons: one instance per request/tenant/test. DI containers support this naturally (e.g., InversifyJS, tsyringe).',
            'Thread safety in Node.js: single-threaded event loop means lazy init is safe. But Worker Threads each get their own module scope — "singleton" is per-thread.',
            'Resettable singletons for testing: getInstance() with a resetForTesting() method. Ugly but practical. Better: inject the dependency.',
          ],
          realWorld: 'NestJS uses DI with @Injectable({ scope: Scope.DEFAULT }) for singletons, Scope.REQUEST for per-request instances, and Scope.TRANSIENT for per-injection fresh instances. This gives you singleton behavior with full testability.',
        },
      },
    ],
  },
  visualize: {
    type: 'singleton-viz',
    description: 'Observe how singleton instances are shared (or not) across different contexts, and contrast with DI approaches',
    controls: [
      {
        id: 'pattern-type',
        type: 'select',
        label: 'Approach',
        options: ['classic-singleton', 'module-singleton', 'di-singleton-scope', 'di-transient-scope'],
        defaultValue: 'classic-singleton',
      },
      {
        id: 'consumer-count',
        type: 'slider',
        label: 'Consumers',
        min: 2,
        max: 8,
        defaultValue: 4,
      },
      {
        id: 'show-testing',
        type: 'toggle',
        label: 'Show test isolation',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Shared Instance',
        description: 'Multiple consumers access the singleton — all see the same state. Watch mutations propagate.',
        config: { patternType: 'classic-singleton', consumerCount: 4, showTesting: false },
      },
      {
        name: 'Testing Problem',
        description: 'Tests run in parallel — singleton state leaks between tests causing flaky failures',
        config: { patternType: 'classic-singleton', consumerCount: 4, showTesting: true },
      },
      {
        name: 'DI Solution',
        description: 'DI container provides singleton in production but fresh instances per test — isolation without global state',
        config: { patternType: 'di-singleton-scope', consumerCount: 4, showTesting: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'connection-pool',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Implement a thread-safe (async-safe) database connection pool that guarantees a single pool instance per database URL. The pool should handle concurrent acquisition requests, connection lifecycle (create, validate, destroy), idle timeout, and maximum pool size. Then, refactor it to be DI-friendly: the pool should be injectable as a singleton-scoped dependency without relying on static getInstance().',
        requirements: [
          'ConnectionPool with acquire(): Promise<Connection> and release(conn: Connection): void. Max pool size configurable (default 10).',
          'Lazy initialization: pool creates connections on demand up to maxSize. Subsequent acquire() calls wait if all connections are in use.',
          'Idle connection cleanup: connections unused for > idleTimeout (default 30s) are destroyed. Periodic sweep or lazy eviction.',
          'Async safety: concurrent acquire() calls must not create more connections than maxSize. Use a queue/semaphore pattern.',
          'DI-friendly design: export a factory function createPool(config): ConnectionPool rather than a static getInstance(). Let the DI container manage singleton scope.',
        ],
        hints: [
          'For the async semaphore pattern: maintain a queue of pending resolve callbacks. acquire() either takes an idle connection or pushes a resolver onto the queue. release() either resolves the next queued request or returns the connection to idle pool.',
          'For idle cleanup, store lastUsedAt with each pooled connection. A setInterval sweep checks all idle connections. Clear the interval when the pool is destroyed.',
          'For DI-friendly design: const pool = createPool({ url, maxSize, idleTimeout }); container.register("db.pool", pool, { lifecycle: "singleton" }); — the container ensures one instance, not the class itself.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'refactor-singleton-to-di',
        difficulty: 'advanced',
        question: 'You join a team with a Node.js backend that uses singletons extensively: ConfigManager.getInstance(), DatabasePool.getInstance(), CacheService.getInstance(), Logger.getInstance(), and MetricsCollector.getInstance(). Tests are flaky (state leaks), adding multi-tenant support is impossible (one config per tenant needed), and no one can trace dependencies. Design a refactoring plan to replace singletons with dependency injection. Address: How do you migrate incrementally without breaking production? What DI approach fits Node.js/TypeScript? How do you handle circular dependencies that singletons were hiding? How do you maintain singleton behavior (one instance) without the Singleton pattern?',
        rubric: [
          { dimension: 'Migration strategy', criteria: 'Incremental approach — wrap singletons in a DI container one by one. Adapter: container.get("config") internally calls ConfigManager.getInstance() initially, then swaps to pure DI.' },
          { dimension: 'DI container choice', criteria: 'Justified selection (tsyringe, InversifyJS, or manual poor-mans DI). Explains trade-offs. Shows registration: container.registerSingleton(DatabasePool, { url: config.dbUrl }).' },
          { dimension: 'Circular dependency resolution', criteria: 'Identifies that singletons hide cycles (A.getInstance().getB() where B.getInstance().getA()). Breaks cycles with lazy injection, events, or interface extraction.' },
          { dimension: 'Singleton behavior preservation', criteria: 'DI singleton scope provides one-instance guarantee without static getInstance(). Container lifecycle management. Per-request scope for multi-tenant.' },
          { dimension: 'Testing improvement', criteria: 'Each test creates its own container with mocked/fresh dependencies. No global state leakage. Parallel test execution is safe.' },
        ],
        referenceSolution: `**Phase 1: Introduce DI Container (No Behavior Change)**

\`\`\`typescript
// Choose tsyringe for decorator-based DI in TypeScript
import { container, singleton, inject } from 'tsyringe';

// Step 1: Register existing singletons AS-IS in the container
container.register('Config', { useValue: ConfigManager.getInstance() });
container.register('Database', { useValue: DatabasePool.getInstance() });
container.register('Cache', { useValue: CacheService.getInstance() });
container.register('Logger', { useValue: Logger.getInstance() });

// Step 2: New code uses injection instead of getInstance()
class OrderService {
  constructor(
    @inject('Database') private db: DatabasePool,
    @inject('Cache') private cache: CacheService,
    @inject('Logger') private logger: Logger
  ) {}
  // No more DatabasePool.getInstance() inside methods
}
\`\`\`

**Phase 2: Replace Singletons with DI-Managed Lifecycle**

\`\`\`typescript
// Config no longer controls its own creation
@singleton() // tsyringe manages one instance
class AppConfig {
  constructor() {
    // Load config from env/files — no static getInstance()
    this.values = this.loadFromEnvironment();
  }
}

// Database pool receives config via injection
@singleton()
class DatabasePool {
  constructor(@inject('Config') private config: AppConfig) {
    this.pool = createPool({ url: config.get('DATABASE_URL'), max: 10 });
  }
}

// Registration
container.registerSingleton(AppConfig);
container.registerSingleton(DatabasePool);
\`\`\`

**Phase 3: Break Circular Dependencies**

\`\`\`typescript
// BEFORE: circular — MetricsCollector logs via Logger, Logger reports metrics
// Logger.getInstance().info() → MetricsCollector.getInstance().record()
// MetricsCollector.getInstance().flush() → Logger.getInstance().info()

// AFTER: break with lazy injection
@singleton()
class MetricsCollector {
  constructor(
    @inject(delay(() => Logger)) private logger: Logger // lazy resolution
  ) {}
}

// OR: break with event-based decoupling
@singleton()
class Logger {
  constructor(@inject('EventBus') private events: EventBus) {}
  info(msg: string) {
    this.events.emit('log', { level: 'info', msg }); // metrics subscribes
  }
}
\`\`\`

**Phase 4: Multi-Tenant Support**

\`\`\`typescript
// Scoped containers per tenant
class TenantContainerFactory {
  private containers: Map<string, DependencyContainer> = new Map();

  getContainer(tenantId: string): DependencyContainer {
    if (!this.containers.has(tenantId)) {
      const child = container.createChildContainer();
      child.register('Config', {
        useValue: new TenantConfig(tenantId) // tenant-specific config
      });
      child.register('Database', {
        useFactory: (c) => new DatabasePool(c.resolve('Config'))
      });
      this.containers.set(tenantId, child);
    }
    return this.containers.get(tenantId)!;
  }
}

// Request middleware resolves tenant container
app.use((req, res, next) => {
  req.container = tenantFactory.getContainer(req.headers['x-tenant-id']);
  next();
});
\`\`\`

**Phase 5: Test Isolation**

\`\`\`typescript
describe('OrderService', () => {
  let testContainer: DependencyContainer;

  beforeEach(() => {
    testContainer = container.createChildContainer();
    testContainer.register('Database', { useValue: createMockDb() });
    testContainer.register('Cache', { useValue: createMockCache() });
    testContainer.register('Logger', { useValue: createMockLogger() });
  });

  it('creates order', async () => {
    const service = testContainer.resolve(OrderService);
    // Fresh dependencies per test — no state leakage
    await service.createOrder(orderData);
    expect(testContainer.resolve('Database').queries).toHaveLength(1);
  });
});
\`\`\``,
        keyPoints: [
          'Migrate incrementally: register existing singletons in DI container first (no behavior change), then refactor one at a time',
          'DI singleton scope gives you one-instance behavior without the class controlling its own lifecycle',
          'Circular dependencies that singletons were hiding must be explicitly broken (lazy injection, events, or interface extraction)',
          'Child containers per tenant/request enable multi-instance support that singletons cannot provide',
          'Test isolation comes free with DI — each test creates a fresh container with mocked dependencies',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Singleton Pattern - Refactoring Guru', url: 'https://refactoring.guru/design-patterns/singleton', type: 'article' },
    { title: 'Singletons are Pathological Liars - Misko Hevery (Google)', url: 'https://testing.googleblog.com/2008/08/by-misko-hevery-root-cause-of-singletons.html', type: 'article' },
    { title: 'Dependency Injection in TypeScript - tsyringe', url: 'https://github.com/microsoft/tsyringe', type: 'documentation' },
    { title: 'NestJS Injection Scopes', url: 'https://docs.nestjs.com/fundamentals/injection-scopes', type: 'documentation' },
  ],
}
