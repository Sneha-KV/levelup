import { Topic } from '@/types/domain'

export const stateMachinePattern: Topic = {
  slug: 'state-machine-pattern',
  name: 'State Machine Pattern',
  description: 'Model system behavior as explicit states with defined transitions, guards, and actions to prevent impossible states',
  domainSlug: 'design-patterns',
  category: 'behavioral',
  difficulty: 'advanced',
  estimatedMinutes: 35,
  prerequisites: ['observer-pattern'],
  relatedTopics: ['observer-pattern', 'command-pattern', 'cqrs-event-sourcing'],
  tags: ['behavioral', 'finite-state-machine', 'statecharts', 'xstate', 'transitions'],
  learn: {
    sections: [
      {
        id: 'fsm-concept',
        title: 'Finite State Machines & Explicit State Modeling',
        type: 'text',
        content: {
          body: 'A Finite State Machine (FSM) models a system as a finite set of states, transitions between them triggered by events, and optional actions executed during transitions. By making states explicit, you eliminate entire categories of bugs — impossible state combinations simply cannot exist.',
          keyPoints: [
            'States are exclusive — the system is in exactly one state at a time (no "isLoading && isError" contradictions)',
            'Transitions are the ONLY way to change state — triggered by events, optionally guarded by conditions',
            'Actions execute on transitions (not in states) — entry actions, exit actions, and transition actions',
            'Events that are not defined for the current state are simply ignored — no unexpected behavior from out-of-order inputs',
          ],
          realWorld: 'TCP connection (CLOSED → SYN_SENT → ESTABLISHED → FIN_WAIT → CLOSED). Promise states (pending → fulfilled | rejected — cannot go backward). Order lifecycle (created → paid → shipped → delivered). Traffic lights (red → green → yellow → red).',
        },
      },
      {
        id: 'fsm-vs-statecharts',
        title: 'FSM vs Statecharts vs State Pattern (GoF)',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Flat Finite State Machine',
              description: 'Simple states + transitions. No hierarchy, no parallelism. Each state is a discrete node in a graph with edges (transitions) labeled by events.',
              pros: ['Simple to understand and implement', 'Easy to visualize as a state diagram', 'Sufficient for most UI and protocol state'],
              cons: ['State explosion with complex systems (N states * M conditions = N*M states)', 'No way to model concurrent sub-states', 'Duplicated transitions across similar states'],
              bestFor: 'Simple protocols (HTTP request lifecycle), form wizards, toggle/modal states, traffic lights',
            },
            {
              name: 'Statecharts (Harel)',
              description: 'Extension of FSM with hierarchical states (nesting), parallel regions (orthogonal states), history states, and guarded transitions. Introduced by David Harel in 1987.',
              pros: ['Eliminates state explosion through hierarchy (child states inherit parent transitions)', 'Parallel regions model independent concurrent sub-states', 'History states remember which sub-state was active before leaving'],
              cons: ['More complex to implement and reason about', 'Tooling required for visualization at scale', 'Over-engineering for simple state needs'],
              bestFor: 'Complex UI state (multi-step forms with sub-steps), game characters (movement + combat + inventory as parallel regions), complex workflows',
            },
            {
              name: 'State Pattern (GoF OOP)',
              description: 'Object-oriented approach: each state is a class implementing a State interface. The context delegates behavior to the current state object, which handles transitions by replacing itself.',
              pros: ['Eliminates large switch/if-else blocks', 'Each state encapsulates its own behavior', 'Easy to add new states without modifying existing ones'],
              cons: ['Class proliferation (one class per state)', 'Transitions scattered across state classes — hard to see full picture', 'Does not naturally support guards, actions, or hierarchy'],
              bestFor: 'When state-specific behavior is complex (many methods differ per state) and you want polymorphism rather than a transition table',
            },
          ],
        },
      },
      {
        id: 'xstate-implementation',
        title: 'XState, Guards, Actions & Context',
        type: 'text',
        content: {
          body: 'XState is the leading statechart library for JavaScript/TypeScript. It provides a declarative way to define machines with full statechart features: guards (conditional transitions), actions (side effects), context (extended state), and invoked services (async effects).',
          keyPoints: [
            'Machine definition: createMachine({ states, context, on }) — declarative configuration over imperative code',
            'Guards: conditional transitions using cond — transition only fires if guard returns true (e.g., only allow checkout if cart is non-empty)',
            'Context: extended state (data) that lives alongside the finite state — updated via assign() actions (e.g., retryCount, formData)',
            'Invoked services: promise/observable/machine invocations that run while in a state — results trigger transitions (onDone, onError)',
          ],
          realWorld: 'XState powers complex form state in production apps (multi-step onboarding with validation). Game UI state management. Authentication flows (idle → authenticating → authenticated | error → idle). Media player controls (stopped → playing → paused → stopped).',
        },
      },
      {
        id: 'when-not-to-use',
        title: 'When NOT to Use State Machines',
        type: 'text',
        content: {
          body: 'State machines add formalism that is not always the right trade-off. Recognize when simpler approaches work better:',
          keyPoints: [
            'Simple boolean toggles: isOpen/isClosed does not need a state machine — a boolean or enum is sufficient',
            'CRUD forms with no complex flow: standard form state (pristine → dirty → submitted) is well-handled by form libraries without explicit FSM',
            'Highly dynamic state: if your "states" are data-driven and change at runtime (user-defined workflows), a rule engine may be more appropriate',
            'Learning curve: team unfamiliarity with FSM concepts creates friction — weigh the correctness benefits against onboarding cost',
            'Performance overhead: XState machines have memory and CPU overhead per instance — not suitable for thousands of concurrent lightweight instances',
          ],
          realWorld: 'React useState with a simple status enum ("idle" | "loading" | "success" | "error") is often sufficient for data fetching. Most CRUD apps never encounter the "impossible state" bugs that FSMs prevent. Redux Toolkit with slices handles moderate complexity without FSM formalism.',
        },
      },
      {
        id: 'advanced-statecharts',
        title: 'Advanced: Parallel States, History & Actor Model',
        type: 'text',
        content: {
          body: 'Staff-level engineers should understand how statecharts scale to complex systems through composition, parallelism, and the actor model.',
          keyPoints: [
            'Parallel (orthogonal) regions: model independent concurrent concerns — e.g., a media player has { playback: playing | paused } and { volume: muted | unmuted } as independent parallel states',
            'History states: shallow (H) remembers the last child state, deep (H*) remembers the entire nested state tree — useful for "resume where you left off"',
            'Actor model (XState v5): each machine is an actor that can spawn child actors, send/receive messages, and be supervised — enables scalable composition',
            'Model-based testing: generate test cases from the state machine definition — exhaustively test all reachable states and transitions without writing tests manually',
          ],
          realWorld: 'XState actor model enables micro-frontend coordination. Erlang/Elixir OTP GenStateMachine powers telecom-grade reliability. AWS Step Functions are state machines for serverless orchestration. Temporal.io uses state machines for durable workflow execution.',
        },
      },
    ],
  },
  visualize: {
    type: 'state-machine-viz',
    description: 'Interactive state diagram showing current state, available transitions, guards, and transition history',
    controls: [
      {
        id: 'machine-type',
        type: 'select',
        label: 'Machine Example',
        options: ['order-lifecycle', 'auth-flow', 'media-player', 'tcp-connection'],
        defaultValue: 'order-lifecycle',
      },
      {
        id: 'show-guards',
        type: 'select',
        label: 'Display',
        options: ['states-only', 'with-guards', 'with-actions', 'full-detail'],
        defaultValue: 'with-guards',
      },
      {
        id: 'animation-speed',
        type: 'slider',
        label: 'Transition Speed',
        min: 1,
        max: 10,
        defaultValue: 5,
      },
    ],
    scenarios: [
      {
        name: 'Order Lifecycle',
        description: 'Watch an order flow through states: created → paid → processing → shipped → delivered, with cancellation branches',
        config: { machine: 'order-lifecycle', display: 'with-guards', speed: 5 },
      },
      {
        name: 'Authentication Flow',
        description: 'Auth state machine with idle → authenticating → authenticated | error, including token refresh and session expiry',
        config: { machine: 'auth-flow', display: 'with-actions', speed: 5 },
      },
      {
        name: 'TCP Connection States',
        description: 'Full TCP state diagram showing connection establishment, data transfer, and teardown sequences',
        config: { machine: 'tcp-connection', display: 'full-detail', speed: 3 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'form-wizard-state-machine',
        type: 'code',
        difficulty: 'advanced',
        prompt: 'Implement a state machine for a multi-step form wizard (e.g., checkout flow: shipping → billing → review → confirmation). Requirements: explicit states, guarded transitions (cannot proceed if current step is invalid), support for going back without losing data, a "skip" transition for optional steps, and context that accumulates form data across steps. Implement without XState — build the machine from scratch to demonstrate understanding of the core concepts.',
        requirements: [
          'StateMachine class with: currentState, context (accumulated form data), transition(event) method that returns new state or throws on invalid transition',
          'States defined as a configuration object: { [stateName]: { on: { [event]: { target, guard?, action? } } } }',
          'Guards: functions that receive context and event data, return boolean — transition is rejected if guard returns false',
          'Actions: functions that execute on transition and can update context (e.g., save step data to context)',
          'History: machine tracks transition history for debugging — getHistory() returns array of { from, to, event, timestamp }',
        ],
        hints: [
          'Store machine config separately from runtime state — the config is the "blueprint" and runtime state is the "instance"',
          'Guards should be pure functions: (context, eventData) => boolean — keeps them testable and predictable',
          'For context updates, use immutable patterns (spread/Object.assign) so history entries preserve the context at each point in time',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'payment-processing-fsm',
        difficulty: 'advanced',
        question: 'Design a state machine for a payment processing system. States include: idle, validating, authorizing, capturing, settled, refunding, refunded, failed, and disputed. Requirements: handle partial captures (auth for $100, capture $60 now, $40 later), time-based transitions (authorization expires after 7 days), concurrent states (a payment can be simultaneously "captured" and "under dispute"), retry logic with maximum attempts, and audit trail of all transitions. How do you handle the scenario where a capture request is sent but the response times out — you do not know if it succeeded? How do you model idempotent retries?',
        rubric: [
          { dimension: 'State modeling', criteria: 'Complete state diagram covering all payment lifecycle stages. No impossible state combinations. Clear distinction between finite state (lifecycle phase) and extended state (amounts, retry counts, timestamps).' },
          { dimension: 'Complex transitions', criteria: 'Partial capture modeled correctly (context tracks captured vs remaining authorized amount). Time-based transitions for auth expiry. Guards prevent over-capture.' },
          { dimension: 'Concurrent states', criteria: 'Uses parallel regions or state composition for independent concerns (capture status vs dispute status). Explains why flat FSM cannot model "captured AND disputed" without parallel states.' },
          { dimension: 'Failure handling', criteria: 'Timeout/unknown state handled with reconciliation. Idempotency key for retries. Maximum retry with exponential backoff. Circuit breaker for repeated failures to payment processor.' },
          { dimension: 'Audit & compliance', criteria: 'Every transition persisted with timestamp, actor, and reason. Immutable transition log (append-only). Supports compliance queries like "show me all transitions for payment X" and "which payments are in auth-expired state".' },
        ],
        referenceSolution: `**State Machine Definition:**
\`\`\`typescript
const paymentMachine = createMachine({
  id: 'payment',
  type: 'parallel', // Two independent regions
  states: {
    lifecycle: {
      initial: 'idle',
      states: {
        idle: { on: { VALIDATE: 'validating' } },
        validating: {
          invoke: { src: 'validatePayment', onDone: 'authorizing', onError: 'failed' }
        },
        authorizing: {
          invoke: { src: 'authorizePayment', onDone: 'authorized', onError: 'failed' },
          after: { 30000: { target: 'unknown', actions: 'flagForReconciliation' } }
        },
        authorized: {
          on: {
            CAPTURE: { target: 'capturing', guard: 'captureAmountValid' },
            VOID: 'voided',
            AUTH_EXPIRED: 'idle' // Can re-authorize
          },
          after: { 604800000: 'authExpired' } // 7 days
        },
        capturing: {
          invoke: { src: 'capturePayment', onDone: [
            { target: 'partiallyCaptured', guard: 'hasRemainingAuth' },
            { target: 'settled', guard: 'fullyCapatured' }
          ], onError: 'captureRetrying' }
        },
        captureRetrying: {
          on: { RETRY: { target: 'capturing', guard: 'belowMaxRetries', actions: 'incrementRetry' } },
          after: { /* exponential backoff */ }
        },
        partiallyCaptured: {
          on: { CAPTURE: { target: 'capturing', guard: 'captureAmountValid' } }
        },
        settled: { type: 'final' },
        failed: { on: { RETRY: { target: 'validating', guard: 'belowMaxRetries' } } },
        unknown: { on: { RECONCILED_SUCCESS: 'authorized', RECONCILED_FAILED: 'failed' } },
        voided: { type: 'final' },
        authExpired: { on: { REAUTHORIZE: 'authorizing' } }
      }
    },
    dispute: {
      initial: 'none',
      states: {
        none: { on: { DISPUTE_OPENED: 'underDispute' } },
        underDispute: {
          on: {
            DISPUTE_WON: 'resolved',
            DISPUTE_LOST: 'chargedBack'
          }
        },
        resolved: { type: 'final' },
        chargedBack: { on: { ACCEPT: 'accepted', APPEAL: 'underDispute' } },
        accepted: { type: 'final' }
      }
    }
  },
  context: {
    authorizedAmount: 0,
    capturedAmount: 0,
    remainingAuth: 0,
    retryCount: 0,
    maxRetries: 3,
    idempotencyKey: '',
    transitionLog: []
  }
});
\`\`\`

**Timeout/Unknown State Handling:**
- When capture request times out: transition to "unknown" state
- Reconciliation service polls payment processor with idempotency key
- If processor says "captured" → transition to settled
- If processor says "not found" → transition to failed, retry
- Idempotency: same key → same result, safe to retry

**Partial Capture:**
- Context tracks: authorizedAmount, capturedAmount, remainingAuth
- Guard: captureAmountValid checks requestedCapture <= remainingAuth
- After capture: remainingAuth = authorizedAmount - totalCaptured
- Multiple captures allowed until remainingAuth = 0

**Audit Trail:**
- Every transition triggers an action that appends to immutable log:
  { from, to, event, timestamp, actor, context snapshot }
- Log persisted to append-only store (event store / audit table)
- Query: "all payments in authExpired state" = filter by current state
- Compliance replay: reconstruct any payment's full history

**Parallel States (Dispute):**
- Payment can be "settled" in lifecycle AND "underDispute" in dispute region
- These are independent concerns — capturing/settling proceeds regardless of dispute status
- Cannot model with flat FSM without duplicating states (settled, settled+disputed, settled+chargedBack...)`,
        keyPoints: [
          'Parallel (orthogonal) regions are essential when a payment has independent lifecycle dimensions (capture flow vs dispute flow)',
          'The "unknown" state with reconciliation handles the distributed systems reality that network requests can time out without revealing outcome',
          'Idempotency keys enable safe retry — the same capture request sent twice produces the same result at the payment processor',
          'Guards on context (captureAmountValid) prevent business rule violations (over-capture) at the state machine level',
          'Append-only transition logs provide complete audit trail for compliance — every state change is permanently recorded with full context',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'XState Documentation', url: 'https://xstate.js.org/docs/', type: 'documentation' },
    { title: 'Statecharts - A Visual Formalism for Complex Systems (Harel)', url: 'https://www.sciencedirect.com/science/article/pii/0167642387900359', type: 'article' },
    { title: 'State Machines in JavaScript with XState - patterns.dev', url: 'https://www.patterns.dev/posts/state-machines', type: 'article' },
    { title: 'Preventing Impossible States with TypeScript', url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html', type: 'documentation' },
  ],
}
