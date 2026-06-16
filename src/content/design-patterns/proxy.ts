import { Topic } from '@/types/domain'

export const proxyPattern: Topic = {
  slug: 'proxy-pattern',
  name: 'Proxy Pattern',
  description: 'Provide a surrogate or placeholder for another object to control access, add behavior, or defer expensive operations',
  domainSlug: 'design-patterns',
  category: 'structural',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: ['decorator-pattern'],
  relatedTopics: ['decorator-pattern', 'adapter-pattern', 'singleton-pattern'],
  tags: ['structural', 'access-control', 'lazy-loading', 'caching', 'ES6-proxy'],
  learn: {
    sections: [
      {
        id: 'proxy-concept',
        title: 'The Proxy Pattern & Controlled Access',
        type: 'text',
        content: {
          body: 'The Proxy pattern provides an object that acts as a stand-in for another object (the "real subject"). The proxy controls access to the real subject — it can add behavior before/after delegating to it, defer its creation, cache its results, or restrict access entirely. The key insight is that the proxy and real subject share the same interface, so clients cannot tell them apart.',
          keyPoints: [
            'The Proxy implements the same interface as the real subject — clients use them interchangeably',
            'The Proxy holds a reference to the real subject (or creates it lazily) and delegates operations to it',
            'Unlike Decorator (which adds behavior), Proxy controls the lifecycle and access to the subject',
            'Common proxy types: virtual (lazy), protection (access control), caching, logging, remote',
          ],
          realWorld: 'React.lazy() is a virtual proxy — the component is not loaded until it is rendered for the first time. Vue 3\'s reactivity system uses ES6 Proxy to intercept property access and trigger re-renders. Virtual scroll libraries proxy a large list, only rendering visible items.',
        },
      },
      {
        id: 'proxy-types',
        title: 'Types of Proxies',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Virtual Proxy (Lazy Loading)',
              description: 'Defers creation of an expensive object until it is actually needed. The proxy stands in until first access triggers initialization.',
              pros: ['Reduces startup time — heavy objects are created on demand', 'Memory efficient — unused objects are never allocated', 'Transparent to clients — same interface as the real object'],
              cons: ['First access incurs initialization cost (latency spike)', 'Adds complexity for lifecycle management', 'Thread-safety concerns in concurrent environments'],
              bestFor: 'Large images, database connections, complex UI components that may never be scrolled into view',
            },
            {
              name: 'Caching Proxy',
              description: 'Intercepts method calls, caches results, and returns cached values for repeated calls with the same arguments.',
              pros: ['Dramatic performance improvement for expensive/repeated operations', 'Transparent — cache logic is separate from business logic', 'Can add TTL, LRU eviction without modifying the subject'],
              cons: ['Cache invalidation is notoriously hard', 'Memory overhead for cached values', 'Stale data risk if invalidation is not handled properly'],
              bestFor: 'API response caching, computed property memoization, database query results, expensive calculations',
            },
            {
              name: 'Protection Proxy (Access Control)',
              description: 'Checks permissions before delegating to the real subject. Rejects unauthorized access without exposing the subject.',
              pros: ['Separates auth logic from business logic', 'Can be applied uniformly across multiple subjects', 'Fail-secure — deny by default'],
              cons: ['Adds latency for permission checks', 'Permission logic can become complex', 'Risk of over-restricting if permissions are misconfigured'],
              bestFor: 'RBAC enforcement, sensitive data access, admin-only operations, multi-tenant isolation',
            },
          ],
        },
      },
      {
        id: 'es6-proxy',
        title: 'ES6 Proxy: Language-Level Metaprogramming',
        type: 'text',
        content: {
          body: 'JavaScript\'s built-in Proxy object provides trap handlers for fundamental operations (get, set, delete, apply, construct, etc.). This enables the Proxy pattern at the language level without requiring shared interfaces — any object can be proxied transparently.',
          keyPoints: [
            'new Proxy(target, handler) wraps target with handler traps. The proxy IS the target from the client\'s perspective.',
            'get trap: intercept property reads. Vue 3 uses this to track reactive dependencies. MobX uses it for observable state.',
            'set trap: intercept property writes. Enables validation, change detection, and automatic persistence.',
            'apply trap: intercept function calls on the proxy. Enables memoization, logging, rate-limiting at the function level.',
            'Reflect API: use Reflect.get/set/apply inside traps to maintain correct semantics (this binding, prototype chain).',
          ],
          realWorld: 'Vue 3\'s reactivity core: reactive() wraps objects in Proxy. On get, it tracks which component reads which property. On set, it triggers re-render only for components that depend on the changed property. Immer uses Proxy to record mutations on a draft, then produces an immutable copy.',
        },
      },
      {
        id: 'proxy-vs-decorator',
        title: 'Proxy vs Decorator vs Adapter',
        type: 'text',
        content: {
          body: 'These three structural patterns are often confused because they all wrap another object. The distinction lies in INTENT and RELATIONSHIP to the wrapped object.',
          keyPoints: [
            'Proxy: SAME interface, controls ACCESS. The proxy manages the subject\'s lifecycle or gates access. Client thinks it IS the subject.',
            'Decorator: SAME interface, adds BEHAVIOR. Decorators stack — each adds a capability. The subject always exists and is fully accessible.',
            'Adapter: DIFFERENT interface, enables COMPATIBILITY. Translates one interface to another. The adaptee has a fundamentally different API.',
            'Key test: does the wrapper control whether the subject exists or is accessible? -> Proxy. Does it add new capabilities? -> Decorator. Does it change the API shape? -> Adapter.',
          ],
          realWorld: 'A caching layer in front of a database is a Proxy (controls access to expensive calls). Adding compression to a stream is a Decorator (adds behavior). Converting a REST API response to match your domain model is an Adapter (different interface).',
        },
      },
      {
        id: 'advanced-proxy',
        title: 'Advanced: Remote Proxy, Smart Reference & Revocable Proxy',
        type: 'text',
        content: {
          body: 'Beyond simple access control and caching, proxies enable powerful patterns in distributed systems, memory management, and security.',
          keyPoints: [
            'Remote Proxy: represents an object in a different process/server. Method calls are serialized into network requests. gRPC stubs, tRPC clients, and Comlink (Web Worker RPC) are remote proxies.',
            'Smart Reference: counts accesses, tracks last-used time, or implements copy-on-write semantics. WeakRef + FinalizationRegistry enable GC-aware proxies.',
            'Revocable Proxy: Proxy.revocable() creates a proxy that can be permanently disabled. After revocation, all operations throw TypeError. Use for temporary access tokens or sandboxed plugins.',
            'API rate limiting proxy: wraps a client SDK, counts requests per window, and queues/rejects excess calls without modifying the SDK itself.',
          ],
          realWorld: 'Comlink: expose a class in a Web Worker, get a Proxy on the main thread that transparently marshals calls. Proxy.revocable() is used in capability-based security — grant temporary access to an API that can be revoked. GraphQL DataLoader is a caching/batching proxy for database calls.',
        },
      },
    ],
  },
  visualize: {
    type: 'proxy-viz',
    description: 'Watch how a proxy intercepts operations, showing lazy initialization, caching hits/misses, and access control decisions',
    controls: [
      {
        id: 'proxy-type',
        type: 'select',
        label: 'Proxy Type',
        options: ['virtual-lazy', 'caching', 'protection', 'logging'],
        defaultValue: 'caching',
      },
      {
        id: 'request-count',
        type: 'slider',
        label: 'Requests',
        min: 1,
        max: 20,
        defaultValue: 10,
      },
      {
        id: 'cache-hit-rate',
        type: 'slider',
        label: 'Cache Hit Rate %',
        min: 0,
        max: 100,
        defaultValue: 70,
      },
    ],
    scenarios: [
      {
        name: 'Lazy Loading',
        description: 'Heavy object is not created until first access — watch the proxy defer initialization',
        config: { proxyType: 'virtual-lazy', requestCount: 5, cacheHitRate: 0 },
      },
      {
        name: 'Cache Proxy',
        description: 'Repeated requests hit the cache — observe cache hits vs misses and the performance difference',
        config: { proxyType: 'caching', requestCount: 15, cacheHitRate: 70 },
      },
      {
        name: 'Access Control',
        description: 'Protection proxy checks permissions — some requests are allowed, others are rejected',
        config: { proxyType: 'protection', requestCount: 10, cacheHitRate: 0 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'memoization-proxy',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Implement a generic memoization proxy using ES6 Proxy that caches function results based on arguments. Support configurable TTL (time-to-live) for cache entries and a maxSize LRU eviction policy. The proxy should be transparent — the caller uses it exactly like the original function.',
        requirements: [
          'createMemoProxy(fn, options?) wraps any function with a caching proxy. Options: { ttl?: number, maxSize?: number }',
          'Cache key is derived from serialized arguments (JSON.stringify for simplicity). Same args = cache hit.',
          'TTL: cached entries expire after options.ttl milliseconds. Expired entries are evicted on next access.',
          'maxSize: when cache exceeds maxSize, evict the least recently used entry (LRU).',
          'Expose proxy.cache.clear() to manually invalidate all entries and proxy.cache.size for introspection.',
        ],
        hints: [
          'Use the apply trap on Proxy to intercept function calls. The trap receives (target, thisArg, argumentsList).',
          'Store cache entries as Map<string, { value, timestamp }>. Map preserves insertion order — use this for LRU by deleting and re-inserting on access.',
          'For LRU eviction: after inserting a new entry, if map.size > maxSize, delete map.keys().next().value (the oldest entry).',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'api-client-proxy',
        difficulty: 'advanced',
        question: 'Design a proxy layer for a third-party API client SDK that adds: (1) response caching with intelligent invalidation, (2) rate limiting that respects the API\'s rate limit headers, (3) automatic retries with exponential backoff, (4) request deduplication (concurrent identical requests share one network call), and (5) circuit breaking when the API is down. The proxy must be transparent — existing code using the SDK should work without modification. Discuss: How do you handle cache invalidation for mutations? How do you test this proxy layer? What happens when multiple proxy behaviors interact (e.g., retry triggers rate limit)?',
        rubric: [
          { dimension: 'Proxy transparency', criteria: 'Same interface as the SDK client. Uses ES6 Proxy or wrapper class. Existing code works without changes.' },
          { dimension: 'Caching strategy', criteria: 'GET requests cached, mutations (POST/PUT/DELETE) invalidate related cache entries. Cache key includes URL + params. TTL from Cache-Control headers.' },
          { dimension: 'Rate limiting & retry interaction', criteria: 'Retries count against rate limit budget. Backoff respects Retry-After header. Rate-limited requests are queued, not rejected.' },
          { dimension: 'Request deduplication', criteria: 'Concurrent identical requests (same URL + params) share a single in-flight Promise. Resolves all waiters with the same response.' },
          { dimension: 'Testing approach', criteria: 'Mock server for integration tests. Time manipulation for TTL/retry tests. Chaos testing for circuit breaker validation.' },
        ],
        referenceSolution: `**Architecture:**
\`\`\`typescript
interface ProxyOptions {
  cache: { ttl: number; maxSize: number; invalidateOn: Record<string, string[]> };
  rateLimit: { maxPerWindow: number; windowMs: number };
  retry: { maxAttempts: number; baseDelay: number; maxDelay: number };
  circuitBreaker: { threshold: number; resetTimeout: number };
}

function createApiProxy<T extends object>(client: T, options: ProxyOptions): T {
  const cache = new LRUCache(options.cache);
  const rateLimiter = new TokenBucket(options.rateLimit);
  const deduper = new RequestDeduplicator();
  const circuitBreaker = new CircuitBreaker(options.circuitBreaker);

  return new Proxy(client, {
    get(target, prop, receiver) {
      const original = Reflect.get(target, prop, receiver);
      if (typeof original !== 'function') return original;

      return async (...args: unknown[]) => {
        const key = buildCacheKey(prop, args);

        // Circuit breaker check
        if (circuitBreaker.isOpen()) {
          return circuitBreaker.getFallback(key);
        }

        // Cache check (reads only)
        if (isReadMethod(prop)) {
          const cached = cache.get(key);
          if (cached) return cached;
        }

        // Request deduplication
        return deduper.dedupe(key, async () => {
          // Rate limiting (await slot)
          await rateLimiter.acquire();

          // Execute with retry
          return executeWithRetry(async () => {
            try {
              const result = await original.apply(target, args);
              circuitBreaker.recordSuccess();

              // Cache result
              if (isReadMethod(prop)) cache.set(key, result);
              // Invalidate on mutation
              if (isMutationMethod(prop)) cache.invalidatePattern(options.cache.invalidateOn[prop as string]);

              return result;
            } catch (err) {
              circuitBreaker.recordFailure();
              throw err;
            }
          }, options.retry);
        });
      };
    },
  });
}
\`\`\`

**Cache Invalidation for Mutations:**
- Config maps mutation methods to cache patterns: { "createUser": ["getUser*", "listUsers*"] }
- On mutation success, invalidate all matching cache keys using glob/regex matching
- Optimistic invalidation: clear cache BEFORE mutation for consistency (at cost of a cache miss on failure)

**Rate Limit + Retry Interaction:**
- Token bucket tracks available tokens. Retry attempts consume tokens.
- If rate limited (429 response): read Retry-After header, wait, do NOT count against retry attempts
- If token bucket is empty: queue the request with a Promise that resolves when a token is available

**Request Deduplication:**
\`\`\`typescript
class RequestDeduplicator {
  private inflight = new Map<string, Promise<unknown>>();

  async dedupe<T>(key: string, execute: () => Promise<T>): Promise<T> {
    if (this.inflight.has(key)) return this.inflight.get(key) as Promise<T>;
    const promise = execute().finally(() => this.inflight.delete(key));
    this.inflight.set(key, promise);
    return promise;
  }
}
\`\`\`

**Testing:**
- Unit: each concern (cache, rate limiter, deduper, circuit breaker) tested in isolation
- Integration: MSW (Mock Service Worker) simulates API responses, latency, failures
- Time: use fake timers (jest.useFakeTimers) for TTL and backoff tests
- Chaos: randomly inject failures/timeouts to validate circuit breaker behavior`,
        keyPoints: [
          'ES6 Proxy with get trap enables transparent wrapping of any SDK method without modifying the client interface',
          'Layered concerns must have defined execution order: circuit breaker > cache > dedup > rate limit > retry',
          'Request deduplication prevents thundering herd — concurrent identical requests share one in-flight Promise',
          'Rate limiting and retries interact — retries must consume rate limit tokens, and 429 responses should pause without counting as retry attempts',
          'Cache invalidation on mutations requires explicit mapping of which reads are affected by which writes',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Proxy Pattern - Refactoring Guru', url: 'https://refactoring.guru/design-patterns/proxy', type: 'article' },
    { title: 'ES6 Proxy - MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy', type: 'documentation' },
    { title: 'Vue 3 Reactivity In Depth', url: 'https://vuejs.org/guide/extras/reactivity-in-depth.html', type: 'documentation' },
    { title: 'Proxy Pattern in JavaScript - patterns.dev', url: 'https://www.patterns.dev/posts/proxy-pattern', type: 'article' },
  ],
}
