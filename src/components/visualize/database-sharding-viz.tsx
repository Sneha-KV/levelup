'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Shard {
  id: number
  records: number
  load: number
  color: string
}

interface Query {
  id: number
  key: string
  targetShard: number
  phase: 'routing' | 'routed' | 'done'
}

interface DatabaseShardingVizProps {
  strategy: string
  shardCount: number
  dataSkew: number
  showResharding: boolean
}

const SHARD_COLORS = [
  'bg-blue-500/20 border-blue-500/40',
  'bg-purple-500/20 border-purple-500/40',
  'bg-emerald-500/20 border-emerald-500/40',
  'bg-orange-500/20 border-orange-500/40',
  'bg-pink-500/20 border-pink-500/40',
  'bg-cyan-500/20 border-cyan-500/40',
  'bg-yellow-500/20 border-yellow-500/40',
  'bg-red-500/20 border-red-500/40',
]

const SHARD_DOT_COLORS = [
  'bg-blue-400', 'bg-purple-400', 'bg-emerald-400', 'bg-orange-400',
  'bg-pink-400', 'bg-cyan-400', 'bg-yellow-400', 'bg-red-400',
]

export function DatabaseShardingViz({ strategy, shardCount, dataSkew, showResharding }: DatabaseShardingVizProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [shards, setShards] = useState<Shard[]>([])
  const [queries, setQueries] = useState<Query[]>([])
  const [totalQueries, setTotalQueries] = useState(0)
  const [reshardingActive, setReshardingActive] = useState(false)
  const [hotspot, setHotspot] = useState<number | null>(null)
  const nextQueryId = useRef(0)

  useEffect(() => {
    const newShards: Shard[] = Array.from({ length: shardCount }, (_, i) => ({
      id: i,
      records: 0,
      load: 0,
      color: SHARD_COLORS[i % SHARD_COLORS.length],
    }))
    setShards(newShards)
    setQueries([])
    setTotalQueries(0)
    setHotspot(null)
    setReshardingActive(false)
  }, [shardCount, strategy])

  const hashKey = useCallback((key: string, numShards: number): number => {
    let hash = 0
    for (let i = 0; i < key.length; i++) {
      hash = ((hash << 5) - hash) + key.charCodeAt(i)
      hash |= 0
    }
    return Math.abs(hash) % numShards
  }, [])

  const routeQuery = useCallback((key: string): number => {
    const skewApplied = Math.random() * 100 < dataSkew

    switch (strategy) {
      case 'hash-based': {
        if (skewApplied) return 0 // Hot shard
        return hashKey(key, shardCount)
      }
      case 'range-based': {
        if (skewApplied) return 0 // Hot range
        const firstChar = key.charCodeAt(0) - 65 // A=0
        const rangeSize = Math.ceil(26 / shardCount)
        return Math.min(Math.floor(firstChar / rangeSize), shardCount - 1)
      }
      case 'directory-based': {
        if (skewApplied) return 0
        // Simulate directory lookup - deterministic mapping
        return hashKey(key, shardCount)
      }
      case 'consistent-hashing': {
        if (skewApplied) return 0
        // Simulates consistent hashing with virtual nodes
        const position = Math.abs(hashKey(key, 360))
        const sliceSize = 360 / shardCount
        return Math.floor(position / sliceSize) % shardCount
      }
      default:
        return 0
    }
  }, [strategy, shardCount, dataSkew, hashKey])

  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      const keys = ['UserA', 'UserB', 'OrderC', 'DataD', 'KeyE', 'RecF', 'ItemG', 'ObjH', 'PayI', 'SesJ', 'LogK', 'EvtL']
      const key = keys[Math.floor(Math.random() * keys.length)]
      const targetShard = routeQuery(key)

      const qId = nextQueryId.current++
      setQueries(prev => [...prev.slice(-15), { id: qId, key, targetShard, phase: 'routing' }])
      setTotalQueries(t => t + 1)

      setTimeout(() => {
        setQueries(prev => prev.map(q => q.id === qId ? { ...q, phase: 'routed' } : q))
        setShards(prev => prev.map((s, i) => i === targetShard ? { ...s, records: s.records + 1, load: s.load + 1 } : s))
      }, 300)

      setTimeout(() => {
        setQueries(prev => prev.filter(q => q.id !== qId))
        setShards(prev => prev.map((s, i) => i === targetShard ? { ...s, load: Math.max(0, s.load - 1) } : s))
      }, 800)
    }, 500)

    return () => clearInterval(interval)
  }, [isRunning, routeQuery])

  // Detect hotspot
  useEffect(() => {
    if (shards.length === 0) return
    const maxRecords = Math.max(...shards.map(s => s.records))
    const avgRecords = shards.reduce((sum, s) => sum + s.records, 0) / shards.length
    if (maxRecords > avgRecords * 2 && maxRecords > 5) {
      setHotspot(shards.findIndex(s => s.records === maxRecords))
    } else {
      setHotspot(null)
    }
  }, [shards])

  // Resharding simulation
  useEffect(() => {
    if (!showResharding || !isRunning || totalQueries < 15) return
    if (reshardingActive) return

    const timer = setTimeout(() => {
      setReshardingActive(true)
      // Simulate redistributing data
      setTimeout(() => {
        setShards(prev => {
          const totalRecords = prev.reduce((sum, s) => sum + s.records, 0)
          const perShard = Math.floor(totalRecords / prev.length)
          return prev.map(s => ({ ...s, records: perShard + Math.floor(Math.random() * 3) }))
        })
        setReshardingActive(false)
      }, 2000)
    }, 5000)

    return () => clearTimeout(timer)
  }, [showResharding, isRunning, totalQueries, reshardingActive])

  const maxRecords = Math.max(...shards.map(s => s.records), 1)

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
          <span className="text-muted-foreground">Queries: <span className="font-semibold text-foreground">{totalQueries}</span></span>
          {hotspot !== null && (
            <span className="rounded-full bg-red-500/10 px-2 py-1 text-red-400">Hotspot: Shard {hotspot + 1}</span>
          )}
          {reshardingActive && (
            <motion.span
              className="rounded-full bg-amber-500/10 px-2 py-1 text-amber-400"
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ repeat: Infinity, duration: 0.8 }}
            >
              Resharding...
            </motion.span>
          )}
        </div>
      </div>

      {/* Visualization */}
      <div className="relative rounded-xl border bg-card/50 p-6" style={{ minHeight: 300 }}>
        <div className="flex items-center justify-between gap-6">
          {/* Routing Layer */}
          <div className="flex flex-col items-center gap-3">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Routing Layer</div>
            <motion.div
              className="flex h-20 w-20 items-center justify-center rounded-xl border-2 border-primary/50 bg-primary/10"
              animate={isRunning ? { borderColor: ['hsl(var(--primary))', 'hsl(var(--primary) / 0.3)', 'hsl(var(--primary))'] } : {}}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <div className="text-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="mx-auto text-primary">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div className="mt-1 text-xs text-primary/80">{strategy.replace(/-/g, ' ')}</div>
              </div>
            </motion.div>

            {/* Active queries */}
            <AnimatePresence>
              {queries.filter(q => q.phase === 'routing').slice(0, 3).map(q => (
                <motion.div
                  key={`rq-${q.id}`}
                  className="rounded-full bg-primary/20 px-2 py-0.5 text-xs text-primary"
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {q.key} → S{q.targetShard + 1}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Connection lines */}
          <div className="flex-1 relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              {shards.map((_, i) => (
                <motion.div
                  key={`line-${i}`}
                  className="absolute w-full border-t border-dashed border-muted-foreground/15"
                  style={{ top: `${((i + 0.5) / shardCount) * 100}%` }}
                />
              ))}
            </div>
            <AnimatePresence>
              {queries.filter(q => q.phase === 'routed').map(q => (
                <motion.div
                  key={`dot-${q.id}`}
                  className={`absolute h-2.5 w-2.5 rounded-full ${SHARD_DOT_COLORS[q.targetShard % SHARD_DOT_COLORS.length]}`}
                  initial={{ left: '0%', opacity: 1 }}
                  animate={{ left: '100%', opacity: 0.5 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  style={{ top: `${((q.targetShard + 0.5) / shardCount) * 100}%` }}
                />
              ))}
            </AnimatePresence>
          </div>

          {/* Shards */}
          <div className="flex flex-col gap-2">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider text-center">Shards</div>
            {shards.map(shard => (
              <motion.div
                key={shard.id}
                className={`relative flex items-center gap-2 rounded-lg border px-3 py-2 ${shard.color} ${
                  hotspot === shard.id ? 'ring-2 ring-red-500/50' : ''
                }`}
                animate={shard.load > 0 ? { scale: [1, 1.03, 1] } : {}}
                transition={{ duration: 0.3 }}
              >
                <div className={`h-2.5 w-2.5 rounded-full ${SHARD_DOT_COLORS[shard.id % SHARD_DOT_COLORS.length]}`} />
                <span className="text-xs font-mono">Shard {shard.id + 1}</span>
                <div className="ml-2 flex-1">
                  <div className="h-1.5 w-full rounded-full bg-muted-foreground/10 overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${SHARD_DOT_COLORS[shard.id % SHARD_DOT_COLORS.length]} opacity-60`}
                      animate={{ width: `${Math.min((shard.records / maxRecords) * 100, 100)}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </div>
                <span className="text-xs font-mono text-muted-foreground">{shard.records}</span>
                {hotspot === shard.id && (
                  <motion.span
                    className="text-xs text-red-400"
                    animate={{ opacity: [1, 0.4, 1] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                  >
                    HOT
                  </motion.span>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Resharding overlay */}
        <AnimatePresence>
          {reshardingActive && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center rounded-xl bg-background/80 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="text-center">
                <motion.div
                  className="mx-auto h-8 w-8 rounded-full border-2 border-amber-400 border-t-transparent"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                />
                <p className="mt-3 text-sm font-medium text-amber-400">Resharding in progress...</p>
                <p className="text-xs text-muted-foreground">Redistributing data across shards</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Distribution Chart */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {shards.map(shard => (
          <div
            key={shard.id}
            className={`rounded-lg border p-2 text-center ${hotspot === shard.id ? 'border-red-500/30' : ''}`}
          >
            <div className="text-xs text-muted-foreground">Shard {shard.id + 1}</div>
            <div className="mt-1 text-lg font-bold">{shard.records}</div>
            <div className="text-xs text-muted-foreground">records</div>
          </div>
        ))}
      </div>

      {/* Explanation */}
      <ShardingExplanation
        strategy={strategy}
        dataSkew={dataSkew}
        showResharding={showResharding}
        shards={shards}
        hotspot={hotspot}
        isRunning={isRunning}
        totalQueries={totalQueries}
      />
    </div>
  )
}

function ShardingExplanation({
  strategy,
  dataSkew,
  showResharding,
  shards,
  hotspot,
  isRunning,
  totalQueries,
}: {
  strategy: string
  dataSkew: number
  showResharding: boolean
  shards: Shard[]
  hotspot: number | null
  isRunning: boolean
  totalQueries: number
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'hash-based': {
      title: 'Hash-Based Sharding',
      how: 'A hash function is applied to the shard key (e.g., user_id), then modulo by number of shards: shard = hash(key) % N. This produces a deterministic mapping from key to shard.',
      observation: 'With low data skew, records distribute evenly. Increase data skew to see how certain hot keys (celebrity users, viral posts) create imbalance even with good hash functions.',
      tradeoff: 'Even distribution for uniform access, but range queries must scatter-gather across ALL shards. Adding/removing a shard invalidates most mappings — use consistent hashing to mitigate.',
      realWorld: 'Instagram shards by hash(user_id). MongoDB uses md5 hash of shard key. Simple to implement but resharding requires moving ~(N-1)/N of all data.',
    },
    'range-based': {
      title: 'Range-Based Sharding',
      how: 'Data is partitioned by value ranges: Shard 1 holds keys A-F, Shard 2 holds G-M, etc. Each shard owns a contiguous range of the key space.',
      observation: 'With skewed data (e.g., most users have names starting with common letters), one shard gets disproportionate traffic — the "hotspot" indicator appears. Range queries within a shard are efficient.',
      tradeoff: 'Efficient range scans within a shard (time-series!), but highly prone to hotspots. Temporal keys (timestamps) cause all recent writes to hit the newest shard exclusively.',
      realWorld: 'HBase/BigTable region servers, CockroachDB ranges. Time-series databases like TimescaleDB use time-range partitioning. Requires monitoring and manual split/merge.',
    },
    'directory-based': {
      title: 'Directory-Based Sharding',
      how: 'A separate lookup table (directory service) maps each key or key range to a specific shard. Maximum flexibility — any key can be assigned to any shard independently.',
      observation: 'The routing layer performs a directory lookup before each query. This allows arbitrary placement and rebalancing without algorithmic constraints, but adds a lookup hop.',
      tradeoff: 'Complete control over data placement and easy rebalancing, but the directory is a single point of failure. Must be cached aggressively and replicated for availability.',
      realWorld: 'Vitess (YouTube) vtgate performs directory-based routing. Multi-tenant SaaS platforms (Slack, Salesforce) map tenant_id → shard via directory for per-tenant isolation.',
    },
    'consistent-hashing': {
      title: 'Consistent Hashing',
      how: 'Keys and shards are mapped onto a ring (0-360 degrees). Each key is assigned to the next shard clockwise on the ring. Adding/removing a shard only affects keys in its arc.',
      observation: 'Enable resharding to see the key benefit: when a shard is added, only ~1/N of keys move (vs ~(N-1)/N with modulo hashing). Virtual nodes improve balance.',
      tradeoff: 'Minimal data movement during resharding (only K/N keys move), but more complex implementation. Without virtual nodes, distribution can be uneven (especially with few shards).',
      realWorld: 'Amazon DynamoDB (Dynamo paper), Apache Cassandra, memcached with libketama. The go-to approach when shards are added/removed frequently (auto-scaling).',
    },
  }

  const info = explanations[strategy] || explanations['hash-based']
  const totalRecords = shards.reduce((sum, s) => sum + s.records, 0)
  const avgRecords = totalRecords / Math.max(shards.length, 1)
  const maxRecords = Math.max(...shards.map(s => s.records), 1)
  const imbalance = avgRecords > 0 ? Math.round(((maxRecords - avgRecords) / avgRecords) * 100) : 0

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

      {isRunning && totalQueries > 5 && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Distribution imbalance: <span className={`font-semibold ${imbalance < 20 ? 'text-green-400' : imbalance < 50 ? 'text-yellow-400' : 'text-red-400'}`}>{imbalance}%</span>
              {imbalance < 20 && ' — well-balanced across shards'}
              {imbalance >= 20 && imbalance < 50 && ' — moderate skew developing'}
              {imbalance >= 50 && ' — severe imbalance, consider resharding or changing shard key'}
            </p>
            {hotspot !== null && (
              <p className="text-red-400">
                Hotspot detected on Shard {hotspot + 1} ({shards[hotspot]?.records} records vs avg {Math.round(avgRecords)}). In production, this shard would hit CPU/IOPS limits first, causing cascading latency.
              </p>
            )}
            {dataSkew > 50 && (
              <p className="text-yellow-400">
                High data skew ({dataSkew}%) — simulating celebrity/hot-key problem. Mitigation: add randomness to shard key (e.g., user_id + random_suffix) or use a dedicated shard for hot keys.
              </p>
            )}
            {showResharding && (
              <p>
                Resharding enabled — with {strategy === 'consistent-hashing' ? 'consistent hashing, only ~1/N keys move' : 'modulo hashing, ~(N-1)/N keys must be rehashed'}. Watch for the redistribution event.
              </p>
            )}
            {strategy === 'range-based' && totalQueries > 10 && (
              <p>
                Range-based: efficient for queries like "all orders from Jan-Mar" (single shard scan). But new time-based data always hits the latest shard — consider time-bucketing.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
