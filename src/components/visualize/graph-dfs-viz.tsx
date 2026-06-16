'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface GraphDfsVizProps {
  problem: string
  speed: number
}

interface Step {
  stack: number[]
  visited: number[]
  colors?: number[] // 0=white, 1=gray, 2=black for cycle detection
  description: string
  done?: boolean
  highlight?: number
  componentCount?: number
}

function generateIslandsSteps(): Step[] {
  // grid: 1=land, 0=water. Cells indexed 0-8 (3x3)
  // Grid: [1,1,0 / 0,1,0 / 0,0,1]
  return [
    { stack: [0], visited: [], description: 'Grid: [1,1,0 / 0,1,0 / 0,0,1]. Start DFS from (0,0).', componentCount: 0 },
    { stack: [0, 1], visited: [0], highlight: 0, description: 'Visit (0,0)=land. Push neighbor (0,1). Island 1 starts.', componentCount: 1 },
    { stack: [0, 1, 4], visited: [0, 1], highlight: 1, description: 'Visit (0,1)=land. Push neighbor (1,1).', componentCount: 1 },
    { stack: [0, 1], visited: [0, 1, 4], highlight: 4, description: 'Visit (1,1)=land. No unvisited land neighbors.', componentCount: 1 },
    { stack: [], visited: [0, 1, 4], description: 'DFS complete for island 1 (cells 0,1,4). Check remaining cells...', componentCount: 1 },
    { stack: [8], visited: [0, 1, 4], description: 'Cell (2,2)=land and unvisited. Start new DFS. Island 2!', componentCount: 2 },
    { stack: [], visited: [0, 1, 4, 8], highlight: 8, description: 'Visit (2,2). No land neighbors. DFS done. Total: 2 islands!', componentCount: 2, done: true },
  ]
}

function generateCycleDetectionSteps(): Step[] {
  // Directed graph: 0->1, 1->2, 2->0 (cycle!), 2->3
  return [
    { stack: [0], visited: [], colors: [1, 0, 0, 0], description: 'Start DFS from node 0. Color it GRAY (in-progress).', highlight: 0 },
    { stack: [0, 1], visited: [], colors: [1, 1, 0, 0], description: 'Edge 0->1. Color node 1 GRAY. Continue DFS.', highlight: 1 },
    { stack: [0, 1, 2], visited: [], colors: [1, 1, 1, 0], description: 'Edge 1->2. Color node 2 GRAY. Continue DFS.', highlight: 2 },
    { stack: [0, 1, 2], visited: [], colors: [1, 1, 1, 0], description: 'Edge 2->0. Node 0 is GRAY (on current path)! CYCLE DETECTED!', highlight: 0, done: true },
  ]
}

function generateTopoSortSteps(): Step[] {
  // DAG: 5->0, 5->2, 4->0, 4->1, 2->3, 3->1
  return [
    { stack: [5], visited: [], colors: [0, 0, 0, 0, 0, 1], description: 'Start DFS from node 5. Dependencies: 5->0, 5->2, 4->0, 4->1, 2->3, 3->1', highlight: 5 },
    { stack: [5, 0], visited: [], colors: [1, 0, 0, 0, 0, 1], description: 'DFS 5->0. Node 0 has no outgoing edges.', highlight: 0 },
    { stack: [5], visited: [0], colors: [2, 0, 0, 0, 0, 1], description: 'Node 0 complete (BLACK). Add to result: [0]. Backtrack to 5.', highlight: 0 },
    { stack: [5, 2, 3, 1], visited: [0], colors: [2, 1, 1, 1, 0, 1], description: 'DFS 5->2->3->1. Node 1 has no unvisited outgoing edges.', highlight: 1 },
    { stack: [5, 2], visited: [0, 1, 3], colors: [2, 2, 1, 2, 0, 1], description: 'Nodes 1,3 complete. Result: [0,1,3]. Backtrack to 2.', highlight: 2 },
    { stack: [5], visited: [0, 1, 3, 2], colors: [2, 2, 2, 2, 0, 1], description: 'Node 2 complete. Result: [0,1,3,2]. Backtrack to 5.', highlight: 5 },
    { stack: [], visited: [0, 1, 3, 2, 5], colors: [2, 2, 2, 2, 0, 2], description: 'Node 5 complete. Start DFS from unvisited node 4.', highlight: 4 },
    { stack: [], visited: [0, 1, 3, 2, 5, 4], colors: [2, 2, 2, 2, 2, 2], description: 'Node 4 done. Topo order (reversed): [5,4,2,3,1,0]. All deps satisfied!', done: true },
  ]
}

