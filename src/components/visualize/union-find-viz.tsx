'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface UnionFindVizProps {
  problem: string
  speed: number
}

interface Step {
  parent: number[]
  rank: number[]
  components: number
  description: string
  highlight?: [number, number]
  done?: boolean
  cycleEdge?: [number, number]
}

function generateConnectedComponentsSteps(): Step[] {
  // 5 nodes (0-4), edges: (0,1), (1,2), (3,4)
  return [
    { parent: [0, 1, 2, 3, 4], rank: [0, 0, 0, 0, 0], components: 5, description: 'Initialize: 5 nodes, each is its own component. Process edges.' },
    { parent: [0, 0, 2, 3, 4], rank: [1, 0, 0, 0, 0], components: 4, highlight: [0, 1], description: 'Union(0,1): merge sets. parent[1]=0. Components: 4.' },
    { parent: [0, 0, 0, 3, 4], rank: [1, 0, 0, 0, 0], components: 3, highlight: [1, 2], description: 'Union(1,2): find(1)=0, find(2)=2. Attach 2 under 0. Components: 3.' },
    { parent: [0, 0, 0, 3, 3], rank: [1, 0, 0, 1, 0], components: 2, highlight: [3, 4], description: 'Union(3,4): merge sets. parent[4]=3. Components: 2.' },
    { parent: [0, 0, 0, 3, 3], rank: [1, 0, 0, 1, 0], components: 2, description: 'All edges processed. Final: 2 connected components: {0,1,2} and {3,4}.', done: true },
  ]
}

function generateCycleDetectionSteps(): Step[] {
  // Edges: (0,1), (1,2), (2,0) - last creates cycle
  return [
    { parent: [0, 1, 2, 3], rank: [0, 0, 0, 0], components: 4, description: 'Graph: edges (0,1),(1,2),(0,2). Process edges to detect cycle.' },
    { parent: [0, 0, 2, 3], rank: [1, 0, 0, 0], components: 3, highlight: [0, 1], description: 'Edge (0,1): find(0)=0, find(1)=1. Different roots. Union them. No cycle.' },
    { parent: [0, 0, 0, 3], rank: [1, 0, 0, 0], components: 2, highlight: [1, 2], description: 'Edge (1,2): find(1)=0, find(2)=2. Different roots. Union them. No cycle.' },
    { parent: [0, 0, 0, 3], rank: [1, 0, 0, 0], components: 2, cycleEdge: [0, 2], description: 'Edge (0,2): find(0)=0, find(2)=0. SAME ROOT! Cycle detected! Edge (0,2) is redundant.', done: true },
  ]
}

function generateAccountsMergeSteps(): Step[] {
  // Account 0: [john@a, john@b], Account 1: [john@b, john@c], Account 2: [mary@a]
  return [
    { parent: [0, 1, 2], rank: [0, 0, 0], components: 3, description: 'Accounts: 0=[john@a,john@b], 1=[john@b,john@c], 2=[mary@a]. Map emails to accounts.' },
    { parent: [0, 1, 2], rank: [0, 0, 0], components: 3, description: 'Process account 0: map john@a->0, john@b->0.' },
    { parent: [0, 0, 2], rank: [1, 0, 0], components: 2, highlight: [0, 1], description: 'Process account 1: john@b already mapped to 0! Union(1,0). Map john@c->1.' },
    { parent: [0, 0, 2], rank: [1, 0, 0], components: 2, description: 'Process account 2: map mary@a->2. No shared emails.' },
    { parent: [0, 0, 2], rank: [1, 0, 0], components: 2, description: 'Result: Group by root. Root 0: [john@a,john@b,john@c]. Root 2: [mary@a]. Done!', done: true },
  ]
}

export function UnionFindViz({ problem, speed }: UnionFindVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = problem === 'connected-components' ? generateConnectedComponentsSteps()
    : problem === 'cycle-detection' ? generateCycleDetectionSteps()
    : generateAccountsMergeSteps()

  const step = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null

  useEffect(() => { setCurrentStep(-1); setIsPlaying(false); if (intervalRef.current) clearInterval(intervalRef.current) }, [problem])

  useEffect(() => {
    if (!isPlaying) { if (intervalRef.current) clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => { if (prev >= steps.length - 1) { setIsPlaying(false); return prev } return prev + 1 })
    }, 2500 / speed)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isPlaying, speed, steps.length])

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button onClick={() => { setIsPlaying(false); setCurrentStep(-1) }} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">Reset</button>
        <button onClick={() => { setIsPlaying(false); setCurrentStep((p) => Math.max(p - 1, -1)) }} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">&larr; Step</button>
        <button onClick={() => { if (currentStep >= steps.length - 1) setCurrentStep(-1); setIsPlaying(!isPlaying) }} className={`rounded-md px-4 py-1.5 text-xs font-medium ${isPlaying ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>{isPlaying ? 'Pause' : 'Play'}</button>
        <button onClick={() => { setIsPlaying(false); setCurrentStep((p) => Math.min(p + 1, steps.length - 1)) }} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">Step &rarr;</button>
        <span className="ml-auto text-xs text-muted-foreground">Step {Math.max(0, currentStep + 1)} / {steps.length}</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex flex-col items-center gap-4">
          <div className="flex gap-3">
            {step ? step.parent.map((p, i) => {
              const isRoot = p === i
              const isHighlighted = step.highlight && (step.highlight[0] === i || step.highlight[1] === i)
              const isCycleNode = step.cycleEdge && (step.cycleEdge[0] === i || step.cycleEdge[1] === i)
              return (
                <motion.div key={i} className="flex flex-col items-center gap-1">
                  <motion.div className={`h-12 w-12 flex items-center justify-center rounded-full border-2 text-sm font-bold ${isCycleNode ? 'border-red-500 bg-red-500/20 text-red-400' : isHighlighted ? 'border-yellow-500 bg-yellow-500/15 text-yellow-400' : isRoot ? 'border-primary bg-primary/15 text-primary' : 'border-border bg-muted/30'}`} animate={{ scale: isHighlighted ? 1.15 : 1 }}>
                    {i}
                  </motion.div>
                  <span className="text-[10px] text-muted-foreground">p={p} r={step.rank[i]}</span>
                </motion.div>
              )
            }) : <span className="text-muted-foreground text-sm">Click Play to begin</span>}
          </div>
          {step && (
            <div className="text-xs text-muted-foreground">
              Components: <span className="text-primary font-bold">{step.components}</span>
            </div>
          )}
        </div>
      </div>

      <div className={`rounded-lg border p-4 text-sm ${step?.done ? (step.cycleEdge ? 'border-red-500/40 bg-red-500/5' : 'border-green-500/40 bg-green-500/5') : 'bg-card/50'}`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step to begin.</p>}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          <h4 className="font-semibold">{problem === 'connected-components' ? 'Dynamic Connectivity' : problem === 'cycle-detection' ? 'Redundant Connection' : 'Accounts Merge'}</h4>
        </div>
        <p className="text-sm text-foreground/80">
          {problem === 'connected-components' && 'Process edges incrementally. Each union reduces component count by 1. Path compression + union by rank = O(alpha(n)).'}
          {problem === 'cycle-detection' && 'Edge (u,v) creates a cycle if find(u)==find(v) before union. The first such edge is the redundant connection.'}
          {problem === 'accounts-merge' && 'Map emails to account indices. If email seen before, union current account with prior owner. Group by root at the end.'}
        </p>
      </div>
    </div>
  )
}
