'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface RateLimiterVizProps {
  algorithm: string
  rateLimit: number
  burstSize: number
  trafficPattern: string
}

interface RequestDot {
  id: number
  accepted: boolean
  timestamp: number
}

export function RateLimiterViz({ algorithm, rateLimit, burstSize, trafficPattern }: RateLimiterVizProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [tokens, setTokens] = useState(burstSize)
  const [requests, setRequests] = useState<RequestDot[]>([])
  const [stats, setStats] = useState({ accepted: 0, rejected: 0, total: 0 })
  const [queueSize, setQueueSize] = useState(0)
  const [windowCount, setWindowCount] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const tickRef = useRef(0)

  useEffect(() => {
    setTokens(burstSize)
    setRequests([])
    setStats({ accepted: 0, rejected: 0, total: 0 })
    setQueueSize(0)
    setWindowCount(0)
    tickRef.current = 0
  }, [algorithm, rateLimit, burstSize, trafficPattern])

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }

    const refillRate = rateLimit / 10

    intervalRef.current = setInterval(() => {
      tickRef.current++

      // Refill tokens
      if (algorithm === 'token-bucket') {
        setTokens((prev) => Math.min(burstSize, prev + refillRate / 5))
      }

      // Leaky bucket drains at constant rate
      if (algorithm === 'leaky-bucket') {
        setQueueSize((prev) => Math.max(0, prev - refillRate / 5))
      }

      // Fixed window resets every 50 ticks
      if (algorithm === 'fixed-window' && tickRef.current % 50 === 0) {
        setWindowCount(0)
      }

      // Sliding window decays
      if (algorithm === 'sliding-window') {
        setWindowCount((prev) => Math.max(0, prev - refillRate / 10))
      }

      // Generate requests based on traffic pattern
      let requestsThisTick = 0
      switch (trafficPattern) {
        case 'steady':
          requestsThisTick = Math.random() < 0.6 ? 1 : 0
          break
        case 'burst':
          requestsThisTick = tickRef.current % 30 < 5 ? 3 : (Math.random() < 0.3 ? 1 : 0)
          break
        case 'spike':
          requestsThisTick = tickRef.current % 40 < 3 ? 5 : (Math.random() < 0.2 ? 1 : 0)
          break
        case 'gradual-increase':
          requestsThisTick = Math.random() < Math.min(0.9, tickRef.current / 100) ? 1 + Math.floor(tickRef.current / 50) : 0
          break
      }

      for (let i = 0; i < requestsThisTick; i++) {
        let accepted = false

        switch (algorithm) {
          case 'token-bucket':
            if (tokens >= 1) {
              setTokens((prev) => prev - 1)
              accepted = true
            }
            break
          case 'leaky-bucket':
            if (queueSize < burstSize) {
              setQueueSize((prev) => prev + 1)
              accepted = true
            }
            break
          case 'fixed-window':
          case 'sliding-window':
            if (windowCount < rateLimit) {
              setWindowCount((prev) => prev + 1)
              accepted = true
            }
            break
        }

        const dot: RequestDot = { id: Date.now() + Math.random(), accepted, timestamp: Date.now() }
        setRequests((prev) => [...prev.slice(-40), dot])
        setStats((prev) => ({
          accepted: prev.accepted + (accepted ? 1 : 0),
          rejected: prev.rejected + (accepted ? 0 : 1),
          total: prev.total + 1,
        }))
      }
    }, 200)

    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isRunning, algorithm, rateLimit, burstSize, trafficPattern, tokens, queueSize, windowCount])

  const acceptRate = stats.total > 0 ? Math.round((stats.accepted / stats.total) * 100) : 100
  const bucketFill = algorithm === 'token-bucket' ? (tokens / burstSize) * 100 : algorithm === 'leaky-bucket' ? (queueSize / burstSize) * 100 : (windowCount / rateLimit) * 100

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
          {isRunning ? 'Stop' : 'Start Simulation'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-green-500/10 px-2 py-1 text-green-400">Accepted: {stats.accepted}</span>
          <span className="rounded-full bg-red-500/10 px-2 py-1 text-red-400">Rejected: {stats.rejected}</span>
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">Pass Rate: {acceptRate}%</span>
        </div>
      </div>

      {/* Visual */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center gap-6">
          {/* Incoming requests */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Incoming</span>
            <div className="flex h-16 w-16 flex-wrap items-center justify-center gap-0.5 rounded-lg border bg-muted/30 p-1">
              {requests.slice(-9).map((r) => (
                <motion.div
                  key={r.id}
                  className={`h-3 w-3 rounded-full ${r.accepted ? 'bg-blue-400' : 'bg-blue-400'}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground capitalize">{trafficPattern.replace('-', ' ')}</span>
          </div>

          {/* Arrow */}
          <div className="flex-1 border-t border-dashed border-muted-foreground/30" />

          {/* Rate Limiter (Bucket) */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {algorithm === 'token-bucket' ? 'Token Bucket' : algorithm === 'leaky-bucket' ? 'Queue' : 'Window'}
            </span>
            <div className="relative h-20 w-14 overflow-hidden rounded-lg border-2 border-primary/40 bg-muted/20">
              <motion.div
                className={`absolute bottom-0 w-full transition-colors ${
                  bucketFill > 80 ? 'bg-red-500/40' : bucketFill > 50 ? 'bg-yellow-500/30' : 'bg-primary/30'
                }`}
                animate={{ height: `${Math.min(100, bucketFill)}%` }}
                transition={{ duration: 0.3 }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold">
                  {algorithm === 'token-bucket' ? Math.round(tokens) : algorithm === 'leaky-bucket' ? Math.round(queueSize) : Math.round(windowCount)}
                </span>
              </div>
            </div>
            <span className="text-xs text-muted-foreground">
              {algorithm === 'token-bucket' ? `${Math.round(tokens)}/${burstSize}` : algorithm === 'leaky-bucket' ? `${Math.round(queueSize)}/${burstSize}` : `${Math.round(windowCount)}/${rateLimit}`}
            </span>
          </div>

          {/* Arrow */}
          <div className="flex-1 border-t border-dashed border-muted-foreground/30" />

          {/* Output */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Result</span>
            <div className="flex h-16 w-24 flex-wrap items-center justify-center gap-0.5 rounded-lg border bg-muted/30 p-1">
              {requests.slice(-12).map((r) => (
                <motion.div
                  key={r.id}
                  className={`h-3 w-3 rounded-full ${r.accepted ? 'bg-green-400' : 'bg-red-400'}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                />
              ))}
            </div>
            <div className="flex gap-2 text-[10px]">
              <span className="text-green-400">pass</span>
              <span className="text-red-400">reject</span>
            </div>
          </div>
        </div>
      </div>

      {/* Request Timeline */}
      <div className="rounded-lg border bg-card/50 p-4">
        <p className="text-xs font-medium text-muted-foreground mb-2">Request Timeline (recent 40)</p>
        <div className="flex gap-0.5 flex-wrap">
          {requests.map((r) => (
            <div
              key={r.id}
              className={`h-3 w-3 rounded-sm ${r.accepted ? 'bg-green-500/60' : 'bg-red-500/60'}`}
              title={r.accepted ? 'Accepted' : 'Rejected (429)'}
            />
          ))}
        </div>
      </div>

      {/* Explanation */}
      <RateLimiterExplanation
        algorithm={algorithm}
        rateLimit={rateLimit}
        burstSize={burstSize}
        trafficPattern={trafficPattern}
        stats={stats}
        tokens={tokens}
        isRunning={isRunning}
      />
    </div>
  )
}

function RateLimiterExplanation({
  algorithm,
  rateLimit,
  burstSize,
  trafficPattern,
  stats,
  tokens,
  isRunning,
}: {
  algorithm: string
  rateLimit: number
  burstSize: number
  trafficPattern: string
  stats: { accepted: number; rejected: number; total: number }
  tokens: number
  isRunning: boolean
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'token-bucket': {
      title: 'Token Bucket',
      how: `The bucket holds up to ${burstSize} tokens. Tokens refill at ${rateLimit}/window rate. Each request costs 1 token. If empty → 429 rejected. This allows short bursts (up to ${burstSize} requests instantly) then enforces the sustained rate.`,
      observation: 'Watch the bucket level drop during bursts, then slowly refill. A full bucket means the client has "saved up" burst capacity. An empty bucket means sustained over-limit traffic.',
      tradeoff: 'Allows legitimate bursts (good UX for bursty clients), simple state (just tokens + timestamp), but a client can use entire burst quota instantly then wait.',
      realWorld: 'AWS API Gateway, Stripe, most cloud APIs. Chosen because real client traffic IS bursty — strict smoothing (leaky bucket) causes unnecessary 429s.',
    },
    'leaky-bucket': {
      title: 'Leaky Bucket',
      how: `Requests enter a queue (max size: ${burstSize}). The queue drains at a constant rate (${rateLimit}/window). If queue is full, new requests are dropped. Output is perfectly smooth — no bursts pass through.`,
      observation: 'Watch the queue fill during bursts, then drain steadily. Unlike token bucket, output rate is constant — even if 50 requests arrive at once, they pass through one at a time.',
      tradeoff: 'Guarantees smooth output rate (protects downstream services), but adds latency for queued requests. No burst allowance — strict smoothing.',
      realWorld: 'Shopify API, network traffic shaping (routers/switches). Best when downstream services need guaranteed max throughput and can\'t handle bursts.',
    },
    'fixed-window': {
      title: 'Fixed Window Counter',
      how: `Time is divided into fixed windows. Each window allows ${rateLimit} requests. Counter resets at window boundary. Simple but has the "boundary problem."`,
      observation: 'Watch for the boundary issue: if a client sends ${rateLimit} requests at the end of one window and ${rateLimit} at the start of the next, they effectively get 2x the limit in a short period.',
      tradeoff: 'Extremely simple (one counter + reset time), fast O(1) check, but allows 2x burst at window boundaries. Good enough for most non-critical use cases.',
      realWorld: 'Simple internal services, development APIs. Not recommended for public APIs where abuse prevention matters — use sliding window instead.',
    },
    'sliding-window': {
      title: 'Sliding Window Counter',
      how: `Combines current window count with weighted previous window count. Formula: current_count + prev_count × overlap_percentage. Smooth like sliding window log but with O(1) memory.`,
      observation: 'No boundary spikes — the limit transitions smoothly between windows. Compare with fixed window to see the difference at boundaries.',
      tradeoff: 'Best balance of accuracy + performance. Slightly approximate (assumes even distribution in previous window), but in practice this is negligible. The industry standard.',
      realWorld: 'Cloudflare, Kong API Gateway, Redis-based rate limiters (redis-cell). The recommended algorithm for production APIs.',
    },
  }

  const info = explanations[algorithm] || explanations['token-bucket']
  const rejectRate = stats.total > 0 ? Math.round((stats.rejected / stats.total) * 100) : 0

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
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

      {isRunning && stats.total > 5 && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-red-400">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Rejection rate: <span className={`font-semibold ${rejectRate < 10 ? 'text-green-400' : rejectRate < 30 ? 'text-yellow-400' : 'text-red-400'}`}>{rejectRate}%</span>
              {rejectRate === 0 && ' — all traffic within limit'}
              {rejectRate > 0 && rejectRate < 10 && ' — minimal throttling, occasional bursts caught'}
              {rejectRate >= 30 && ' — heavy throttling, client is significantly over limit'}
            </p>
            {algorithm === 'token-bucket' && tokens < 2 && (
              <p className="text-yellow-400">Bucket nearly empty — incoming requests will be rejected until tokens refill. A well-behaved client would back off now.</p>
            )}
            {trafficPattern === 'burst' && rejectRate > 20 && algorithm === 'token-bucket' && (
              <p>Tip: Increase "Burst Size" to allow larger bursts without rejecting. The burst size should match your client&apos;s expected burst behavior.</p>
            )}
            {trafficPattern === 'spike' && algorithm === 'leaky-bucket' && (
              <p>Notice how leaky bucket queues the spike and processes at constant rate. Good for protecting downstream, but adds latency.</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
