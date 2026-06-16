'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface DistributedCacheVizProps {
  nodes: number
  eviction: string
  scenario: string
}

interface CacheNode {
  id: number
  items: number
  hits: number
  load: number
}

export function DistributedCacheViz({ nodes, eviction, scenario }: DistributedCacheVizProps) {
  const [cacheNodes, setCacheNodes] = useState<CacheNode[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [totalHits, setTotalHits] = useState(0)
  const [totalMisses, setTotalMisses] = useState(0)

  useEffect(() => {
    setCacheNodes(Array.from({ length: nodes }, (_, i) => ({ id: i, items: 0, hits: 0, load: 0 })))
    setTotalHits(0)
    setTotalMisses(0)
  }, [nodes, scenario])

  useEffect(() => {
    if (!isRunning) return
    const iv = setInterval(() => {
      setCacheNodes((prev) => {
        const updated = [...prev]
        const hotNode = scenario === 'hot-key' ? 0 : Math.floor(Math.random() * updated.length)
        const isHit = Math.random() > (scenario === 'thundering-herd' ? 0.8 : 0.3)

        if (isHit) {
          updated[hotNode] = { ...updated[hotNode], hits: updated[hotNode].hits + 1, load: Math.min(100, updated[hotNode].load + 5) }
          setTotalHits((h) => h + 1)
        } else {
          setTotalMisses((m) => m + 1)
          const target = scenario === 'hot-key' ? 0 : Math.floor(Math.random() * updated.length)
          updated[target] = { ...updated[target], items: Math.min(100, updated[target].items + 1), load: Math.min(100, updated[target].load + 10) }
        }

        // Eviction simulation
        if (eviction === 'lru' || eviction === 'lfu') {
          updated.forEach((n, i) => {
            if (n.items > 80) updated[i] = { ...n, items: n.items - 5 }
          })
        }

        // Decay load
        return updated.map((n) => ({ ...n, load: Math.max(0, n.load - 2) }))
      })
    }, 200)
    return () => clearInterval(iv)
  }, [isRunning, scenario, eviction])

  const hitRate = totalHits + totalMisses > 0 ? Math.round((totalHits / (totalHits + totalMisses)) * 100) : 0

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${isRunning ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'}`}
        >
          {isRunning ? 'Stop' : 'Start Simulation'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="text-muted-foreground">Hit Rate: <span className="font-semibold text-green-400">{hitRate}%</span></span>
          <span className="text-muted-foreground">Misses: <span className="font-semibold text-red-400">{totalMisses}</span></span>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {cacheNodes.map((node) => (
            <motion.div
              key={node.id}
              className={`rounded-lg border p-3 text-center ${node.load > 80 ? 'border-red-500/50 bg-red-500/10' : node.load > 40 ? 'border-yellow-500/50 bg-yellow-500/10' : 'border-border bg-card'}`}
              animate={node.load > 60 ? { scale: [1, 1.03, 1] } : {}}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              <div className="text-xs font-medium">Node {node.id + 1}</div>
              <div className="mt-1 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <motion.div className="h-full bg-primary rounded-full" animate={{ width: `${node.items}%` }} />
              </div>
              <div className="mt-1 text-[10px] text-muted-foreground">{node.items}% full</div>
              <div className="text-[10px] text-green-400">{node.hits} hits</div>
            </motion.div>
          ))}
        </div>
        {scenario === 'hot-key' && isRunning && (
          <div className="mt-3 text-xs text-orange-400 text-center">Node 1 receiving disproportionate traffic (hot key)</div>
        )}
        {scenario === 'thundering-herd' && isRunning && (
          <div className="mt-3 text-xs text-red-400 text-center">High miss rate - thundering herd hitting database</div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Distributed Cache - {eviction.toUpperCase()}</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Eviction: </span>
            {eviction === 'lru' && 'Least Recently Used - evicts items not accessed recently.'}
            {eviction === 'lfu' && 'Least Frequently Used - evicts items with lowest access count.'}
            {eviction === 'ttl' && 'Time-To-Live based - keys expire after fixed duration.'}
            {eviction === 'w-tinylfu' && 'W-TinyLFU - hybrid admission filter with near-optimal hit rate.'}
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Scenario: </span>
            {scenario === 'hot-key' && 'One key receives 100x traffic, saturating a single node. Mitigate with key replication or local caching.'}
            {scenario === 'thundering-herd' && 'Popular key expires causing mass cache misses. Use stampede locks or staggered TTLs.'}
            {scenario === 'normal-operation' && 'Even distribution via consistent hashing across nodes.'}
            {scenario === 'node-failure' && 'Node crashes - consistent hashing remaps only affected keys.'}
          </p>
        </div>
      </div>
    </div>
  )
}
