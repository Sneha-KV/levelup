'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface KeyValueStoreVizProps {
  operation: string
  replicationFactor: number
  showBloomFilter: boolean
}

interface AnimStep {
  id: string
  label: string
  active: boolean
  highlighted: boolean
}

export function KeyValueStoreViz({ operation, replicationFactor, showBloomFilter }: KeyValueStoreVizProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [currentStep, setCurrentStep] = useState(-1)
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set())

  const writePathSteps: AnimStep[] = [
    { id: 'client', label: 'Client PUT(k, v)', active: false, highlighted: false },
    { id: 'wal', label: 'Append to WAL', active: false, highlighted: false },
    { id: 'memtable', label: 'Write to Memtable', active: false, highlighted: false },
    { id: 'flush', label: 'Flush to SSTable', active: false, highlighted: false },
    { id: 'ack', label: 'ACK to Client', active: false, highlighted: false },
  ]

  const readPathSteps: AnimStep[] = [
    { id: 'client', label: 'Client GET(k)', active: false, highlighted: false },
    { id: 'memtable-check', label: 'Check Memtable', active: false, highlighted: false },
    ...(showBloomFilter
      ? [{ id: 'bloom', label: 'Bloom Filter Check', active: false, highlighted: false }]
      : []),
    { id: 'sstable', label: 'Search SSTables', active: false, highlighted: false },
    { id: 'response', label: 'Return Value', active: false, highlighted: false },
  ]

  const replicationSteps: AnimStep[] = [
    { id: 'client', label: 'Client PUT(k, v)', active: false, highlighted: false },
    { id: 'coordinator', label: 'Coordinator Node', active: false, highlighted: false },
    { id: 'replicate', label: `Replicate to ${replicationFactor} nodes`, active: false, highlighted: false },
    { id: 'quorum', label: `Wait for W acks (W=${Math.ceil(replicationFactor / 2) + (replicationFactor > 1 ? 0 : 0)})`, active: false, highlighted: false },
    { id: 'ack', label: 'ACK to Client', active: false, highlighted: false },
  ]

  const steps = operation === 'write-path' ? writePathSteps : operation === 'read-path' ? readPathSteps : replicationSteps

  useEffect(() => {
    setCurrentStep(-1)
    setCompletedSteps(new Set())
    setIsRunning(false)
  }, [operation, replicationFactor, showBloomFilter])

  useEffect(() => {
    if (!isRunning) return
    if (currentStep >= steps.length - 1) {
      setIsRunning(false)
      return
    }
    const timer = setTimeout(() => {
      setCurrentStep((s) => {
        const next = s + 1
        setCompletedSteps((prev) => new Set([...prev, next]))
        return next
      })
    }, 800)
    return () => clearTimeout(timer)
  }, [isRunning, currentStep, steps.length])

  const handleStart = () => {
    setCurrentStep(-1)
    setCompletedSteps(new Set())
    setIsRunning(true)
    setTimeout(() => {
      setCurrentStep(0)
      setCompletedSteps(new Set([0]))
    }, 100)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={handleStart}
          className="rounded-lg px-4 py-2 text-sm font-medium transition-all bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
        >
          {isRunning ? 'Running...' : 'Run Animation'}
        </button>
        <div className="text-xs text-muted-foreground">
          {operation === 'write-path' && 'Write: Client → WAL → Memtable → SSTable'}
          {operation === 'read-path' && 'Read: Memtable → Bloom Filter → SSTables'}
          {operation === 'replication' && `Replication Factor: N=${replicationFactor}`}
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        {/* Step visualization */}
        <div className="flex flex-col gap-2">
          {steps.map((step, i) => {
            const isActive = currentStep === i
            const isCompleted = completedSteps.has(i)
            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0.4, x: -10 }}
                animate={{
                  opacity: isCompleted ? 1 : 0.4,
                  x: isCompleted ? 0 : -10,
                }}
                transition={{ duration: 0.3 }}
                className="flex items-center gap-3"
              >
                {/* Connector line */}
                {i > 0 && (
                  <div className="absolute ml-4 -mt-8 h-4 w-0.5 bg-border" />
                )}
                {/* Step indicator */}
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-blue-500 text-white ring-2 ring-blue-500/30'
                      : isCompleted
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {isCompleted && !isActive ? '✓' : i + 1}
                </div>
                {/* Step label */}
                <div
                  className={`flex-1 rounded-lg border px-4 py-2.5 text-sm transition-all ${
                    isActive
                      ? 'border-blue-500/50 bg-blue-500/10 text-blue-300 font-medium'
                      : isCompleted
                        ? 'border-green-500/30 bg-green-500/5 text-foreground'
                        : 'border-border text-muted-foreground'
                  }`}
                >
                  {step.label}
                </div>
                {/* Arrow */}
                {i < steps.length - 1 && (
                  <motion.span
                    animate={{ opacity: isCompleted ? 1 : 0.3 }}
                    className="text-muted-foreground text-lg"
                  >
                    ↓
                  </motion.span>
                )}
              </motion.div>
            )
          })}
        </div>

        {/* Replication node visualization */}
        {operation === 'replication' && (
          <div className="mt-6 border-t pt-4">
            <p className="text-xs font-medium text-muted-foreground mb-3">Hash Ring Nodes</p>
            <div className="flex justify-center gap-3 flex-wrap">
              {Array.from({ length: Math.max(replicationFactor + 2, 5) }, (_, i) => {
                const isReplica = i < replicationFactor
                const isReached = completedSteps.has(2) && isReplica
                return (
                  <motion.div
                    key={i}
                    animate={{
                      scale: isReached ? 1.1 : 1,
                      borderColor: isReached ? 'rgb(34 197 94)' : isReplica ? 'rgb(59 130 246)' : 'rgb(63 63 70)',
                    }}
                    className={`flex h-12 w-12 items-center justify-center rounded-full border-2 text-xs font-mono ${
                      isReached
                        ? 'bg-green-500/10 text-green-400'
                        : isReplica
                          ? 'bg-blue-500/10 text-blue-400'
                          : 'bg-muted/30 text-muted-foreground'
                    }`}
                  >
                    N{i + 1}
                  </motion.div>
                )
              })}
            </div>
            <p className="text-xs text-center text-muted-foreground mt-2">
              {replicationFactor > 1
                ? `Data stored on ${replicationFactor} replicas (blue). Quorum W=${Math.ceil(replicationFactor / 2 + 0.1)} needed for write.`
                : 'Single replica - no fault tolerance.'}
            </p>
          </div>
        )}

        {/* Write path detail */}
        {operation === 'write-path' && currentStep >= 3 && (
          <div className="mt-6 border-t pt-4">
            <p className="text-xs font-medium text-muted-foreground mb-2">Storage Layers</p>
            <div className="flex gap-2 items-end">
              <div className="flex-1 rounded border border-yellow-500/30 bg-yellow-500/5 p-2 text-center">
                <div className="text-[10px] text-yellow-400 font-medium">WAL</div>
                <div className="text-[10px] text-muted-foreground">Sequential log</div>
              </div>
              <span className="text-muted-foreground">→</span>
              <div className="flex-1 rounded border border-blue-500/30 bg-blue-500/5 p-2 text-center">
                <div className="text-[10px] text-blue-400 font-medium">Memtable</div>
                <div className="text-[10px] text-muted-foreground">Sorted (skip list)</div>
              </div>
              <span className="text-muted-foreground">→</span>
              <div className="flex-1 rounded border border-green-500/30 bg-green-500/5 p-2 text-center">
                <div className="text-[10px] text-green-400 font-medium">SSTable</div>
                <div className="text-[10px] text-muted-foreground">Immutable on disk</div>
              </div>
            </div>
          </div>
        )}

        {/* Read path detail with bloom filter */}
        {operation === 'read-path' && showBloomFilter && currentStep >= 1 && (
          <div className="mt-6 border-t pt-4">
            <p className="text-xs font-medium text-muted-foreground mb-2">Bloom Filter Effect</p>
            <div className="grid grid-cols-4 gap-2">
              {['SST-1', 'SST-2', 'SST-3', 'SST-4'].map((sst, i) => {
                const passes = i === 2 // Only one SSTable actually has the key
                return (
                  <div
                    key={sst}
                    className={`rounded border p-2 text-center text-[10px] ${
                      passes
                        ? 'border-green-500/30 bg-green-500/5 text-green-400'
                        : 'border-red-500/20 bg-red-500/5 text-red-400 line-through'
                    }`}
                  >
                    {sst}
                    <div className="text-[9px] mt-0.5">{passes ? 'Maybe has key' : 'Definitely no'}</div>
                  </div>
                )
              })}
            </div>
            <p className="text-[10px] text-muted-foreground mt-1">
              Bloom filter skips 3/4 SSTables, avoiding unnecessary disk reads.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
