'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface CollaborativeEditorVizProps {
  algorithm: string
  userCount: number
  networkLatency: number
  offlineMode: boolean
}

export function CollaborativeEditorViz({ algorithm, userCount, networkLatency, offlineMode }: CollaborativeEditorVizProps) {
  const [opStep, setOpStep] = useState(0)
  const users = Array.from({ length: userCount }, (_, i) => ({
    id: i,
    color: ['blue', 'green', 'purple', 'orange', 'pink'][i],
    label: `User ${i + 1}`,
    offline: offlineMode && i === 1,
  }))

  useEffect(() => {
    const interval = setInterval(() => setOpStep((s) => (s + 1) % 6), 800 + networkLatency)
    return () => clearInterval(interval)
  }, [networkLatency])

  const isOT = algorithm === 'operational-transform'

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6" style={{ minHeight: 220 }}>
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 text-center">
          {algorithm.replace(/-/g, ' ')} | {userCount} users | {networkLatency}ms latency
          {offlineMode && <span className="ml-2 text-yellow-400">OFFLINE USER</span>}
        </div>

        {/* Document representation */}
        <div className="relative mx-auto max-w-sm rounded-lg border bg-muted/30 p-3 font-mono text-sm">
          <div className="text-muted-foreground">Hello </div>
          <div className="flex items-center">
            <span>wor</span>
            {opStep >= 2 && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-blue-400">X</motion.span>
            )}
            {opStep >= 3 && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-green-400">Y</motion.span>
            )}
            <span>ld!</span>
          </div>
          {/* Cursors */}
          {users.map((u, i) => (
            <motion.div
              key={u.id}
              className={`absolute top-2 h-4 w-0.5 bg-${u.color}-400`}
              style={{ left: `${30 + i * 20 + (opStep > i ? 8 : 0)}%` }}
              animate={{ opacity: u.offline && opStep < 4 ? 0.3 : 1 }}
            />
          ))}
        </div>

        {/* Operation flow */}
        <div className="flex justify-center items-center gap-2 mt-4 flex-wrap">
          {['Edit locally', 'Send op', isOT ? 'Transform' : 'Merge CRDT', 'Apply remote', 'Converge'].map((s, i) => (
            <motion.div
              key={s}
              className={`text-[10px] px-2 py-1 rounded ${
                opStep >= i ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
              }`}
              animate={opStep === i ? { scale: [1, 1.1, 1] } : {}}
            >
              {s}
            </motion.div>
          ))}
        </div>

        {/* Server indicator for OT */}
        {isOT && (
          <div className="flex justify-center mt-3">
            <div className="text-[10px] px-2 py-1 rounded border border-yellow-500/30 bg-yellow-500/10 text-yellow-400">
              Central server sequences operations
            </div>
          </div>
        )}
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">{algorithm.replace(/-/g, ' ')}</h4>
        <p className="text-sm text-muted-foreground">
          {isOT && 'Operations are transformed against concurrent edits to preserve intent. Server establishes a total order. Requires central coordination.'}
          {algorithm === 'crdt-yata' && 'YATA assigns unique IDs to characters. Merging is deterministic without a server. Better for P2P and offline editing.'}
          {algorithm === 'crdt-rga' && 'RGA uses a linked-list with timestamps. Concurrent inserts at same position resolved by ID comparison. No central server needed.'}
        </p>
        {offlineMode && (
          <p className="text-xs text-yellow-400 mt-1">User 2 is offline. Edits accumulate locally and merge on reconnection.</p>
        )}
      </div>
    </div>
  )
}
