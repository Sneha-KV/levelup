'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Message {
  id: number
  phase: 'produced' | 'queued' | 'delivering' | 'delivered' | 'failed' | 'dlq'
  targetConsumer: number
  retries: number
  group?: number
}

interface Consumer {
  id: number
  group: number
  processing: number
  totalProcessed: number
  healthy: boolean
}

interface MessageQueueVizProps {
  messagingModel: string
  deliverySemantic: string
  consumerCount: number
  failureRate: number
}

export function MessageQueueViz({ messagingModel, deliverySemantic, consumerCount, failureRate }: MessageQueueVizProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [consumers, setConsumers] = useState<Consumer[]>([])
  const [queue, setQueue] = useState<Message[]>([])
  const [dlq, setDlq] = useState<Message[]>([])
  const [stats, setStats] = useState({ produced: 0, delivered: 0, failed: 0, duplicates: 0, dlqCount: 0 })
  const [backpressure, setBackpressure] = useState(false)
  const nextMsgId = useRef(0)
  const roundRobinIdx = useRef(0)

  useEffect(() => {
    const groups = messagingModel === 'consumer-groups' ? 2 : 1
    const perGroup = Math.ceil(consumerCount / groups)
    const newConsumers: Consumer[] = Array.from({ length: consumerCount }, (_, i) => ({
      id: i,
      group: Math.floor(i / perGroup),
      processing: 0,
      totalProcessed: 0,
      healthy: true,
    }))
    setConsumers(newConsumers)
    setMessages([])
    setQueue([])
    setDlq([])
    setStats({ produced: 0, delivered: 0, failed: 0, duplicates: 0, dlqCount: 0 })
    setBackpressure(false)
    roundRobinIdx.current = 0
  }, [consumerCount, messagingModel])

  const pickConsumer = useCallback((currentConsumers: Consumer[], group?: number): number => {
    const eligible = currentConsumers.filter(c => c.healthy && (group === undefined || c.group === group))
    if (eligible.length === 0) return -1
    const idx = roundRobinIdx.current % eligible.length
    roundRobinIdx.current++
    return eligible[idx].id
  }, [])

  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      // Check backpressure
      if (queue.length > 15) {
        setBackpressure(true)
        return
      }
      setBackpressure(false)

      const msgId = nextMsgId.current++
      const newMsg: Message = { id: msgId, phase: 'queued', targetConsumer: -1, retries: 0 }

      setStats(s => ({ ...s, produced: s.produced + 1 }))

      // Route message based on model
      if (messagingModel === 'pub-sub') {
        // Deliver to all consumers
        const groups = new Set(consumers.map(c => c.group))
        groups.forEach(group => {
          const target = pickConsumer(consumers, group)
          if (target >= 0) {
            deliverMessage({ ...newMsg, id: nextMsgId.current++, targetConsumer: target, group })
          }
        })
      } else if (messagingModel === 'consumer-groups') {
        // Each group gets a copy, within group: point-to-point
        const groups = new Set(consumers.map(c => c.group))
        groups.forEach(group => {
          const target = pickConsumer(consumers, group)
          if (target >= 0) {
            deliverMessage({ ...newMsg, id: nextMsgId.current++, targetConsumer: target, group })
          }
        })
      } else {
        // Point-to-point: one consumer
        const target = pickConsumer(consumers)
        if (target >= 0) {
          deliverMessage({ ...newMsg, targetConsumer: target })
        } else {
          setQueue(q => [...q.slice(-20), newMsg])
        }
      }
    }, 600)

    return () => clearInterval(interval)
  }, [isRunning, messagingModel, consumers, queue.length, pickConsumer])

  const deliverMessage = useCallback((msg: Message) => {
    setMessages(prev => [...prev.slice(-25), { ...msg, phase: 'delivering' }])

    setTimeout(() => {
      const fails = Math.random() * 100 < failureRate

      if (fails) {
        if (deliverySemantic === 'at-most-once') {
          // Drop it
          setMessages(prev => prev.filter(m => m.id !== msg.id))
          setStats(s => ({ ...s, failed: s.failed + 1 }))
        } else {
          // Retry logic
          const retries = msg.retries + 1
          if (retries >= 3) {
            // Send to DLQ
            setMessages(prev => prev.filter(m => m.id !== msg.id))
            setDlq(d => [...d.slice(-10), { ...msg, phase: 'dlq', retries }])
            setStats(s => ({ ...s, failed: s.failed + 1, dlqCount: s.dlqCount + 1 }))
          } else {
            // Retry
            setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, phase: 'queued', retries } : m))
            if (deliverySemantic === 'at-least-once') {
              setStats(s => ({ ...s, duplicates: s.duplicates + 1 }))
            }
            setTimeout(() => {
              deliverMessage({ ...msg, retries })
            }, 400)
          }
        }
      } else {
        // Success
        setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, phase: 'delivered' } : m))
        setConsumers(prev => prev.map(c => c.id === msg.targetConsumer ? { ...c, totalProcessed: c.totalProcessed + 1 } : c))
        setStats(s => ({ ...s, delivered: s.delivered + 1 }))
        setTimeout(() => {
          setMessages(prev => prev.filter(m => m.id !== msg.id))
        }, 500)
      }
    }, 300 + Math.random() * 400)
  }, [failureRate, deliverySemantic])

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            isRunning
              ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
          }`}
        >
          {isRunning ? 'Stop Simulation' : 'Start Simulation'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-green-500/10 px-2 py-1 text-green-400">Delivered: {stats.delivered}</span>
          <span className="rounded-full bg-red-500/10 px-2 py-1 text-red-400">Failed: {stats.failed}</span>
          <span className="rounded-full bg-yellow-500/10 px-2 py-1 text-yellow-400">DLQ: {stats.dlqCount}</span>
          {deliverySemantic !== 'at-most-once' && (
            <span className="rounded-full bg-orange-500/10 px-2 py-1 text-orange-400">Retries: {stats.duplicates}</span>
          )}
        </div>
      </div>

      {/* Visualization */}
      <div className="relative flex items-stretch justify-between gap-3 rounded-xl border bg-card/50 p-6" style={{ minHeight: 280 }}>
        {/* Producers */}
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Producers</div>
          <div className="flex flex-col gap-2">
            {[0, 1].map(i => (
              <motion.div
                key={i}
                className="h-10 w-10 rounded-lg bg-blue-500/20 border border-blue-500/40 flex items-center justify-center"
                animate={isRunning ? { scale: [1, 1.08, 1] } : {}}
                transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.4 }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-blue-400">
                  <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M8 5v6M5 8h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </motion.div>
            ))}
          </div>
          {backpressure && (
            <motion.div
              className="mt-1 rounded-full bg-orange-500/20 px-2 py-0.5 text-xs text-orange-400"
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
            >
              BACKPRESSURE
            </motion.div>
          )}
        </div>

        {/* Arrow to queue */}
        <div className="flex flex-1 items-center relative">
          <div className="w-full border-t-2 border-dashed border-muted-foreground/20" />
          <AnimatePresence>
            {messages.filter(m => m.phase === 'queued').slice(0, 3).map(msg => (
              <motion.div
                key={`q-${msg.id}`}
                className="absolute h-2.5 w-2.5 rounded-full bg-blue-400"
                initial={{ left: '0%', opacity: 1 }}
                animate={{ left: '90%' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Queue */}
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {messagingModel === 'pub-sub' ? 'Topic' : 'Queue'}
          </div>
          <div className="flex h-36 w-24 flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border-2 border-emerald-500/40 bg-emerald-500/5 p-2">
            <AnimatePresence>
              {messages.filter(m => m.phase === 'delivering').slice(0, 5).map(msg => (
                <motion.div
                  key={`mq-${msg.id}`}
                  className={`h-4 w-14 rounded-sm ${msg.retries > 0 ? 'bg-orange-500/30 border border-orange-500/40' : 'bg-emerald-500/20 border border-emerald-500/30'}`}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                />
              ))}
            </AnimatePresence>
            {messages.filter(m => m.phase === 'delivering').length === 0 && (
              <div className="text-xs text-muted-foreground">empty</div>
            )}
          </div>
          <div className="text-xs text-muted-foreground font-mono">
            {messages.filter(m => m.phase === 'delivering').length} msgs
          </div>
        </div>

        {/* Arrow to consumers */}
        <div className="flex flex-1 items-center relative">
          <div className="w-full border-t-2 border-dashed border-muted-foreground/20" />
          <AnimatePresence>
            {messages.filter(m => m.phase === 'delivered').slice(0, 3).map(msg => (
              <motion.div
                key={`d-${msg.id}`}
                className="absolute h-2.5 w-2.5 rounded-full bg-green-400"
                initial={{ left: '0%', opacity: 1 }}
                animate={{ left: '100%', opacity: 0 }}
                transition={{ duration: 0.4 }}
              />
            ))}
          </AnimatePresence>
          {messagingModel === 'pub-sub' && (
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-xs text-emerald-400 font-medium">fan-out</div>
          )}
        </div>

        {/* Consumers */}
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Consumers</div>
          <div className="flex flex-col gap-1.5">
            {consumers.map(consumer => (
              <motion.div
                key={consumer.id}
                className={`flex h-8 items-center gap-1.5 rounded-lg border px-2 text-xs ${
                  consumer.totalProcessed > 0
                    ? 'border-green-500/40 bg-green-500/10'
                    : 'border-border bg-card'
                }`}
                animate={messages.some(m => m.targetConsumer === consumer.id && m.phase === 'delivering')
                  ? { scale: [1, 1.05, 1] }
                  : {}
                }
                transition={{ duration: 0.3 }}
              >
                <div className="h-2 w-2 rounded-full bg-green-500" />
                <span className="font-mono">C{consumer.id + 1}</span>
                {messagingModel === 'consumer-groups' && (
                  <span className="text-muted-foreground">G{consumer.group + 1}</span>
                )}
                <span className="text-green-400 font-semibold ml-auto">{consumer.totalProcessed}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* DLQ section */}
      {dlq.length > 0 && (
        <div className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/5 p-3">
          <div className="text-xs font-medium text-red-400 uppercase tracking-wider">Dead Letter Queue</div>
          <div className="flex gap-1">
            {dlq.slice(-8).map(msg => (
              <motion.div
                key={`dlq-${msg.id}`}
                className="h-3 w-6 rounded-sm bg-red-500/30 border border-red-500/40"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
              />
            ))}
          </div>
          <span className="ml-auto text-xs text-red-400">{dlq.length} messages (max retries exceeded)</span>
        </div>
      )}

      {/* Explanation */}
      <MessageQueueExplanation
        messagingModel={messagingModel}
        deliverySemantic={deliverySemantic}
        failureRate={failureRate}
        stats={stats}
        isRunning={isRunning}
        backpressure={backpressure}
        consumers={consumers}
      />
    </div>
  )
}

function MessageQueueExplanation({
  messagingModel,
  deliverySemantic,
  failureRate,
  stats,
  isRunning,
  backpressure,
  consumers,
}: {
  messagingModel: string
  deliverySemantic: string
  failureRate: number
  stats: { produced: number; delivered: number; failed: number; duplicates: number; dlqCount: number }
  isRunning: boolean
  backpressure: boolean
  consumers: Consumer[]
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'point-to-point': {
      title: 'Point-to-Point Queue',
      how: 'Each message is consumed by exactly one consumer. The broker dispatches messages round-robin across available consumers. Once acknowledged, the message is removed from the queue permanently.',
      observation: 'Watch the consumer counters — messages are distributed evenly. If a consumer is slow, the queue grows. Failed messages are retried (based on delivery semantic) or moved to the DLQ after max retries.',
      tradeoff: 'Simple and guaranteed single-processing, but no fan-out. Adding consumers linearly increases throughput. If all consumers are down, messages queue up (backpressure).',
      realWorld: 'Amazon SQS standard queues, RabbitMQ direct exchange, Celery task queues. Best for job/task distribution where each item needs exactly one handler.',
    },
    'pub-sub': {
      title: 'Pub/Sub (Topic)',
      how: 'Messages are published to a topic and delivered to ALL subscriber groups. Each subscriber gets its own independent copy of every message. Publishers don\'t know who subscribes.',
      observation: 'Watch how every consumer receives a copy of each message — the "fan-out" label shows duplication. Total deliveries = messages x consumers. Each subscriber processes independently.',
      tradeoff: 'Perfect for event broadcasting and decoupling, but message volume multiplies with subscribers. More complex delivery guarantees and ordering across subscribers.',
      realWorld: 'Kafka topics with multiple consumer groups, AWS SNS → SQS fan-out, Google Pub/Sub. Used for event-driven architectures where multiple services react to the same event.',
    },
    'consumer-groups': {
      title: 'Consumer Groups (Kafka-style)',
      how: 'A hybrid model: messages fan out to each consumer GROUP (pub/sub), but within a group, each message goes to only one consumer (point-to-point). Groups share partitions for parallel processing.',
      observation: 'Notice consumers are labeled with group (G1, G2). Each group gets all messages, but within a group only one consumer handles each message. This combines broadcast with load-balanced consumption.',
      tradeoff: 'Maximum flexibility but highest complexity. Partition rebalancing during scaling can cause brief processing pauses. Ordering guaranteed only within a partition, not globally.',
      realWorld: 'Apache Kafka consumer groups, AWS Kinesis with enhanced fan-out. Ideal when multiple teams (analytics, billing, notifications) each need all events but process them in parallel internally.',
    },
  }

  const deliveryExplanations: Record<string, string> = {
    'at-most-once': 'Fire and forget — fastest but may lose messages. Ack sent BEFORE processing. If consumer crashes mid-processing, message is lost forever.',
    'at-least-once': 'Message redelivered until explicitly acknowledged. May produce duplicates on retry. Consumers MUST be idempotent (same message processed twice = same outcome).',
    'exactly-once': 'Each message processed exactly once via idempotent producers + transactional consumers + deduplication. Most expensive — requires broker-side dedup and consumer-side transaction coordination.',
  }

  const info = explanations[messagingModel] || explanations['point-to-point']
  const totalRequests = stats.produced

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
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

        <div>
          <p className="font-medium text-muted-foreground">Delivery Semantic: {deliverySemantic.replace(/-/g, ' ')}</p>
          <p className="mt-1 text-foreground/80">{deliveryExplanations[deliverySemantic]}</p>
        </div>
      </div>

      {isRunning && totalRequests > 3 && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Delivery rate: <span className={`font-semibold ${stats.delivered / Math.max(stats.produced, 1) > 0.9 ? 'text-green-400' : 'text-yellow-400'}`}>
                {Math.round((stats.delivered / Math.max(stats.produced, 1)) * 100)}%
              </span>
              {' '}({stats.delivered}/{stats.produced} messages delivered successfully)
            </p>
            {stats.dlqCount > 0 && (
              <p className="text-red-400">
                {stats.dlqCount} messages in DLQ — these exceeded max retries ({3} attempts). In production, alert on DLQ depth and implement manual replay mechanisms.
              </p>
            )}
            {backpressure && (
              <p className="text-orange-400">
                Backpressure active — queue depth exceeded threshold. Producers are being throttled. In Kafka, this manifests as increased produce latency; in RabbitMQ, as credit-based flow control.
              </p>
            )}
            {failureRate > 30 && (
              <p className="text-yellow-400">
                High failure rate ({failureRate}%) — consider investigating consumer health. With at-least-once delivery, each retry adds latency and increases end-to-end processing time.
              </p>
            )}
            {messagingModel === 'pub-sub' && (
              <p>
                Fan-out multiplier: each message delivered to {new Set(consumers.map(c => c.group)).size} subscriber group(s). Total deliveries amplified {new Set(consumers.map(c => c.group)).size}x.
              </p>
            )}
            {deliverySemantic === 'at-most-once' && stats.failed > 0 && (
              <p className="text-yellow-400">
                {stats.failed} messages permanently lost (at-most-once). Acceptable for metrics/analytics, NOT for payments or orders.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
