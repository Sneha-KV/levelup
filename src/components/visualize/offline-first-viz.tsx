'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface OfflineFirstVizProps {
  syncStrategy: string
  networkState: string
  concurrentEditors: number
  showConflict: boolean
}

export function OfflineFirstViz({ syncStrategy, networkState, concurrentEditors, showConflict }: OfflineFirstVizProps) {
  const [simulated, setSimulated] = useState(false)

  const isOffline = networkState === 'offline' || networkState === 'flaky'
  const hasConflict = showConflict && concurrentEditors > 1

  const steps = [
    { label: 'Local Write', icon: '✏️', status: 'always works' },
    { label: 'Sync Queue', icon: '📋', status: isOffline ? 'queued' : 'processing' },
    { label: 'Network', icon: networkState === 'online' ? '🟢' : networkState === 'offline' ? '🔴' : '🟡', status: networkState },
    { label: 'Server', icon: '☁️', status: isOffline ? 'unreachable' : 'synced' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={() => setSimulated(true)} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          Simulate Write
        </button>
        <div className="flex gap-2 text-xs">
          <span className={`rounded-full px-2 py-1 ${networkState === 'online' ? 'bg-green-500/10 text-green-400' : networkState === 'offline' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
            {networkState}
          </span>
          <span className="rounded-full bg-purple-500/10 px-2 py-1 text-purple-400">{syncStrategy}</span>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Offline-First Data Flow</div>

        {/* Pipeline */}
        <div className="flex items-center gap-2">
          {steps.map((step, i) => (
            <div key={step.label} className="flex items-center gap-1">
              <motion.div
                className={`rounded-lg border p-2 text-center min-w-[70px] ${simulated ? (i <= 1 || !isOffline ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5') : 'border-border'}`}
                animate={{ opacity: simulated ? 1 : 0.6 }}
              >
                <div className="text-sm">{step.icon}</div>
                <div className="text-[9px] mt-0.5">{step.label}</div>
                {simulated && <div className="text-[8px] text-muted-foreground mt-0.5">{step.status}</div>}
              </motion.div>
              {i < steps.length - 1 && (
                <span className={`text-muted-foreground/30 ${isOffline && i >= 2 ? 'line-through' : ''}`}>→</span>
              )}
            </div>
          ))}
        </div>

        {/* Concurrent editors */}
        {concurrentEditors > 1 && simulated && (
          <div className="border-t border-border/30 pt-3">
            <div className="text-xs text-muted-foreground mb-2">{concurrentEditors} concurrent editors</div>
            <div className="flex gap-2">
              {Array.from({ length: concurrentEditors }).map((_, i) => (
                <motion.div key={i} className="rounded border p-2 flex-1 text-center" initial={{ y: 10 }} animate={{ y: 0 }} transition={{ delay: i * 0.1 }}>
                  <div className="text-xs">Editor {i + 1}</div>
                  <div className="text-[9px] text-muted-foreground mt-1">{i === 0 ? 'Edit: "Hello"' : 'Edit: "World"'}</div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Conflict */}
        {hasConflict && simulated && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`p-2 rounded-lg border text-xs ${syncStrategy === 'crdt' ? 'border-green-500/30 text-green-400' : 'border-yellow-500/30 text-yellow-400'}`}>
            {syncStrategy === 'crdt' && 'CRDT auto-merges: both edits preserved without conflict ("HelloWorld")'}
            {syncStrategy === 'optimistic-lww' && 'Last-write-wins: Editor 2 overwrites Editor 1. Data may be lost.'}
            {syncStrategy === 'operational-transform' && 'OT transforms operations to preserve intent of both editors.'}
            {syncStrategy === 'manual-resolution' && 'Conflict detected! User must manually choose which version to keep.'}
          </motion.div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Offline-First Architecture</h4>
        <p className="text-sm text-foreground/80">
          {syncStrategy === 'crdt' && 'CRDTs (Conflict-free Replicated Data Types) guarantee automatic merge without conflicts. Each operation is commutative and idempotent. Used by Figma and Linear.'}
          {syncStrategy === 'optimistic-lww' && 'Last-write-wins is simple: the most recent write overwrites previous ones. Fast but can silently lose concurrent edits.'}
          {syncStrategy === 'operational-transform' && 'OT transforms concurrent operations against each other to preserve user intent. Used by Google Docs. Complex to implement correctly.'}
          {syncStrategy === 'manual-resolution' && 'Manual resolution presents conflicts to users (like git merge conflicts). Safest for important data but interrupts workflow.'}
        </p>
      </div>
    </div>
  )
}
