import { Topic } from '@/types/domain'

export const apiDesign: Topic = {
  slug: 'api-design',
  name: 'API Design',
  description: 'Design robust, scalable, and developer-friendly APIs for distributed systems',
  domainSlug: 'system-design',
  category: 'core-fundamentals',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: [],
  relatedTopics: ['load-balancing', 'cap-theorem'],
  tags: ['api', 'rest', 'graphql', 'grpc', 'scalability'],
  learn: {
    sections: [
      {
        id: 'api-paradigms',
        title: 'API Paradigms: REST, GraphQL, gRPC',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'REST',
              description: 'Resource-oriented architecture using HTTP methods (GET, POST, PUT, DELETE) on URL-identified resources. Stateless, cacheable, uniform interface.',
              pros: ['Universal HTTP support — works everywhere', 'Cacheable via HTTP caching headers', 'Simple to understand and debug (curl, browser)', 'Mature ecosystem (OpenAPI, tooling)'],
              cons: ['Over-fetching (get entire resource when you need 2 fields)', 'Under-fetching (N+1 requests for related resources)', 'No built-in schema/type enforcement', 'Versioning is awkward (URL vs header)'],
              bestFor: 'Public APIs, CRUD-heavy applications, browser-based clients, when cacheability matters',
            },
            {
              name: 'GraphQL',
              description: 'Query language for APIs. Clients specify exactly what data they need in a typed schema. Single endpoint, client-driven queries.',
              pros: ['No over/under-fetching — client gets exactly requested fields', 'Strong typing with introspection', 'Single request for complex nested data', 'Evolve schema without versioning (deprecate fields)'],
              cons: ['Caching is complex (no HTTP-level caching for POST)', 'N+1 query problem on the server (DataLoader needed)', 'Complexity overkill for simple CRUD', 'Rate limiting harder (query cost varies)'],
              bestFor: 'Mobile apps (bandwidth-sensitive), complex UIs needing varied data shapes, API aggregation layers',
            },
            {
              name: 'gRPC',
              description: 'High-performance RPC framework using Protocol Buffers for serialization and HTTP/2 for transport. Strongly typed, code-generated clients.',
              pros: ['10x faster serialization than JSON (binary protobuf)', 'Bidirectional streaming over HTTP/2', 'Strong contracts (proto files) with code generation', 'Built-in deadline propagation and cancellation'],
              cons: ['Not browser-native (needs gRPC-Web proxy)', 'Binary format — hard to debug without tooling', 'Less human-readable than REST/GraphQL', 'Steeper learning curve'],
              bestFor: 'Internal microservice communication, low-latency requirements, streaming data, polyglot environments',
            },
          ],
        },
      },
      {
        id: 'rest-principles',
        title: 'REST Design Principles',
        type: 'text',
        content: {
          body: 'Well-designed REST APIs follow a set of conventions that make them predictable, consistent, and easy to consume. These aren\'t rules — they\'re battle-tested patterns from APIs like Stripe and GitHub.',
          keyPoints: [
            'Use nouns for resources (/users, /orders), HTTP verbs for actions (GET=read, POST=create, PUT=replace, PATCH=partial update, DELETE=remove)',
            'Plural resource names: /users/123 not /user/123. Nest sub-resources: /users/123/orders',
            'Use HTTP status codes meaningfully: 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 404 Not Found, 409 Conflict, 429 Too Many Requests, 500 Internal Error',
            'HATEOAS (optional): responses include links to related actions/resources (self, next, related) for discoverability',
          ],
          realWorld: 'Stripe\'s API is considered the gold standard of REST design. They use consistent resource naming, predictable error formats, and extensive use of HTTP status codes. Their API has maintained backward compatibility for over 10 years using API versioning.',
        },
      },
      {
        id: 'pagination',
        title: 'Pagination: Cursor vs Offset',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Offset-Based Pagination',
              description: 'Client specifies page number or offset: GET /items?offset=20&limit=10. Server skips N rows.',
              pros: ['Simple to implement (SQL OFFSET)', 'Client can jump to any page', 'Easy to show "page 3 of 10"'],
              cons: ['Slow for large offsets (DB still scans skipped rows)', 'Inconsistent with real-time data (insertions shift pages)', 'Duplicate or missed items when data changes between requests'],
              bestFor: 'Small datasets, admin dashboards, when "jump to page N" is needed',
            },
            {
              name: 'Cursor-Based Pagination',
              description: 'Response includes a cursor (opaque token encoding position). Client passes cursor for next page: GET /items?cursor=abc123&limit=10.',
              pros: ['Consistent results even with real-time data changes', 'Efficient (uses indexed WHERE clause, not OFFSET)', 'No duplicate/missed items', 'Works well with infinite scroll'],
              cons: ['Cannot jump to arbitrary page', 'More complex to implement', 'Cursor must be stable (based on immutable field like created_at + id)'],
              bestFor: 'Social feeds, real-time data, large datasets, mobile infinite scroll',
            },
          ],
        },
      },
      {
        id: 'idempotency',
        title: 'Idempotency & Safe Retries',
        type: 'text',
        content: {
          body: 'In distributed systems, network failures mean clients may retry requests. Idempotent operations produce the same result regardless of how many times they\'re executed — critical for payment processing, order creation, and any state-changing operation.',
          keyPoints: [
            'GET, PUT, DELETE are naturally idempotent. POST is not (each call may create a new resource).',
            'Idempotency keys: client sends a unique key (UUID) with each request. Server deduplicates: if key seen before, return cached response.',
            'Implementation: store idempotency_key → response in a table with TTL (e.g., 24h). Check before processing.',
            'Without idempotency: network timeout → client retries → double charge, duplicate order, double email.',
          ],
          realWorld: 'Stripe requires an Idempotency-Key header for all POST requests. If you retry a payment creation with the same key, Stripe returns the original response without charging again. The key expires after 24 hours.',
        },
      },
      {
        id: 'versioning-rate-limiting',
        title: 'Versioning & Rate Limiting',
        type: 'text',
        content: {
          body: 'APIs evolve over time and must handle abuse/overload gracefully. Versioning prevents breaking existing clients, and rate limiting protects backend systems from being overwhelmed.',
          keyPoints: [
            'URL versioning (/v1/users) — simple, explicit, but pollutes URL. Header versioning (Accept: application/vnd.api+json;version=2) — cleaner but less visible.',
            'Stripe\'s approach: API version per-account (set at creation), pinned until developer explicitly upgrades. Changes documented as a changelog.',
            'Rate limiting algorithms: Token Bucket (bursty OK), Sliding Window (smooth), Fixed Window (simple but edge-burst).',
            'Rate limit headers: X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset, Retry-After.',
          ],
          realWorld: 'GitHub\'s API allows 5000 requests/hour for authenticated users. They return 429 Too Many Requests with Retry-After header. Their rate limiting uses a sliding window per token with separate limits for search (30/min) vs general API (5000/hr).',
        },
      },
    ],
  },
  visualize: {
    type: 'api-design-viz',
    description: 'Explore how different API styles handle the same operations, compare request/response patterns, and observe rate limiting behavior',
    controls: [
      {
        id: 'api-style',
        type: 'select',
        label: 'API Style',
        options: ['rest', 'graphql', 'grpc'],
        defaultValue: 'rest',
      },
      {
        id: 'pagination-type',
        type: 'select',
        label: 'Pagination',
        options: ['offset', 'cursor', 'keyset'],
        defaultValue: 'cursor',
      },
      {
        id: 'request-rate',
        type: 'slider',
        label: 'Requests/sec',
        min: 1,
        max: 100,
        unit: 'req/s',
        defaultValue: 20,
      },
      {
        id: 'enable-rate-limit',
        type: 'toggle',
        label: 'Rate limiting enabled',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'REST CRUD Operations',
        description: 'Standard REST API performing create, read, update, delete on a resource with proper status codes',
        config: { apiStyle: 'rest', paginationType: 'cursor', requestRate: 10, enableRateLimit: false },
      },
      {
        name: 'GraphQL Query Optimization',
        description: 'Compare REST N+1 requests vs single GraphQL query for nested data fetching',
        config: { apiStyle: 'graphql', paginationType: 'cursor', requestRate: 20, enableRateLimit: false },
      },
      {
        name: 'Rate Limiting in Action',
        description: 'High request rate hitting token bucket rate limiter — observe 429 responses and retry behavior',
        config: { apiStyle: 'rest', paginationType: 'offset', requestRate: 80, enableRateLimit: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-todo-api',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design a complete REST API for a collaborative todo application. The app supports: users, workspaces (shared between users), todo lists within workspaces, todo items with assignees/due dates/priorities, comments on items, and activity history. The API will be consumed by web, mobile, and third-party integrations.',
        requirements: [
          'Define the full resource hierarchy and URL structure (at least 8 endpoints covering CRUD for primary entities)',
          'Specify request/response formats for list creation, item updates, and nested resource access with proper HTTP methods and status codes',
          'Design cursor-based pagination for lists/items and filtering (by status, assignee, due date)',
          'Implement an idempotency strategy for item creation and state transitions (mark complete)',
          'Define rate limiting tiers (free vs paid plans) and versioning strategy for future evolution',
        ],
        hints: [
          'Resource hierarchy: /workspaces/{id}/lists/{id}/items/{id}/comments/{id}. But don\'t over-nest — /items/{id} as a top-level shortcut for direct access is fine too.',
          'For idempotency: require Idempotency-Key header on POST/PATCH. Store key → response for 24h. For "mark complete" specifically, PUT /items/{id}/status is naturally idempotent.',
          'For rate limiting tiers: free = 100 req/min, paid = 1000 req/min. Use token bucket per API key. Return X-RateLimit-* headers on every response so clients can self-throttle.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'marketplace-api-design',
        difficulty: 'advanced',
        question: 'You\'re designing the public API for a marketplace platform (like Stripe Connect or Shopify). The API must support: merchants creating storefronts, product catalog management, order lifecycle (cart → checkout → payment → fulfillment → refund), real-time inventory updates, webhook notifications for events, and third-party developer integrations with OAuth. The API must handle 50K requests/second, maintain backward compatibility for 3+ years, and be usable by developers ranging from solo indie hackers to enterprise teams. Design the complete API architecture including: paradigm choice, resource modeling, authentication, versioning, rate limiting, pagination, error handling, and webhook delivery system.',
        rubric: [
          { dimension: 'API Paradigm & Resource Modeling', criteria: 'Justified choice of REST (public) with internal gRPC; clean resource hierarchy; proper HTTP method usage; consistent naming; sub-resources vs. top-level trade-offs explained' },
          { dimension: 'Authentication & Authorization', criteria: 'OAuth 2.0 flow for third-party apps; API keys for server-to-server; scoped permissions (read:products, write:orders); token refresh; explains API key rotation strategy' },
          { dimension: 'Versioning & Backward Compatibility', criteria: 'Clear versioning strategy (per-account pinning like Stripe, or URL-based); additive-only changes; deprecation policy with sunset headers; migration guides between versions' },
          { dimension: 'Resilience (Rate Limiting, Idempotency, Errors)', criteria: 'Tiered rate limits by plan and endpoint; idempotency keys for all state-changing operations; structured error responses with machine-readable codes; retry guidance' },
          { dimension: 'Webhook System Design', criteria: 'Event catalog, delivery guarantees (at-least-once), signature verification (HMAC), retry with exponential backoff, DLQ for failed deliveries, consumer endpoint verification' },
        ],
        referenceSolution: `**API Paradigm:**
- Public API: REST over HTTPS (widest adoption, cacheable, tool-friendly)
- Internal services: gRPC with protobuf (performance, streaming for real-time inventory)
- Admin/dashboard: GraphQL (complex queries, varied data needs per UI component)
- Justification: Marketplace APIs must be accessible to indie developers (REST) while performing at scale internally (gRPC)

**Resource Modeling:**
\`\`\`
/v1/merchants                     # Merchant accounts
/v1/merchants/{id}/storefronts    # Storefronts per merchant
/v1/products                      # Product catalog (cross-merchant for marketplace search)
/v1/products/{id}/variants        # Size/color variants
/v1/products/{id}/inventory       # Stock levels
/v1/orders                        # Orders (filterable by merchant, customer, status)
/v1/orders/{id}/payments          # Payment attempts for an order
/v1/orders/{id}/fulfillments      # Shipping/delivery tracking
/v1/orders/{id}/refunds           # Refund requests
/v1/carts/{id}                    # Shopping cart (ephemeral)
/v1/webhooks                      # Webhook endpoint registration
/v1/events                        # Event log (searchable audit trail)
\`\`\`

**Authentication & Authorization:**
- Third-party apps: OAuth 2.0 authorization code flow with PKCE
- Server-to-server: API keys (secret key for backend, publishable key for frontend)
- Scoped permissions: read:products, write:orders, manage:webhooks, admin:merchants
- API keys are environment-scoped (test vs live) with separate key pairs
- Key rotation: support two active keys simultaneously during rotation period

**Versioning Strategy (Stripe-inspired):**
- Each API account pinned to version at creation (e.g., 2024-01-15)
- Can override per-request with Stripe-Version header for testing
- Changes classified: additive (new fields/endpoints — no version bump) vs breaking (field removal, type change — new version)
- Deprecation: Sunset header + 12-month notice + migration guide
- Version changelog as machine-readable JSON (developers can diff)

**Rate Limiting:**
- Token bucket algorithm per API key
- Tiers: Free (100 req/min), Growth (1000 req/min), Enterprise (10000 req/min)
- Endpoint-specific limits: POST /orders has tighter limit than GET /products
- Burst allowance: 2x sustained rate for 10 seconds
- Headers on every response: X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset
- 429 response with Retry-After header

**Idempotency:**
- Required Idempotency-Key header on all POST requests
- Server stores key → (status_code, response_body) for 48 hours
- If duplicate key with different request body → 422 error (not silently ignored)
- PUT and DELETE are naturally idempotent by design
- Order state transitions use optimistic concurrency (If-Match: etag)

**Error Handling:**
\`\`\`json
{
  "error": {
    "type": "invalid_request_error",
    "code": "insufficient_inventory",
    "message": "Product SKU-123 only has 2 units available",
    "param": "line_items[0].quantity",
    "doc_url": "https://docs.marketplace.com/errors/insufficient_inventory"
  }
}
\`\`\`
- Machine-readable type + code for programmatic handling
- Human-readable message for debugging
- param field pointing to exact input that caused the error
- doc_url linking to resolution steps

**Webhook System:**
- Event catalog: order.created, order.paid, product.updated, refund.processed (~40 event types)
- Delivery: at-least-once with signature verification (HMAC-SHA256 with endpoint secret)
- Retry policy: exponential backoff (1min, 5min, 30min, 2h, 12h) — 5 attempts total
- Failed after retries → event moved to DLQ, merchant notified via email
- Endpoint verification: on registration, send test event; endpoint must return 200
- Event replay: merchants can replay events from last 30 days via API
- Ordering: events include sequence number per resource for consumer-side ordering`,
        keyPoints: [
          'REST for public APIs maximizes developer adoption; use gRPC internally for performance-critical service-to-service calls',
          'Per-account version pinning (Stripe model) is superior to URL versioning for long-term compatibility — clients upgrade on their schedule',
          'Idempotency keys are non-negotiable for any state-changing operation in a distributed system — network retries will happen',
          'Webhook delivery must be at-least-once with signature verification, exponential retry, and a dead letter queue — consumers must be idempotent',
          'Structured error responses with machine-readable codes, param pointers, and doc URLs dramatically reduce support burden',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Stripe API Reference', url: 'https://docs.stripe.com/api', type: 'documentation' },
    { title: 'Google API Design Guide', url: 'https://cloud.google.com/apis/design', type: 'documentation' },
    { title: 'REST vs GraphQL vs gRPC', url: 'https://blog.postman.com/rest-vs-graphql-vs-grpc/', type: 'article' },
  ],
}
