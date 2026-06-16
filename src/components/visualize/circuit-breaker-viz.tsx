'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface CircuitBreakerVizProps {
  failureRate: number
  threshold: number
  resetTimeout: number
}

type CircuitState = 'CLOSED' | 'OPEN' | 'HALF-OPEN'

export function CircuitBreakerViz({ failureRate, threshold, resetTimeout }: CircuitBreakerVizProps) {
  const [state, setState] = useState<CircuitState>('CLOSED')
  const [isRunning, setIsRunning] = useState(false)
  const [requests, setRequests] = useState({ success: 0, failure: 0, rejected: 0 })
  const [windowFailures, setWindowFailures] = useState(0)
  const [windowTotal, setWindowTotal] = useState(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setState('CLOSED')
    setRequests({ success: 0, failure: 0, rejected: 0 })
    setWindowFailures(0)
    setWindowTotal(0)
  }, [failureRate, threshold, resetTimeout])

  useEffect(() => {
    if (!isRunning) return
    const iv = setInterval(() => {
      if (state === 'OPEN') {
        setRequests((r) => ({ ...r, rejected: r.rejected + 1 }))
        return
      }

      const failed = Math.random() * 100 < failureRate
      if (failed) {
        setRequests((r) => ({ ...r, failure: r.failure + 1 }))
        setWindowFailures((f) => f + 1)
      } else {
        setRequests((r) => ({ ...r, success: r.success + 1 }))
        if (state === 'HALF-OPEN') {
          setState('CLOSED')
          setWindowFailures(0)
          setWindowTotal(0)
        }
      }
      setWindowTotal((t) => {
        const newTotal = t + 1
        const currentFailRate = ((windowFailures + (failed ? 1 : 0)) / newTotal) * 100
        if (newTotal >= 5 && currentFailRate >= threshold && state === 'CLOSED') {
          setState('OPEN')
          if (timerRef.current) clearTimeout(timerRef.current)
          timerRef.current = setTimeout(() => {
            setState('HALF-OPEN')
            setWindowFailures(0)
            setWindowTotal(0)
          }, resetTimeout * 1000)
        }
        return newTotal
      })
    }, 300)
    return () => clearInterval(iv)
  }, [isRunning, state, failureRate, threshold, resetTimeout, windowFailures])

  useEffect(() => { return () => { if (timerRef.current) clearTimeout(timerRef.current) } }, [])

  const stateColor = state === 'CLOSED' ? 'green' : state === 'OPEN' ? 'red' : 'yellow'

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${isRunning ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'}`}
        >
          {isRunning ? 'Stop' : 'Start Requests'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="text-green-400">OK: {requests.success}</span>
          <span className="text-red-400">Fail: {requests.failure}</span>
          <span className="text-orange-400">Rejected: {requests.rejected}</span>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-center gap-8">
          {(['CLOSED', 'OPEN', 'HALF-OPEN'] as CircuitState[]).map((s) => (
            <motion.div
              key={s}
              className={`rounded-xl border-2 p-4 text-center min-w-[100px] ${state === s ? `border-${stateColor}-500/60 bg-${stateColor}-500/10` : 'border-border bg-card opacity-40'}`}
              animate={state === s ? { scale: [1, 1.05, 1] } : {}}
              transition={{ duration: 1, repeat: Infinity }}
            >
              <div className={`text-sm font-bold ${state === s ? `text-${stateColor}-400` : 'text-muted-foreground'}`}>{s}</div>
              <div className="text-[10px] text-muted-foreground mt-1">
                {s === 'CLOSED' && 'Requests pass through'}
                {s === 'OPEN' && 'All requests rejected'}
                {s === 'HALF-OPEN' && 'Probe request sent'}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-4 flex justify-center">
          <div className="text-xs text-muted-foreground">
            Window: {windowTotal} requests | {windowTotal > 0 ? Math.round((windowFailures / windowTotal) * 100) : 0}% failure rate | Threshold: {threshold}%
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Circuit Breaker Pattern</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">States: </span>
            CLOSED (normal operation) then OPEN (fast-fail, no calls to downstream) then HALF-OPEN (probe to test recovery). Prevents cascade failures.
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Configuration: </span>
            Trip at {threshold}% failure rate. Reset timeout: {resetTimeout}s. In HALF-OPEN, one successful request closes the circuit.
          </p>
        </div>
      </div>
    </div>
  )
}
