import { Topic } from '@/types/domain'

export const microservices: Topic = {
  slug: 'microservices',
  name: 'Microservices Architecture',
  description: 'Design service boundaries, communication patterns, and resilience mechanisms for distributed microservices',
  domainSlug: 'system-design',
  category: 'core-fundamentals',
  difficulty: 'advanced',
  estimatedMinutes: 45,
  prerequisites: ['api-design', 'message-queues', 'load-balancing'],
  relatedTopics: ['rate-limiting', 'caching', 'database-sharding'],
  tags: ['microservices', 'DDD', 'service-mesh', 'circuit-breaker', 'distributed-tracing'],
  learn: {
    sections: [
      {
        id: 'service-boundaries',
        title: 'Service Boundaries & Domain-Driven Design',
        type: 'text',
        content: {
          body: 'The hardest problem in microservices is defining the right boundaries. Too fine-grained leads to distributed monolith problems (excessive cross-service calls). Too coarse-grained negates the benefits. Domain-Driven Design (DDD) provides a principled approach: align services with Bounded Contexts — each service owns a coherent business domain with its own ubiquitous language.',
          keyPoints: [
            'Bounded Context: a service owns one domain concept end-to-end (e.g., "Order Service" owns order lifecycle)',
            'Each service has its own database — no shared database across services (data ownership principle)',
            'Service should be independently deployable: change, test, and release without coordinating with other teams',
            'Right-sizing heuristic: a service should be ownable by one team (5-8 engineers), releasable in <1 day',
          ],
          realWorld: 'Amazon\'s "two-pizza teams" each own 2-3 microservices. Netflix has 1000+ microservices. Spotify uses "squads" aligned to service domains. Uber decomposed their monolith into ~2000 services.',
        },
      },
      {
        id: 'decomposition-strategies',
        title: 'Decomposition Strategies',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Decompose by Business Capability',
              description: 'Split by what the business does: Order Management, Inventory, Payments, Shipping, User Management. Each maps to a service.',
              pros: ['Stable boundaries (business capabilities rarely change)', 'Clear ownership per team', 'Low coupling between services'],
              cons: ['May not match existing code structure', 'Cross-cutting concerns (auth, logging) need shared libraries'],
              bestFor: 'Greenfield systems or well-understood domains with clear business functions',
            },
            {
              name: 'Decompose by Subdomain (DDD)',
              description: 'Identify Core, Supporting, and Generic subdomains. Core gets custom microservices, Generic can use off-the-shelf.',
              pros: ['Invest engineering effort proportional to business value', 'Generic subdomains can be bought (auth → Auth0)', 'Core domain gets best engineers'],
              cons: ['Requires deep domain understanding', 'Subdomain boundaries may shift as business evolves'],
              bestFor: 'Complex domains where you need to prioritize where to invest engineering effort',
            },
            {
              name: 'Strangler Fig Pattern (Migration)',
              description: 'Incrementally replace monolith functionality. New features as microservices, gradually route traffic away from monolith.',
              pros: ['Zero big-bang migration risk', 'Monolith continues working during transition', 'Can stop mid-migration if needed'],
              cons: ['Long migration period (months/years)', 'Must maintain both systems', 'Need routing layer (API gateway/reverse proxy)'],
              bestFor: 'Migrating existing monolith to microservices without rewrite',
            },
          ],
        },
      },
      {
        id: 'communication-patterns',
        title: 'Inter-Service Communication',
        type: 'text',
        content: {
          body: 'Services must communicate, and the choice between synchronous (request-response) and asynchronous (event-driven) communication has profound implications for coupling, reliability, and complexity.',
          keyPoints: [
            'Synchronous (REST/gRPC): simple, immediate response, but creates temporal coupling (caller blocks until callee responds)',
            'Asynchronous (events via Kafka/SQS): decoupled, resilient to downstream failures, but eventual consistency',
            'gRPC preferred over REST for service-to-service: binary protocol, schema enforcement (protobuf), streaming support',
            'Event-driven for cross-domain: OrderCreated event published by Order Service, consumed by Inventory, Shipping, Notification services independently',
          ],
          realWorld: 'Netflix uses gRPC for synchronous service calls and Apache Kafka for event-driven communication. Uber moved from HTTP/JSON to gRPC and saw 50% latency reduction. Amazon uses SQS/SNS extensively for async communication.',
        },
      },
      {
        id: 'service-discovery-mesh',
        title: 'Service Discovery & Service Mesh',
        type: 'text',
        content: {
          body: 'In a dynamic environment where services scale up/down and instances come and go, services need to discover each other. Service discovery (Consul, etcd, Kubernetes DNS) provides this. A service mesh (Istio, Linkerd) adds a sidecar proxy for traffic management, security, and observability without application code changes.',
          keyPoints: [
            'Client-side discovery: service queries registry (Consul/Eureka), gets instance list, load-balances locally',
            'Server-side discovery: route through load balancer (Kubernetes Service/AWS ALB) that queries registry',
            'Service mesh sidecar (Envoy): intercepts all traffic, handles retries, timeouts, mTLS, circuit breaking transparently',
            'mTLS everywhere: service mesh encrypts all inter-service traffic and verifies identity (zero-trust network)',
          ],
          realWorld: 'Kubernetes uses CoreDNS for service discovery (service.namespace.svc.cluster.local). Istio/Envoy is used by Google, Lyft, and eBay for service mesh. AWS App Mesh provides managed service mesh on ECS/EKS.',
        },
      },
      {
        id: 'circuit-breaker-tracing',
        title: 'Circuit Breaker & Distributed Tracing',
        type: 'text',
        content: {
          body: 'In a microservices architecture, a failing downstream service can cascade failures upstream (cascading failure). The circuit breaker pattern prevents this by "opening the circuit" when a service is unhealthy, returning fast failures instead of waiting for timeouts. Distributed tracing correlates requests across services for debugging.',
          keyPoints: [
            'Circuit breaker states: Closed (normal) → Open (after N failures, reject immediately) → Half-Open (test with limited traffic)',
            'Bulkhead pattern: isolate thread pools per dependency — failure in one dependency doesn\'t exhaust all threads',
            'Distributed tracing: propagate trace_id + span_id across all service calls (OpenTelemetry standard)',
            'Trace visualization: see entire request path across 10+ services, identify where latency is introduced',
          ],
          realWorld: 'Netflix created Hystrix (circuit breaker library, now replaced by Resilience4j). Google\'s Dapper paper pioneered distributed tracing (inspired Zipkin, Jaeger, Datadog APM). AWS X-Ray provides managed tracing.',
        },
      },
    ],
  },
  visualize: {
    type: 'microservices-topology',
    description: 'Visualize service dependencies, communication patterns, and failure propagation across a microservices architecture',
    controls: [
      {
        id: 'communication',
        type: 'select',
        label: 'Communication Pattern',
        options: ['synchronous-rest', 'synchronous-grpc', 'async-events', 'hybrid'],
        defaultValue: 'hybrid',
      },
      {
        id: 'failure-mode',
        type: 'select',
        label: 'Failure Scenario',
        options: ['none', 'service-down', 'slow-service', 'network-partition'],
        defaultValue: 'none',
      },
      {
        id: 'circuit-breaker',
        type: 'toggle',
        label: 'Circuit Breaker Enabled',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Healthy System',
        description: 'All services healthy — trace a request from API Gateway through 4 services',
        config: { communication: 'hybrid', failureMode: 'none', circuitBreaker: true },
      },
      {
        name: 'Cascading Failure (No Circuit Breaker)',
        description: 'Payment service slow → Order service threads exhausted → API Gateway times out',
        config: { communication: 'synchronous-rest', failureMode: 'slow-service', circuitBreaker: false },
      },
      {
        name: 'Circuit Breaker Activation',
        description: 'Payment service failing — circuit opens, fast-fail response, system degrades gracefully',
        config: { communication: 'synchronous-grpc', failureMode: 'service-down', circuitBreaker: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-microservices',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'You are migrating a monolithic e-commerce platform to microservices. The monolith handles: user accounts, product catalog, inventory, shopping cart, order processing, payment, shipping, notifications, and reviews. It currently has a single PostgreSQL database with 50+ tables. Design the microservices architecture: define service boundaries, data ownership, and communication patterns. Address the challenge of operations that span multiple services (e.g., placing an order requires inventory check + payment + shipping).',
        requirements: [
          'Define service boundaries using DDD principles — group related entities, justify why each boundary exists',
          'Design the data ownership strategy — which service owns which tables, how to handle queries that previously JOINed across boundaries',
          'Choose communication patterns (sync vs async) for each service interaction and justify the choice',
          'Design the distributed transaction for order placement (inventory + payment + shipping) using Saga pattern',
          'Include a migration strategy using Strangler Fig — which services to extract first and why',
        ],
        hints: [
          'For service boundaries: group by business capability, not by entity. "Order Service" owns the order lifecycle (creation → fulfillment), not just the orders table. Cart might be part of Order or separate — depends on team structure and deployment frequency.',
          'For cross-boundary queries: use API composition (BFF calls multiple services and joins in-memory) for read queries. For writes spanning services, use the Saga pattern with compensating transactions (e.g., if payment fails after inventory was reserved, release the reservation).',
          'For migration order: start with the least-coupled, most-independently-deployable module. Product Catalog is often a good first candidate — it is read-heavy, has few dependencies, and changes frequently (new products).',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'microservices-assessment',
        difficulty: 'advanced',
        question: 'You are the architect at a company that decomposed their monolith into 200 microservices over 2 years. The system now suffers from: (1) cascading failures during peak traffic — one slow service brings down 10+ upstream services, (2) debugging is nearly impossible — a single user request touches 15 services and there\'s no way to trace what went wrong, (3) teams are spending 40% of time on inter-service communication boilerplate (retries, timeouts, auth). Design a comprehensive reliability and observability strategy to address all three problems. Include specific technologies, patterns, and how you would roll this out across 200 services without a big-bang migration.',
        rubric: [
          { dimension: 'Cascading failure prevention', criteria: 'Circuit breakers with proper thresholds, bulkhead isolation, timeout budgets, graceful degradation strategies (serve stale data, disable non-critical features)' },
          { dimension: 'Observability stack', criteria: 'Distributed tracing (OpenTelemetry + Jaeger/Tempo), structured logging with correlation IDs, metrics (RED method per service), service dependency maps' },
          { dimension: 'Communication standardization', criteria: 'Service mesh (Istio/Linkerd) to handle retries/timeouts/mTLS at infrastructure layer, removing boilerplate from application code' },
          { dimension: 'Rollout strategy', criteria: 'Incremental adoption — start with most critical services, sidecar injection per namespace, migration path for each concern (tracing SDK → mesh proxy → full mesh)' },
          { dimension: 'Organizational impact', criteria: 'Platform team owns mesh/observability, service teams adopt incrementally. Training, documentation, golden paths for common patterns' },
        ],
        referenceSolution: `**Problem 1: Cascading Failures — Resilience Strategy:**

Circuit Breaker (Resilience4j or service mesh level):
- Threshold: Open circuit after 50% failure rate in 10s sliding window (minimum 20 calls)
- Half-open: Allow 5 test requests after 30s, close if 80%+ succeed
- Fallback: return cached data, degraded response, or fast-fail with clear error

Bulkhead Isolation:
- Separate thread pools per downstream dependency (using Resilience4j bulkhead or Envoy circuit breaking)
- If Payment Service pool exhausts, Order Service can still call Inventory Service

Timeout Budgets:
- Total request budget: 3 seconds from API Gateway to final response
- Each service hop gets proportional budget (e.g., 500ms per hop for 6-hop request)
- Propagate remaining budget in request header — if budget exhausted, abort early

Graceful Degradation:
- Non-critical features (recommendations, reviews) disabled during partial outages
- Serve stale cached data with "data may be outdated" flag rather than failing
- Load shedding: reject lowest-priority requests when load exceeds capacity

**Problem 2: Observability — Full Stack:**

Distributed Tracing (OpenTelemetry → Grafana Tempo/Jaeger):
- Auto-instrument all services with OpenTelemetry SDK (Java agent, Python instrumentation)
- Propagate W3C Trace Context headers (traceparent, tracestate) through all calls
- Trace sampling: 100% for errors, 10% for normal traffic, 100% for flagged users
- Service map auto-generated from trace data — visualize all dependencies

Structured Logging (Fluentd → Elasticsearch or Loki):
- Every log line includes: trace_id, span_id, service_name, user_id, request_id
- Correlation: click trace_id in Jaeger → see all logs from all services for that request
- Structured JSON format — queryable without regex

Metrics (Prometheus + Grafana):
- RED method per service: Rate, Errors, Duration (p50/p95/p99)
- USE method for infrastructure: Utilization, Saturation, Errors (CPU, memory, connections)
- SLO dashboards: "Order Service: 99.9% of requests < 500ms" with burn-rate alerting

**Problem 3: Communication Boilerplate — Service Mesh:**

Istio/Linkerd Service Mesh:
- Sidecar proxy (Envoy) handles: retries (with jitter), timeouts, circuit breaking, mTLS
- Application code does simple HTTP/gRPC call — mesh handles everything else
- Removes retry/timeout/auth code from all 200 services (thousands of lines of boilerplate)
- Consistent policy: "all service-to-service calls retry 3x with 100ms/500ms/2s backoff"

mTLS Everywhere:
- Mesh issues and rotates certificates automatically (SPIFFE identity)
- Zero application changes — sidecar terminates/originates TLS
- Authorization policies: "only Order Service can call Payment Service"

**Rollout Strategy (Not Big-Bang):**

Phase 1 (Month 1-2): Observability foundation
- Deploy OpenTelemetry collector as DaemonSet
- Add tracing SDK to top-10 most-critical services (start with API Gateway + its immediate dependencies)
- Immediate value: can trace requests through 5 services

Phase 2 (Month 3-4): Service mesh for critical path
- Inject Envoy sidecar into Order, Payment, Inventory services (critical path)
- Enable mTLS, circuit breaking, and timeout policies for these services
- Remove manual retry/timeout code from these services (validate mesh handles it)

Phase 3 (Month 5-8): Expand mesh + observability
- Roll out sidecar injection namespace-by-namespace (canary per namespace)
- Auto-instrument remaining services with OpenTelemetry (Java agent = zero code change)
- Migrate from per-service retry code to mesh-level policies

Phase 4 (Month 9-12): Full coverage + optimization
- All 200 services on mesh and fully traced
- Tune circuit breaker thresholds based on observed traffic patterns
- SLO-based alerting replaces threshold alerting
- Platform team publishes "golden path" templates for new services (pre-configured mesh + tracing)

**Organizational Model:**
- Platform Engineering team (5-8 engineers): owns mesh, observability stack, golden paths
- Service teams: adopt via golden path templates, get observability "for free" with sidecar injection
- Training: monthly "observability office hours", runbook templates for common failure patterns`,
        keyPoints: [
          'Circuit breakers + bulkhead isolation prevent cascading failures — timeout budgets propagate deadline across services',
          'OpenTelemetry + structured logging with correlation IDs makes 15-service request paths debuggable',
          'Service mesh eliminates communication boilerplate — retries, timeouts, mTLS handled by infrastructure',
          'Incremental rollout (critical path first, expand namespace-by-namespace) avoids big-bang risk',
          'Platform team owns shared infrastructure, service teams adopt via golden paths — reduces per-team operational burden',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Microservices Patterns by Chris Richardson', url: 'https://microservices.io/patterns/index.html', type: 'documentation' },
    { title: 'Netflix Microservices Architecture - InfoQ', url: 'https://www.infoq.com/presentations/netflix-microservices/', type: 'article' },
    { title: 'Building Microservices by Sam Newman (O\'Reilly)', url: 'https://samnewman.io/books/building_microservices_2nd_edition/', type: 'article' },
    { title: 'Istio Service Mesh Documentation', url: 'https://istio.io/latest/docs/concepts/what-is-istio/', type: 'documentation' },
  ],
}
