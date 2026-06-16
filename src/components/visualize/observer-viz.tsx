'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ObserverVizProps {
  observerCount: number
  eventRate: number
  patternType: string
}

interface EventMessage {
  id: number
  type: string
  targetObservers: number[]
  timestamp: number
}

interface Observer {
  id: number
  name: string
  subscribed: boolean
  receivedEvents: number
  lastEvent: string | null
  color: string
}

const OBSERVER_COLORS = [
  'blue', 'purple', 'emerald', 'orange', 'rose', 'cyan', 'amber', 'indigo',
]

const EVENT_TYPES = ['StateChange', 'DataUpdate', 'UserAction', 'Notification', 'Refresh', 'Sync']

function getObserverColor(color: string) {
  const map: Record<string, string> = {
    blue: 'border-blue-500/50 bg-blue-500/10 text-blue-300',
    purple: 'border-purple-500/50 bg-purple-500/10 text-purple-300',
    emerald: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300',
    orange: 'border-orange-500/50 bg-orange-500/10 text-orange-300',
    rose: 'border-rose-500/50 bg-rose-500/10 text-rose-300',
    cyan: 'border-cyan-500/50 bg-cyan-500/10 text-cyan-300',
    amber: 'border-amber-500/50 bg-amber-500/10 text-amber-300',
    indigo: 'border-indigo-500/50 bg-indigo-500/10 text-indigo-300',
  }
  return map[color] || map.blue
}

