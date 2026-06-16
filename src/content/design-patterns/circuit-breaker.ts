import { Topic } from '@/types/domain'

export const circuitBreakerPattern: Topic = {
  slug: 'circuit-breaker-pattern',
  name: 'Circuit Breaker Pattern',
  description: 'Prevent cascading failures in distributed systems by detecting failures and short-circuiting calls to unhealthy services',
  domainSlug: 'design-patterns',
  category: 'resilience',
  difficulty: 'advanced',
  estimatedMinutes: 35,
  prerequisites: ['observer-pattern', 'state-machine'],
  relatedTopics: ['state-machine', 'cqrs-event-sourcing', 'strategy-pattern'],
  tags: ['resilience', 'fault-tolerance', 'distributed-systems', 'state-machine', 'microservices'],
  learn: {
    sections: [
      {
        id: 'circuit-breaker-concept',
        title: 'The Circuit Breaker Pattern & Cascading Failures',
        type: 'text',
        content: {
          body: 'The Circuit Breaker pattern prevents an application from repeatedly calling a failing service, giving the service time to recover while providing immediate fallback responses. Like an electrical circuit breaker that trips to prevent fire, this pattern "trips" when failure rates exceed a threshold, stopping requests from reaching the failing service and preventing cascading failures across the system.',
          keyPoints: [
            'Three states: CLOSED (normal operation, requests pass through), OPEN (circuit tripped, requests fail immediately), HALF-OPEN (testing recovery, limited requests allowed)',
            'Transition CLOSED -> OPEN when failure count/rate exceeds threshold within a time window',
            'Transition OPEN -> HALF-OPEN after a configurable timeout (giving the service time to recover)',
            'Transition HALF-OPEN -> CLOSED if probe requests succeed; back to OPEN if they fail',
          ],
          realWorld: 'Netflix Hystrix popularized this pattern for microservices. Resilience4j is its modern Java successor. Envoy proxy implements circuit breaking at the infrastructure level. Polly (.NET) and opossum (Node.js) provide client-side circuit breakers. AWS App Mesh and Istio service meshes include built-in circuit breaking.',
        },
      },
      {
        id: 'state-machine-detail',
        title: 'State Transitions & Configuration',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Count-Based Circuit Breaker',
              description: 'Trips when a fixed number of consecutive failures occur. Resets the counter on success.',
              pros: ['Simple to implement and reason about', 'Predictable behavior', 'Low memory overhead (just a counter)'],
              cons: ['Does not account for request volume — 5 failures out of 5 vs 5 out of 1000 are very different', 'Slow to trip under low traffic', 'A single success resets the counter (fragile recovery detection)'],
              bestFor: 'Simple services with steady traffic patterns, prototyping, or when failure is binary (service up or down)',
            },
            {
              name: 'Rate-Based Circuit Breaker',
              description: 'Trips when the failure RATE exceeds a threshold (e.g., >50% of requests fail) within a sliding window.',
              pros: ['Accounts for traffic volume — avoids false trips during low traffic', 'More accurate reflection of service health', 'Configurable minimum request threshold (do not trip on 1 failure out of 2 requests)'],
              cons: ['Requires sliding window implementation (ring buffer or time buckets)', 'More configuration parameters to tune', 'Slightly higher memory for tracking request outcomes'],
              bestFor: 'Production microservices with variable traffic. Resilience4j default. Most real-world implementations.',
            },
            {
              name: 'Time-Based Sliding Window',
              description: 'Records outcomes in time-based buckets (e.g., 10 one-second buckets). Evaluates failure rate over the window.',
              pros: ['Automatically ages out old data', 'Naturally adapts to traffic patterns', 'Combines count and rate approaches'],
              cons: ['More complex implementation', 'Bucket granularity affects sensitivity', 'Empty buckets during low traffic can skew rates'],
              bestFor: 'High-traffic services where recency matters more than total count. Used in Envoy and Istio.',
            },
          ],
        },
      },
      {
        id: 'fallback-strategies',
        title: 'Fallback Strategies When Circuit is Open',
        type: 'text',
        content: {
          body: 'When the circuit is open, requests must fail fast — but HOW they fail determines user experience. A well-designed circuit breaker provides graceful degradation rather than hard errors.',
          keyPoints: [
            'Cached response: return the last known good response. Stale data is often better than no data. Set Cache-Control headers appropriately.',
            'Default/static fallback: return a safe default value. E.g., recommendation service down -> show popular items instead of personalized ones.',
            'Graceful degradation: disable the failing feature but keep the rest of the system functional. E.g., disable comments but keep article reading.',
            'Queue for retry: accept the request, queue it, and process when the service recovers. Good for non-time-sensitive writes.',
            'Fail with context: return a clear error with estimated recovery time and alternative actions the client can take.',
          ],
          realWorld: 'Netflix: if the recommendation service is down, show trending content (static fallback). Amazon: if reviews service is down, show the product page without reviews (graceful degradation). Stripe: if a processor is down, queue the charge and retry (queue for retry).',
        },
      },
      {
        id: 'bulkhead-isolation',
        title: 'Bulkhead Isolation & Combining Resilience Patterns',
        type: 'text',
        content: {
          body: 'Circuit breakers work best when combined with other resilience patterns. Bulkhead isolation prevents one failing dependency from consuming all resources and taking down unrelated functionality.',
          keyPoints: [
            'Bulkhead: isolate different services into separate thread pools/connection pools. If ServiceA\'s pool is exhausted, ServiceB is unaffected.',
            'Timeout: always set timeouts on external calls. A missing timeout means a hung service can hold threads indefinitely.',
            'Retry with backoff: retry transient failures (timeouts, 503) with exponential backoff + jitter. But retries MUST be bounded by the circuit breaker.',
            'Rate limiting: limit outgoing requests to protect downstream services. Combined with circuit breaker: rate limit in CLOSED state, reject in OPEN state.',
            'Fallback chain: primary -> circuit breaker -> cache -> static default -> error. Each level provides progressively degraded service.',
          ],
          realWorld: 'Resilience4j provides decorators that compose: CircuitBreaker(Retry(RateLimiter(TimeLimiter(Bulkhead(function))))). The order matters — circuit breaker should be outermost to prevent retries when the circuit is open. Hystrix used separate thread pools per dependency (bulkhead) with circuit breakers on each.',
        },
      },
      {
        id: 'monitoring-and-tuning',
        title: 'Monitoring, Metrics & Tuning Circuit Breakers',
        type: 'text',
        content: {
          body: 'A circuit breaker without observability is dangerous — it silently degrades service. Proper monitoring and metric collection is essential for operating circuit breakers in production.',
          keyPoints: [
            'Key metrics: state transitions (with timestamps), failure rate, call duration percentiles, fallback invocation rate, recovery time',
            'Alerting: alert on OPEN state transitions — this means a dependency is failing. Alert on prolonged OPEN state — recovery is not happening.',
            'Dashboards: visualize circuit state as a traffic light (green/yellow/red). Show the sliding window of successes/failures.',
            'Tuning: failure threshold too low = false trips (flapping). Too high = slow to protect. Start conservative (50% failure rate, 10 request minimum) and tune based on observed behavior.',
            'Testing: chaos engineering — deliberately inject failures to validate circuit breaker behavior. Verify fallbacks work. Verify recovery after HALF-OPEN.',
          ],
          realWorld: 'Hystrix Dashboard showed real-time circuit breaker state across all services. Resilience4j exports metrics to Micrometer/Prometheus. Envoy exposes circuit breaker stats via its admin interface. Use Grafana dashboards to visualize state transitions over time.',
        },
      },
    ],
  },
  visualize: {
    type: 'circuit-breaker-viz',
    description: 'Watch a circuit breaker transition between states as requests succeed or fail, showing fallback activation and recovery probes',
    controls: [
      {
        id: 'failure-rate',
        type: 'slider',
        label: 'Failure Rate %',
        min: 0,
        max: 100,
        defaultValue: 60,
      },
      {
        id: 'threshold',
        type: 'slider',
        label: 'Trip Threshold %',
        min: 20,
        max: 90,
        defaultValue: 50,
      },
      {
        id: 'reset-timeout',
        type: 'slider',
        label: 'Reset Timeout (s)',
        min: 1,
        max: 30,
        defaultValue: 10,
      },
    ],
    scenarios: [
      {
        name: 'Healthy Service',
        description: 'Low failure rate — circuit stays CLOSED and all requests pass through normally',
        config: { failureRate: 10, threshold: 50, resetTimeout: 10 },
      },
      {
        name: 'Service Degradation',
        description: 'Failure rate exceeds threshold — watch the circuit OPEN and fallbacks activate',
        config: { failureRate: 70, threshold: 50, resetTimeout: 10 },
      },
      {
        name: 'Recovery',
        description: 'Service recovers — observe HALF-OPEN probes succeed and circuit returns to CLOSED',
        config: { failureRate: 20, threshold: 50, resetTimeout: 5 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'circuit-breaker-implementation',
        type: 'code',
        difficulty: 'advanced',
        prompt: 'Implement a CircuitBreaker class with CLOSED, OPEN, and HALF-OPEN states. It wraps an async function and manages state transitions based on success/failure rates. Include configurable thresholds, reset timeout, and fallback support.',
        requirements: [
          'Constructor accepts: { failureThreshold: number (percentage), resetTimeout: number (ms), minimumRequests: number, halfOpenMaxRequests: number }',
          'execute(fn, fallback?) wraps an async function. In CLOSED state, call fn and track success/failure. In OPEN state, immediately invoke fallback (or throw CircuitOpenError). In HALF-OPEN, allow limited requests.',
          'Transition CLOSED -> OPEN when failure rate exceeds failureThreshold AND at least minimumRequests have been made in the current window',
          'Transition OPEN -> HALF-OPEN after resetTimeout ms. Allow up to halfOpenMaxRequests probe requests.',
          'Transition HALF-OPEN -> CLOSED if all probe requests succeed. Back to OPEN if any probe fails.',
          'Expose getState(), getMetrics() (success count, failure count, failure rate), and onStateChange(callback) for monitoring.',
        ],
        hints: [
          'Use a sliding window (array of recent outcomes) to calculate failure rate. Reset the window on state transitions.',
          'In HALF-OPEN state, track probe count. Use a semaphore to limit concurrent probes.',
          'Use setTimeout for the OPEN -> HALF-OPEN transition. Clear it if the state changes before it fires.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'resilient-microservice-design',
        difficulty: 'advanced',
        question: 'You are designing a checkout service that depends on 5 downstream services: inventory, pricing, payment, shipping, and notifications. Each can fail independently. Design a resilience strategy using circuit breakers, bulkheads, timeouts, retries, and fallbacks for each dependency. Address: Which failures should block checkout vs degrade gracefully? How do you prevent a slow shipping-rate lookup from blocking the entire checkout? How do you handle partial failures (payment succeeds but notification fails)? What metrics would you monitor and alert on?',
        rubric: [
          { dimension: 'Dependency classification', criteria: 'Clearly distinguishes critical (inventory, payment) from non-critical (notifications) dependencies. Critical failures block checkout; non-critical degrade gracefully.' },
          { dimension: 'Bulkhead design', criteria: 'Separate thread/connection pools per dependency. Slow shipping lookup cannot exhaust the pool used for payment. Sizes pools based on expected latency and throughput.' },
          { dimension: 'Circuit breaker configuration', criteria: 'Per-dependency circuit breakers with appropriate thresholds. Payment: conservative (trip quickly, long recovery). Notifications: aggressive (trip slowly, quick recovery). Justifies configuration choices.' },
          { dimension: 'Partial failure handling', criteria: 'Saga/compensation pattern for partial success. If payment succeeds but shipping fails: reserve funds, queue for retry, notify user of delay. Idempotency keys prevent double-charging.' },
          { dimension: 'Observability', criteria: 'Metrics per dependency: latency percentiles, error rates, circuit state. Aggregate checkout success rate. Alerting on state transitions and sustained degradation.' },
        ],
        referenceSolution: `**Dependency Classification:**
| Service | Critical? | Timeout | Retry | Fallback |
|---------|-----------|---------|-------|----------|
| Inventory | Yes (blocking) | 2s | 1 retry | Fail checkout |
| Pricing | Yes (blocking) | 1s | 2 retries | Use cached price (< 5 min old) |
| Payment | Yes (blocking) | 10s | 0 retries | Fail checkout (no retry — risk of double charge) |
| Shipping | Semi (degraded) | 3s | 1 retry | Show "calculated at confirmation" |
| Notifications | No (fire & forget) | 1s | Queue for retry | Silent failure — retry async |

**Bulkhead Design:**
\`\`\`typescript
const pools = {
  inventory: new ConnectionPool({ max: 20, timeout: 2000 }),
  pricing: new ConnectionPool({ max: 15, timeout: 1000 }),
  payment: new ConnectionPool({ max: 30, timeout: 10000 }),  // larger pool, longer timeout
  shipping: new ConnectionPool({ max: 10, timeout: 3000 }),
  notifications: new ConnectionPool({ max: 5, timeout: 1000 }),  // smallest — least critical
};
// Each pool is independent — shipping exhaustion does not affect payment
\`\`\`

**Circuit Breaker Configuration:**
\`\`\`typescript
const circuitBreakers = {
  inventory: new CircuitBreaker({
    failureThreshold: 50, minimumRequests: 10, resetTimeout: 30000,
    // Conservative: trip at 50%, wait 30s before probing. Inventory must be reliable.
  }),
  payment: new CircuitBreaker({
    failureThreshold: 25, minimumRequests: 5, resetTimeout: 60000,
    // Very conservative: trip early (25%), long recovery (60s). Payment failures are costly.
  }),
  notifications: new CircuitBreaker({
    failureThreshold: 80, minimumRequests: 20, resetTimeout: 10000,
    // Aggressive: tolerate high failure (80%) before tripping. Quick recovery. Non-critical.
  }),
};
\`\`\`

**Partial Failure Handling (Saga):**
\`\`\`typescript
async function checkout(order: Order): Promise<CheckoutResult> {
  // Phase 1: Validate (all must pass)
  const inventory = await circuitBreakers.inventory.execute(() => reserveInventory(order));
  const price = await circuitBreakers.pricing.execute(
    () => calculatePrice(order),
    () => getCachedPrice(order)  // fallback
  );

  // Phase 2: Commit (with compensation on failure)
  try {
    const payment = await circuitBreakers.payment.execute(() =>
      chargePayment(order, price, { idempotencyKey: order.id })
    );

    // Phase 3: Non-critical (fire and forget with queue)
    circuitBreakers.shipping.execute(() => calculateShipping(order))
      .catch(() => queueForRetry('shipping', order));
    circuitBreakers.notifications.execute(() => sendConfirmation(order))
      .catch(() => queueForRetry('notification', order));

    return { success: true, paymentId: payment.id };
  } catch (paymentError) {
    // Compensate: release inventory reservation
    await releaseInventory(order);
    return { success: false, error: 'Payment failed', retryable: false };
  }
}
\`\`\`

**Monitoring & Alerting:**
- Per-dependency: p50/p95/p99 latency, error rate, circuit state, pool utilization
- Aggregate: checkout success rate, checkout latency, fallback activation rate
- Alerts: circuit OPEN on critical dependency (page), sustained >10% checkout failure (page), pool >80% utilization (warn)
- Dashboard: real-time circuit state map showing all 5 dependencies as traffic lights`,
        keyPoints: [
          'Classify dependencies as critical (must succeed) vs non-critical (can degrade) — this drives the entire resilience strategy',
          'Bulkhead isolation ensures a slow/failing dependency cannot exhaust resources needed by other dependencies',
          'Payment requires special handling: no retries (double-charge risk), idempotency keys, and compensating transactions on failure',
          'Circuit breaker thresholds should match the criticality: conservative for payment (trip fast), aggressive for notifications (tolerate more failures)',
          'Partial failures require saga pattern with compensation — if payment succeeds but shipping fails, you need a clear recovery path',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Circuit Breaker - Martin Fowler', url: 'https://martinfowler.com/bliki/CircuitBreaker.html', type: 'article' },
    { title: 'Resilience4j Circuit Breaker', url: 'https://resilience4j.readme.io/docs/circuitbreaker', type: 'documentation' },
    { title: 'Release It! - Michael Nygard (Stability Patterns)', url: 'https://pragprog.com/titles/mnee2/release-it-second-edition/', type: 'article' },
    { title: 'opossum - Node.js Circuit Breaker', url: 'https://nodeshift.dev/opossum/', type: 'documentation' },
  ],
}
