'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface WaterfallDiagramVizProps {
  pattern: string
  caching: string
  nestingDepth: number
  showNetwork: boolean
}

function getTimeline(pattern: string, depth: number, caching: string) {
  const baseLatency = 200
  const cacheBonus = caching === 'swr' ? 0.1 : caching === 'cache-first' ? 0 : 1

  if (pattern === 'fetch-on-render') {
    return Array.from({ length: depth }, (_, i) => ({
      label: `Component L${i + 1}`,
      start: i * baseLatency * cacheBonus,
      duration: baseLatency,
      type: 'sequential' as const,
    }))
  }
  if (pattern === 'fetch-then-render') {
    return [
      { label: 'All fetches', start: 0, duration: baseLatency * 1.5 * cacheBonus, type: 'parallel' as const },
      ...Array.from({ length: depth }, (_, i) => ({
        label: `Render L${i + 1}`,
        start: baseLatency * 1.5 * cacheBonus + i * 30,
        duration: 50,
        type: 'render' as const,
      })),
    ]
  }
  if (pattern === 'render-as-you-fetch') {
    return Array.from({ length: depth }, (_, i) => ({
      label: `Fetch+Render L${i + 1}`,
      start: 0,
      duration: baseLatency * cacheBonus + i * 30,
      type: 'parallel' as const,
    }))
  }
  // streaming
  return Array.from({ length: depth }, (_, i) => ({
    label: `Stream chunk ${i + 1}`,
    start: i * 80,
    duration: 120,
    type: 'stream' as const,
  }))
}

export function WaterfallDiagramViz({ pattern, caching, nestingDepth, showNetwork }: WaterfallDiagramVizProps) {
  const [playing, setPlaying] = useState(false)
  const timeline = getTimeline(pattern, nestingDepth, caching)
  const totalTime = Math.max(...timeline.map(t => t.start + t.duration))

  const colors: Record<string, string> = { sequential: 'bg-red-400', parallel: 'bg-green-400', render: 'bg-blue-400', stream: 'bg-purple-400' }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={() => setPlaying(true)} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          Visualize Fetches
        </button>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">Total: {totalTime.toFixed(0)}ms</span>
          {caching !== 'none' && <span className="rounded-full bg-green-500/10 px-2 py-1 text-green-400">{caching}</span>}
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6 space-y-3">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {pattern.replace(/-/g, ' ')} waterfall
        </div>

        <div className="space-y-2">
          {timeline.map((item, i) => (
            <div key={i} className="flex items-center gap-2 h-6">
              <span className="text-[10px] text-muted-foreground w-28 truncate">{item.label}</span>
              <div className="flex-1 relative h-4">
                <motion.div
                  className={`absolute h-full rounded ${colors[item.type]}`}
                  style={{ left: `${(item.start / totalTime) * 100}%` }}
                  initial={{ width: 0 }}
                  animate={{ width: playing ? `${(item.duration / totalTime) * 100}%` : '0%' }}
                  transition={{ delay: i * 0.1, duration: 0.4 }}
                />
              </div>
              {showNetwork && <span className="text-[9px] text-muted-foreground w-10">{item.duration.toFixed(0)}ms</span>}
            </div>
          ))}
        </div>

        {pattern === 'fetch-on-render' && playing && (
          <div className="text-xs text-red-400 mt-2">
            Waterfall: each level waits for its parent to render before fetching. Total latency = {nestingDepth} x fetch time.
          </div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Data Fetching Patterns</h4>
        <p className="text-sm text-foreground/80">
          {pattern === 'fetch-on-render' && 'Fetch-on-render creates request waterfalls: child components only fetch after parents render. Latency compounds at each nesting level.'}
          {pattern === 'fetch-then-render' && 'Fetch-then-render fires all requests upfront, then renders when all data is ready. No waterfall but shows nothing until everything loads.'}
          {pattern === 'render-as-you-fetch' && 'Render-as-you-fetch (Suspense) starts fetches immediately and renders components as their data arrives. Best perceived performance.'}
          {pattern === 'streaming' && 'Streaming SSR sends HTML chunks progressively as data resolves server-side. No client-side waterfall at all.'}
        </p>
      </div>
    </div>
  )
}
