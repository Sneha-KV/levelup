'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface RaftConsensusVizProps {
  clusterSize: number
  scenario: string
  networkDelay: number
}

type NodeRole = 'follower' | 'candidate' | 'leader' | 'partitioned'

interface RaftNode {
  id: number
  role: NodeRole
  term: number
  votedFor: number | null
  log: number
}

export function RaftConsensusViz({ clusterSize, scenario, networkDelay }: RaftConsensusVizProps) {
  const [nodes, setNodes] = useState<RaftNode[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [step, setStep] = useState(0)
  const [status, setStatus] = useState('Cluster idle')

  useEffect(() => {
    setNodes(Array.from({ length: clusterSize }, (_, i) => ({ id: i, role: 'follower', term: 0, votedFor: null, log: 0 })))
    setStep(0)
    setStatus('Cluster idle - press Start to begin')
  }, [clusterSize, scenario])

  useEffect(() => {
    if (!isRunning) return
    const iv = setInterval(() => {
      setStep((s) => {
        const next = s + 1
        runStep(next)
        return next
      })
    }, Math.max(300, networkDelay * 5))
    return () => clearInterval(iv)
  }, [isRunning, scenario, networkDelay, clusterSize])

  const runStep = (s: number) => {
    if (scenario === 'leader-election') {
      if (s === 1) { setStatus('Election timeout on Node 1 - becomes Candidate'); setNodes((p) => p.map((n, i) => i === 0 ? { ...n, role: 'candidate', term: 1 } : n)) }
      else if (s === 2) { setStatus('Requesting votes from cluster...'); }
      else if (s === 3) { setStatus('Majority votes received - Node 1 elected Leader'); setNodes((p) => p.map((n, i) => i === 0 ? { ...n, role: 'leader' } : { ...n, votedFor: 0 })) }
      else if (s >= 4) { setStatus('Leader sending heartbeats'); setNodes((p) => p.map((n) => ({ ...n, log: n.log + (n.role === 'leader' ? 1 : 0) }))) }
    } else if (scenario === 'network-partition') {
      if (s === 1) { setStatus('Leader elected (Node 1)'); setNodes((p) => p.map((n, i) => i === 0 ? { ...n, role: 'leader', term: 1 } : n)) }
      else if (s === 2) { setStatus('Network partition! Nodes split 3-2'); setNodes((p) => p.map((n, i) => i >= 3 ? { ...n, role: 'partitioned' } : n)) }
      else if (s === 3) { setStatus('Minority partition cannot form quorum - unavailable') }
      else if (s >= 4) { setStatus('Majority partition continues serving writes') }
    } else if (scenario === 'log-replication') {
      if (s === 1) { setStatus('Leader elected'); setNodes((p) => p.map((n, i) => i === 0 ? { ...n, role: 'leader', term: 1 } : n)) }
      else if (s >= 2) { setStatus(`Replicating entry ${s - 1} to followers`); setNodes((p) => p.map((n) => ({ ...n, log: n.role === 'leader' ? s - 1 : Math.min(s - 2, n.log + 1) }))) }
    } else {
      if (s === 1) { setStatus('Leader (Node 1) crashes!'); setNodes((p) => p.map((n, i) => i === 0 ? { ...n, role: 'partitioned' } : n)) }
      else if (s === 2) { setStatus('Followers detect timeout - Node 2 becomes Candidate'); setNodes((p) => p.map((n, i) => i === 1 ? { ...n, role: 'candidate', term: 2 } : n)) }
      else if (s === 3) { setStatus('Node 2 elected new Leader'); setNodes((p) => p.map((n, i) => i === 1 ? { ...n, role: 'leader' } : n)) }
      else if (s >= 4) { setStatus('New leader serving requests') }
    }
  }

  const roleColor = (role: NodeRole) => {
    if (role === 'leader') return 'border-green-500/60 bg-green-500/10'
    if (role === 'candidate') return 'border-yellow-500/60 bg-yellow-500/10'
    if (role === 'partitioned') return 'border-red-500/60 bg-red-500/10 opacity-50'
    return 'border-border bg-card'
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${isRunning ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'}`}
        >
          {isRunning ? 'Stop' : 'Start Simulation'}
        </button>
        <span className="text-xs text-muted-foreground">{status}</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex flex-wrap justify-center gap-4">
          {nodes.map((node) => (
            <motion.div
              key={node.id}
              className={`rounded-lg border-2 p-3 w-24 text-center ${roleColor(node.role)}`}
              animate={node.role === 'leader' ? { scale: [1, 1.05, 1] } : {}}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <div className="text-xs font-bold">Node {node.id + 1}</div>
              <div className="text-[10px] capitalize mt-1 font-medium">{node.role}</div>
              <div className="text-[10px] text-muted-foreground">Term: {node.term}</div>
              <div className="text-[10px] text-muted-foreground">Log: {node.log}</div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Raft Consensus</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">How it works: </span>
            Raft uses leader election, log replication, and term numbers to achieve consensus. A quorum of {Math.floor(clusterSize / 2) + 1}/{clusterSize} nodes must agree for commits.
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Scenario: </span>
            {scenario === 'leader-election' && 'Election timeout triggers candidacy. Node requests votes and wins with majority.'}
            {scenario === 'network-partition' && 'Network splits cluster. Only the majority partition can make progress.'}
            {scenario === 'log-replication' && 'Leader appends entries and replicates to followers. Committed when majority ACKs.'}
            {scenario === 'leader-failure' && 'Leader crashes. Followers detect via heartbeat timeout and elect new leader.'}
          </p>
        </div>
      </div>
    </div>
  )
}
