'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface StateMachineVizProps {
  machineType: string
  showGuards: string
  animationSpeed: number
}

interface StateNode {
  id: string
  label: string
  transitions: { target: string; event: string; guard?: string }[]
}

const MACHINES: Record<string, StateNode[]> = {
  'order-lifecycle': [
    { id: 'created', label: 'Created', transitions: [{ target: 'paid', event: 'PAY', guard: 'validPayment' }, { target: 'cancelled', event: 'CANCEL' }] },
    { id: 'paid', label: 'Paid', transitions: [{ target: 'processing', event: 'PROCESS' }, { target: 'refunded', event: 'REFUND' }] },
    { id: 'processing', label: 'Processing', transitions: [{ target: 'shipped', event: 'SHIP' }] },
    { id: 'shipped', label: 'Shipped', transitions: [{ target: 'delivered', event: 'DELIVER' }] },
    { id: 'delivered', label: 'Delivered', transitions: [] },
    { id: 'cancelled', label: 'Cancelled', transitions: [] },
    { id: 'refunded', label: 'Refunded', transitions: [] },
  ],
  'auth-flow': [
    { id: 'idle', label: 'Idle', transitions: [{ target: 'authenticating', event: 'LOGIN' }] },
    { id: 'authenticating', label: 'Authenticating', transitions: [{ target: 'authenticated', event: 'SUCCESS' }, { target: 'error', event: 'FAILURE' }] },
    { id: 'authenticated', label: 'Authenticated', transitions: [{ target: 'idle', event: 'LOGOUT' }, { target: 'refreshing', event: 'TOKEN_EXPIRE' }] },
    { id: 'refreshing', label: 'Refreshing', transitions: [{ target: 'authenticated', event: 'REFRESH_OK' }, { target: 'idle', event: 'REFRESH_FAIL' }] },
    { id: 'error', label: 'Error', transitions: [{ target: 'idle', event: 'RETRY' }] },
  ],
  'media-player': [
    { id: 'stopped', label: 'Stopped', transitions: [{ target: 'playing', event: 'PLAY' }] },
    { id: 'playing', label: 'Playing', transitions: [{ target: 'paused', event: 'PAUSE' }, { target: 'stopped', event: 'STOP' }] },
    { id: 'paused', label: 'Paused', transitions: [{ target: 'playing', event: 'PLAY' }, { target: 'stopped', event: 'STOP' }] },
  ],
  'tcp-connection': [
    { id: 'closed', label: 'CLOSED', transitions: [{ target: 'syn-sent', event: 'connect()' }] },
    { id: 'syn-sent', label: 'SYN_SENT', transitions: [{ target: 'established', event: 'SYN+ACK' }] },
    { id: 'established', label: 'ESTABLISHED', transitions: [{ target: 'fin-wait', event: 'close()' }] },
    { id: 'fin-wait', label: 'FIN_WAIT', transitions: [{ target: 'closed', event: 'ACK' }] },
  ],
}

export function StateMachineViz({ machineType, showGuards, animationSpeed }: StateMachineVizProps) {
  const states = MACHINES[machineType] || MACHINES['order-lifecycle']
  const [currentState, setCurrentState] = useState(states[0].id)
  const [history, setHistory] = useState<string[]>([states[0].id])

  const currentNode = states.find((s) => s.id === currentState)
  const availableTransitions = currentNode?.transitions || []

  const transition = (target: string, event: string) => {
    setCurrentState(target)
    setHistory((h) => [...h.slice(-8), target])
  }

  const reset = () => {
    setCurrentState(states[0].id)
    setHistory([states[0].id])
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={reset} className="rounded-lg px-4 py-2 text-sm font-medium bg-orange-500/10 text-orange-400 hover:bg-orange-500/20 transition-all">
          Reset
        </button>
        <span className="text-xs text-muted-foreground">Current: <span className="font-bold text-primary">{currentNode?.label}</span></span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex flex-wrap justify-center gap-3">
          {states.map((state) => (
            <motion.div
              key={state.id}
              className={`rounded-lg border-2 p-2 min-w-[80px] text-center ${currentState === state.id ? 'border-primary/60 bg-primary/10' : history.includes(state.id) ? 'border-green-500/30 bg-green-500/5' : 'border-border'}`}
              animate={currentState === state.id ? { scale: [1, 1.05, 1] } : {}}
              transition={{ duration: 1 / Math.max(1, animationSpeed / 3), repeat: Infinity }}
            >
              <div className={`text-[10px] font-medium ${currentState === state.id ? 'text-primary' : 'text-muted-foreground'}`}>{state.label}</div>
              {state.transitions.length === 0 && <div className="text-[8px] text-muted-foreground">(final)</div>}
            </motion.div>
          ))}
        </div>

        {/* Available transitions */}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {availableTransitions.map((t) => (
            <button
              key={t.target}
              onClick={() => transition(t.target, t.event)}
              className="rounded border border-primary/40 bg-primary/5 px-2 py-1 text-[10px] font-mono text-primary hover:bg-primary/10 transition-colors"
            >
              {t.event} {'>'} {t.target}
              {showGuards !== 'states-only' && t.guard && <span className="text-yellow-400 ml-1">[{t.guard}]</span>}
            </button>
          ))}
          {availableTransitions.length === 0 && (
            <div className="text-[10px] text-muted-foreground">No transitions available (terminal state)</div>
          )}
        </div>

        <div className="mt-3 text-center text-[9px] text-muted-foreground">
          History: {history.join(' > ')}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">State Machine</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Purpose: </span>
            Model finite states with explicit transitions. Makes impossible states unrepresentable and all state changes predictable.
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Machine: </span>
            {machineType === 'order-lifecycle' && 'Order lifecycle: created > paid > processing > shipped > delivered, with cancel/refund branches.'}
            {machineType === 'auth-flow' && 'Auth flow: idle > authenticating > authenticated, with token refresh and error recovery.'}
            {machineType === 'media-player' && 'Media player: stopped > playing > paused. Simple but demonstrates core FSM concepts.'}
            {machineType === 'tcp-connection' && 'TCP connection: models the three-way handshake and teardown protocol.'}
          </p>
        </div>
      </div>
    </div>
  )
}
