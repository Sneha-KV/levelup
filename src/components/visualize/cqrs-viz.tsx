'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface CqrsVizProps {
  architecture: string
  commandRate: number
  showConsistencyLag: boolean
}

interface DomainEvent {
  id: number
  type: string
  aggregate: string
  timestamp: number
  data: string
}

interface Projection {
  name: string
  icon: string
  eventsProcessed: number
  lagMs: number
  lastUpdated: number | null
  color: string
}

interface Command {
  id: number
  type: string
  status: 'pending' | 'validating' | 'persisted' | 'projected' | 'complete'
  createdAt: number
}

const EVENT_TYPES = [
  { type: 'OrderPlaced', aggregate: 'Order', data: 'orderId: ORD-001' },
  { type: 'PaymentReceived', aggregate: 'Payment', data: 'amount: $99.99' },
  { type: 'ItemAdded', aggregate: 'Order', data: 'item: Widget x2' },
  { type: 'OrderShipped', aggregate: 'Shipment', data: 'tracking: TRK-123' },
  { type: 'DiscountApplied', aggregate: 'Order', data: 'discount: 15%' },
  { type: 'InventoryReserved', aggregate: 'Inventory', data: 'sku: WDG-001' },
]

const INITIAL_PROJECTIONS: Projection[] = [
  { name: 'Order Detail View', icon: '📋', eventsProcessed: 0, lagMs: 0, lastUpdated: null, color: 'blue' },
  { name: 'Search Index', icon: '🔍', eventsProcessed: 0, lagMs: 0, lastUpdated: null, color: 'purple' },
  { name: 'Analytics Dashboard', icon: '📊', eventsProcessed: 0, lagMs: 0, lastUpdated: null, color: 'emerald' },
  { name: 'Revenue Report', icon: '💰', eventsProcessed: 0, lagMs: 0, lastUpdated: null, color: 'amber' },
]

function getProjectionColor(color: string) {
  const map: Record<string, string> = {
    blue: 'border-blue-500/40 bg-blue-500/10 text-blue-300',
    purple: 'border-purple-500/40 bg-purple-500/10 text-purple-300',
    emerald: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    amber: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  }
  return map[color] || map.blue
}