export function GraphDfsViz({ problem, speed }: GraphDfsVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = problem === 'number-of-islands' ? generateIslandsSteps()
    : problem === 'cycle-detection' ? generateCycleDetectionSteps()
    : generateTopoSortSteps()

  const step = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null

  useEffect(() => { setCurrentStep(-1); setIsPlaying(false); if (intervalRef.current) clearInterval(intervalRef.current) }, [problem])

  useEffect(() => {
    if (!isPlaying) { if (intervalRef.current) clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => { if (prev >= steps.length - 1) { setIsPlaying(false); return prev } return prev + 1 })
    }, 2500 / speed)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isPlaying, speed, steps.length])

  const colorName = (c: number) => c === 0 ? 'White' : c === 1 ? 'Gray' : 'Black'
  const colorClass = (c: number) => c === 0 ? 'border-border/30 text-muted-foreground/40' : c === 1 ? 'border-yellow-500 bg-yellow-500/15 text-yellow-400' : 'border-green-500/60 bg-green-500/10 text-green-400'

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
        {problem === 'number-of-islands' ? (
          <div className="flex justify-center">
            <div className="grid grid-cols-3 gap-1">
              {[1,1,0,0,1,0,0,0,1].map((cell, i) => {
                const isVisited = step?.visited.includes(i)
                const isHighlight = step?.highlight === i
                return (
                  <motion.div key={i} className={`h-11 w-11 flex items-center justify-center rounded-lg border-2 text-xs font-bold ${cell === 0 ? 'border-border/20 bg-blue-500/5 text-blue-300/40' : isHighlight ? 'border-yellow-500 bg-yellow-500/20 text-yellow-400' : isVisited ? 'border-green-500/60 bg-green-500/10 text-green-400' : 'border-border bg-muted/30 text-foreground'}`} animate={{ scale: isHighlight ? 1.15 : 1 }}>
                    {cell === 0 ? '~' : isVisited ? 'V' : '#'}
                  </motion.div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="flex justify-center gap-2">
            {(step?.colors || Array(problem === 'cycle-detection' ? 4 : 6).fill(0)).map((c, i) => (
              <motion.div key={i} className={`h-12 w-12 flex items-center justify-center rounded-full border-2 text-sm font-bold ${colorClass(c)}`} animate={{ scale: step?.highlight === i ? 1.2 : 1 }}>
                {i}
              </motion.div>
            ))}
          </div>
        )}
        {step && problem !== 'number-of-islands' && (
          <div className="flex justify-center gap-4 mt-3 text-[10px] text-muted-foreground">
            <span>White=Unvisited</span><span className="text-yellow-400">Gray=In-Progress</span><span className="text-green-400">Black=Complete</span>
          </div>
        )}
      </div>

      <div className={`rounded-lg border p-4 text-sm ${step?.done ? 'border-green-500/40 bg-green-500/5' : 'bg-card/50'}`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step to begin.</p>}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-orange-500" />
          <h4 className="font-semibold">{problem === 'number-of-islands' ? 'Connected Components (Flood Fill)' : problem === 'cycle-detection' ? 'Cycle Detection (3-Color DFS)' : 'Topological Sort (Reverse Post-Order)'}</h4>
        </div>
        <p className="text-sm text-foreground/80">
          {problem === 'number-of-islands' && 'Each new DFS from an unvisited land cell discovers one island. Count = number of DFS calls from the outer loop.'}
          {problem === 'cycle-detection' && 'A back edge to a GRAY node means we revisited a node on our current path - a cycle! Used for Course Schedule.'}
          {problem === 'topological-sort' && 'Add nodes to result after all descendants are processed (post-order). Reverse for topological order.'}
        </p>
      </div>
    </div>
  )
}
