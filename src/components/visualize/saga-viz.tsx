'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface SagaVizProps {
  stepCount: number
  failureAtStep: number
  sagaType: string
}

type StepStatus = 'pending' | 'running' | 'success' | 'failed' | 'compensating' | 'compensated'

interface SagaStep {
  id: number
  name: string
  status: StepStatus
}

const STEP_NAMES = ['Reserve Inventory', 'Process Payment', 'Create Order', 'Send Notification', 'Update Analytics', 'Ship Package', 'Email Receipt']

export function SagaViz({ stepCount, failureAtStep, sagaType }: SagaVizProps) {
  const [steps, setSteps] = useState<SagaStep[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [phase, setPhase] = useState<'forward' | 'compensating' | 'done'>('forward')

  useEffect(() => {
    setSteps(Array.from({ length: stepCount }, (_, i) => ({ id: i, name: STEP_NAMES[i % STEP_NAMES.length], status: 'pending' })))
    setPhase('forward')
  }, [stepCount, failureAtStep, sagaType])

  useEffect(() => {
    if (!isRunning) return
    let currentIdx = 0
    let compensateIdx = -1

    const iv = setInterval(() => {
      if (phase === 'forward') {
        if (currentIdx >= stepCount) {
          setPhase('done')
          setIsRunning(false)
          return
        }
        if (failureAtStep > 0 && currentIdx + 1 === failureAtStep) {
          setSteps((p) => p.map((s, i) => i === currentIdx ? { ...s, status: 'failed' } : s))
          setPhase('compensating')
          compensateIdx = currentIdx - 1
        } else {
          setSteps((p) => p.map((s, i) => i === currentIdx ? { ...s, status: 'success' } : s))
        }
        currentIdx++
      } else if (phase === 'compensating') {
        if (compensateIdx < 0) {
          setPhase('done')
          setIsRunning(false)
          return
        }
        setSteps((p) => p.map((s, i) => i === compensateIdx ? { ...s, status: 'compensated' } : s))
        compensateIdx--
      }
    }, 500)
    return () => clearInterval(iv)
  }, [isRunning, phase, stepCount, failureAtStep])

  const statusColor = (s: StepStatus) => {
    if (s === 'success') return 'border-green-500/50 bg-green-500/10 text-green-400'
    if (s === 'failed') return 'border-red-500/50 bg-red-500/10 text-red-400'
    if (s === 'compensated') return 'border-orange-500/50 bg-orange-500/10 text-orange-400'
    if (s === 'running') return 'border-primary/50 bg-primary/10 text-primary'
    return 'border-border text-muted-foreground'
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => { setSteps((p) => p.map((s) => ({ ...s, status: 'pending' }))); setPhase('forward'); setIsRunning(true) }}
          className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all"
        >
          {isRunning ? 'Running...' : 'Execute Saga'}
        </button>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-indigo-500/10 px-2 py-1 text-indigo-400">{sagaType}</span>
          {failureAtStep > 0 && <span className="rounded-full bg-red-500/10 px-2 py-1 text-red-400">Fails at step {failureAtStep}</span>}
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center gap-2 overflow-x-auto">
          {steps.map((step, i) => (
            <div key={step.id} className="flex items-center gap-2">
              <motion.div
                className={`rounded-lg border-2 p-2 min-w-[80px] text-center ${statusColor(step.status)}`}
                animate={step.status === 'success' || step.status === 'failed' ? { scale: [1, 1.05, 1] } : step.status === 'compensated' ? { x: [0, -3, 0] } : {}}
                transition={{ duration: 0.3 }}
              >
                <div className="text-[10px] font-medium">{step.name.split(' ')[0]}</div>
                <div className="text-[8px] mt-0.5 capitalize">{step.status}</div>
              </motion.div>
              {i < steps.length - 1 && <span className="text-muted-foreground/50 text-xs">{phase === 'compensating' ? '<' : '>'}</span>}
            </div>
          ))}
        </div>

        {phase === 'compensating' && (
          <motion.div className="mt-3 text-center text-xs text-orange-400" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            Compensating transactions executing in reverse order...
          </motion.div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Saga Pattern</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Purpose: </span>
            Manage distributed transactions across microservices without 2PC. Each step has a compensating action that undoes its effect on failure.
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Coordination: </span>
            {sagaType === 'orchestration' && 'Orchestrator: central coordinator drives the saga, calling each step and handling failures. Simpler to reason about.'}
            {sagaType === 'choreography' && 'Choreography: each service emits events that trigger the next step. No central coordinator. More decoupled but harder to debug.'}
          </p>
        </div>
      </div>
    </div>
  )
}
