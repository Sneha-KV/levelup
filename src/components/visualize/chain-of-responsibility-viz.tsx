'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface ChainOfResponsibilityVizProps {
  handlerCount: number
  requestType: string
  chainStyle: string
}

export function ChainOfResponsibilityViz({ handlerCount, requestType, chainStyle }: ChainOfResponsibilityVizProps) {
  const [activeHandler, setActiveHandler] = useState(-1)
  const [isRunning, setIsRunning] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  const HANDLER_NAMES = ['Auth', 'Validate', 'RateLimit', 'Cache', 'Log', 'Transform', 'Route', 'Fallback']
  const handlers = HANDLER_NAMES.slice(0, handlerCount)

  const handlerForRequest: Record<string, number> = {
    'auth-request': 0,
    'validation-request': 1,
    'logging-request': chainStyle === 'pipeline' ? -1 : 4,
    'unknown-request': -1,
  }

  useEffect(() => { setActiveHandler(-1); setResult(null) }, [handlerCount, requestType, chainStyle])

  useEffect(() => {
    if (!isRunning) return
    let idx = 0
    const iv = setInterval(() => {
      const matchIdx = handlerForRequest[requestType] ?? -1
      if (chainStyle === 'short-circuit') {
        if (idx <= matchIdx || (matchIdx === -1 && idx < handlers.length)) {
          setActiveHandler(idx)
          if (idx === matchIdx) {
            setResult(`Handled by ${handlers[matchIdx]}`)
            setIsRunning(false)
          }
        } else {
          setResult(matchIdx === -1 ? 'Unhandled - fell through chain' : `Handled by ${handlers[matchIdx]}`)
          setIsRunning(false)
        }
      } else {
        // Pipeline/onion - all handlers process
        if (idx < handlers.length) {
          setActiveHandler(idx)
        } else {
          setResult('All handlers processed')
          setIsRunning(false)
        }
      }
      idx++
    }, 500)
    return () => clearInterval(iv)
  }, [isRunning, requestType, chainStyle, handlers])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => { setActiveHandler(-1); setResult(null); setIsRunning(true) }}
          className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all"
        >
          {isRunning ? 'Processing...' : 'Send Request'}
        </button>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">{requestType.replace(/-/g, ' ')}</span>
          <span className="rounded-full bg-purple-500/10 px-2 py-1 text-purple-400">{chainStyle.replace(/-/g, ' ')}</span>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center gap-2 overflow-x-auto">
          {handlers.map((h, i) => {
            const isActive = activeHandler === i
            const isPassed = activeHandler > i
            return (
              <div key={i} className="flex items-center gap-2">
                <motion.div
                  className={`rounded-lg border-2 p-2 min-w-[70px] text-center text-[10px] font-medium ${isActive ? 'border-primary/60 bg-primary/10 text-primary' : isPassed ? 'border-green-500/40 bg-green-500/5 text-green-400' : 'border-border text-muted-foreground'}`}
                  animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ duration: 0.3 }}
                >
                  {h}
                  {chainStyle === 'onion-middleware' && isPassed && (
                    <div className="text-[8px] text-cyan-400">pre+post</div>
                  )}
                </motion.div>
                {i < handlers.length - 1 && <span className="text-muted-foreground/50 text-xs">{'>'}</span>}
              </div>
            )
          })}
        </div>

        {result && (
          <motion.div
            className={`mt-4 text-center text-xs font-medium rounded-lg border p-2 ${result.includes('Unhandled') ? 'border-orange-500/40 text-orange-400' : 'border-green-500/40 text-green-400'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {result}
          </motion.div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Chain of Responsibility</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Pattern: </span>
            {chainStyle === 'short-circuit' && 'Short-circuit: first matching handler processes the request, rest are skipped.'}
            {chainStyle === 'pipeline' && 'Pipeline: every handler processes the request in sequence (like Unix pipes).'}
            {chainStyle === 'onion-middleware' && 'Onion/middleware: each handler wraps the next, running pre-logic, calling next(), then post-logic in reverse.'}
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Real-world: </span>
            Express/Koa middleware, DOM event bubbling, Java servlet filters, validation chains.
          </p>
        </div>
      </div>
    </div>
  )
}
