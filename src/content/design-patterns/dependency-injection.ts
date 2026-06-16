import { Topic } from '@/types/domain'

export const dependencyInjection: Topic = {
  slug: 'dependency-injection',
  name: 'Dependency Injection',
  description: 'Invert control of dependency creation by injecting dependencies from the outside, enabling loose coupling, testability, and modular architecture',
  domainSlug: 'design-patterns',
  category: 'architectural',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: ['strategy-pattern', 'factory-pattern'],
  relatedTopics: ['factory-pattern', 'strategy-pattern', 'singleton-pattern'],
  tags: ['architectural', 'inversion-of-control', 'testability', 'SOLID', 'modularity'],
  learn: {
    sections: [
      {
        id: 'di-concept',
        title: 'Dependency Injection & Inversion of Control',
        type: 'text',
        content: {
          body: 'Dependency Injection (DI) is a technique where an object receives its dependencies from external code rather than creating them internally. This is an application of the Inversion of Control (IoC) principle: instead of a class controlling which concrete dependencies it uses, that decision is made by the caller or a framework. The result is loosely coupled code that is easy to test, extend, and reconfigure.',
          keyPoints: [
            'Without DI: a class instantiates its own dependencies (new Database(), new Logger()). It is tightly coupled to concrete implementations.',
            'With DI: dependencies are passed in via constructor, method parameters, or property setters. The class depends on abstractions (interfaces), not concretions.',
            'IoC Container (DI Container): a framework that manages object creation, lifetime, and injection automatically based on configuration or conventions.',
            'DI enables the Dependency Inversion Principle (D in SOLID): high-level modules depend on abstractions, not low-level details.',
          ],
          realWorld: 'Angular has a built-in hierarchical DI container — services are registered as providers and injected via constructor parameters. NestJS mirrors this for server-side TypeScript. Spring (Java) pioneered DI containers. InversifyJS brings container-based DI to any TypeScript project.',
        },
      },
      {
        id: 'injection-types',
        title: 'Types of Injection',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Constructor Injection',
              description: 'Dependencies are provided as constructor parameters. The object cannot be created without its dependencies.',
              pros: ['Dependencies are explicit — visible in the constructor signature', 'Immutable after construction (assign to readonly fields)', 'Impossible to forget a dependency — compilation/instantiation fails without it', 'Easy to see when a class has too many dependencies (constructor grows)'],
              cons: ['Constructor can become long with many dependencies', 'Circular dependencies are impossible (A needs B, B needs A — deadlock at construction)', 'Requires all dependencies at creation time (no lazy initialization)'],
              bestFor: 'The default choice for most dependencies. Required dependencies. Services with a clear, stable dependency set.',
            },
            {
              name: 'Property (Setter) Injection',
              description: 'Dependencies are assigned via setter methods or public properties after construction.',
              pros: ['Optional dependencies — the object can function without them', 'Supports reconfiguration after construction', 'Avoids constructor bloat for optional features'],
              cons: ['Object may be in an invalid state between construction and injection', 'Dependencies are less visible — not in the constructor signature', 'Mutable — dependencies can be swapped unexpectedly at runtime'],
              bestFor: 'Optional dependencies, framework extensions (plugins), or when reconfiguration is a feature (hot-reload of config).',
            },
            {
              name: 'Method (Parameter) Injection',
              description: 'Dependencies are passed as parameters to the method that uses them, not stored on the instance.',
              pros: ['No stored state — purely functional approach', 'Each call can use different implementations', 'No lifecycle management needed (no disposal)'],
              cons: ['Caller must know and provide the dependency every time', 'Verbose call sites if many dependencies', 'Dependency is not encapsulated — it leaks into the API surface'],
              bestFor: 'Stateless utilities, middleware functions, one-off operations where the dependency varies per call.',
            },
          ],
        },
      },
      {
        id: 'di-containers',
        title: 'DI Containers & Auto-Wiring',
        type: 'text',
        content: {
          body: 'A DI Container (IoC Container) automates the creation and injection of dependencies. You register types/interfaces and their implementations, and the container resolves the full dependency graph when you request an instance.',
          keyPoints: [
            'Registration: bind an interface to a concrete implementation. container.bind<ILogger>().to(ConsoleLogger). Can also bind to a factory or a constant value.',
            'Resolution: request an instance. container.get<IUserService>() — the container creates the service AND all its transitive dependencies.',
            'Lifetime/Scope: Singleton (one instance for the app), Transient (new instance every time), Scoped (one per request/scope). Critical for managing resources like DB connections.',
            'Auto-wiring: the container inspects constructor parameters (via reflection or decorators) and automatically injects registered dependencies without manual configuration.',
          ],
          realWorld: 'Angular @Injectable() + providers array. NestJS @Injectable() with module providers/imports. InversifyJS uses @injectable() and @inject() decorators. Spring uses @Autowired and @Component annotations. .NET uses Microsoft.Extensions.DependencyInjection.',
        },
      },
      {
        id: 'testability',
        title: 'DI for Testability',
        type: 'text',
        content: {
          body: 'The primary practical benefit of DI is testability. When dependencies are injected, tests can substitute real implementations with mocks, stubs, or fakes without modifying the code under test.',
          keyPoints: [
            'Without DI: class creates new HttpClient() internally. To test without network calls, you must monkey-patch or use module mocking (jest.mock). Fragile and tightly coupled to implementation.',
            'With DI: class receives an HttpClient interface via constructor. Test passes a MockHttpClient that returns canned responses. Clean, explicit, no magic.',
            'Integration tests: inject real dependencies but with test configuration (test database, in-memory queue). The same DI setup works for both unit and integration tests.',
            'Composition root: the ONE place in the app where all dependencies are wired together. In tests, the composition root provides test doubles. In production, it provides real implementations.',
          ],
          realWorld: 'NestJS testing module: Test.createTestingModule({}).overrideProvider(DatabaseService).useValue(mockDb). Angular TestBed provides the same pattern. This is why DI frameworks are popular in enterprise code — they make testing large systems practical.',
        },
      },
      {
        id: 'pitfalls-and-advanced',
        title: 'Pitfalls: Over-Engineering, Service Locator & Composition Root',
        type: 'text',
        content: {
          body: 'DI is powerful but can be over-applied. Understanding when NOT to use a container and recognizing anti-patterns is crucial.',
          keyPoints: [
            'Service Locator anti-pattern: instead of injecting dependencies, code calls container.get<ILogger>() directly. This hides dependencies (not visible in constructor), makes testing harder, and couples code to the container.',
            'Over-abstraction: creating interfaces for every class "just for DI" when there will only ever be one implementation. Use DI for boundary crossings (I/O, external services), not internal utilities.',
            'Constructor over-injection: if a constructor has 7+ parameters, the class likely has too many responsibilities. DI makes this visible — it is a signal to split the class, not a problem with DI.',
            'Composition root: wire everything in ONE place (main.ts, app module). Avoid scattering container.get() calls throughout the codebase. The rest of the code should be container-agnostic.',
            'Pure DI (Poor Man\'s DI): manually pass dependencies without a container. Perfectly valid for smaller apps. A container becomes worthwhile when the dependency graph is large and lifetimes are complex.',
          ],
          realWorld: 'Many React apps use "pure DI" — pass dependencies via props or context without any container. This works well because React components are naturally composable. A full DI container (InversifyJS) becomes valuable in large Node.js backends with complex service graphs.',
        },
      },
    ],
  },
  visualize: {
    type: 'dependency-injection-viz',
    description: 'Visualize how a DI container resolves a dependency graph, showing registration, resolution, and lifetime scopes',
    controls: [
      {
        id: 'service-count',
        type: 'slider',
        label: 'Services',
        min: 3,
        max: 10,
        defaultValue: 6,
      },
      {
        id: 'injection-type',
        type: 'select',
        label: 'Injection Type',
        options: ['constructor', 'property', 'method'],
        defaultValue: 'constructor',
      },
      {
        id: 'lifetime',
        type: 'select',
        label: 'Lifetime Scope',
        options: ['singleton', 'transient', 'scoped'],
        defaultValue: 'singleton',
      },
    ],
    scenarios: [
      {
        name: 'Constructor Injection',
        description: 'Watch the container resolve dependencies through constructor parameters, building the full object graph',
        config: { serviceCount: 6, injectionType: 'constructor', lifetime: 'singleton' },
      },
      {
        name: 'Scoped Lifetime',
        description: 'Observe how scoped services create one instance per request while singletons are shared',
        config: { serviceCount: 5, injectionType: 'constructor', lifetime: 'scoped' },
      },
      {
        name: 'Test Doubles',
        description: 'See how the same dependency graph is resolved with mock implementations for testing',
        config: { serviceCount: 4, injectionType: 'constructor', lifetime: 'transient' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'di-container',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Implement a simple DI container that supports registration (bind interface to implementation), resolution (get an instance with all dependencies injected), and lifetime management (singleton vs transient). The container should auto-resolve constructor dependencies by examining registered types.',
        requirements: [
          'register<T>(token, factory, options?) registers a token (string or symbol) with a factory function. Options: { lifetime: "singleton" | "transient" }.',
          'resolve<T>(token) returns an instance. For singleton lifetime, returns the same instance on subsequent calls. For transient, creates a new instance each time.',
          'Auto-resolution: if a factory has dependencies (other tokens), the container resolves them recursively before calling the factory.',
          'Circular dependency detection: if resolving A requires B which requires A, throw a clear CircularDependencyError instead of infinite recursion.',
          'Override: register() on an existing token replaces the previous registration (useful for tests overriding real implementations).',
        ],
        hints: [
          'Store registrations in a Map<token, { factory, lifetime, instance? }>. For singletons, cache the instance on first resolution.',
          'For auto-resolution, pass the container\'s resolve function to factories: register("userService", (resolve) => new UserService(resolve("db"), resolve("logger")))',
          'Track a "resolving" Set during resolution. Before resolving a token, check if it is already in the set — if so, circular dependency detected.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'di-architecture-design',
        difficulty: 'advanced',
        question: 'You are architecting a large Node.js/TypeScript backend with 50+ services, multiple lifetime scopes (per-request DB transactions, singleton caches, transient utilities), and a plugin system where third-party code can register new services. Design the DI architecture: How do you structure the module system? How do you handle per-request scopes (e.g., database transaction that is shared across all repositories within one HTTP request but isolated between requests)? How do you make the system testable at unit, integration, and e2e levels? How do you handle circular dependencies? How do you support hot-reloading of plugins without restarting the server?',
        rubric: [
          { dimension: 'Module structure', criteria: 'Clear module boundaries with explicit exports. Each module registers its own services. Root module composes sub-modules. Avoids god-module anti-pattern.' },
          { dimension: 'Scoped lifetime', criteria: 'Per-request scope via AsyncLocalStorage or request context. DB transaction shared within scope. Proper disposal at scope end (commit/rollback). Singletons are scope-agnostic.' },
          { dimension: 'Testability', criteria: 'Composition root allows full override. Test utilities for creating scoped containers with mock overrides. Integration tests use real container with test DB. E2E tests use full app with test config.' },
          { dimension: 'Circular dependencies', criteria: 'Detected at registration or resolution time with clear error. Resolution strategies: lazy proxy, event-based decoupling, or restructuring (extract shared interface).' },
          { dimension: 'Plugin system', criteria: 'Plugins register services via a defined API. Hot-reload replaces registrations without affecting singletons that are not plugin-owned. Sandboxed plugin scope prevents plugins from overriding core services.' },
        ],
        referenceSolution: `**Module Structure:**
\`\`\`typescript
// Each module encapsulates its services
@Module({
  imports: [DatabaseModule, CacheModule],
  providers: [UserService, UserRepository, UserValidator],
  exports: [UserService], // only UserService is visible to other modules
})
class UserModule {}

// Root module composes all feature modules
@Module({
  imports: [UserModule, OrderModule, PaymentModule, PluginModule],
  providers: [AppConfig],
})
class AppModule {}
\`\`\`

**Per-Request Scope (AsyncLocalStorage):**
\`\`\`typescript
const requestContext = new AsyncLocalStorage<RequestScope>();

class RequestScope {
  private instances = new Map();
  private transaction: DatabaseTransaction;

  async initialize(db: Database) {
    this.transaction = await db.beginTransaction();
  }

  resolve<T>(token: string, factory: () => T): T {
    if (!this.instances.has(token)) {
      this.instances.set(token, factory());
    }
    return this.instances.get(token);
  }

  async dispose() {
    await this.transaction.commit(); // or rollback on error
    this.instances.clear();
  }
}

// Middleware creates scope per request
app.use(async (req, res, next) => {
  const scope = new RequestScope();
  await scope.initialize(container.resolve('database'));
  requestContext.run(scope, async () => {
    try { await next(); await scope.dispose(); }
    catch (e) { await scope.transaction.rollback(); throw e; }
  });
});

// Repository uses scoped transaction
class UserRepository {
  get transaction() {
    return requestContext.getStore()!.resolve('transaction', () => /* ... */);
  }
}
\`\`\`

**Testing Strategy:**
\`\`\`typescript
// Unit test — pure DI, no container
const userService = new UserService(mockRepo, mockLogger, mockCache);

// Integration test — real container, test overrides
const testModule = await Test.createModule(UserModule)
  .overrideProvider(Database).useValue(testDatabase)
  .overrideProvider(Cache).useValue(inMemoryCache)
  .compile();
const userService = testModule.get(UserService);

// E2E test — full app with test config
const app = await createApp({ config: testConfig });
await request(app).post('/users').send({ name: 'test' }).expect(201);
\`\`\`

**Circular Dependency Resolution:**
1. Detection: maintain a resolution stack. If token appears twice, throw CircularDependencyError with the full cycle path.
2. Resolution strategies:
   - Lazy proxy: inject a Proxy that resolves the real instance on first access (breaks the cycle)
   - forwardRef(): NestJS pattern — register a forward reference that is resolved after all registrations
   - Restructure: extract the shared dependency into a third service that both depend on

**Plugin Hot-Reload:**
\`\`\`typescript
class PluginManager {
  private pluginScopes = new Map<string, Container>();

  async loadPlugin(pluginId: string, manifest: PluginManifest) {
    const scope = container.createChild(); // child container inherits parent registrations
    await manifest.register(scope); // plugin registers its services in its own scope
    this.pluginScopes.set(pluginId, scope);
  }

  async reloadPlugin(pluginId: string, manifest: PluginManifest) {
    const oldScope = this.pluginScopes.get(pluginId);
    await oldScope?.dispose(); // cleanup old instances
    await this.loadPlugin(pluginId, manifest); // re-register with new code
    // Core singletons are unaffected — they live in the parent container
  }
}
\`\`\`

**Key Design Decisions:**
- Child containers for plugins: plugins cannot override core services (isolation)
- AsyncLocalStorage for request scope: no passing context through every function signature
- Dispose pattern: scoped services must implement dispose() for cleanup (DB connections, file handles)
- Registration validation at startup: fail fast if a required dependency is not registered`,
        keyPoints: [
          'Module boundaries define what is exported vs internal — prevents tight coupling between feature areas',
          'AsyncLocalStorage provides per-request scope without passing context through every function (transparent to business logic)',
          'Testing at three levels requires different container configurations: no container (unit), partial overrides (integration), full app (e2e)',
          'Circular dependencies are a design smell — DI containers should detect them early and provide clear error messages with the cycle path',
          'Plugin hot-reload uses child containers so plugins are isolated — reloading a plugin does not affect core singletons or other plugins',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Dependency Injection - Martin Fowler', url: 'https://martinfowler.com/articles/injection.html', type: 'article' },
    { title: 'NestJS Custom Providers', url: 'https://docs.nestjs.com/fundamentals/custom-providers', type: 'documentation' },
    { title: 'InversifyJS - Powerful DI for TypeScript', url: 'https://inversify.io/', type: 'documentation' },
    { title: 'Angular Dependency Injection', url: 'https://angular.dev/guide/di', type: 'documentation' },
  ],
}