export function CqrsViz({ architecture, commandRate, showConsistencyLag }: CqrsVizProps) {
  const [events, setEvents] = useState<DomainEvent[]>([])
  const [projections, setProjections] = useState<Projection[]>(INITIAL_PROJECTIONS)
  const [commands, setCommands] = useState<Command[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [totalCommands, setTotalCommands] = useState(0)
  const [eventStoreSize, setEventStoreSize] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const eventIdRef = useRef(0)

  useEffect(() => {
    setEvents([])
    setProjections(INITIAL_PROJECTIONS)
    setCommands([])
    setIsRunning(false)
    setTotalCommands(0)
    setEventStoreSize(0)
  }, [architecture, commandRate, showConsistencyLag])

  const processCommand = useCallback(() => {
    const commandId = eventIdRef.current++
    const eventDef = EVENT_TYPES[commandId % EVENT_TYPES.length]

    if (architecture === 'traditional-crud') {
      // CRUD: single model, write + read from same place
      const cmd: Command = { id: commandId, type: eventDef.type.replace('ed', '').replace('Placed', 'Place'), status: 'pending', createdAt: Date.now() }
      setCommands((prev) => [...prev.slice(-8), cmd])
      setTotalCommands((prev) => prev + 1)

      setTimeout(() => {
        setCommands((prev) => prev.map((c) => c.id === commandId ? { ...c, status: 'complete' } : c))
        setProjections((prev) => prev.map((p) => ({ ...p, eventsProcessed: p.eventsProcessed + 1, lagMs: 0, lastUpdated: Date.now() })))
      }, 300)
    } else {
      // CQRS / CQRS+ES: command → event → projection
      const cmd: Command = { id: commandId, type: `${eventDef.type.replace(/ed$|Placed$/, '')}Command`, status: 'pending', createdAt: Date.now() }
      setCommands((prev) => [...prev.slice(-8), cmd])
      setTotalCommands((prev) => prev + 1)

      // Step 1: Validate command
      setTimeout(() => {
        setCommands((prev) => prev.map((c) => c.id === commandId ? { ...c, status: 'validating' } : c))
      }, 200)

      // Step 2: Persist event
      setTimeout(() => {
        setCommands((prev) => prev.map((c) => c.id === commandId ? { ...c, status: 'persisted' } : c))

        if (architecture === 'cqrs-event-sourcing') {
          const event: DomainEvent = {
            id: commandId,
            type: eventDef.type,
            aggregate: eventDef.aggregate,
            timestamp: Date.now(),
            data: eventDef.data,
          }
          setEvents((prev) => [...prev.slice(-12), event])
          setEventStoreSize((prev) => prev + 1)
        }
      }, 500)

      // Step 3: Update projections (with lag)
      const baseLag = showConsistencyLag ? 300 + Math.random() * 700 : 100
      projections.forEach((projection, i) => {
        const projectionLag = baseLag + i * (showConsistencyLag ? 200 : 50)
        setTimeout(() => {
          setProjections((prev) =>
            prev.map((p, idx) =>
              idx === i
                ? { ...p, eventsProcessed: p.eventsProcessed + 1, lagMs: Math.round(projectionLag), lastUpdated: Date.now() }
                : p
            )
          )
        }, 500 + projectionLag)
      })

      // Step 4: Mark command as fully projected
      setTimeout(() => {
        setCommands((prev) => prev.map((c) => c.id === commandId ? { ...c, status: 'complete' } : c))
      }, 500 + baseLag + projections.length * 200)
    }
  }, [architecture, showConsistencyLag, projections])

  const handleStart = useCallback(() => {
    if (isRunning) {
      setIsRunning(false)
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    setIsRunning(true)
    const ms = Math.max(100, 1000 / commandRate)
    intervalRef.current = setInterval(processCommand, ms)
  }, [isRunning, commandRate, processCommand])

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  useEffect(() => {
    if (isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      const ms = Math.max(100, 1000 / commandRate)
      intervalRef.current = setInterval(processCommand, ms)
    }
  }, [commandRate, isRunning, processCommand])

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleStart}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            isRunning
              ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
          }`}
        >
          {isRunning ? 'Stop' : 'Start Commands'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-indigo-500/10 px-2 py-1 text-indigo-400">
            {architecture.replace(/-/g, ' ')}
          </span>
          <span className="rounded-full bg-orange-500/10 px-2 py-1 text-orange-400">
            {commandRate} cmd/s
          </span>
          <span className="rounded-full bg-cyan-500/10 px-2 py-1 text-cyan-400">
            Events: {eventStoreSize}
          </span>
        </div>
      </div>

      {/* Main Visualization */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {architecture === 'traditional-crud' && 'Traditional CRUD — Single model for reads and writes'}
            {architecture === 'cqrs-only' && 'CQRS — Separate read/write models, same database'}
            {architecture === 'cqrs-event-sourcing' && 'CQRS + Event Sourcing — Events are the source of truth'}
          </span>
        </div>

        {architecture === 'traditional-crud' ? (
          /* CRUD Layout */
          <div className="flex items-center justify-center gap-8">
            <div className="text-center">
              <div className="rounded-lg border border-orange-500/40 bg-orange-500/10 p-3 w-28">
                <span className="text-lg">📝</span>
                <div className="text-[10px] font-medium text-orange-300 mt-1">Write</div>
              </div>
            </div>
            <div className="text-muted-foreground/30 text-xl">↔</div>
            <motion.div
              className="rounded-lg border-2 border-primary/40 bg-primary/5 p-4 w-32"
              animate={isRunning ? { borderColor: ['hsl(var(--primary) / 0.4)', 'hsl(var(--primary))', 'hsl(var(--primary) / 0.4)'] } : {}}
              transition={{ duration: 1.5, repeat: isRunning ? Infinity : 0 }}
            >
              <span className="text-lg">🗄️</span>
              <div className="text-[10px] font-medium text-primary mt-1">Single DB</div>
              <div className="text-[8px] text-muted-foreground">Same model for R/W</div>
            </motion.div>
            <div className="text-muted-foreground/30 text-xl">↔</div>
            <div className="text-center">
              <div className="rounded-lg border border-blue-500/40 bg-blue-500/10 p-3 w-28">
                <span className="text-lg">👁️</span>
                <div className="text-[10px] font-medium text-blue-300 mt-1">Read</div>
              </div>
            </div>
          </div>
        ) : (
          /* CQRS Layout */
          <div className="space-y-4">
            {/* Command Side */}
            <div className="flex items-start gap-4">
              {/* Commands */}
              <div className="w-36">
                <div className="text-[10px] font-medium text-orange-400 mb-1.5">COMMAND SIDE (Write)</div>
                <div className="space-y-1 max-h-[120px] overflow-y-auto">
                  {commands.slice(-5).map((cmd) => (
                    <motion.div
                      key={cmd.id}
                      className={`rounded border px-2 py-1 text-[9px] ${
                        cmd.status === 'complete' ? 'border-green-500/30 bg-green-500/5 text-green-300' :
                        cmd.status === 'validating' ? 'border-amber-500/30 bg-amber-500/5 text-amber-300' :
                        cmd.status === 'persisted' ? 'border-blue-500/30 bg-blue-500/5 text-blue-300' :
                        'border-border/30 text-muted-foreground'
                      }`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      <div className="font-mono truncate">{cmd.type}</div>
                      <div className="text-[8px] text-muted-foreground">{cmd.status}</div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Arrow to Event Store */}
              <div className="flex flex-col items-center justify-center pt-8">
                <motion.div
                  className="text-muted-foreground/40"
                  animate={isRunning ? { x: [0, 5, 0] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  →
                </motion.div>
                <div className="text-[7px] text-muted-foreground mt-0.5">validate</div>
              </div>

              {/* Event Store (for ES) or Write DB */}
              <motion.div
                className={`rounded-lg border-2 p-3 w-40 ${
                  architecture === 'cqrs-event-sourcing'
                    ? 'border-purple-500/40 bg-purple-500/5'
                    : 'border-primary/40 bg-primary/5'
                }`}
                animate={isRunning ? { scale: [1, 1.01, 1] } : {}}
                transition={{ duration: 2, repeat: isRunning ? Infinity : 0 }}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">{architecture === 'cqrs-event-sourcing' ? '📜' : '🗄️'}</span>
                  <span className="text-[10px] font-medium text-primary">
                    {architecture === 'cqrs-event-sourcing' ? 'Event Store' : 'Write DB'}
                  </span>
                </div>
                {architecture === 'cqrs-event-sourcing' && (
                  <div className="mt-2 space-y-0.5 max-h-[80px] overflow-y-auto">
                    {events.slice(-4).map((evt) => (
                      <div key={evt.id} className="text-[8px] font-mono text-purple-300/70 truncate">
                        #{evt.id} {evt.type}
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-1 text-[8px] text-muted-foreground">
                  {architecture === 'cqrs-event-sourcing' ? `${eventStoreSize} events (append-only)` : `${totalCommands} writes`}
                </div>
              </motion.div>

              {/* Arrow to Projections */}
              <div className="flex flex-col items-center justify-center pt-8">
                <motion.div
                  className="text-muted-foreground/40"
                  animate={isRunning ? { x: [0, 5, 0] } : {}}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  →
                </motion.div>
                <div className="text-[7px] text-muted-foreground mt-0.5">project</div>
                {showConsistencyLag && (
                  <div className="text-[7px] text-amber-400 mt-0.5">eventual</div>
                )}
              </div>

              {/* Projections / Read Side */}
              <div className="flex-1">
                <div className="text-[10px] font-medium text-blue-400 mb-1.5">QUERY SIDE (Read)</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {projections.map((proj) => (
                    <motion.div
                      key={proj.name}
                      className={`rounded border p-2 ${getProjectionColor(proj.color)}`}
                      animate={proj.lastUpdated && Date.now() - proj.lastUpdated < 1000 ? { scale: [1, 1.03, 1] } : {}}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="flex items-center gap-1">
                        <span className="text-[10px]">{proj.icon}</span>
                        <span className="text-[9px] font-medium truncate">{proj.name}</span>
                      </div>
                      <div className="mt-1 text-[8px] text-muted-foreground">
                        Processed: {proj.eventsProcessed}
                      </div>
                      {showConsistencyLag && proj.lagMs > 0 && (
                        <div className={`text-[8px] mt-0.5 ${proj.lagMs > 500 ? 'text-amber-400' : 'text-green-400'}`}>
                          Lag: {proj.lagMs}ms
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Consistency Lag Visualization */}
            {showConsistencyLag && architecture !== 'traditional-crud' && (
              <div className="pt-3 border-t border-border/30">
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                  <span className="font-medium">Consistency:</span>
                  <div className="flex-1 h-2 rounded-full bg-muted/30 overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-green-500 via-amber-500 to-red-500 rounded-full"
                      animate={{ width: isRunning ? ['40%', '70%', '40%'] : '30%' }}
                      transition={{ duration: 3, repeat: isRunning ? Infinity : 0 }}
                    />
                  </div>
                  <span className="text-amber-400">Eventual</span>
                </div>
                <div className="text-[9px] text-muted-foreground/60 mt-1">
                  Write confirmed immediately. Read models catch up asynchronously (100-1000ms typical).
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Explanation Panel */}
      <CqrsExplanation
        architecture={architecture}
        commandRate={commandRate}
        showConsistencyLag={showConsistencyLag}
        totalCommands={totalCommands}
        eventStoreSize={eventStoreSize}
        projections={projections}
        isRunning={isRunning}
      />
    </div>
  )
}

function CqrsExplanation({
  architecture,
  commandRate,
  showConsistencyLag,
  totalCommands,
  eventStoreSize,
  projections,
  isRunning,
}: {
  architecture: string
  commandRate: number
  showConsistencyLag: boolean
  totalCommands: number
  eventStoreSize: number
  projections: Projection[]
  isRunning: boolean
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'traditional-crud': {
      title: 'Traditional CRUD (Single Model)',
      how: 'One database, one schema, one model for both reads and writes. A POST request validates data, writes to the database, and the same database serves GET requests. The model is normalized (3NF) to avoid write anomalies, which makes reads slower (JOIN-heavy queries). Strong consistency: reads always see the latest writes.',
      observation: 'Notice: writes and reads compete for the same database resources. A heavy analytical query can slow down writes (table locks). Read optimization (indexes, denormalization) conflicts with write optimization (normalization, minimal indexes). This tension is what CQRS resolves by separation.',
      tradeoff: 'Maximum simplicity: one model, one database, strong consistency, easy to reason about. Perfect for simple domains. But: cannot independently scale reads vs writes, read/write optimization conflicts, no history (UPDATE destroys previous state), and complex queries require expensive JOINs on normalized data.',
      realWorld: 'Most CRUD APIs start here: Express + PostgreSQL, Rails + ActiveRecord, Django ORM. This is appropriate for 80% of applications — only adopt CQRS when you hit specific scaling or auditability pain points.',
    },
    'cqrs-only': {
      title: 'CQRS (Command Query Separation)',
      how: 'Commands (writes) and Queries (reads) use separate models. The write model enforces business rules and persists to the primary database. The read model is a denormalized, pre-computed view optimized for specific query patterns. A synchronization mechanism (CDC, events, or background jobs) keeps the read model updated.',
      observation: 'Watch the write side and read side operate independently. Commands are validated and persisted quickly. Projections (read models) catch up asynchronously. There is a LAG between a successful write and when the read model reflects it — this is eventual consistency.',
      tradeoff: 'Independent scaling (10x more read replicas without touching write path). Read models optimized per use case (search index, reporting, API). But: eventual consistency complicates UX (user writes, then reads stale data), synchronization logic adds complexity, and you maintain two models instead of one.',
      realWorld: 'Most large-scale systems are implicitly CQRS: read replicas (PostgreSQL streaming replication), Elasticsearch alongside SQL (for search), Redis caches alongside primary DB. The pattern just formalizes what naturally emerges at scale.',
    },
    'cqrs-event-sourcing': {
      title: 'CQRS + Event Sourcing (Full Pattern)',
      how: 'Commands produce domain events that are persisted in an append-only event store. Events are immutable facts: "OrderPlaced", "PaymentReceived". Current state is derived by replaying events. Projections consume events and build materialized views (read models). Multiple projections can be built from the same event stream for different query needs.',
      observation: 'Watch events accumulate in the event store (append-only — never modified). Each projection processes events at its own pace (different lag values). The event store IS the source of truth — projections are disposable (rebuild from events anytime). Commands produce events; queries read projections.',
      tradeoff: 'Complete audit trail (every state change recorded forever). Temporal queries (state at any past timestamp). Rebuild/add projections retroactively. But: highest complexity (event schema versioning, snapshot management, eventual consistency everywhere), steep learning curve, and event store can grow unbounded without compaction.',
      realWorld: 'Banking/finance (ledger IS an event log), collaborative editing (Google Docs — operations are events), e-commerce order lifecycle (EventStoreDB), gaming (player action log). Used when the history IS the product or auditability is legally required.',
    },
  }

  const info = explanations[architecture] || explanations['traditional-crud']
  const avgLag = projections.length > 0
    ? Math.round(projections.reduce((sum, p) => sum + p.lagMs, 0) / projections.length)
    : 0

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-primary" />
        <h4 className="font-semibold">{info.title}</h4>
      </div>

      <div className="space-y-3 text-sm">
        <div>
          <p className="font-medium text-muted-foreground">How it works</p>
          <p className="mt-1 text-foreground/80">{info.how}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">What to observe</p>
          <p className="mt-1 text-foreground/80">{info.observation}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">Trade-off</p>
          <p className="mt-1 text-foreground/80">{info.tradeoff}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">Real-world usage</p>
          <p className="mt-1 text-foreground/80">{info.realWorld}</p>
        </div>
      </div>

      {/* Live Insights */}
      {(isRunning || totalCommands > 0) && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Commands processed: <span className="font-semibold text-foreground">{totalCommands}</span>
              {architecture === 'cqrs-event-sourcing' && <> | Event store size: <span className="font-semibold text-purple-400">{eventStoreSize} events</span></>}
              {showConsistencyLag && avgLag > 0 && <> | Avg projection lag: <span className={`font-semibold ${avgLag > 500 ? 'text-amber-400' : 'text-green-400'}`}>{avgLag}ms</span></>}
            </p>
            <p>
              Command rate = {commandRate}/s: {commandRate <= 5 ? 'Low throughput — projections easily keep up. Consistency lag is minimal.' : commandRate <= 12 ? 'Moderate throughput — projections may lag slightly. In production, monitor projection consumer lag metrics.' : 'High throughput — projections will fall behind. Consider parallel projection workers, batching, or increasing consumer capacity.'}
            </p>
            {showConsistencyLag && architecture !== 'traditional-crud' && (
              <p className="text-amber-400">
                Eventual consistency is visible: writes succeed immediately but reads may show stale data for {avgLag || '100-1000'}ms. UX strategies: optimistic updates (show expected result immediately), polling, or WebSocket notifications when projection catches up.
              </p>
            )}
            {architecture === 'cqrs-event-sourcing' && (
              <p className="text-purple-400">
                Event store grows indefinitely ({eventStoreSize} events so far). In production, implement snapshots every N events to avoid replaying the full history on load. Also consider event archival for streams older than retention period.
              </p>
            )}
            {architecture === 'traditional-crud' && (
              <p className="text-blue-400">
                CRUD is strongly consistent — no lag between writes and reads. This is simpler but creates scaling limitations: heavy reads compete with writes for database resources. Most apps start here and evolve to CQRS only when they hit measurable pain.
              </p>
            )}
            <p className="text-indigo-400">
              Interview key point: CQRS is about separating concerns, not about complexity for its own sake. Ask &quot;what problem does this solve for us?&quot; before adopting. If your read/write patterns are similar and you do not need audit trails, CRUD is the right choice.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
