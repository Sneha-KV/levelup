import { Topic } from '@/types/domain'

export const commandPattern: Topic = {
  slug: 'command-pattern',
  name: 'Command Pattern',
  description: 'Encapsulate requests as objects, enabling undo/redo, queuing, logging, and transactional behavior',
  domainSlug: 'design-patterns',
  category: 'behavioral',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: [],
  relatedTopics: ['observer-pattern', 'strategy-pattern', 'cqrs-event-sourcing'],
  tags: ['behavioral', 'undo-redo', 'queuing', 'transactions', 'decoupling'],
  learn: {
    sections: [
      {
        id: 'command-concept',
        title: 'The Command Pattern & Request Encapsulation',
        type: 'text',
        content: {
          body: 'The Command pattern encapsulates a request as an object, thereby letting you parameterize clients with different requests, queue requests, log them, and support undoable operations. It decouples the object that invokes an operation from the object that knows how to perform it.',
          keyPoints: [
            'Command object encapsulates: the receiver (who does the work), the action (method to call), and the arguments (data needed)',
            'Invoker holds commands and triggers execution without knowing what they do — pure decoupling',
            'Commands are first-class objects: they can be stored, serialized, queued, composed, and replayed',
            'Each command can implement undo() by storing enough state to reverse execute() — this enables undo/redo stacks',
          ],
          realWorld: 'Redux actions are commands: { type: "ADD_TODO", payload: { text: "..." } }. Text editor operations (insert, delete, format) are commands that support undo. Database transactions encapsulate multiple operations as a single reversible unit. Task queues (BullMQ, Celery) serialize commands for deferred execution.',
        },
      },
      {
        id: 'command-variations',
        title: 'Command Variants: Simple, Undoable, Macro & Transactional',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Simple Command',
              description: 'Basic execute()-only command. Encapsulates a single operation with its parameters. No undo support.',
              pros: ['Minimal implementation overhead', 'Easy to serialize and queue', 'Clear single responsibility'],
              cons: ['No undo/redo capability', 'Cannot be reversed if execution fails midway', 'Limited to fire-and-forget patterns'],
              bestFor: 'Task queues, event handlers, simple request routing where undo is not needed',
            },
            {
              name: 'Undoable Command',
              description: 'Command stores state before execute() and implements undo() to restore previous state. Enables undo/redo stacks.',
              pros: ['Full undo/redo support', 'Can compose into undo history', 'Memento of state changes is preserved'],
              cons: ['Must capture and store pre-execution state (memory cost)', 'Complex for commands with side effects (network calls, file I/O)', 'Undo of undo (redo) adds implementation complexity'],
              bestFor: 'Text editors, drawing apps, form wizards, any UI where users expect Ctrl+Z behavior',
            },
            {
              name: 'Macro Command (Composite)',
              description: 'A command that contains a list of sub-commands executed in sequence. Undo reverses all sub-commands in reverse order.',
              pros: ['Batch operations as a single unit', 'Atomic undo — all-or-nothing reversal', 'Reusable command sequences (macros/recordings)'],
              cons: ['Partial failure handling is complex (which sub-commands succeeded?)', 'Ordering dependencies between sub-commands must be managed', 'Memory grows with macro size'],
              bestFor: 'Macro recording (Excel macros), batch operations, multi-step wizards that should undo atomically',
            },
          ],
        },
      },
      {
        id: 'command-queue-patterns',
        title: 'Command Queues, Scheduling & Replay',
        type: 'text',
        content: {
          body: 'Commands become powerful when combined with queues — they enable deferred execution, rate limiting, retry logic, and event sourcing through replay.',
          keyPoints: [
            'Command queue: store commands for later execution — enables rate limiting, priority scheduling, and batch processing',
            'Command log: persist executed commands for audit trail, debugging, and replay (event sourcing is commands all the way down)',
            'Retry with backoff: failed commands can be re-queued with exponential delay without losing the request',
            'Command replay: reconstruct system state by replaying the command log from a known checkpoint — this is the basis of event sourcing',
          ],
          realWorld: 'BullMQ/Celery task queues serialize commands as JSON for worker processing. Git internally stores operations as a command log (reflog). Redux DevTools replays action history to time-travel debug. CQRS systems separate command execution from query reads.',
        },
      },
      {
        id: 'when-not-to-use',
        title: 'When NOT to Use Command',
        type: 'text',
        content: {
          body: 'The Command pattern adds abstraction layers that may not be justified for simple operations:',
          keyPoints: [
            'Simple direct calls: if the operation is a single method call with no need for undo, queuing, or logging — just call the method directly',
            'Stateless operations: commands that cannot be undone (sending an email, charging a credit card) gain little from the pattern beyond queuing',
            'Over-abstraction: wrapping every function in a Command class leads to class explosion and obscures intent — use judiciously',
            'Performance-sensitive code: command object allocation and indirection add overhead inappropriate for hot paths',
            'When callbacks/closures suffice: in JavaScript, a closure (const cmd = () => receiver.action(args)) is often simpler than a full command class',
          ],
          realWorld: 'React event handlers are simple callbacks — wrapping each in a Command class would be absurd over-engineering. Express route handlers execute directly without command objects. Simple CRUD operations rarely need the command pattern unless audit logging is required.',
        },
      },
      {
        id: 'advanced-command-patterns',
        title: 'Advanced: Sagas, Compensating Commands & Distributed Systems',
        type: 'text',
        content: {
          body: 'At Staff level, commands extend into distributed systems as the foundation for sagas, event sourcing, and transactional outbox patterns.',
          keyPoints: [
            'Compensating commands: when undo() cannot simply reverse state (e.g., refund instead of un-charge), implement a separate compensating command that achieves the business reversal',
            'Transactional outbox: persist command to database in the same transaction as the state change — a separate process reads and dispatches to the queue, ensuring at-least-once delivery',
            'Idempotent commands: assign unique IDs to commands — receivers track processed IDs to safely handle duplicate deliveries without double-execution',
            'Command versioning: as commands evolve (new fields, changed semantics), use version tags and up-casting to maintain backward compatibility with stored/queued commands',
          ],
          realWorld: 'Stripe uses idempotency keys (command IDs) to prevent duplicate charges. Event-sourced systems (Axon, EventStore) version their commands/events for backward compatibility. The Saga pattern chains compensating commands for distributed transaction rollback.',
        },
      },
    ],
  },
  visualize: {
    type: 'command-viz',
    description: 'Watch commands flow through invoker to receiver, with undo/redo stack visualization and command queue processing',
    controls: [
      {
        id: 'command-variant',
        type: 'select',
        label: 'Command Type',
        options: ['simple', 'undoable', 'macro-command'],
        defaultValue: 'undoable',
      },
      {
        id: 'queue-size',
        type: 'slider',
        label: 'Queue Depth',
        min: 1,
        max: 10,
        defaultValue: 5,
      },
      {
        id: 'execution-mode',
        type: 'select',
        label: 'Execution Mode',
        options: ['immediate', 'queued', 'batched'],
        defaultValue: 'immediate',
      },
    ],
    scenarios: [
      {
        name: 'Text Editor Undo/Redo',
        description: 'Execute text operations (insert, delete, format) with full undo/redo stack tracking',
        config: { variant: 'undoable', queueSize: 8, mode: 'immediate' },
      },
      {
        name: 'Task Queue Processing',
        description: 'Commands queued for deferred execution with retry on failure',
        config: { variant: 'simple', queueSize: 10, mode: 'queued' },
      },
      {
        name: 'Macro Recording & Playback',
        description: 'Record a sequence of commands as a macro, then replay the entire sequence as one unit',
        config: { variant: 'macro-command', queueSize: 5, mode: 'batched' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'undo-redo-system',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Implement a command-based undo/redo system for a simple drawing application. Support commands: AddShape, MoveShape, DeleteShape, and GroupCommands (macro). Each command must implement execute() and undo(). The CommandHistory class manages the undo/redo stacks. Executing a new command after an undo should discard the redo history (standard behavior).',
        requirements: [
          'ICommand interface with execute(): void and undo(): void methods',
          'AddShapeCommand: adds a shape to the canvas — undo removes it',
          'MoveShapeCommand: moves a shape by (dx, dy) — undo moves it back by (-dx, -dy). Stores original position for safety.',
          'GroupCommand: accepts an array of ICommand, execute() runs all in order, undo() reverses all in reverse order',
          'CommandHistory: push(cmd) executes and pushes to undo stack (clears redo). undo() pops from undo and pushes to redo. redo() pops from redo and pushes to undo. Expose canUndo/canRedo getters.',
        ],
        hints: [
          'Store shapes in a Map<string, Shape> on the canvas — commands reference shapes by ID for stable undo/redo across operations',
          'MoveShapeCommand should store the original position (not just delta) so undo is exact even after floating-point drift',
          'For GroupCommand.undo(), iterate sub-commands in reverse: if execute was [A, B, C], undo should be [C.undo, B.undo, A.undo]',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'collaborative-editor-commands',
        difficulty: 'advanced',
        question: 'Design a command system for a collaborative document editor (like Google Docs). Multiple users edit simultaneously, each producing commands. Requirements: real-time sync across clients, conflict resolution when two users edit the same region, undo that only reverts YOUR operations (not other users\'), and offline support (queue commands locally, sync when reconnected). Address: How do you handle command ordering across clients with different network latencies? What happens when User A undoes an operation that User B\'s subsequent edit depends on? How do you keep the command log from growing unbounded?',
        rubric: [
          { dimension: 'Command design', criteria: 'Operations are fine-grained commands (insert char at position, delete range, format range). Each command carries user ID, timestamp, and vector clock/logical timestamp for ordering.' },
          { dimension: 'Conflict resolution', criteria: 'Operational Transformation (OT) or CRDT approach. Transforms concurrent commands against each other to maintain consistency. Explains the transform function concept.' },
          { dimension: 'Selective undo', criteria: 'Per-user undo stack. Undo transforms the inverse command against all subsequent operations by other users. Handles the case where undone operation has dependents.' },
          { dimension: 'Offline & sync', criteria: 'Local command buffer with optimistic UI. On reconnect, sends buffered commands. Server rebases/transforms against commands received during offline period. Conflict markers for irreconcilable conflicts.' },
          { dimension: 'Scalability', criteria: 'Command log compaction (snapshots at intervals, discard commands before snapshot). Pagination for history. Efficient serialization format. Addresses unbounded growth.' },
        ],
        referenceSolution: `**Architecture:**
- Client: local command executor + command buffer + undo stack per user
- Server: authoritative command log + OT transform engine + snapshot service
- Transport: WebSocket for real-time, HTTP for sync/reconnect

**Command Structure:**
\`\`\`typescript
interface EditCommand {
  id: string;                    // unique command ID
  userId: string;                // who issued it
  type: 'insert' | 'delete' | 'format';
  position: number;              // character offset
  content?: string;              // for insert
  length?: number;               // for delete
  format?: FormatSpec;           // for format
  vectorClock: VectorClock;      // logical ordering
  timestamp: number;             // wall clock (tie-breaking)
}
\`\`\`

**Operational Transformation (OT):**
- Each client maintains a revision number synced with server
- When a client sends a command, it includes the revision it was based on
- Server transforms the command against all commands received since that revision
- Transform function: transform(op1, op2) → [op1', op2'] such that applying op1 then op2' = applying op2 then op1'
- Example: User A inserts at position 5, User B inserts at position 3 → A's position becomes 6 (shifted by B's insert)

**Selective Undo:**
\`\`\`typescript
class UndoManager {
  private perUserStacks: Map<string, EditCommand[]> = new Map();

  undo(userId: string, allOps: EditCommand[]): EditCommand {
    const userOps = this.perUserStacks.get(userId)!;
    const opToUndo = userOps.pop()!;
    // Generate inverse
    let inverse = this.computeInverse(opToUndo);
    // Transform inverse against all operations that happened AFTER opToUndo
    const subsequentOps = allOps.filter(op =>
      op.vectorClock.isAfter(opToUndo.vectorClock)
    );
    for (const op of subsequentOps) {
      inverse = transform(inverse, op)[0];
    }
    return inverse; // Apply this transformed inverse
  }
}
\`\`\`

**Offline Support:**
1. Commands execute locally immediately (optimistic UI)
2. Buffer unsynced commands with incrementing local sequence numbers
3. On reconnect: send buffered commands to server
4. Server transforms buffered commands against any commands received from other clients during offline period
5. Server sends back transformed versions — client replaces optimistic state with authoritative state

**Log Compaction:**
- Periodic snapshots: every N commands, serialize full document state
- Commands before the snapshot can be archived/deleted
- Undo history has a maximum depth (e.g., 100 operations per user)
- Compaction runs asynchronously — does not block real-time editing

**Conflict Handling Edge Cases:**
- User A undoes an insert that User B's cursor is positioned after → B's cursor position is adjusted (transformed)
- Two users delete the same character → second delete becomes a no-op after transformation
- Offline user makes edits in a region that was deleted by online user → conflict marker shown on reconnect with option to re-insert`,
        keyPoints: [
          'Commands in collaborative editing are not just for undo — they are the synchronization primitive between clients and server',
          'Operational Transformation (OT) or CRDTs are required for conflict resolution — naive last-writer-wins destroys user intent',
          'Per-user undo requires transforming the inverse command against all subsequent operations — much harder than single-user undo',
          'Offline support requires optimistic local execution with server reconciliation on reconnect — buffered commands must be rebased',
          'Log compaction via periodic snapshots prevents unbounded growth — critical for long-lived documents with thousands of edits',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Command Pattern - Refactoring Guru', url: 'https://refactoring.guru/design-patterns/command', type: 'article' },
    { title: 'Redux Fundamentals - Actions & Reducers', url: 'https://redux.js.org/tutorials/fundamentals/part-3-state-actions-reducers', type: 'documentation' },
    { title: 'Operational Transformation (OT) Explained', url: 'https://operational-transformation.github.io/', type: 'article' },
    { title: 'Command Pattern in TypeScript - patterns.dev', url: 'https://www.patterns.dev/posts/command-pattern', type: 'article' },
  ],
}
