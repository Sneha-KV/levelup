'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface WebWorkersVizProps {
  taskDuration: number
  executionMode: string
  transferMode: string
  showFrameDrops: boolean
}

export function WebWorkersViz({ taskDuration, executionMode, transferMode, showFrameDrops }: WebWorkersVizProps) {
  const [step, setStep] = useState(0)
  const isMainThread = executionMode === 'main-thread'
  const framesDropped = isMainThread ? Math.floor(taskDuration / 16) : 0

  useEffect(() => {
    const interval = setInterval(() => setStep((s) => (s + 1) % 6), 700)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6" style={{ minHeight: 220 }}>
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4 text-center">
          {executionMode.replace(/-/g, ' ')} | {taskDuration}ms task | Transfer: {transferMode.replace(/-/g, ' ')}
        </div>

        {/* Thread visualization */}
        <div className="space-y-3 max-w-sm mx-auto">
          {/* Main Thread */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono w-16 text-right text-muted-foreground">Main</span>
            <div className="flex-1 h-8 rounded border border-border bg-muted/20 relative overflow-hidden flex items-center">
              {isMainThread && step >= 2 && step <= 4 ? (
                <motion.div
                  className="absolute inset-0 bg-red-500/30 flex items-center justify-center"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                >
                  <span className="text-[10px] text-red-400 font-medium">BLOCKED ({taskDuration}ms)</span>
                </motion.div>
              ) : (
                <div className="flex gap-0.5 px-1">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="h-4 w-1 rounded-sm bg-green-400/60"
                      animate={{ scaleY: [0.5, 1, 0.5] }}
                      transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.06 }}
                    />
                  ))}
                  <span className="text-[10px] text-green-400 ml-2">60fps UI</span>
                </div>
              )}
            </div>
          </div>

          {/* Worker Thread(s) */}
          {!isMainThread && (
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono w-16 text-right text-muted-foreground">
                {executionMode === 'worker-pool' ? 'Pool' : 'Worker'}
              </span>
              <div className="flex-1 h-8 rounded border border-border bg-muted/20 relative overflow-hidden flex items-center">
                {step >= 2 && step <= 4 ? (
                  <motion.div
                    className="absolute inset-0 bg-blue-500/30 flex items-center justify-center"
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                  >
                    <span className="text-[10px] text-blue-400 font-medium">Computing... ({taskDuration}ms)</span>
                  </motion.div>
                ) : (
                  <span className="text-[10px] text-muted-foreground px-2">Idle</span>
                )}
              </div>
            </div>
          )}

          {/* Data transfer */}
          {!isMainThread && step === 1 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center">
              <span className="text-[10px] px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400">
                {transferMode === 'structured-clone' ? 'Copying data...' :
                 transferMode === 'transferable' ? 'Transferring (zero-copy)...' : 'Shared buffer (no transfer)'}
              </span>
            </motion.div>
          )}
        </div>

        {/* Frame drops */}
        {showFrameDrops && (
          <div className="flex justify-center mt-4">
            <div className={`text-xs px-3 py-1.5 rounded ${
              framesDropped > 0 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
            }`}>
              {framesDropped > 0 ? `${framesDropped} frames dropped (${Math.round(taskDuration / 16) * 16}ms jank)` : 'Zero frames dropped — smooth 60fps'}
            </div>
          </div>
        )}
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">{executionMode.replace(/-/g, ' ')}</h4>
        <p className="text-sm text-muted-foreground">
          {isMainThread && `Running a ${taskDuration}ms task on the main thread blocks rendering. Users see UI freeze and dropped frames.`}
          {executionMode === 'dedicated-worker' && `Offloading to a dedicated worker keeps main thread free for 60fps rendering during the ${taskDuration}ms computation.`}
          {executionMode === 'shared-worker' && 'Shared worker persists across tabs. Multiple pages share one computation context.'}
          {executionMode === 'worker-pool' && 'Pool of workers handles concurrent tasks. Distributes work across available CPU cores.'}
        </p>
        <p className="text-xs text-muted-foreground">
          Transfer: {transferMode === 'structured-clone' ? 'Deep copy (safe but slow for large data)' :
           transferMode === 'transferable' ? 'Ownership transfer (zero-copy, original becomes unusable)' :
           'SharedArrayBuffer (true shared memory, requires Atomics for synchronization)'}
        </p>
      </div>
    </div>
  )
}
