import { Topic } from '@/types/domain'

export const sagaPattern: Topic = {
  slug: 'saga-pattern',
  name: 'Saga Pattern',
  description: 'Manage distributed transactions across multiple services using a sequence of local transactions with compensating actions for rollback',
  domainSlug: 'design-patterns',
  category: 'resilience',
  difficulty: 'advanced',
  estimatedMinutes: 35,
  prerequisites: ['cqrs-event-sourcing', 'state-machine'],
  relatedTopics: ['cqrs-event-sourcing', 'state-machine', 'command-pattern'],
  tags: ['resilience', 'distributed-transactions', 'microservices', 'compensation', 'eventual-consistency'],
  learn: {
    sections: [
      {
        id: 'saga-concept',
        title: 'The Saga Pattern & Distributed Transactions',
        type: 'text',
        content: {
          body: 'In a microservices architecture, a business transaction often spans multiple services, each with its own database. Traditional ACID transactions cannot span service boundaries. The Saga pattern solves this by breaking a distributed transaction into a sequence of local transactions, each with a corresponding compensating transaction that undoes its effect if a later step fails. The overall saga either completes all steps (success) or compensates completed steps in reverse order (rollback).',
          keyPoints: [
            'Each step is a local ACID transaction within a single service — no distributed locks or two-phase commit needed',
            'Each step has a compensating action that semantically reverses its effect (e.g., charge -> refund, reserve -> release)',
            'If step N fails, compensating transactions for steps N-1, N-2, ..., 1 are executed in reverse order',
            'Sagas provide eventual consistency — the system may be temporarily inconsistent between steps, but will converge',
          ],
          realWorld: 'Order processing: (1) reserve inventory, (2) charge payment, (3) ship order. If shipping fails: refund payment, release inventory. Travel booking: (1) book flight, (2) book hotel, (3) book car. If car fails: cancel hotel, cancel flight. Temporal.io, AWS Step Functions, and Camunda orchestrate sagas in production.',
        },
      },
      {
        id: 'choreography-vs-orchestration',
        title: 'Choreography vs Orchestration',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Choreography (Event-Driven)',
              description: 'Each service listens to events from the previous step and decides independently whether to act. No central coordinator.',
              pros: ['Fully decoupled — services only know about events, not each other', 'No single point of failure (no orchestrator)', 'Simple to add new steps (subscribe to events)'],
              cons: ['Hard to understand the full saga flow — logic is scattered across services', 'Difficult to handle complex compensation (which events trigger rollback?)', 'Cyclic dependencies can form if events are not carefully designed', 'Testing requires observing the entire event flow'],
              bestFor: 'Simple sagas (2-4 steps), small teams, event-driven architectures already in place (Kafka/EventBridge)',
            },
            {
              name: 'Orchestration (Central Coordinator)',
              description: 'A saga orchestrator defines the sequence of steps and compensation logic. It commands each service what to do and handles responses.',
              pros: ['Full saga logic in one place — easy to understand, modify, and test', 'Clear compensation flow — orchestrator knows exactly what to undo', 'Easier to add complex branching, conditions, and timeouts', 'Better observability — orchestrator tracks saga state'],
              cons: ['Single point of failure (orchestrator must be highly available)', 'Orchestrator can become a monolith if too much logic is centralized', 'Services become somewhat coupled to the orchestrator protocol'],
              bestFor: 'Complex sagas (5+ steps), when compensation logic is intricate, when audit/observability is critical. Temporal.io, Step Functions.',
            },
            {
              name: 'Hybrid (Event + Coordinator)',
              description: 'Use choreography for simple flows and an orchestrator for complex sub-sagas. Events trigger the orchestrator when needed.',
              pros: ['Best of both: simple flows stay simple, complex flows get coordination', 'Gradual migration from choreography to orchestration as complexity grows', 'Orchestrator handles only the hard parts'],
              cons: ['Two patterns to maintain — team must understand both', 'Boundary between choreography and orchestration must be clear', 'Debugging requires looking at both events and orchestrator state'],
              bestFor: 'Large systems with varying saga complexity. Start with choreography, introduce orchestration where pain emerges.',
            },
          ],
        },
      },
      {
        id: 'compensating-transactions',
        title: 'Designing Compensating Transactions',
        type: 'text',
        content: {
          body: 'Compensating transactions are the heart of the Saga pattern. They must semantically undo the effect of a step — but they cannot simply "undo" in a database sense because other transactions may have occurred since.',
          keyPoints: [
            'Compensation is semantic, not physical: a "cancel order" compensation creates a cancellation record rather than deleting the order record. History is preserved.',
            'Some actions are not compensable: sending an email, charging a credit card (only refundable, not undoable), publishing to an external system. Design steps to be compensable or place non-compensable steps last.',
            'Idempotent compensation: compensating transactions must be idempotent — they may be retried due to failures. Use idempotency keys.',
            'Compensation ordering: compensate in reverse order. If step 3 depends on step 2\'s output, undoing step 2 first may leave step 3\'s compensation unable to find the data it needs.',
            'Timeout and escalation: if compensation itself fails, escalate to manual intervention (dead letter queue) or retry with increasing intervals.',
          ],
          realWorld: 'Stripe: a charge is compensated by a refund (not a deletion). Airline bookings: a reservation is compensated by cancellation (may incur fee). Inventory: a reserve is compensated by a release. Payment: a hold is compensated by a void (if not yet captured) or refund (if captured).',
        },
      },
      {
        id: 'implementation-patterns',
        title: 'Implementation: State Machine & Persistence',
        type: 'text',
        content: {
          body: 'A saga orchestrator is fundamentally a state machine. Each saga instance tracks which steps have completed, which are pending, and whether it is in a forward (executing) or backward (compensating) direction.',
          keyPoints: [
            'Saga state: { currentStep, direction: "forward" | "compensating", completedSteps: [], status: "running" | "completed" | "failed" | "compensated" }',
            'Persistence: saga state must be durably stored (database/event log) so it survives orchestrator crashes. On restart, resume from the last persisted state.',
            'Step execution: each step is an async operation (API call, message publish). The orchestrator awaits the result and transitions state.',
            'Timeouts: each step must have a timeout. If a step does not respond within the timeout, treat it as a failure and begin compensation.',
            'Parallelism: independent steps can execute in parallel (e.g., reserve inventory AND calculate shipping simultaneously). Only dependent steps must be sequential.',
          ],
          realWorld: 'Temporal.io persists saga state as a workflow execution history — the workflow can crash and resume from any point. AWS Step Functions stores state machine execution in DynamoDB. MassTransit (C#) provides a saga state machine abstraction with automatic persistence.',
        },
      },
      {
        id: 'advanced-considerations',
        title: 'Advanced: Isolation, Semantic Locks & SEC Pattern',
        type: 'text',
        content: {
          body: 'Sagas sacrifice isolation (the I in ACID) for availability. Without proper countermeasures, concurrent sagas can interfere with each other, leading to anomalies like dirty reads or lost updates.',
          keyPoints: [
            'Semantic lock: mark resources as "pending" during the saga. Other sagas that need the same resource must wait or fail. E.g., order status = "processing" prevents concurrent modifications.',
            'Commutative updates: design saga steps as commutative operations where possible. If two sagas both increment a counter, order does not matter.',
            'Versioning/optimistic concurrency: include a version number in resources. Compensation checks the version — if it has changed, escalate rather than blindly compensating.',
            'SEC (Saga Execution Coordinator) pattern: a dedicated service that only manages saga state and coordination, keeping business logic in participant services.',
            'Observability: trace each saga with a correlation ID. Log every state transition. Build dashboards showing active sagas, completion rates, and compensation frequency.',
          ],
          realWorld: 'E-commerce order saga uses semantic locks: inventory shows "reserved" (not deducted) until payment confirms. Banking transfers use optimistic concurrency: compensation checks account version before crediting back. Temporal provides built-in saga observability with the Temporal Web UI.',
        },
      },
    ],
  },
  visualize: {
    type: 'saga-viz',
    description: 'Watch a multi-step saga execute forward through services, then observe compensation in reverse when a step fails',
    controls: [
      {
        id: 'step-count',
        type: 'slider',
        label: 'Saga Steps',
        min: 3,
        max: 7,
        defaultValue: 5,
      },
      {
        id: 'failure-at-step',
        type: 'slider',
        label: 'Failure at Step',
        min: 0,
        max: 7,
        defaultValue: 4,
      },
      {
        id: 'saga-type',
        type: 'select',
        label: 'Coordination Style',
        options: ['orchestration', 'choreography'],
        defaultValue: 'orchestration',
      },
    ],
    scenarios: [
      {
        name: 'Successful Saga',
        description: 'All steps complete successfully — saga reaches completed state',
        config: { stepCount: 5, failureAtStep: 0, sagaType: 'orchestration' },
      },
      {
        name: 'Mid-Saga Failure',
        description: 'Step 3 fails — watch compensating transactions execute in reverse order for steps 2, 1',
        config: { stepCount: 5, failureAtStep: 3, sagaType: 'orchestration' },
      },
      {
        name: 'Choreography Flow',
        description: 'Event-driven saga where each service emits events that trigger the next step',
        config: { stepCount: 4, failureAtStep: 0, sagaType: 'choreography' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'saga-orchestrator',
        type: 'code',
        difficulty: 'advanced',
        prompt: 'Implement a SagaOrchestrator that executes a sequence of async steps, each with a corresponding compensating action. If any step fails, execute compensations for all completed steps in reverse order. Support step timeouts and saga state tracking.',
        requirements: [
          'SagaOrchestrator accepts an array of SagaStep objects: { name: string, execute: () => Promise<unknown>, compensate: () => Promise<void>, timeout?: number }',
          'run() executes steps sequentially. On success of all steps, return { status: "completed", results: [...] }.',
          'On step failure, execute compensations for all previously completed steps in REVERSE order. Return { status: "compensated", failedStep, error, compensationResults }.',
          'If a step exceeds its timeout, treat it as a failure and begin compensation.',
          'If a compensation itself fails, continue compensating remaining steps but track the compensation failure. Return { status: "compensation-failed", ... } with details.',
          'Emit events (or call callbacks) for state transitions: step-started, step-completed, step-failed, compensation-started, compensation-completed.',
        ],
        hints: [
          'Use Promise.race([step.execute(), timeout(step.timeout)]) to implement step timeouts.',
          'Keep a completedSteps array. On failure, reverse it and iterate to compensate.',
          'Wrap each compensation in try/catch — a failing compensation should not prevent remaining compensations from running.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'travel-booking-saga',
        difficulty: 'advanced',
        question: 'Design a travel booking saga for a platform that books flights, hotels, and rental cars as a single "trip" transaction. Requirements: (1) All three must be booked for the trip to succeed. (2) Each booking service is independently owned and may be temporarily unavailable. (3) Flights have limited holds (expire in 15 min). (4) Hotels require a credit card hold but not a charge. (5) Car rentals are confirmed immediately (charged). Design the saga steps, compensation logic, timeout handling, and explain how you handle: partial availability (flights available but no hotels), concurrent bookings competing for the last seat, and customer cancellation mid-saga. Would you use choreography or orchestration? Why?',
        rubric: [
          { dimension: 'Step ordering', criteria: 'Orders steps by compensability and expiration. Flights first (limited hold time). Cars last (hardest to compensate — immediate charge). Justifies ordering.' },
          { dimension: 'Compensation design', criteria: 'Flight: release hold. Hotel: release card hold. Car: refund charge. Handles non-compensable scenario (car charged, refund has fee). Compensation is idempotent.' },
          { dimension: 'Timeout handling', criteria: 'Flight hold expires in 15 min — saga must complete within this window or re-reserve. Each step has independent timeout. Saga-level timeout triggers full compensation.' },
          { dimension: 'Concurrency', criteria: 'Handles last-seat scenario: step succeeds at reserve time but fails at confirm time. Semantic locks (reserved status) prevent double-booking. Optimistic concurrency on availability checks.' },
          { dimension: 'Architecture choice', criteria: 'Chooses orchestration with clear justification (complex compensation, timeouts, need for visibility). Or choreography with solid reasoning for simpler cases.' },
        ],
        referenceSolution: `**Architecture Choice: Orchestration**
Justification: 3 heterogeneous services with different compensation semantics, timeout constraints (15-min flight hold), and a customer-cancellation requirement that needs central coordination. Choreography would scatter this complex logic across services.

**Saga Steps (in order):**
1. **Reserve Flight** (hold for 15 min, no charge)
   - Compensation: Release hold (idempotent — release is no-op if already expired)
   - Timeout: 10s for API call, 15 min saga-level deadline
2. **Hold Hotel** (credit card hold, no charge)
   - Compensation: Release card hold (idempotent via hold reference ID)
   - Timeout: 15s for API call
3. **Book Car Rental** (immediate charge)
   - Compensation: Refund charge (may incur cancellation fee — inform user)
   - Timeout: 20s for API call (payment processing)
4. **Confirm Flight** (convert hold to booking)
   - Compensation: Cancel flight booking (may incur fee after confirmation)
   - Timeout: 10s
5. **Confirm Hotel** (convert hold to booking)
   - Compensation: Cancel hotel reservation (free cancellation within 24h)

**Implementation:**
\`\`\`typescript
const tripSaga = new SagaOrchestrator({
  id: generateSagaId(),
  timeout: 14 * 60 * 1000, // 14 min (under 15-min flight hold)
  steps: [
    {
      name: 'reserve-flight',
      execute: () => flightService.reserve(trip.flight, { holdMinutes: 15 }),
      compensate: (result) => flightService.releaseHold(result.holdId),
      timeout: 10000,
    },
    {
      name: 'hold-hotel',
      execute: () => hotelService.holdRoom(trip.hotel, trip.card),
      compensate: (result) => hotelService.releaseHold(result.holdId),
      timeout: 15000,
    },
    {
      name: 'book-car',
      execute: () => carService.book(trip.car, trip.card, { idempotencyKey: trip.id }),
      compensate: (result) => carService.refund(result.bookingId),
      timeout: 20000,
    },
    {
      name: 'confirm-flight',
      execute: (ctx) => flightService.confirm(ctx.steps['reserve-flight'].holdId),
      compensate: (result) => flightService.cancel(result.bookingId),
      timeout: 10000,
    },
    {
      name: 'confirm-hotel',
      execute: (ctx) => hotelService.confirm(ctx.steps['hold-hotel'].holdId),
      compensate: (result) => hotelService.cancel(result.bookingId),
      timeout: 10000,
    },
  ],
});
\`\`\`

**Handling Scenarios:**

*Partial Availability (flights available, no hotels):*
- Step 2 (hold-hotel) fails with "no availability"
- Compensate step 1: release flight hold
- Return to user: "Hotels unavailable for these dates. Flight NOT booked. Try different dates?"

*Concurrent Last-Seat Booking:*
- Step 1 succeeds (hold granted), but step 4 (confirm) fails because hold expired or was given to someone else
- Semantic lock: hold = soft reservation. Other sagas cannot hold the same seat.
- If hold expires mid-saga (took too long): saga-level timeout fires, compensate all completed steps

*Customer Cancellation Mid-Saga:*
- Orchestrator listens for cancellation events
- On cancel: set saga direction = "compensating" immediately
- Compensate all completed steps in reverse order
- If currently awaiting a step response: let it complete, then compensate it too
- Inform user: "Your trip booking has been cancelled. Refunds: [flight: released, hotel: released, car: refund processing]"

**Monitoring:**
- Saga state persisted in DB after each step transition
- Correlation ID links all service calls
- Dashboard: active sagas, average completion time, failure rate by step, compensation success rate`,
        keyPoints: [
          'Orchestration is the right choice for complex sagas with heterogeneous compensation semantics and tight timeout constraints',
          'Step ordering should prioritize compensability — put hard-to-compensate steps (immediate charges) LAST so they execute only after easier-to-undo steps succeed',
          'Saga-level timeout must respect external constraints (15-min flight hold) — the entire saga must complete within this window',
          'Compensation must be idempotent — network failures may cause retries, and releasing an already-released hold should be a no-op',
          'Customer cancellation is just compensation triggered externally — the orchestrator handles it the same way as step failure',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Saga Pattern - Microsoft Azure Architecture', url: 'https://learn.microsoft.com/en-us/azure/architecture/reference-architectures/saga/saga', type: 'documentation' },
    { title: 'Sagas - Microservices.io', url: 'https://microservices.io/patterns/data/saga.html', type: 'article' },
    { title: 'Temporal.io - Durable Execution Platform', url: 'https://temporal.io/', type: 'documentation' },
    { title: 'Designing Distributed Systems - Brendan Burns', url: 'https://www.oreilly.com/library/view/designing-distributed-systems/9781491983638/', type: 'article' },
  ],
}
