'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface DistributedTransactionVizProps {
  pattern: string
  serviceCount: number
  failurePoint: string
  showCompensation: boolean
}

export function DistributedTransactionViz({ pattern, serviceCount, failurePoint, showCompensation }: DistributedTransactionVizProps) {
  const [step, setStep] = useState(0)
  const services = ['Order', 'Payment', 'Inventory', 'Shipping', 'Notification', 'Analytics'].slice(0, serviceCount)
  const failStep = failurePoint === 'step-2' ? 1 : failurePoint === 'step-3' ? 2 : -1
  const isFailing = failStep >= 0 || failurePoint === 'coordinator' || failurePoint === 'network-partition'
  const is2PC = pattern === 'two-phase-commit'

  useEffect(() => {
    const maxSteps = isFailing && showCompensation ? serviceCount + 3 : serviceCount + 1
    const interval = setInterval(() => setStep((s) => (s + 1) % maxSteps), 900)
    return () => clearInterval(interval)
  }, [serviceCount, isFailing, showCompensation])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6" style={{ minHeight: 200 }}>
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4 text-center">
          {pattern.replace(/-/g, ' ')} | {serviceCount} services
          {failurePoint !== 'none' && <span className="ml-2 text-red-400">Failure: {failurePoint}</span>}
        </div>

        {/* Services row */}
        <div className="flex items-center justify-center gap-3 flex-wrap">
          {is2PC && (
            <motion.div
              className={`rounded-lg border-2 px-3 py-2 text-xs font-mono ${
                failurePoint === 'coordinator' && step > 1 ? 'border-red-500/50 bg-red-500/10' : 'border-yellow-500/50 bg-yellow-500/10'
              }`}
              animate={step === 0 ? { scale: [1, 1.05, 1] } : {}}
            >
              {failurePoint === 'coordinator' && step > 1 ? 'COORD DOWN' : 'Coordinator'}
            </motion.div>
          )}
          {services.map((svc, i) => {
            const isActive = step > i
            const isFailed = failStep === i && step > i
            const isCompensating = isFailing && showCompensation && step > serviceCount && step - serviceCount <= i && i < failStep
            return (
              <motion.div
                key={svc}
                className={`rounded-lg border-2 px-3 py-2 text-xs font-mono ${
                  isFailed ? 'border-red-500/50 bg-red-500/10' :
                  isCompensating ? 'border-orange-500/50 bg-orange-500/10' :
                  isActive ? 'border-green-500/50 bg-green-500/10' : 'border-border bg-card'
                }`}
                animate={step === i + 1 ? { scale: [1, 1.08, 1] } : {}}
                transition={{ duration: 0.3 }}
              >
                <div className="flex flex-col items-center gap-1">
                  <span>{svc}</span>
                  <span className="text-[10px]">
                    {isFailed ? 'FAILED' : isCompensating ? 'UNDO' : isActive ? 'OK' : '...'}
                  </span>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Phase indicator */}
        <div className="flex justify-center mt-4 gap-2">
          {is2PC ? (
            <>
              <span className={`text-[10px] px-2 py-0.5 rounded ${step >= 1 ? 'bg-blue-500/20 text-blue-400' : 'bg-muted text-muted-foreground'}`}>Prepare</span>
              <span className={`text-[10px] px-2 py-0.5 rounded ${step >= serviceCount ? 'bg-green-500/20 text-green-400' : 'bg-muted text-muted-foreground'}`}>Commit</span>
            </>
          ) : (
            <>
              <span className={`text-[10px] px-2 py-0.5 rounded ${step >= 1 ? 'bg-blue-500/20 text-blue-400' : 'bg-muted text-muted-foreground'}`}>Execute</span>
              {isFailing && showCompensation && (
                <span className={`text-[10px] px-2 py-0.5 rounded ${step > serviceCount ? 'bg-orange-500/20 text-orange-400' : 'bg-muted text-muted-foreground'}`}>Compensate</span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">{pattern.replace(/-/g, ' ')}</h4>
        <p className="text-sm text-muted-foreground">
          {is2PC && 'Coordinator asks all to prepare, then commit. Strong consistency but blocking if coordinator fails.'}
          {pattern === 'saga-choreography' && 'Each service emits events triggering the next. Decentralized but harder to trace.'}
          {pattern === 'saga-orchestration' && 'Central orchestrator drives each step. On failure, compensating transactions undo prior steps.'}
        </p>
        {isFailing && showCompensation && !is2PC && (
          <p className="text-xs text-orange-400">Compensating actions roll back completed steps in reverse order.</p>
        )}
      </div>
    </div>
  )
}
