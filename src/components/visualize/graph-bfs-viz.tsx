'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface GraphBfsVizProps {
  problem: string
  speed: number
}

interface Step {
  grid: number[][]
  queue: [number, number][]
  visited: [number, number][]
  current?: [number, number]
  description: string
  done?: boolean
}

function generateGridShortestPathSteps(): Step[] {
  // 5x5 grid, 0=open, 1=wall. Find shortest path (0,0) -> (4,4)
  const g = [[0,0,0,0,0],[0,1,1,0,0],[0,0,0,1,0],[1,1,0,0,0],[0,0,0,0,0]]
  return [
    { grid: g, queue: [[0,0]], visited: [[0,0]], description: 'Enqueue start (0,0). BFS explores level by level.' },
    { grid: g, queue: [[0,1],[1,0]], visited: [[0,0],[0,1],[1,0]], current: [0,0], description: 'Level 1: process (0,0). Enqueue neighbors (0,1), (1,0). Distance=1.' },
    { grid: g, queue: [[1,0],[0,2]], visited: [[0,0],[0,1],[1,0],[0,2]], current: [0,1], description: 'Process (0,1). Enqueue (0,2). Wall blocks (1,1).' },
    { grid: g, queue: [[0,2],[1,1]], visited: [[0,0],[0,1],[1,0],[0,2],[1,1]], current: [1,0], description: 'Process (1,0). Enqueue (1,1) wait - it is a wall! Enqueue (2,0) wait - blocked! Skip walls.' },
    { grid: g, queue: [[0,3],[2,0],[2,1]], visited: [[0,0],[0,1],[1,0],[0,2],[0,3],[2,0],[2,1]], current: [0,2], description: 'Level 2-3: expanding frontier. Enqueue open cells. Distance grows.' },
    { grid: g, queue: [[0,4],[2,2]], visited: [[0,0],[0,1],[1,0],[0,2],[0,3],[2,0],[2,1],[0,4],[2,2]], current: [0,3], description: 'Continue BFS. The wavefront wraps around walls.' },
    { grid: g, queue: [[3,2],[2,2]], visited: [[0,0],[0,1],[1,0],[0,2],[0,3],[2,0],[2,1],[0,4],[2,2],[3,2]], current: [2,2], description: 'Reach (2,2), then (3,2). Path goes around the wall cluster.' },
    { grid: g, queue: [[3,3],[4,2]], visited: [[0,0],[0,1],[1,0],[0,2],[0,3],[2,0],[2,1],[0,4],[2,2],[3,2],[3,3],[4,2]], current: [3,2], description: 'Expanding toward (4,4). Enqueue (3,3) and (4,2).' },
    { grid: g, queue: [], visited: [[0,0],[0,1],[1,0],[0,2],[0,3],[2,0],[2,1],[0,4],[2,2],[3,2],[3,3],[4,2],[4,3],[4,4]], current: [4,4], description: 'Reached (4,4)! Shortest path length = 8. BFS guarantees optimality.', done: true },
  ]
}

function generateRottingOrangesSteps(): Step[] {
  // 0=empty, 1=fresh, 2=rotten
  return [
    { grid: [[2,1,1],[1,1,0],[0,1,1]], queue: [[0,0]], visited: [[0,0]], description: 'Minute 0: one rotten orange at (0,0). Fresh count = 6.' },
    { grid: [[2,2,1],[2,1,0],[0,1,1]], queue: [[0,1],[1,0]], visited: [[0,0],[0,1],[1,0]], current: [0,0], description: 'Minute 1: rot spreads to (0,1) and (1,0). Fresh = 4.' },
    { grid: [[2,2,2],[2,2,0],[0,1,1]], queue: [[0,2],[1,1]], visited: [[0,0],[0,1],[1,0],[0,2],[1,1]], current: [0,1], description: 'Minute 2: rot spreads to (0,2) and (1,1). Fresh = 2.' },
    { grid: [[2,2,2],[2,2,0],[0,2,1]], queue: [[2,1]], visited: [[0,0],[0,1],[1,0],[0,2],[1,1],[2,1]], current: [1,1], description: 'Minute 3: rot spreads to (2,1). Fresh = 1.' },
    { grid: [[2,2,2],[2,2,0],[0,2,2]], queue: [], visited: [[0,0],[0,1],[1,0],[0,2],[1,1],[2,1],[2,2]], current: [2,2], description: 'Minute 4: all oranges rotten! Answer = 4 minutes.', done: true },
  ]
}