export function ObserverViz({ observerCount, eventRate, patternType }: ObserverVizProps) {
  const [observers, setObservers] = useState<Observer[]>([])
  const [events, setEvents] = useState<EventMessage[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [totalEventsEmitted, setTotalEventsEmitted] = useState(0)
  const [activeDeliveries, setActiveDeliveries] = useState<Set<string>>(new Set())
  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const eventIdRef = useRef(0)

  // Initialize observers
  useEffect(() => {
    const newObservers: Observer[] = Array.from({ length: observerCount }, (_, i) => ({
      id: i,
      name: `Observer ${i + 1}`,
      subscribed: true,
      receivedEvents: 0,
      lastEvent: null,
      color: OBSERVER_COLORS[i % OBSERVER_COLORS.length],
    }))
    setObservers(newObservers)
    setEvents([])
    setTotalEventsEmitted(0)
    setIsRunning(false)
    setActiveDeliveries(new Set())
  }, [observerCount, patternType])

  const toggleSubscription = useCallback((observerId: number) => {
    setObservers((prev) =>
      prev.map((o) => (o.id === observerId ? { ...o, subscribed: !o.subscribed } : o))
    )
  }, [])

  const observersRef = useRef<Observer[]>([])
  observersRef.current = observers

  const emitEvent = useCallback(() => {
    const eventType = EVENT_TYPES[Math.floor(Math.random() * EVENT_TYPES.length)]
    const eventId = eventIdRef.current++

    const currentObservers = observersRef.current
    const subscribedObs = currentObservers.filter((o) => o.subscribed)
    let targetObservers: number[]

    if (patternType === 'pub-sub-broker') {
      const topicSubscribers = subscribedObs.filter(() => Math.random() > 0.3)
      targetObservers = topicSubscribers.length > 0
        ? topicSubscribers.map((o) => o.id)
        : subscribedObs.length > 0 ? [subscribedObs[0].id] : []
    } else if (patternType === 'event-bus') {
      targetObservers = subscribedObs.map((o) => o.id)
    } else {
      targetObservers = subscribedObs.map((o) => o.id)
    }

    const newEvent: EventMessage = {
      id: eventId,
      type: eventType,
      targetObservers,
      timestamp: Date.now(),
    }

    setEvents((prev) => [...prev.slice(-15), newEvent])
    setTotalEventsEmitted((prev) => prev + 1)

    // Animate deliveries
    targetObservers.forEach((obsId, delay) => {
      const key = `${eventId}-${obsId}`
      setTimeout(() => {
        setActiveDeliveries((prev) => new Set([...prev, key]))
        setTimeout(() => {
          setActiveDeliveries((prev) => {
            const next = new Set(prev)
            next.delete(key)
            return next
          })
        }, 400)
      }, delay * 80)
    })

    // Update observer received counts
    setObservers((prev) =>
      prev.map((o) =>
        targetObservers.includes(o.id)
          ? { ...o, receivedEvents: o.receivedEvents + 1, lastEvent: eventType }
          : o
      )
    )
  }, [patternType])

  const handleStart = useCallback(() => {
    if (isRunning) {
      setIsRunning(false)
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    setIsRunning(true)
    const ms = Math.max(50, 1000 / eventRate)
    intervalRef.current = setInterval(emitEvent, ms)
  }, [isRunning, eventRate, emitEvent])

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  useEffect(() => {
    if (isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      const ms = Math.max(50, 1000 / eventRate)
      intervalRef.current = setInterval(emitEvent, ms)
    }
  }, [eventRate, isRunning, emitEvent])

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
          {isRunning ? 'Stop Publishing' : 'Start Publishing'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-indigo-500/10 px-2 py-1 text-indigo-400">
            {patternType.replace(/-/g, ' ')}
          </span>
          <span className="rounded-full bg-orange-500/10 px-2 py-1 text-orange-400">
            {eventRate} evt/s
          </span>
          <span className="rounded-full bg-cyan-500/10 px-2 py-1 text-cyan-400">
            Emitted: {totalEventsEmitted}
          </span>
        </div>
      </div>

      {/* Main Visualization */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {patternType === 'direct-observer' && 'Direct Observer — Subject notifies all registered observers'}
            {patternType === 'pub-sub-broker' && 'Pub/Sub Broker — Events routed by topic to matching subscribers'}
            {patternType === 'event-bus' && 'Event Bus — Global bus broadcasts to all listeners'}
          </span>
        </div>

        <div className="flex gap-6 items-start">
          {/* Subject / Publisher */}
          <div className="flex flex-col items-center gap-2">
            <motion.div
              className="w-24 h-24 rounded-lg border-2 border-primary/40 bg-primary/5 flex flex-col items-center justify-center"
              animate={isRunning ? { borderColor: ['hsl(var(--primary) / 0.4)', 'hsl(var(--primary))', 'hsl(var(--primary) / 0.4)'] } : {}}
              transition={{ duration: 1, repeat: isRunning ? Infinity : 0 }}
            >
              <span className="text-lg">📡</span>
              <span className="text-[10px] font-medium text-primary mt-1">Publisher</span>
              <span className="text-[9px] text-muted-foreground">(Subject)</span>
            </motion.div>
            {isRunning && (
              <motion.div
                className="text-[10px] text-primary font-medium"
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                Emitting...
              </motion.div>
            )}
          </div>

          {/* Broker (for pub-sub) */}
          {patternType === 'pub-sub-broker' && (
            <div className="flex flex-col items-center gap-2 mx-4">
              <motion.div
                className="w-20 h-20 rounded-lg border-2 border-yellow-500/40 bg-yellow-500/5 flex flex-col items-center justify-center"
                animate={isRunning ? { scale: [1, 1.03, 1] } : {}}
                transition={{ duration: 0.8, repeat: isRunning ? Infinity : 0 }}
              >
                <span className="text-lg">🔀</span>
                <span className="text-[10px] font-medium text-yellow-400 mt-1">Broker</span>
              </motion.div>
              <span className="text-[9px] text-muted-foreground">Routes by topic</span>
            </div>
          )}

          {/* Connection Lines / Event Flow */}
          <div className="flex-1 flex flex-col items-center justify-center min-h-[100px] relative">
            <AnimatePresence>
              {events.slice(-5).map((evt, idx) => (
                <motion.div
                  key={`evt-${evt.id}-${evt.timestamp}`}
                  className="absolute text-[9px] rounded-full bg-primary/20 border border-primary/40 px-2 py-0.5 text-primary"
                  initial={{ x: -40, opacity: 0, scale: 0.8 }}
                  animate={{ x: 40, opacity: 1, scale: 1 }}
                  exit={{ x: 120, opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.6 }}
                  style={{ top: `${idx * 20}px` }}
                >
                  {evt.type}
                </motion.div>
              ))}
            </AnimatePresence>
            <div className="text-[9px] text-muted-foreground mt-auto">
              Event Flow →
            </div>
          </div>

          {/* Observers / Subscribers */}
          <div className="grid grid-cols-2 gap-2">
            {observers.map((obs) => {
              const isReceiving = Array.from(activeDeliveries).some((k) => k.endsWith(`-${obs.id}`))
              return (
                <motion.div
                  key={obs.id}
                  className={`relative rounded-lg border p-2 cursor-pointer transition-all ${getObserverColor(obs.color)} ${
                    !obs.subscribed ? 'opacity-30 border-dashed' : ''
                  }`}
                  onClick={() => toggleSubscription(obs.id)}
                  animate={isReceiving ? { scale: [1, 1.08, 1] } : {}}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs">{obs.subscribed ? '👁️' : '🚫'}</span>
                    <span className="text-[10px] font-medium">{obs.name}</span>
                  </div>
                  <div className="text-[9px] text-muted-foreground mt-1">
                    Received: {obs.receivedEvents}
                  </div>
                  {obs.lastEvent && obs.subscribed && (
                    <div className="text-[8px] text-foreground/60 mt-0.5 truncate">
                      Last: {obs.lastEvent}
                    </div>
                  )}
                  {isReceiving && (
                    <motion.div
                      className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-green-400"
                      animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                      transition={{ duration: 0.3 }}
                    />
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Event Log */}
        <div className="mt-4 pt-3 border-t border-border/30">
          <div className="text-xs font-medium text-muted-foreground mb-2">Recent Events</div>
          <div className="space-y-1 max-h-[80px] overflow-y-auto">
            {events.slice(-6).reverse().map((evt) => (
              <div key={evt.id} className="flex items-center gap-2 text-[10px]">
                <span className="text-muted-foreground/50">#{evt.id}</span>
                <span className="font-mono text-primary">{evt.type}</span>
                <span className="text-muted-foreground">→</span>
                <span className="text-foreground/70">
                  {evt.targetObservers.length} observer{evt.targetObservers.length !== 1 ? 's' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 text-[10px] text-muted-foreground/60 italic">
          Click an observer to subscribe/unsubscribe dynamically
        </div>
      </div>

      {/* Explanation Panel */}
      <ObserverExplanation
        patternType={patternType}
        observerCount={observerCount}
        eventRate={eventRate}
        totalEventsEmitted={totalEventsEmitted}
        observers={observers}
        isRunning={isRunning}
      />
    </div>
  )
}

function ObserverExplanation({
  patternType,
  observerCount,
  eventRate,
  totalEventsEmitted,
  observers,
  isRunning,
}: {
  patternType: string
  observerCount: number
  eventRate: number
  totalEventsEmitted: number
  observers: Observer[]
  isRunning: boolean
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'direct-observer': {
      title: 'Direct Observer Pattern',
      how: 'The Subject maintains a list of Observer references. When state changes, it iterates through registered observers and calls their update() method directly. Observers register/unregister themselves at runtime. Notification is synchronous — the subject blocks until all observers are updated.',
      observation: 'Watch how ALL subscribed observers receive every event simultaneously. Click an observer to unsubscribe — it immediately stops receiving events while others continue. The subject does not know or care what observers do with the notification.',
      tradeoff: 'Simple to implement and reason about. Synchronous notification means guaranteed delivery order. But: subject holds direct references (memory leak risk if observers are not deregistered), cannot cross process boundaries, and a slow observer blocks all subsequent notifications.',
      realWorld: 'DOM addEventListener, React useState + useEffect re-renders, Node.js EventEmitter (emitter.on/emit). The foundation of all event-driven UI programming.',
    },
    'pub-sub-broker': {
      title: 'Publish/Subscribe with Message Broker',
      how: 'A broker mediates between publishers and subscribers. Publishers emit events to named topics/channels without knowing who listens. Subscribers register interest in specific topics. The broker routes events to matching subscribers. Neither side holds a reference to the other.',
      observation: 'Notice how not all subscribers receive every event — the broker filters by topic. This is selective delivery based on declared interests. The publisher has zero knowledge of subscriber count or identity.',
      tradeoff: 'Full decoupling — publisher and subscriber can be in different processes, services, or even data centers. Supports filtering, routing, and transformation. But: harder to debug (where did my event go?), no guaranteed ordering without extra work, and the broker is a potential single point of failure.',
      realWorld: 'Kafka topics, RabbitMQ exchanges, Redis Pub/Sub, AWS SNS/SQS. The backbone of microservices communication and event-driven architecture.',
    },
    'event-bus': {
      title: 'Event Bus (In-Process Broker)',
      how: 'A singleton event bus within the application acts as a central communication channel. Components emit named events to the bus and listen for events by name. The bus stores listener references and dispatches events to all registered handlers for that event name.',
      observation: 'All listeners on the bus receive events (similar to direct observer), but through an intermediary. Components do not reference each other — they only reference the bus. This enables decoupled communication within a single application.',
      tradeoff: 'Decouples components without the complexity of a distributed broker. Good for plugin architectures and legacy code migration. But: global state (hard to trace event flow), memory leaks from forgotten listeners, and can become an anti-pattern in large apps (invisible dependencies, spaghetti event chains).',
      realWorld: 'Vue.js EventBus (deprecated in Vue 3 in favor of provide/inject), mitt library, Legacy Angular $broadcast/$emit. Common in Electron apps for main/renderer communication.',
    },
  }

  const info = explanations[patternType] || explanations['direct-observer']
  const subscribedCount = observers.filter((o) => o.subscribed).length
  const totalReceived = observers.reduce((sum, o) => sum + o.receivedEvents, 0)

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
      {(isRunning || totalEventsEmitted > 0) && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Active subscribers: <span className="font-semibold text-foreground">{subscribedCount}/{observerCount}</span>
              {' '} | Events emitted: <span className="font-semibold text-foreground">{totalEventsEmitted}</span>
              {' '} | Total deliveries: <span className="font-semibold text-foreground">{totalReceived}</span>
            </p>
            <p>
              Event rate = {eventRate}/s: {eventRate <= 5 ? 'Low frequency — easy for observers to keep up. Typical for user-triggered events.' : eventRate <= 12 ? 'Moderate rate — observers should process quickly or risk backpressure.' : 'High frequency — in production, consider throttling/debouncing to prevent observer overload. RxJS operators like throttleTime help.'}
            </p>
            {subscribedCount < observerCount && (
              <p className="text-yellow-400">
                {observerCount - subscribedCount} observer(s) unsubscribed — they are missing events. In production, ensure unsubscribe happens in cleanup (useEffect return, componentWillUnmount) to prevent memory leaks.
              </p>
            )}
            {patternType === 'direct-observer' && (
              <p className="text-blue-400">
                Direct observer is synchronous — if one observer throws, subsequent observers may not be notified. Consider wrapping notify() in try/catch per observer, or switch to async dispatch.
              </p>
            )}
            {patternType === 'pub-sub-broker' && (
              <p className="text-purple-400">
                Broker adds latency but enables cross-service communication. In production, consider dead letter queues for failed deliveries and message deduplication for at-least-once delivery.
              </p>
            )}
            {patternType === 'event-bus' && (
              <p className="text-amber-400">
                Event buses hide dependencies — you cannot tell from a component&apos;s interface what events it emits or listens to. Document events as part of the component contract, or consider TypeScript-safe alternatives like mitt with typed event maps.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
