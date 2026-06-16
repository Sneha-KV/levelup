'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface GreedyVizProps {
  problem: string
  speed: number
}

interface Step {
  description: string
  selected: number[]
  current: number
  done?: boolean
}

function generateIntervalSchedulingSteps(): Step[] {
  // Intervals sorted by end: [1,3], [2,4], [3,5], [4,6], [5,7], [6,8] -> select [1,3], [4,6], not overlapping
  return [
    { selected: [], current: 0, description: 'Intervals sorted by end: [1,3],[2,4],[3,5],[4,6],[5,7],[6,8]. Greedy: pick earliest-ending.' },
    { selected: [0], current: 0, description: 'Select [1,3]. Last end = 3. Next must start >= 3.' },
    { selected: [0], current: 1, description: 'Check [2,4]: start 2 < 3. Overlaps! Skip.' },
    { selected: [0], current: 2, description: 'Check [3,5]: start 3 >= 3. No overlap! Select it.' },
    { selected: [0, 2], current: 3, description: 'Select [3,5]. Last end = 5. Check [4,6]: start 4 < 5. Skip.' },
    { selected: [0, 2], current: 4, description: 'Check [5,7]: start 5 >= 5. Select it!' },
    { selected: [0, 2, 4], current: 5, description: 'Select [5,7]. Last end = 7. Check [6,8]: start 6 < 7. Skip.' },
    { selected: [0, 2, 4], current: 5, description: 'Done! Maximum non-overlapping = 3 intervals. Greedy is optimal here.', done: true },
  ]
}

function generateJumpGameSteps(): Step[] {
  // nums = [2, 3, 1, 1, 4]
  return [
    { selected: [], current: 0, description: 'Array: [2,3,1,1,4]. Track currentEnd=0, farthest=0, jumps=0.' },
    { selected: [0], current: 0, description: 'i=0: farthest = max(0, 0+2) = 2. i==currentEnd(0): jump! jumps=1, currentEnd=2.' },
    { selected: [0], current: 1, description: 'i=1: farthest = max(2, 1+3) = 4. i != currentEnd(2). Continue scanning.' },
    { selected: [0, 1], current: 2, description: 'i=2: farthest = max(4, 2+1) = 4. i==currentEnd(2): jump! jumps=2, currentEnd=4.' },
    { selected: [0, 1], current: 2, description: 'currentEnd=4 >= n-1=4. Can reach the end! Answer: 2 jumps. Path: 0->1->4.', done: true },
  ]
}

function generateMinimumArrowsSteps(): Step[] {
  // Balloons: [1,6], [2,8], [7,12], [10,16] sorted by end
  return [
    { selected: [], current: 0, description: 'Balloons sorted by end: [1,6],[2,8],[7,12],[10,16]. Shoot at earliest end point.' },
    { selected: [0], current: 0, description: 'Arrow 1 at x=6. Bursts [1,6] and [2,8] (both contain x=6). Arrows=1.' },
    { selected: [0], current: 1, description: 'Check [2,8]: start 2 <= 6. Already burst by arrow at x=6. Skip.' },
    { selected: [0, 2], current: 2, description: 'Check [7,12]: start 7 > 6. Need new arrow! Arrow 2 at x=12.' },
    { selected: [0, 2], current: 3, description: 'Check [10,16]: start 10 <= 12. Burst by arrow at x=12.' },
    { selected: [0, 2], current: 3, description: 'Done! Minimum arrows = 2. Greedy: shoot at the end of each group.', done: true },
  ]
}

export function GreedyViz({ problem, speed }: GreedyVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = problem === 'interval-scheduling' ? generateIntervalSchedulingSteps()
    : problem === 'jump-game' ? generateJumpGameSteps()
    : generateMinimumArrowsSteps()

  const step = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null

  useEffect(() => { setCurrentStep(-1); setIsPlaying(false); if (intervalRef.current) clearInterval(intervalRef.current) }, [problem])

  useEffect(() => {
    if (!isPlaying) { if (intervalRef.current) clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => { if (prev >= steps.length - 1) { setIsPlaying(false); return prev } return prev + 1 })
    }, 2500 / speed)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isPlaying, speed, steps.length])

  const intervals = [[1,3],[2,4],[3,5],[4,6],[5,7],[6,8]]
  const jumpNums = [2, 3, 1, 1, 4]
  const balloons = [[1,6],[2,8],[7,12],[10,16]]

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
        {problem === 'jump-game' ? (
          <div className="flex justify-center gap-1">
            {jumpNums.map((n, i) => {
              const isSelected = step?.selected.includes(i)
              const isCurrent = step?.current === i
              return (
                <motion.div key={i} className={`h-12 w-12 flex flex-col items-center justify-center rounded-lg border-2 text-xs font-bold ${isSelected ? 'border-green-500 bg-green-500/15 text-green-400' : isCurrent ? 'border-yellow-500 bg-yellow-500/10 text-yellow-400' : 'border-border bg-muted/30'}`} animate={{ scale: isCurrent ? 1.1 : 1 }}>
                  <span>{n}</span>
                  <span className="text-[9px] text-muted-foreground">{i}</span>
                </motion.div>
              )
            })}
          </div>
        ) : (
          <div className="space-y-1">
            {(problem === 'interval-scheduling' ? intervals : balloons).map((interval, i) => {
              const isSelected = step?.selected.includes(i)
              const isCurrent = step?.current === i
              const maxEnd = problem === 'interval-scheduling' ? 8 : 16
              return (
                <div key={i} className="relative h-6 flex items-center">
                  <motion.div className={`absolute h-4 rounded-full ${isSelected ? 'bg-green-500/40 border border-green-500' : isCurrent ? 'bg-yellow-500/30 border border-yellow-500' : 'bg-muted/40 border border-border/50'}`} style={{ left: `${(interval[0] / maxEnd) * 100}%`, width: `${((interval[1] - interval[0]) / maxEnd) * 100}%` }} animate={{ opacity: isSelected ? 1 : isCurrent ? 0.9 : 0.5 }}>
                    <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold">[{interval[0]},{interval[1]}]</span>
                  </motion.div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className={`rounded-lg border p-4 text-sm ${step?.done ? 'border-green-500/40 bg-green-500/5' : 'bg-card/50'}`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step to begin.</p>}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
          <h4 className="font-semibold">{problem === 'interval-scheduling' ? 'Activity Selection' : problem === 'jump-game' ? 'Jump Game II' : 'Minimum Arrows'}</h4>
        </div>
        <p className="text-sm text-foreground/80">
          {problem === 'interval-scheduling' && 'Sort by end time. Pick earliest-ending non-overlapping interval. Leaves maximum room for future selections.'}
          {problem === 'jump-game' && 'Track farthest reachable in current "level." When you hit the level boundary, jump. BFS-like greedy in O(n).'}
          {problem === 'minimum-arrows' && 'Sort by end. Shoot at end of first unbursted balloon - covers all overlapping balloons sharing that point.'}
        </p>
      </div>
    </div>
  )
}
