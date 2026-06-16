'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Server {
  id: number
  connections: number
  healthy: boolean
  weight: number
  totalServed: number
}

interface Request {
  id: number
  targetServer: number
  phase: 'incoming' | 'processing' | 'done'
}

interface LoadBalancerVizProps {
  algorithm: string
  serverCount: number
  requestRate: number
  serverFailure: boolean
}

export function LoadBalancerViz({ algorithm, serverCount, requestRate, serverFailure }: LoadBalancerVizProps) {
  const [servers, setServers] = useState<Server[]>([])
  const [requests, setRequests] = useState<Request[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [totalRequests, setTotalRequests] = useState(0)
  const [stats, setStats] = useState({ avgLatency: 0, throughput: 0 })
  const nextRequestId = useRef(0)
  const roundRobinIndex = useRef(0)

  useEffect(() => {
    const newServers: Server[] = Array.from({ length: serverCount }, (_, i) => ({
      id: i,
      connections: 0,
      healthy: true,
      weight: i === 0 ? 3 : i === 1 ? 2 : 1,
      totalServed: 0,
    }))
    if (serverFailure && newServers.length > 1) {
      newServers[newServers.length - 1].healthy = false
    }
    setServers(newServers)
    setRequests([])
    setTotalRequests(0)
    roundRobinIndex.current = 0
  }, [serverCount, serverFailure])

  const pickServer = useCallback((currentServers: Server[]): number => {
    const healthy = currentServers.filter((s) => s.healthy)
    if (healthy.length === 0) return 0

    switch (algorithm) {
      case 'round-robin': {
        const idx = roundRobinIndex.current % healthy.length
        roundRobinIndex.current++
        return healthy[idx].id
      }
      case 'weighted-round-robin': {
        const totalWeight = healthy.reduce((sum, s) => sum + s.weight, 0)
        let random = Math.random() * totalWeight
        for (const server of healthy) {
          random -= server.weight
          if (random <= 0) return server.id
        }
        return healthy[0].id
      }
      case 'least-connections': {
        return healthy.reduce((min, s) => (s.connections < min.connections ? s : min), healthy[0]).id
      }
      case 'ip-hash': {
        const hash = Math.floor(Math.random() * healthy.length)
        return healthy[hash].id
      }
      default:
        return healthy[0].id
    }
  }, [algorithm])

  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      setServers((prev) => {
        const target = pickServer(prev)
        const reqId = nextRequestId.current++

        setRequests((reqs) => [...reqs.slice(-20), { id: reqId, targetServer: target, phase: 'incoming' }])
        setTotalRequests((t) => t + 1)

        setTimeout(() => {
          setRequests((reqs) => reqs.map((r) => (r.id === reqId ? { ...r, phase: 'processing' } : r)))
        }, 300)

        setTimeout(() => {
          setRequests((reqs) => reqs.filter((r) => r.id !== reqId))
          setServers((s) => s.map((srv) => (srv.id === target ? { ...srv, connections: Math.max(0, srv.connections - 1), totalServed: srv.totalServed + 1 } : srv)))
        }, 800 + Math.random() * 600)

        return prev.map((s) => (s.id === target ? { ...s, connections: s.connections + 1 } : s))
      })
    }, 1000 / Math.max(1, requestRate / 5))

    return () => clearInterval(interval)
  }, [isRunning, requestRate, pickServer])

  useEffect(() => {
    const total = servers.reduce((sum, s) => sum + s.totalServed, 0)
    setStats({
      avgLatency: total > 0 ? Math.round(50 + Math.random() * 30) : 0,
      throughput: total,
    })
  }, [servers])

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
        <div className="flex gap-4 text-sm">
          <span className="text-muted-foreground">Requests: <span className="font-semibold text-foreground">{totalRequests}</span></span>
          <span className="text-muted-foreground">Avg Latency: <span className="font-semibold text-foreground">{stats.avgLatency}ms</span></span>
        </div>
      </div>

      {/* Visualization */}
      <div className="relative flex items-center justify-between rounded-xl border bg-card/50 p-6" style={{ minHeight: 280 }}>
        {/* Clients */}
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Clients</div>
          <div className="flex flex-col gap-2">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="h-8 w-8 rounded-md bg-blue-500/20 border border-blue-500/40 flex items-center justify-center"
                animate={{ scale: isRunning ? [1, 1.1, 1] : 1 }}
                transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.3 }}
              >
                <div className="h-3 w-3 rounded-sm bg-blue-400" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Connection Lines - Left */}
        <div className="flex-1 flex items-center justify-center relative">
          <AnimatePresence>
            {requests.filter((r) => r.phase === 'incoming').map((req) => (
              <motion.div
                key={`in-${req.id}`}
                className="absolute h-2 w-2 rounded-full bg-blue-400"
                initial={{ left: '0%', opacity: 1 }}
                animate={{ left: '100%', opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              />
            ))}
          </AnimatePresence>
          <div className="w-full border-t border-dashed border-muted-foreground/30" />
        </div>

        {/* Load Balancer */}
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Load Balancer</div>
          <motion.div
            className="relative flex h-16 w-16 items-center justify-center rounded-xl border-2 border-primary/60 bg-primary/10"
            animate={isRunning ? { borderColor: ['hsl(var(--primary))', 'hsl(var(--primary) / 0.3)', 'hsl(var(--primary))'] } : {}}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-primary">
              <path d="M4 12h16M12 4v16M7 7l10 10M17 7L7 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
              <circle cx="12" cy="12" r="3" fill="currentColor" opacity="0.8" />
            </svg>
          </motion.div>
          <div className="text-xs text-muted-foreground capitalize">{algorithm.replace(/-/g, ' ')}</div>
        </div>

        {/* Connection Lines - Right */}
        <div className="flex-1 flex items-center justify-center relative">
          <AnimatePresence>
            {requests.filter((r) => r.phase === 'processing').map((req) => (
              <motion.div
                key={`proc-${req.id}`}
                className="absolute h-2 w-2 rounded-full bg-green-400"
                initial={{ left: '0%', opacity: 1 }}
                animate={{ left: '100%', opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              />
            ))}
          </AnimatePresence>
          <div className="w-full border-t border-dashed border-muted-foreground/30" />
        </div>

        {/* Servers */}
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Servers</div>
          <div className="flex flex-col gap-2">
            {servers.map((server) => (
              <motion.div
                key={server.id}
                className={`relative flex h-10 items-center gap-2 rounded-lg border px-3 transition-colors ${
                  !server.healthy
                    ? 'border-red-500/40 bg-red-500/10'
                    : server.connections > 0
                    ? 'border-green-500/40 bg-green-500/10'
                    : 'border-border bg-card'
                }`}
                animate={server.connections > 0 ? { scale: [1, 1.02, 1] } : {}}
                transition={{ repeat: Infinity, duration: 0.5 }}
              >
                <div className={`h-2 w-2 rounded-full ${!server.healthy ? 'bg-red-500' : server.connections > 0 ? 'bg-green-500' : 'bg-muted-foreground/40'}`} />
                <span className="text-xs font-mono">S{server.id + 1}</span>
                {server.connections > 0 && (
                  <span className="text-xs font-semibold text-green-400">{server.connections}</span>
                )}
                {!server.healthy && (
                  <span className="text-xs text-red-400">DOWN</span>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Server Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {servers.map((server) => (
          <div
            key={server.id}
            className={`rounded-lg border p-3 text-center ${!server.healthy ? 'border-red-500/30 opacity-50' : ''}`}
          >
            <div className="text-xs text-muted-foreground">Server {server.id + 1}</div>
            <div className="mt-1 text-lg font-bold">{server.totalServed}</div>
            <div className="text-xs text-muted-foreground">requests served</div>
            {algorithm === 'weighted-round-robin' && (
              <div className="mt-1 text-xs text-primary">weight: {server.weight}</div>
            )}
          </div>
        ))}
      </div>

      {/* Live Explanation Panel */}
      <AlgorithmExplanation
        algorithm={algorithm}
        serverFailure={serverFailure}
        servers={servers}
        isRunning={isRunning}
        totalRequests={totalRequests}
      />
    </div>
  )
}

function AlgorithmExplanation({
  algorithm,
  serverFailure,
  servers,
  isRunning,
  totalRequests,
}: {
  algorithm: string
  serverFailure: boolean
  servers: Server[]
  isRunning: boolean
  totalRequests: number
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'round-robin': {
      title: 'Round Robin',
      how: 'Each new request goes to the next server in sequence (1 → 2 → 3 → 1 → 2 → 3...). No server state is tracked.',
      observation: 'Watch the "requests served" counters — they should stay roughly equal across all servers. This works well when all servers have equal capacity and requests take similar time.',
      tradeoff: 'Simple and fast (O(1) decision), but ignores actual server load. A server processing a slow query still gets the next request.',
      realWorld: 'Nginx default upstream strategy. Works best for stateless microservices with uniform request processing times.',
    },
    'weighted-round-robin': {
      title: 'Weighted Round Robin',
      how: 'Like round robin, but servers with higher weight receive proportionally more traffic. Server 1 (weight 3) gets 3x more than Server 3 (weight 1).',
      observation: 'Watch how Server 1 serves significantly more requests. The distribution matches the weight ratios (3:2:1). Useful when servers have different CPU/memory.',
      tradeoff: 'Accounts for heterogeneous capacity, but weights are static. If a "strong" server becomes slow (GC pause, disk I/O), it still gets heavy traffic.',
      realWorld: 'AWS ALB target groups with different instance sizes. Also used when gradually shifting traffic during deployments (canary: new version weight=1, old weight=9).',
    },
    'least-connections': {
      title: 'Least Connections',
      how: 'Each new request goes to whichever server currently has the fewest active connections. The LB tracks connection count per server in real time.',
      observation: 'Watch the active connection counts — they stay balanced even when some requests take longer. This adapts to real-time load unlike round robin.',
      tradeoff: 'Responds to actual load (great for variable-duration requests), but requires connection tracking overhead. New servers get flooded initially (0 connections).',
      realWorld: 'HAProxy "leastconn" mode. Best for long-lived connections (WebSocket, database proxies) or APIs with variable processing time.',
    },
    'ip-hash': {
      title: 'IP Hash',
      how: 'The client\'s IP address is hashed to determine which server handles the request. Same IP always routes to the same server (session affinity).',
      observation: 'Watch how requests cluster — certain servers may get more traffic because IP distribution isn\'t perfectly uniform. But each "client" consistently hits the same server.',
      tradeoff: 'Provides session stickiness without cookies/tokens, but distribution depends on IP diversity. If a server goes down, all its clients get reassigned (disruption).',
      realWorld: 'Used when applications store session state on the server (legacy apps). Modern alternative: store sessions in Redis and use round robin.',
    },
  }

  const info = explanations[algorithm] || explanations['round-robin']

  const healthyCount = servers.filter((s) => s.healthy).length
  const maxServed = Math.max(...servers.map((s) => s.totalServed), 1)
  const minServed = Math.min(...servers.filter((s) => s.healthy).map((s) => s.totalServed), 0)
  const imbalance = maxServed > 0 ? Math.round(((maxServed - minServed) / maxServed) * 100) : 0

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

      {/* Live insights based on simulation state */}
      {isRunning && totalRequests > 5 && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Distribution imbalance: <span className={`font-semibold ${imbalance < 20 ? 'text-green-400' : imbalance < 40 ? 'text-yellow-400' : 'text-red-400'}`}>{imbalance}%</span>
              {imbalance < 20 && ' — very even distribution'}
              {imbalance >= 20 && imbalance < 40 && ' — moderate skew, expected for this algorithm'}
              {imbalance >= 40 && ' — significant imbalance, consider a different strategy'}
            </p>
            {serverFailure && (
              <p className="text-yellow-400">
                Server failure detected — traffic automatically rerouted to {healthyCount} healthy servers. In production, health checks would detect this within 10-30 seconds.
              </p>
            )}
            {algorithm === 'round-robin' && totalRequests > 20 && imbalance > 30 && (
              <p className="text-yellow-400">
                Tip: If you see imbalance with round robin, it usually means requests have variable processing times. Try switching to "least-connections" to compare.
              </p>
            )}
            {algorithm === 'weighted-round-robin' && (
              <p>
                Server weights: {servers.map((s) => `S${s.id + 1}=${s.weight}`).join(', ')}. Expected ratio matches weight proportion.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
