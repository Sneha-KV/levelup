import { Topic } from '@/types/domain'

export const chainOfResponsibility: Topic = {
  slug: 'chain-of-responsibility',
  name: 'Chain of Responsibility',
  description: 'Pass requests along a chain of handlers where each handler decides to process the request or pass it to the next handler in the chain',
  domainSlug: 'design-patterns',
  category: 'behavioral',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: ['strategy-pattern'],
  relatedTopics: ['decorator-pattern', 'command-pattern', 'state-machine'],
  tags: ['behavioral', 'middleware', 'decoupling', 'pipeline', 'request-handling'],
  learn: {
    sections: [
      {
        id: 'chain-concept',
        title: 'The Chain of Responsibility Concept',
        type: 'text',
        content: {
          body: 'The Chain of Responsibility pattern decouples the sender of a request from its receivers by giving multiple objects a chance to handle the request. The request is passed along a chain until a handler processes it or the chain is exhausted. This eliminates hard-coded conditional logic and allows dynamic composition of processing pipelines.',
          keyPoints: [
            'Each handler has a reference to the next handler in the chain, forming a linked list of processors',
            'A handler either processes the request and stops propagation, or passes it unchanged to the next handler',
            'The client only knows about the first handler — it does not need to know which handler ultimately processes the request',
            'Handlers can be added, removed, or reordered at runtime without modifying existing code',
          ],
          realWorld: 'Express.js/Koa middleware stacks are the Chain of Responsibility pattern. Each middleware function receives (req, res, next) and either responds or calls next() to pass control. DOM event bubbling propagates events up the tree until a handler calls stopPropagation(). Java servlet filters chain request/response processing.',
        },
      },
      {
        id: 'middleware-pattern',
        title: 'Middleware: The Modern Chain of Responsibility',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Classic Chain (Linked List)',
              description: 'Each handler holds a reference to its successor. The request is forwarded via handler.next.handle(request).',
              pros: ['Pure OOP implementation', 'Each handler is self-contained', 'Easy to test individual handlers in isolation'],
              cons: ['Order is baked into the chain structure', 'Adding handlers requires modifying links', 'No easy way to run post-processing (only pre-processing)'],
              bestFor: 'Approval workflows, validation chains where order is fixed and handlers are long-lived objects',
            },
            {
              name: 'Middleware Stack (Array + next())',
              description: 'Handlers are stored in an array. A dispatcher calls them sequentially, passing a next() function to yield control.',
              pros: ['Easy to add/remove/reorder handlers', 'Supports both pre- and post-processing (code before and after next())', 'Composable — mount sub-stacks'],
              cons: ['next() must be explicitly called — forgetting it silently breaks the chain', 'Debugging requires understanding the full stack', 'Error handling needs dedicated error middleware'],
              bestFor: 'HTTP frameworks (Express, Koa, Hono), request/response pipelines, plugin systems',
            },
            {
              name: 'Pipeline / Pipe-and-Filter',
              description: 'Each handler transforms the input and passes the transformed output to the next handler. Every handler always runs.',
              pros: ['Functional composition — easy to reason about', 'Every handler participates (no short-circuiting ambiguity)', 'Natural for data transformation'],
              cons: ['Cannot short-circuit without special return values', 'All handlers must agree on input/output types', 'Less flexible for conditional processing'],
              bestFor: 'Data transformation pipelines, compiler passes, stream processing, validation with accumulating errors',
            },
          ],
        },
      },
      {
        id: 'implementation-patterns',
        title: 'Implementation Patterns',
        type: 'text',
        content: {
          body: 'The Chain of Responsibility pattern can be implemented in several ways depending on whether you need short-circuiting, bidirectional processing, or transformation.',
          keyPoints: [
            'Express-style: app.use((req, res, next) => { /* pre */ next(); /* post */ }) — the onion model where each layer wraps the next',
            'Validation pipeline: validators.reduce((errors, validator) => [...errors, ...validator(input)], []) — accumulate all errors, never short-circuit',
            'Auth chain: tryBasicAuth(req) || tryBearerToken(req) || tryApiKey(req) || reject(req) — first match wins',
            'Error propagation: Express error middleware has signature (err, req, res, next) — errors skip normal middleware and flow to error handlers only',
          ],
          realWorld: 'Koa uses async/await middleware with an "onion" model: each middleware awaits next(), so code after the await runs in reverse order (like a call stack unwinding). This elegantly handles response timing, error wrapping, and cleanup.',
        },
      },
      {
        id: 'when-to-use',
        title: 'When to Use (and Not Use) Chain of Responsibility',
        type: 'text',
        content: {
          body: 'The pattern shines when multiple processors might handle a request and you want to decouple the sender from the specific handler. But it introduces complexity that is not always warranted.',
          keyPoints: [
            'Use when: the set of handlers is dynamic or configurable at runtime (plugin systems, middleware)',
            'Use when: you want to avoid a monolithic if/else or switch statement that routes requests',
            'Do NOT use when: there is exactly one handler — the indirection adds no value',
            'Do NOT use when: order does not matter — consider a simple observer/event pattern instead',
            'Beware: if no handler processes the request, ensure a sensible default (404 handler, fallback)',
          ],
          realWorld: 'React error boundaries form a chain — if a component does not catch an error, it propagates up the tree until an error boundary catches it or the app crashes. This is Chain of Responsibility applied to error handling in a component tree.',
        },
      },
      {
        id: 'advanced-considerations',
        title: 'Advanced: Async Chains, Composition & Testing',
        type: 'text',
        content: {
          body: 'Production chains often involve async operations, sub-chains, and complex error handling that require careful design.',
          keyPoints: [
            'Async chains: each handler returns a Promise. Use async/await in the dispatcher to maintain ordering. Handle rejections with try/catch around next()',
            'Composable sub-chains: mount a sub-router (Express router.use()) as a single handler in the parent chain — enables modular architecture',
            'Testing: test each handler in isolation by mocking next(). Verify it calls next() when it should pass, and does NOT call next() when it handles the request',
            'Performance: long chains add latency. Profile middleware stacks and move expensive handlers (auth, DB lookups) to run only on relevant routes',
            'Idempotency: handlers should not modify shared state in ways that break if the chain is retried or reordered',
          ],
          realWorld: 'NestJS uses Guards, Interceptors, and Pipes as separate chains that run in a defined order before reaching the route handler. Each chain serves a distinct purpose (auth, transformation, validation) and can be applied globally, per-controller, or per-route.',
        },
      },
    ],
  },
  visualize: {
    type: 'chain-of-responsibility-viz',
    description: 'Watch a request pass through a chain of handlers, observing which handlers process it and which pass it along',
    controls: [
      {
        id: 'handler-count',
        type: 'slider',
        label: 'Handlers in Chain',
        min: 2,
        max: 8,
        defaultValue: 5,
      },
      {
        id: 'request-type',
        type: 'select',
        label: 'Request Type',
        options: ['auth-request', 'validation-request', 'logging-request', 'unknown-request'],
        defaultValue: 'auth-request',
      },
      {
        id: 'chain-style',
        type: 'select',
        label: 'Chain Style',
        options: ['short-circuit', 'pipeline', 'onion-middleware'],
        defaultValue: 'short-circuit',
      },
    ],
    scenarios: [
      {
        name: 'Short-Circuit Chain',
        description: 'Request passes through handlers until one processes it — remaining handlers are skipped',
        config: { handlerCount: 5, requestType: 'auth-request', chainStyle: 'short-circuit' },
      },
      {
        name: 'Middleware Onion',
        description: 'Each middleware runs pre-processing, calls next(), then runs post-processing in reverse order',
        config: { handlerCount: 4, requestType: 'logging-request', chainStyle: 'onion-middleware' },
      },
      {
        name: 'Unhandled Request',
        description: 'No handler matches — watch the request fall through to the default/fallback handler',
        config: { handlerCount: 5, requestType: 'unknown-request', chainStyle: 'short-circuit' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'middleware-engine',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Implement a middleware engine (like a simplified Express/Koa) that supports use(), handles async middleware, and propagates errors to error-handling middleware. Each middleware receives (context, next) where next() returns a Promise.',
        requirements: [
          'use(fn) adds a middleware function to the stack — supports both sync and async functions',
          'Calling next() invokes the next middleware in the stack and returns a Promise',
          'If a middleware throws or rejects, skip remaining normal middleware and invoke error middleware (4-arg: err, ctx, next)',
          'If no error middleware catches the error, reject the top-level promise with the error',
          'Middleware can run code after await next() for post-processing (onion model)',
        ],
        hints: [
          'Store middleware in an array. Build a dispatch(index) function that creates the next() closure for each level.',
          'Wrap each middleware call in try/catch. On error, scan forward for the next error-handling middleware (check fn.length === 3 for (err, ctx, next)).',
          'Ensure next() can only be called once per middleware — multiple calls should throw to prevent subtle bugs.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'api-gateway-middleware',
        difficulty: 'advanced',
        question: 'Design an API gateway middleware pipeline that handles: authentication (multiple strategies), rate limiting, request validation, request transformation, routing to downstream services, response transformation, and error handling. Explain how you would compose these concerns, handle failures at each stage, and ensure the pipeline is extensible for new cross-cutting concerns. How would you test the full pipeline vs individual middleware?',
        rubric: [
          { dimension: 'Chain structure', criteria: 'Clear ordering rationale — auth before rate limiting before validation. Explains why order matters (e.g., rate limit after auth to apply per-user limits).' },
          { dimension: 'Error handling', criteria: 'Dedicated error middleware at the end. Each middleware handles its own recoverable errors. Circuit breaker for downstream service failures.' },
          { dimension: 'Extensibility', criteria: 'New middleware can be added without modifying existing handlers. Supports conditional middleware (run only on certain routes/methods).' },
          { dimension: 'Performance', criteria: 'Addresses latency concerns — short-circuit early (reject at auth), cache middleware results, parallelize independent checks where possible.' },
          { dimension: 'Testing strategy', criteria: 'Unit tests per middleware with mocked context/next. Integration tests for the full pipeline. Contract tests for downstream service communication.' },
        ],
        referenceSolution: `**Pipeline Order & Rationale:**
1. Request ID / Correlation ID (always first — enables tracing)
2. Logging (capture raw request for debugging)
3. Authentication (reject unauthorized early — saves resources)
4. Rate Limiting (per-user after auth, per-IP before auth for DDoS)
5. Request Validation (schema validation — reject malformed requests)
6. Request Transformation (normalize headers, body format)
7. Routing + Downstream Call (core business logic)
8. Response Transformation (normalize downstream responses)
9. Error Handler (catch-all — format error responses consistently)

**Implementation:**
\`\`\`typescript
interface Context {
  request: { method: string; path: string; headers: Record<string, string>; body: unknown };
  response: { status: number; headers: Record<string, string>; body: unknown };
  state: Record<string, unknown>; // shared state between middleware
}

type Middleware = (ctx: Context, next: () => Promise<void>) => Promise<void>;

class Gateway {
  private stack: Middleware[] = [];

  use(mw: Middleware) { this.stack.push(mw); }

  async handle(ctx: Context): Promise<void> {
    const dispatch = async (i: number): Promise<void> => {
      if (i >= this.stack.length) return;
      await this.stack[i](ctx, () => dispatch(i + 1));
    };
    await dispatch(0);
  }
}

// Conditional middleware
function when(predicate: (ctx: Context) => boolean, mw: Middleware): Middleware {
  return (ctx, next) => predicate(ctx) ? mw(ctx, next) : next();
}

// Usage
const gateway = new Gateway();
gateway.use(correlationId);
gateway.use(requestLogger);
gateway.use(authenticate);
gateway.use(rateLimit({ windowMs: 60000, max: 100 }));
gateway.use(when(ctx => ctx.request.method === 'POST', validateBody(schema)));
gateway.use(routeToDownstream);
gateway.use(errorHandler);
\`\`\`

**Error Handling Strategy:**
- Each middleware wraps its logic in try/catch for recoverable errors
- Unrecoverable errors (auth failure, validation) short-circuit by NOT calling next()
- Downstream failures trigger circuit breaker → return cached/fallback response
- Final error middleware formats all uncaught errors into consistent API error responses

**Testing:**
- Unit: each middleware tested with mock ctx and mock next(). Verify ctx mutations and next() call behavior.
- Integration: full pipeline with test server. Send requests and assert final response.
- Chaos: inject failures at each stage — verify graceful degradation.`,
        keyPoints: [
          'Order matters — authentication before rate limiting enables per-user limits; validation before transformation prevents processing invalid data',
          'The onion model (code after await next()) enables response processing without a separate response pipeline',
          'Conditional middleware (route-specific) prevents unnecessary processing on every request',
          'Short-circuiting at early stages (auth, rate limit) saves downstream resources',
          'Error middleware as a catch-all at the end ensures consistent error response formatting',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Chain of Responsibility - Refactoring Guru', url: 'https://refactoring.guru/design-patterns/chain-of-responsibility', type: 'article' },
    { title: 'Express.js Middleware Guide', url: 'https://expressjs.com/en/guide/using-middleware.html', type: 'documentation' },
    { title: 'Koa Middleware Cascade', url: 'https://koajs.com/#cascading', type: 'documentation' },
    { title: 'Chain of Responsibility in TypeScript - patterns.dev', url: 'https://www.patterns.dev/posts/chain-of-responsibility-pattern', type: 'article' },
  ],
}