function generateWordLadderSteps(): Step[] {
  return [
    { grid: [], queue: [[0,0]], visited: [[0,0]], description: 'Start: "hit". Target: "cog". Queue = [hit].' },
    { grid: [], queue: [[1,0]], visited: [[0,0],[1,0]], current: [0,0], description: 'Level 1: hit -> hot (change i->o). Queue = [hot].' },
    { grid: [], queue: [[2,0],[2,1]], visited: [[0,0],[1,0],[2,0],[2,1]], current: [1,0], description: 'Level 2: hot -> dot, lot. Queue = [dot, lot].' },
    { grid: [], queue: [[3,0],[3,1]], visited: [[0,0],[1,0],[2,0],[2,1],[3,0],[3,1]], current: [2,0], description: 'Level 3: dot -> dog, lot -> log. Queue = [dog, log].' },
    { grid: [], queue: [], visited: [[0,0],[1,0],[2,0],[2,1],[3,0],[3,1],[4,0]], current: [4,0], description: 'Level 4: dog -> cog. Found target! Path length = 5.', done: true },
  ]
}

export function GraphBfsViz({ problem, speed }: GraphBfsVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = problem === 'grid-shortest-path' ? generateGridShortestPathSteps()
    : problem === 'rotting-oranges' ? generateRottingOrangesSteps()
    : generateWordLadderSteps()

  const step = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null

  useEffect(() => { setCurrentStep(-1); setIsPlaying(false); if (intervalRef.current) clearInterval(intervalRef.current) }, [problem])

  useEffect(() => {
    if (!isPlaying) { if (intervalRef.current) clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => { if (prev >= steps.length - 1) { setIsPlaying(false); return prev } return prev + 1 })
    }, 2500 / speed)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isPlaying, speed, steps.length])

  const wordLadderWords = ['hit', 'hot', 'dot', 'lot', 'dog', 'log', 'cog']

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
        {problem === 'word-ladder' ? (
          <div className="flex flex-wrap justify-center gap-2">
            {wordLadderWords.map((w, i) => {
              const visited = step && i <= (step.visited.length)
              const isCurrent = step?.current && step.current[0] === i
              return (
                <motion.div key={w} className={`px-3 py-2 rounded-lg border-2 text-xs font-mono font-bold ${isCurrent ? 'border-yellow-500 bg-yellow-500/20 text-yellow-400' : visited && i <= currentStep ? 'border-blue-500/60 bg-blue-500/10 text-blue-400' : 'border-border/30 text-muted-foreground/50'}`} animate={{ scale: isCurrent ? 1.15 : 1 }}>
                  {w}
                </motion.div>
              )
            })}
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="grid grid-cols-3 gap-0.5" style={problem === 'grid-shortest-path' ? { gridTemplateColumns: 'repeat(5, 1fr)' } : undefined}>
              {(problem === 'grid-shortest-path' ? [0,0,0,0,0,0,1,1,0,0,0,0,0,1,0,1,1,0,0,0,0,0,0,0,0] : [2,1,1,1,1,0,0,1,1]).map((cell, i) => {
                const cols = problem === 'grid-shortest-path' ? 5 : 3
                const r = Math.floor(i / cols), c = i % cols
                const isVisited = step?.visited.some(([vr, vc]) => vr === r && vc === c)
                const isCurrent = step?.current?.[0] === r && step?.current?.[1] === c
                const isWall = cell === 1 && problem === 'grid-shortest-path'
                const isRotten = problem === 'rotting-oranges' && isVisited

                return (
                  <motion.div key={i} className={`h-9 w-9 flex items-center justify-center rounded border text-[10px] font-bold ${isWall ? 'bg-muted/60 border-border/60' : isCurrent ? 'border-yellow-500 bg-yellow-500/20 text-yellow-400' : isRotten ? 'border-orange-500/60 bg-orange-500/15 text-orange-400' : isVisited ? 'border-blue-500/60 bg-blue-500/10 text-blue-400' : 'border-border/30 text-muted-foreground/40'}`} animate={{ scale: isCurrent ? 1.15 : 1 }}>
                    {isWall ? '#' : problem === 'rotting-oranges' ? (cell === 0 ? '' : isRotten ? '!' : 'o') : isVisited ? '*' : '.'}
                  </motion.div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      <div className={`rounded-lg border p-4 text-sm ${step?.done ? 'border-green-500/40 bg-green-500/5' : 'bg-card/50'}`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step to begin.</p>}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
          <h4 className="font-semibold">{problem === 'grid-shortest-path' ? 'Grid Shortest Path' : problem === 'rotting-oranges' ? 'Multi-Source BFS' : 'Implicit Graph BFS'}</h4>
        </div>
        <p className="text-sm text-foreground/80">
          {problem === 'grid-shortest-path' && 'BFS explores cells level by level. Each level = distance+1. First time we reach the goal is the shortest path.'}
          {problem === 'rotting-oranges' && 'All rotten oranges start in the queue (multi-source). Each BFS level = 1 minute of spreading.'}
          {problem === 'word-ladder' && 'Words are nodes; edges connect words differing by one letter. BFS finds the shortest transformation sequence.'}
        </p>
      </div>
    </div>
  )
}
