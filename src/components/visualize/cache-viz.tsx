'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface CacheEntry {
  key: string
  age: number
  hits: number
}

interface CacheVizProps {
  strategy: string
  ttl: number
  cacheSize: number
  requestRate: number
}

export function CacheViz({ strategy, ttl, cacheSize, requestRate }: CacheVizProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [cache, setCache] = useState<CacheEntry[]>([])
  const [stats, setStats] = useState({ hits: 0, misses: 0, hitRate: 0, dbQueries: 0 })
  const [lastAction, setLastAction] = useState<{ type: 'hit' | 'miss' | 'evict' | 'write'; key: string } | null>(null)
  const requestCount = useRef(0)

  const possibleKeys = ['user:1', 'user:2', 'user:3', 'post:10', 'post:20', 'post:30', 'feed:A', 'feed:B', 'config', 'session:X', 'product:5', 'cart:7']

  useEffect(() => {
    setCache([])
    setStats({ hits: 0, misses: 0, hitRate: 0, dbQueries: 0 })
    requestCount.current = 0
  }, [strategy, ttl, cacheSize])

  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      requestCount.current++
      const hotKeys = possibleKeys.slice(0, 4)
      const key = Math.random() < 0.7
        ? hotKeys[Math.floor(Math.random() * hotKeys.length)]
        : possibleKeys[Math.floor(Math.random() * possibleKeys.length)]

      const isWrite = strategy === 'write-through' ? Math.random() < 0.3 : Math.random() < 0.1

      setCache((prev) => {
        const existing = prev.find((e) => e.key === key)

        if (isWrite && strategy === 'write-through') {
          setLastAction({ type: 'write', key })
          if (existing) {
            return prev.map((e) => (e.key === key ? { ...e, age: 0 } : e))
          }
          const newCache = [...prev, { key, age: 0, hits: 0 }]
          if (newCache.length > cacheSize) {
            setLastAction({ type: 'evict', key: newCache[0].key })
            return newCache.slice(1)
          }
          return newCache
        }

        if (existing) {
          setStats((s) => {
            const hits = s.hits + 1
            const total = hits + s.misses
            return { ...s, hits, hitRate: Math.round((hits / total) * 100) }
          })
          setLastAction({ type: 'hit', key })
          return prev.map((e) => (e.key === key ? { ...e, hits: e.hits + 1, age: 0 } : { ...e, age: e.age + 1 }))
        } else {
          setStats((s) => {
            const misses = s.misses + 1
            const total = s.hits + misses
            return { ...s, misses, dbQueries: s.dbQueries + 1, hitRate: Math.round((s.hits / total) * 100) }
          })
          setLastAction({ type: 'miss', key })

          const newEntry: CacheEntry = { key, age: 0, hits: 0 }
          const updated = [...prev.map((e) => ({ ...e, age: e.age + 1 })), newEntry]

          if (updated.length > cacheSize) {
            const sorted = [...updated].sort((a, b) => b.age - a.age)
            const evicted = sorted[0]
            setLastAction({ type: 'evict', key: evicted.key })
            return updated.filter((e) => e.key !== evicted.key)
          }
          return updated
        }
      })
    }, 1000 / Math.max(1, requestRate / 10))

    return () => clearInterval(interval)
  }, [isRunning, requestRate, cacheSize, strategy, ttl, possibleKeys])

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
        <div className="flex gap-4 text-xs">
          <span className="rounded-full bg-green-500/10 px-2 py-1 text-green-400">Hits: {stats.hits}</span>
          <span className="rounded-full bg-red-500/10 px-2 py-1 text-red-400">Misses: {stats.misses}</span>
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">Hit Rate: {stats.hitRate}%</span>
        </div>
      </div>

      {/* Architecture Diagram */}
      <div className="relative flex items-stretch justify-between gap-4 rounded-xl border bg-card/50 p-6" style={{ minHeight: 240 }}>
        {/* Client */}
        <div className="flex flex-col items-center justify-center gap-2">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">App</div>
          <div className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-blue-500/40 bg-blue-500/10">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" className="text-blue-400">
              <rect x="3" y="3" width="14" height="14" rx="2" opacity="0.3" />
              <rect x="5" y="5" width="4" height="4" rx="1" />
              <rect x="11" y="5" width="4" height="4" rx="1" />
              <rect x="5" y="11" width="10" height="4" rx="1" />
            </svg>
          </div>
        </div>

        {/* Arrow */}
        <div className="flex flex-1 items-center">
          <div className="w-full border-t-2 border-dashed border-muted-foreground/20 relative">
            <AnimatePresence>
              {lastAction && (
                <motion.div
                  key={`${lastAction.key}-${Date.now()}`}
                  className={`absolute -top-4 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 text-xs font-medium ${
                    lastAction.type === 'hit' ? 'bg-green-500/20 text-green-400' :
                    lastAction.type === 'miss' ? 'bg-red-500/20 text-red-400' :
                    lastAction.type === 'write' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}
                  initial={{ opacity: 1, y: 0 }}
                  animate={{ opacity: 0, y: -10 }}
                  transition={{ duration: 1 }}
                >
                  {lastAction.type === 'hit' ? 'HIT' : lastAction.type === 'miss' ? 'MISS' : lastAction.type === 'write' ? 'WRITE' : 'EVICT'}: {lastAction.key}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Cache */}
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Cache ({cache.length}/{cacheSize})</div>
          <div className="flex h-32 w-40 flex-col gap-1 overflow-hidden rounded-xl border-2 border-amber-500/40 bg-amber-500/5 p-2">
            <AnimatePresence>
              {cache.slice(-6).map((entry) => (
                <motion.div
                  key={entry.key}
                  className="flex items-center justify-between rounded bg-amber-500/10 px-2 py-0.5"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <span className="text-xs font-mono text-amber-200">{entry.key}</span>
                  <span className="text-xs text-muted-foreground">{entry.hits}x</span>
                </motion.div>
              ))}
            </AnimatePresence>
            {cache.length === 0 && (
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">empty</div>
            )}
          </div>
        </div>

        {/* Arrow */}
        <div className="flex flex-1 items-center">
          <div className="w-full border-t-2 border-dashed border-muted-foreground/20 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs text-muted-foreground">
              {stats.dbQueries > 0 && `${stats.dbQueries} queries`}
            </div>
          </div>
        </div>

        {/* Database */}
        <div className="flex flex-col items-center justify-center gap-2">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Database</div>
          <div className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-purple-500/40 bg-purple-500/10">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" className="text-purple-400">
              <ellipse cx="10" cy="5" rx="7" ry="3" opacity="0.5" />
              <path d="M3 5v10c0 1.66 3.13 3 7 3s7-1.34 7-3V5" stroke="currentColor" fill="none" strokeWidth="1.5" opacity="0.8" />
              <ellipse cx="10" cy="10" rx="7" ry="3" opacity="0.3" />
            </svg>
          </div>
        </div>
      </div>

      {/* Strategy Explanation */}
      <CacheExplanation
        strategy={strategy}
        stats={stats}
        cache={cache}
        cacheSize={cacheSize}
        ttl={ttl}
        isRunning={isRunning}
      />
    </div>
  )
}

function CacheExplanation({
  strategy,
  stats,
  cache,
  cacheSize,
  ttl,
  isRunning,
}: {
  strategy: string
  stats: { hits: number; misses: number; hitRate: number; dbQueries: number }
  cache: CacheEntry[]
  cacheSize: number
  ttl: number
  isRunning: boolean
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'cache-aside': {
      title: 'Cache-Aside (Lazy Loading)',
      how: 'The application checks the cache first. On a miss, it fetches from the database, returns the data, AND stores it in cache for next time. The cache only contains data that has been requested at least once.',
      observation: 'Watch the hit rate climb as the cache warms up. Early requests are all misses (cold cache). Once popular keys are cached, most requests are hits. The DB query count grows slowly after warm-up.',
      tradeoff: 'Memory efficient (only caches what\'s needed), but first request for any key is always slow (3 round trips: check cache → query DB → write cache). Data can go stale if DB is updated directly.',
      realWorld: 'Facebook Memcached (TAO layer), Redis at most companies. The default caching pattern for read-heavy workloads where slight staleness is acceptable.',
    },
    'write-through': {
      title: 'Write-Through',
      how: 'Every write operation updates BOTH the cache and the database synchronously. Reads always find fresh data in cache. The cache is never stale.',
      observation: 'Watch for "WRITE" events — both cache and DB update together. Hit rate should be very high since written data is immediately available. But notice how the cache fills with data that may never be read.',
      tradeoff: 'Perfect read consistency (cache = DB always), but write latency doubles (two writes per operation). Wastes cache space on data that might never be read again.',
      realWorld: 'DynamoDB Accelerator (DAX), write-through mode in Hibernate/JPA second-level cache. Best when reads vastly outnumber writes AND consistency matters.',
    },
    'write-behind': {
      title: 'Write-Behind (Write-Back)',
      how: 'Writes go to the cache immediately (fast!), then the cache asynchronously flushes to the database in batches. The app gets instant write confirmation.',
      observation: 'Writes appear instant. But there\'s a window where cache has data the DB doesn\'t. If the cache crashes in that window, data is lost. Watch the DB query count — it grows in bursts (batch flushes).',
      tradeoff: 'Extremely fast writes + reduces DB write load (batching), but risks data loss on crash. Complex to implement correctly. Eventually consistent between cache and DB.',
      realWorld: 'CPU L1/L2 caches, Linux page cache (dirty pages), write-back SSDs. In application layer: analytics counters, view counts, "likes" where losing a few on crash is acceptable.',
    },
  }

  const info = explanations[strategy] || explanations['cache-aside']
  const utilization = Math.round((cache.length / cacheSize) * 100)
  const totalRequests = stats.hits + stats.misses

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-amber-500" />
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

      {/* Live insights */}
      {isRunning && totalRequests > 3 && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-amber-400">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Cache utilization: <span className="font-semibold text-foreground">{utilization}%</span> ({cache.length}/{cacheSize} slots filled)
              {utilization === 100 && ' — cache is full, LRU eviction active'}
            </p>
            <p>
              Hit rate: <span className={`font-semibold ${stats.hitRate > 80 ? 'text-green-400' : stats.hitRate > 50 ? 'text-yellow-400' : 'text-red-400'}`}>{stats.hitRate}%</span>
              {stats.hitRate > 80 && ' — excellent! Most reads served from memory'}
              {stats.hitRate > 50 && stats.hitRate <= 80 && ' — warming up, cache is filling with popular keys'}
              {stats.hitRate <= 50 && ' — cold cache or high key diversity. In production, aim for 80%+'}
            </p>
            <p>
              DB load: <span className="font-semibold text-foreground">{stats.dbQueries} queries</span> out of {totalRequests} total requests
              ({totalRequests > 0 ? Math.round((stats.dbQueries / totalRequests) * 100) : 0}% of requests hit the DB)
            </p>
            {ttl < 30 && (
              <p className="text-yellow-400">
                Short TTL ({ttl}s) means frequent expiry → more cache misses → higher DB load. In production, balance freshness vs hit rate.
              </p>
            )}
            {cacheSize < 10 && (
              <p className="text-yellow-400">
                Small cache ({cacheSize} entries) causes frequent eviction. Popular keys get evicted and re-fetched. This is the "working set" problem — cache must fit your hot data.
              </p>
            )}
            {strategy === 'cache-aside' && stats.hitRate > 70 && (
              <p className="text-green-400">
                The cache is warm! In production, this steady state is where caching saves you — each cache hit avoids a ~5-50ms DB round trip.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
