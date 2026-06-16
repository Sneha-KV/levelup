import { Topic } from '@/types/domain'

export const distributedTransactions: Topic = {
  slug: 'distributed-transactions',
  name: 'Distributed Transactions',
  description: 'Coordinate atomic operations across multiple services and databases in distributed systems',
  domainSlug: 'system-design',
  category: 'core-fundamentals',
  difficulty: 'advanced',
  estimatedMinutes: 45,
  prerequisites: ['cap-theorem', 'message-queues'],
  relatedTopics: ['database-replication', 'microservices'],
  tags: ['distributed-systems', 'consistency', 'transactions', 'saga'],
  learn: {
    sections: [
      {
        id: 'the-problem',
        title: 'Why Distributed Transactions Are Hard',
        type: 'text',
        content: {
          body: 'In a monolith with a single database, ACID transactions are straightforward. In microservices, a single business operation (e.g., "place an order") often spans multiple services and databases. You need atomicity across services: either all succeed or all roll back. But you cannot use a single database transaction across network boundaries.',
          keyPoints: [
            'A business operation may span multiple services (order → payment → inventory → shipping)',
            'Each service owns its own database — no shared transaction manager',
            'Network failures, crashes, and timeouts can leave the system in a partial state',
            'Need a mechanism to ensure all-or-nothing semantics across services',
            'Trade-off: strong consistency (2PC) vs. eventual consistency (Saga)',
          ],
          realWorld: 'When you book a trip on Uber, the system must: match a driver, hold payment authorization, start trip tracking, and notify the driver — all atomically. If payment fails, the match must be reversed.',
        },
      },
      {
        id: 'two-phase-commit',
        title: 'Two-Phase Commit (2PC) and Three-Phase Commit (3PC)',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Two-Phase Commit (2PC)',
              description: 'A coordinator asks all participants to prepare (vote yes/no), then if all vote yes, tells all to commit. If any votes no, all abort.',
              pros: ['Strong consistency — truly atomic across participants', 'Well-understood protocol with decades of use'],
              cons: ['Blocking: if coordinator crashes after prepare, participants are stuck holding locks', 'High latency (two round trips)', 'Not partition-tolerant — network split can cause indefinite blocking'],
              bestFor: 'Same-datacenter scenarios with few participants (e.g., XA transactions across 2-3 databases)',
            },
            {
              name: 'Three-Phase Commit (3PC)',
              description: 'Adds a pre-commit phase between prepare and commit to reduce blocking window',
              pros: ['Non-blocking in some failure scenarios (timeout → abort)', 'Reduces stuck-in-doubt window'],
              cons: ['Still not partition-tolerant', 'More complex, more round trips', 'Rarely used in practice'],
              bestFor: 'Academic interest — rarely used in production systems',
            },
            {
              name: 'Saga Pattern',
              description: 'Break the distributed transaction into a sequence of local transactions, each with a compensating action for rollback',
              pros: ['No locks held across services', 'Highly available and partition-tolerant', 'Works naturally with microservices'],
              cons: ['Eventual consistency (not atomic at a point in time)', 'Compensating transactions can be complex to design', 'Requires idempotency'],
              bestFor: 'Microservice architectures, long-running business processes, cross-service workflows',
            },
          ],
        },
      },
      {
        id: 'saga-deep-dive',
        title: 'Saga Pattern: Choreography vs Orchestration',
        type: 'text',
        content: {
          body: 'The Saga pattern is the dominant approach for distributed transactions in microservices. There are two coordination styles.',
          keyPoints: [
            'Choreography: each service listens for events and triggers the next step (decentralized, event-driven)',
            'Orchestration: a central coordinator (orchestrator) tells each service what to do and handles failures',
            'Choreography pros: loose coupling, no SPOF coordinator, simpler for few steps',
            'Orchestration pros: explicit workflow logic, easier to reason about and debug, better for complex flows',
            'Compensating transactions: the "undo" for each step (e.g., refund payment, restore inventory)',
          ],
          realWorld: 'Uber uses an orchestrated Saga (Cadence/Temporal) for trip lifecycle: match driver → authorize payment → start trip → end trip → charge → pay driver. If any step fails, compensating actions unwind previous steps.',
        },
      },
      {
        id: 'idempotency-design',
        title: 'Idempotency and Exactly-Once Semantics',
        type: 'text',
        content: {
          body: 'In distributed transactions, messages can be delivered more than once (retries after timeout). Every operation in a saga must be idempotent — executing it multiple times produces the same result as executing it once.',
          keyPoints: [
            'Idempotency key: client generates a unique ID per request; server deduplicates using this key',
            'At-least-once delivery + idempotent operations = effectively exactly-once processing',
            'Idempotent operations: use conditional writes (UPDATE ... WHERE status = "pending")',
            'Idempotency store: persist processed request IDs (Redis set or database table)',
            'Compensating transactions must also be idempotent (refunding the same order twice should not double-refund)',
          ],
          realWorld: 'Stripe requires idempotency keys for payment creation. AWS Step Functions provides exactly-once execution for state machine transitions. Temporal guarantees at-most-once activity execution with automatic retries.',
        },
      },
      {
        id: 'real-world-patterns',
        title: 'Real-World Implementation Patterns',
        type: 'text',
        content: {
          body: 'Production distributed transaction systems use proven patterns to handle the complexity reliably.',
          keyPoints: [
            'Outbox pattern: write events to a local "outbox" table in the same DB transaction, then publish asynchronously (avoids dual-write problem)',
            'Transactional messaging: combine local DB write + message publish in one atomic operation',
            'Saga state machine: model saga as a state machine with explicit states (PENDING, PAYMENT_AUTHORIZED, INVENTORY_RESERVED, COMPLETED, COMPENSATING, FAILED)',
            'Dead letter queues: failed saga steps go to DLQ for manual intervention after retry exhaustion',
            'Timeout + escalation: if a saga step does not complete within SLA, trigger compensation or human review',
          ],
          realWorld: 'AWS Step Functions models workflows as state machines with built-in retry, catch, and timeout. Temporal (used by Uber, Netflix, Stripe) provides durable execution — saga code survives process crashes because state is persisted at every await point.',
        },
      },
    ],
  },
  visualize: {
    type: 'distributed-transaction-simulator',
    description: 'Simulate a multi-service transaction and observe how 2PC, choreographed sagas, and orchestrated sagas handle success and failure scenarios',
    controls: [
      {
        id: 'pattern',
        type: 'select',
        label: 'Transaction Pattern',
        options: ['two-phase-commit', 'saga-choreography', 'saga-orchestration'],
        defaultValue: 'saga-orchestration',
      },
      {
        id: 'service-count',
        type: 'slider',
        label: 'Services in Transaction',
        min: 2,
        max: 6,
        defaultValue: 4,
      },
      {
        id: 'failure-point',
        type: 'select',
        label: 'Inject Failure At',
        options: ['none', 'step-2', 'step-3', 'coordinator', 'network-partition'],
        defaultValue: 'none',
      },
      {
        id: 'show-compensation',
        type: 'toggle',
        label: 'Show compensating actions',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Happy Path (Order Placement)',
        description: 'Order → Payment → Inventory → Shipping all succeed in sequence',
        config: { pattern: 'saga-orchestration', serviceCount: 4, failurePoint: 'none' },
      },
      {
        name: 'Payment Failure with Compensation',
        description: 'Payment step fails — observe compensating transactions rolling back prior steps',
        config: { pattern: 'saga-orchestration', serviceCount: 4, failurePoint: 'step-2', showCompensation: true },
      },
      {
        name: '2PC Coordinator Crash',
        description: 'Coordinator crashes after prepare phase — observe blocking behavior',
        config: { pattern: 'two-phase-commit', serviceCount: 3, failurePoint: 'coordinator' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-order-saga',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design the distributed transaction for an e-commerce order placement that involves: (1) Reserve inventory, (2) Authorize payment, (3) Create shipment, (4) Send confirmation email. Requirements: the system handles 10K orders/minute, must be resilient to any single service failure, and must never charge a customer without shipping their order. Choose between choreography and orchestration, define compensating transactions for each step, and handle edge cases like timeout and duplicate messages.',
        requirements: [
          'Choose choreography vs orchestration and justify',
          'Define the saga steps and their compensating actions',
          'Ensure idempotency for each step',
          'Handle the "payment charged but shipment failed" scenario',
          'Design for exactly-once semantics despite at-least-once delivery',
          'Include timeout handling and dead letter queue strategy',
        ],
        hints: [
          'Orchestration is better here because the business rule "never charge without shipping" requires coordinated ordering.',
          'Consider authorizing payment (hold) in step 2 and capturing (charging) only in step 4 after shipment is confirmed.',
          'Use the outbox pattern to avoid the dual-write problem between database writes and message publishing.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'distributed-transactions-assessment',
        difficulty: 'advanced',
        question: 'You are designing the trip lifecycle for a ride-sharing platform (like Uber). A trip involves: matching a driver, authorizing the rider\'s payment method, starting real-time tracking, completing the trip, calculating the fare, charging the rider, and paying the driver. This spans 6 services: Matching, Payment, Tracking, Trip, Pricing, and DriverPay. Design the distributed transaction architecture. Address: saga pattern choice, compensation for each step, handling the case where a driver cancels mid-trip, idempotency, and failure recovery. The system handles 100K concurrent trips.',
        rubric: [
          { dimension: 'Saga design', criteria: 'Clear saga steps with compensating actions for each, correct ordering' },
          { dimension: 'Coordination choice', criteria: 'Orchestration chosen with justification (complex multi-step flow with ordering constraints)' },
          { dimension: 'Edge cases', criteria: 'Handles driver cancel, rider cancel, payment failure mid-trip, network timeout' },
          { dimension: 'Idempotency', criteria: 'Each step idempotent with deduplication mechanism (idempotency keys, conditional writes)' },
          { dimension: 'Scale and reliability', criteria: 'Orchestrator HA, state persistence, DLQ for stuck sagas, monitoring' },
        ],
        referenceSolution: `**Saga Pattern: Orchestrated (Temporal/Cadence)**

Chosen because:
- Complex ordering constraints (cannot charge before trip completes)
- Need visibility into trip state at any point
- Long-running (trip can last hours)
- Central place for business rules and exception handling

**Saga Steps & Compensating Actions:**

| Step | Action | Compensation |
|------|--------|--------------|
| 1. Match Driver | Assign nearest available driver | Release driver back to pool |
| 2. Authorize Payment | Hold $X on rider's card | Release payment hold |
| 3. Start Tracking | Begin GPS tracking, set trip to IN_PROGRESS | Stop tracking, set trip to CANCELLED |
| 4. Complete Trip | Driver marks trip complete, stop tracking | (cannot undo — trip happened) |
| 5. Calculate Fare | Pricing service computes fare from route/time | N/A (idempotent recalculation) |
| 6. Charge Rider | Capture authorized amount (or adjusted fare) | Refund charge |
| 7. Pay Driver | Queue driver payment for next payout cycle | Deduct from driver balance |

**Key Design Decisions:**

1. **Authorization vs. Capture**: Step 2 only authorizes (holds funds). Step 6 captures after trip completes. This means a payment failure at step 2 prevents the trip from starting (no free rides).

2. **Point of No Return**: Once the trip starts (step 3+), we cannot fully "undo" — the driver drove, fuel was burned. Compensation after step 4 means refunding the rider and still paying the driver (absorbed as a business cost).

3. **Driver Cancels Mid-Trip**:
   - Orchestrator receives DRIVER_CANCELLED event
   - Release payment hold (compensation for step 2)
   - Stop tracking (compensation for step 3)
   - Re-enter matching (attempt to find new driver)
   - If no new driver found within timeout, cancel trip and notify rider

4. **Rider Cancels Mid-Trip**:
   - Calculate partial fare (distance traveled so far)
   - Charge cancellation fee or partial fare
   - Pay driver for partial trip

**Idempotency Design:**

- Each saga step includes a trip_id + step_id as idempotency key
- Payment service: idempotency key = \`trip_{trip_id}_authorize\` (Stripe-style)
- Conditional writes: \`UPDATE trips SET status = 'IN_PROGRESS' WHERE status = 'MATCHED'\`
- Orchestrator persists state at every step (Temporal durable execution) — survives crashes

**Scale (100K Concurrent Trips):**

- Temporal cluster with multiple workers (horizontally scaled)
- Trip state partitioned by trip_id (no hot partitions)
- Each trip = one workflow execution (lightweight, millions supported)
- Payment and matching services independently scaled
- DLQ for sagas stuck >30min (alert on-call for manual review)

**Monitoring:**
- Saga completion time p50/p95/p99
- Compensation trigger rate (indicates systemic issues)
- DLQ depth (stuck sagas needing human intervention)
- Per-step failure rate (identifies degraded services)`,
        keyPoints: [
          'Orchestration (Temporal/Cadence) is ideal for long-running, complex sagas with ordering constraints',
          'Separate authorization from capture — hold funds early, charge only after service delivery',
          'Define the "point of no return" — after which compensation means refunds, not undos',
          'Every step must be idempotent — retries are inevitable in distributed systems',
          'Monitor compensation rate as a system health signal — frequent compensations indicate degraded services',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Saga Pattern - Microservices.io', url: 'https://microservices.io/patterns/data/saga.html', type: 'article' },
    { title: 'Temporal.io Documentation - Durable Execution', url: 'https://docs.temporal.io/concepts/what-is-a-saga', type: 'documentation' },
    { title: 'Life Beyond Distributed Transactions (Pat Helland)', url: 'https://queue.acm.org/detail.cfm?id=3025012', type: 'article' },
    { title: 'AWS Step Functions - Saga Pattern Implementation', url: 'https://docs.aws.amazon.com/step-functions/latest/dg/sample-saga-pattern.html', type: 'documentation' },
  ],
}
