import { Topic } from '@/types/domain'

export const decoratorPattern: Topic = {
  slug: 'decorator-pattern',
  name: 'Decorator Pattern',
  description: 'Attach additional behavior to objects dynamically by wrapping them in decorator objects',
  domainSlug: 'design-patterns',
  category: 'structural',
  difficulty: 'intermediate',
  estimatedMinutes: 32,
  prerequisites: [],
  relatedTopics: ['strategy-pattern', 'factory-pattern', 'observer-pattern'],
  tags: ['structural', 'composition', 'middleware', 'wrapping'],
  learn: {
    sections: [
      {
        id: 'decorator-concept',
        title: 'Adding Behavior Without Subclassing',
        type: 'text',
        content: {
          body: 'The Decorator pattern attaches new responsibilities to an object dynamically by wrapping it in another object that has the same interface. Each decorator adds one behavior and delegates the rest to the wrapped object. Decorators are stackable — you compose complex behavior from simple, single-responsibility layers.',
          keyPoints: [
            'Decorator implements the same interface as the object it wraps — client code sees no difference',
            'Behavior is added transparently: the decorator calls the wrapped method and adds work before/after',
            'Stackable: wrap a decorator in another decorator to combine behaviors (logging + caching + auth)',
            'Single Responsibility: each decorator does ONE thing — compose them for complex behavior',
          ],
          realWorld: 'Express/Koa middleware is the Decorator pattern: each middleware wraps the handler, adding behavior (logging, auth, compression) before/after calling next(). Java I/O streams are classic decorators: new BufferedReader(new InputStreamReader(new FileInputStream(file))).',
        },
      },
      {
        id: 'decorator-vs-alternatives',
        title: 'Decorator vs Inheritance vs Mixin',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Decorator (Wrapping)',
              description: 'Wrap an object with another object that adds behavior and delegates. Composition at runtime.',
              pros: ['Add/remove behavior at runtime', 'Combinatorial explosion avoided (N decorators vs 2^N subclasses)', 'Single responsibility per decorator', 'Works with any object matching the interface'],
              cons: ['Many small wrapper objects in memory', 'Debugging: deep call stacks through wrapper chain', 'Order of decoration matters and can be confusing', 'Type identity: decorated object is not instanceof original class'],
              bestFor: 'When behaviors must be mixed and matched at runtime (middleware, I/O streams, request processing)',
            },
            {
              name: 'Inheritance (Subclassing)',
              description: 'Create subclasses that override methods to add behavior. Fixed at compile time.',
              pros: ['Language-native support', 'Clear hierarchy in IDE', 'instanceof works naturally'],
              cons: ['Combinatorial explosion: LoggingCachingAuthService, LoggingAuthService, CachingAuthService...', 'Cannot change at runtime', 'Tight coupling to parent — fragile base class problem'],
              bestFor: 'When there is a genuine "is-a" relationship with a small, stable set of variants',
            },
            {
              name: 'Mixin (Multiple Inheritance)',
              description: 'Merge behavior from multiple sources into a single class. TypeScript uses declaration merging or intersection types.',
              pros: ['Flat structure — no deep wrapping', 'Easy to compose many traits', 'Good TypeScript support via utility types'],
              cons: ['Name collisions when mixins define same method', 'Execution order is implicit', 'Hard to "un-mix" at runtime', 'Diamond problem in classical languages'],
              bestFor: 'Static composition of orthogonal capabilities (Serializable + Validatable + Timestamped)',
            },
          ],
        },
      },
      {
        id: 'middleware-as-decorator',
        title: 'Middleware: The Decorator in the Wild',
        type: 'text',
        content: {
          body: 'The most common real-world manifestation of the Decorator pattern in JavaScript/TypeScript is middleware. Whether it is Express, Koa, Redux, or Apollo, the pattern is identical: wrap the core handler with layers that add cross-cutting concerns.',
          keyPoints: [
            'Express middleware: (req, res, next) => { /* before */ next(); /* after */ } — each middleware decorates the request handler',
            'Redux middleware: store => next => action => { /* before */ next(action); /* after */ } — decorates the dispatch function',
            'React HOCs: withAuth(withLogging(MyComponent)) — each HOC wraps the component adding props/behavior',
            'Python decorators (@app.route, @login_required) are syntactic sugar for the Decorator pattern — they wrap functions',
          ],
          realWorld: 'Koa\'s onion model makes the decorator stack visible: request flows "in" through middleware layers, hits the handler, then response flows "out" back through the same layers in reverse. This is elegant for timing (start timer before, stop after) and error handling (try/catch wrapping).',
        },
      },
      {
        id: 'when-not-to-use',
        title: 'When NOT to Use Decorator',
        type: 'text',
        content: {
          body: 'Decorators add layers. Each layer is a potential source of confusion, performance overhead, and debugging difficulty.',
          keyPoints: [
            'Deep decoration stacks (10+ layers) make stack traces unreadable and debugging nightmarish — consider a pipeline/chain pattern with explicit step registration instead',
            'When decorator order creates subtle bugs: AuthDecorator before CacheDecorator means unauthenticated cached responses. The "right order" is non-obvious and fragile.',
            'Identity issues: typeof decorated !== typeof original. Code relying on instanceof or reference equality breaks silently.',
            'If the wrapped object\'s interface is large (20+ methods), the decorator must delegate all of them — verbose and error-prone. Use a Proxy (metaprogramming) instead.',
            'Performance-critical hot paths: each decorator layer adds function call overhead and potential allocation. Measure before and after.',
          ],
          realWorld: 'React class component HOC hell (withRouter(withTheme(withAuth(connect(mapState)(MyComponent))))) led to Hooks — a fundamentally different composition model. The lesson: when decoration depth becomes a problem, question the pattern itself.',
        },
      },
      {
        id: 'modern-decorator-patterns',
        title: 'Advanced: TypeScript Decorators, Proxies & AOP',
        type: 'text',
        content: {
          body: 'Modern JavaScript/TypeScript offers language-level support for decoration via TC39 decorators (Stage 3) and Proxy objects.',
          keyPoints: [
            'TC39 Decorators (Stage 3): @logged, @cached, @validated on class methods — compile-time decoration with standardized semantics',
            'Proxy: Proxy(target, handler) intercepts any operation on an object (get, set, call) — zero-boilerplate decoration but harder to type and debug',
            'Aspect-Oriented Programming (AOP): cross-cutting concerns (logging, metrics, security) applied declaratively across many classes — decorators are the JavaScript-native AOP mechanism',
            'Composition utilities: pipe(authDecorator, loggingDecorator, cachingDecorator)(baseHandler) — functional composition of decorators',
          ],
          realWorld: 'NestJS uses TypeScript decorators extensively: @Controller(), @Get(), @UseGuards(AuthGuard) — each decorator adds framework behavior to plain classes. Angular\'s @Component, @Injectable, @Pipe follow the same approach.',
        },
      },
    ],
  },
  visualize: {
    type: 'decorator-viz',
    description: 'Visualize request/response flow through stacked decorator layers (middleware onion model)',
    controls: [
      {
        id: 'decorator-stack',
        type: 'select',
        label: 'Decorator Stack',
        options: ['logging-only', 'auth+logging', 'cache+auth+logging', 'full-stack'],
        defaultValue: 'auth+logging',
      },
      {
        id: 'request-count',
        type: 'slider',
        label: 'Requests',
        min: 1,
        max: 10,
        defaultValue: 3,
      },
      {
        id: 'show-timing',
        type: 'toggle',
        label: 'Show execution timing',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Onion Model',
        description: 'Watch a request flow inward through decorators, hit the handler, then flow outward through the same layers',
        config: { decoratorStack: 'cache+auth+logging', requestCount: 1, showTiming: true },
      },
      {
        name: 'Cache Hit vs Miss',
        description: 'First request misses cache (full stack). Second request hits cache (short-circuits before handler)',
        config: { decoratorStack: 'cache+auth+logging', requestCount: 3, showTiming: true },
      },
      {
        name: 'Auth Rejection',
        description: 'Auth decorator rejects an unauthorized request — inner decorators and handler never execute',
        config: { decoratorStack: 'full-stack', requestCount: 2, showTiming: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'middleware-stack',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Build a composable middleware system with three decorators: Logging (logs request/response with timestamps), Authentication (validates JWT tokens, rejects unauthorized requests), and Caching (LRU cache with TTL, returns cached responses for identical requests). The system should support arbitrary stacking order, and each middleware must be independently testable. Implement the Koa-style onion model where each middleware can execute code before AND after the next layer.',
        requirements: [
          'Define a Middleware type: (context: Context, next: () => Promise<void>) => Promise<void> — supports async and the onion model',
          'Implement compose(middlewares: Middleware[]): Middleware that chains them into a single middleware following Koa\'s model',
          'LoggingMiddleware: logs method, path, status code, and duration (ms). Measures time across the full onion (before and after next())',
          'AuthMiddleware: validates Authorization header, extracts user info into context, short-circuits with 401 if invalid (never calls next())',
          'CacheMiddleware: LRU cache with configurable maxSize and TTL. Cache key = method + path + relevant headers. Cache hit skips remaining stack.',
        ],
        hints: [
          'The compose function builds a chain from right to left: compose([a, b, c]) means a wraps b wraps c. Each middleware calls next() to invoke the next one. The innermost next() calls the actual handler.',
          'For the onion model timing: const start = Date.now(); await next(); const duration = Date.now() - start; — the await next() suspends this middleware while inner layers execute.',
          'For caching, generate a cache key before calling next(). Check cache → if hit, set context.response and return (do not call next). If miss, call next(), then cache context.response with TTL.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'plugin-system-design',
        difficulty: 'advanced',
        question: 'Design a plugin system for a web framework (similar to Express or Fastify) using the Decorator pattern. Plugins can add middleware, modify request/response objects, add helper methods, hook into lifecycle events (onRequest, preHandler, onResponse, onError), and extend the framework\'s type system. Address: How do you handle plugin ordering and dependencies (plugin A requires plugin B to be loaded first)? How do you prevent plugins from conflicting (two plugins decorating the same method)? How do you make it type-safe so TypeScript knows what properties plugins added? How do you handle plugin errors without crashing the entire server?',
        rubric: [
          { dimension: 'Decorator application', criteria: 'Plugins decorate the framework instance — adding routes, middleware, lifecycle hooks. Clear wrapping mechanism where each plugin enhances the base without modifying it.' },
          { dimension: 'Ordering & dependencies', criteria: 'Dependency declaration (plugin.requires = ["auth"]). Topological sort for load order. Cycle detection with clear error messages. Optional peer dependencies.' },
          { dimension: 'Conflict resolution', criteria: 'Namespace isolation (plugin.decorate("pluginName.methodName")). Last-write-wins vs error-on-conflict policy. Scoped decorations (per-route vs global).' },
          { dimension: 'Type safety', criteria: 'Declaration merging / module augmentation for extending framework types. Plugin adds types: declare module "framework" { interface Request { user: User } }. Generic plugin registration.' },
          { dimension: 'Error isolation', criteria: 'Plugin errors caught and reported without affecting other plugins. Circuit breaker per plugin. Graceful degradation: server runs without failed plugin\'s functionality.' },
        ],
        referenceSolution: `**Core Architecture:**

\`\`\`typescript
// Plugin interface
interface Plugin {
  name: string;
  version: string;
  requires?: string[];  // dependency plugin names
  register(app: Application, options?: unknown): Promise<void>;
}

// Application with decoration support
class Application {
  private plugins: Map<string, LoadedPlugin> = new Map();
  private decorations: Map<string, unknown> = new Map();
  private hooks: Map<LifecycleEvent, HookHandler[]> = new Map();

  async register(plugin: Plugin, options?: unknown): Promise<void> {
    // 1. Check dependencies
    for (const dep of plugin.requires ?? []) {
      if (!this.plugins.has(dep)) {
        throw new Error(\`Plugin "\${plugin.name}" requires "\${dep}" to be registered first\`);
      }
    }

    // 2. Create scoped context for the plugin
    const scope = new PluginScope(this, plugin.name);

    // 3. Register with error isolation
    try {
      await plugin.register(scope, options);
      this.plugins.set(plugin.name, { plugin, scope, status: 'active' });
    } catch (error) {
      this.plugins.set(plugin.name, { plugin, scope, status: 'failed', error });
      this.emit('plugin:error', { plugin: plugin.name, error });
      // Do not rethrow — server continues without this plugin
    }
  }
}
\`\`\`

**Dependency Resolution:**
\`\`\`typescript
class PluginLoader {
  async loadAll(plugins: Plugin[]): Promise<void> {
    // Topological sort
    const sorted = this.topologicalSort(plugins);
    // Detect cycles
    if (sorted === null) {
      throw new Error(\`Circular dependency detected: \${this.describeCycle(plugins)}\`);
    }
    // Load in order
    for (const plugin of sorted) {
      await this.app.register(plugin);
    }
  }

  private topologicalSort(plugins: Plugin[]): Plugin[] | null {
    const graph = new Map<string, string[]>();
    const inDegree = new Map<string, number>();
    // Build DAG from requires declarations
    // Kahn's algorithm for topological sort
    // Return null if cycle detected (remaining nodes with inDegree > 0)
  }
}
\`\`\`

**Conflict Prevention (Namespaced Decoration):**
\`\`\`typescript
class PluginScope {
  constructor(private app: Application, private pluginName: string) {}

  decorate(property: string, value: unknown, options?: { override?: boolean }): void {
    const key = \`\${this.pluginName}.\${property}\`;
    if (this.app.hasDecoration(key) && !options?.override) {
      throw new Error(
        \`Decoration "\${key}" already exists (from plugin "\${this.app.getDecorationOwner(key)}")\`
      );
    }
    this.app.setDecoration(key, value);
  }

  // Shorthand decorations go on request/reply directly
  decorateRequest(property: string, value: unknown): void {
    // Uses symbol-based property to avoid collision
    const sym = Symbol.for(\`\${this.pluginName}:\${property}\`);
    this.app.addRequestDecorator(sym, value);
  }
}
\`\`\`

**Type Safety (Module Augmentation):**
\`\`\`typescript
// Plugin author declares types
declare module './application' {
  interface Request {
    user?: AuthenticatedUser;  // Added by auth plugin
  }
  interface Reply {
    setCookie(name: string, value: string, options?: CookieOptions): void;  // Added by cookie plugin
  }
}

// Plugin registration is generic
class Application {
  register<T extends Plugin>(plugin: T, options?: PluginOptions<T>): Promise<void>;
}
\`\`\`

**Error Isolation:**
\`\`\`typescript
class PluginScope {
  addHook(event: LifecycleEvent, handler: HookHandler): void {
    const wrappedHandler: HookHandler = async (req, res) => {
      try {
        await handler(req, res);
      } catch (error) {
        this.app.emit('plugin:hook-error', {
          plugin: this.pluginName,
          event,
          error,
        });
        // Circuit breaker: after 5 failures, disable this hook
        this.circuitBreaker.record(error);
        if (this.circuitBreaker.isOpen()) {
          this.app.disableHook(this.pluginName, event);
          this.app.emit('plugin:disabled', { plugin: this.pluginName, reason: 'circuit-open' });
        }
      }
    };
    this.app.hooks.get(event)!.push(wrappedHandler);
  }
}
\`\`\``,
        keyPoints: [
          'Plugins decorate the application instance — each adds capabilities without modifying the core framework code',
          'Topological sort on plugin dependencies ensures correct load order and detects circular dependencies',
          'Namespacing (plugin-scoped symbols or prefixed keys) prevents decoration conflicts between plugins',
          'TypeScript module augmentation makes plugin-added properties type-safe at compile time',
          'Error isolation via try/catch wrappers + circuit breakers ensures one bad plugin cannot crash the server',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Decorator Pattern - Refactoring Guru', url: 'https://refactoring.guru/design-patterns/decorator', type: 'article' },
    { title: 'Koa Middleware and the Onion Model', url: 'https://koajs.com/', type: 'documentation' },
    { title: 'TC39 Decorators Proposal (Stage 3)', url: 'https://github.com/tc39/proposal-decorators', type: 'documentation' },
    { title: 'Decorator Pattern in TypeScript - patterns.dev', url: 'https://www.patterns.dev/posts/decorator-pattern', type: 'article' },
  ],
}
