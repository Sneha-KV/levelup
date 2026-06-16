'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface IntervalsVizProps {
  problem: string
  speed: number
}

interface Step {
  intervals: [number, number][]
  merged?: [number, number][]
  current: number
  description: string
  done?: boolean
  activeCount?: number
}

function generateMergeIntervalsSteps(): Step[] {
  const intervals: [number, number][] = [[1,3],[2,6],[8,10],[15,18]]
  return [
    { intervals, merged: [], current: -1, description: 'Intervals sorted by start: [1,3],[2,6],[8,10],[15,18]. Merge overlapping ones.' },
    { intervals, merged: [[1,3]], current: 0, description: 'Start with [1,3]. Check next for overlap (next.start <= current.end).' },
    { intervals, merged: [[1,6]], current: 1, description: '[2,6]: start(2) <= end(3). Overlap! Merge: [1, max(3,6)] = [1,6].' },
    { intervals, merged: [[1,6],[8,10]], current: 2, description: '[8,10]: start(8) > end(6). No overlap. Start new: [8,10].' },
    { intervals, merged: [[1,6],[8,10],[15,18]], current: 3, description: '[15,18]: start(15) > end(10). No overlap. Add [15,18]. Done!', done: true },
  ]
}

function generateMeetingRoomsSteps(): Step[] {
  // Sweep line: [[0,30],[5,10],[15,20]]
  return [
    { intervals: [[0,30],[5,10],[15,20]], merged: [], current: -1, description: 'Meetings: [0,30],[5,10],[15,20]. Sweep line: +1 at start, -1 at end.', activeCount: 0 },
    { intervals: [[0,30],[5,10],[15,20]], merged: [], current: 0, description: 'Event t=0: meeting starts. Active = 1. Rooms needed: 1.', activeCount: 1 },
    { intervals: [[0,30],[5,10],[15,20]], merged: [], current: 1, description: 'Event t=5: meeting starts. Active = 2. Rooms needed: 2.', activeCount: 2 },
    { intervals: [[0,30],[5,10],[15,20]], merged: [], current: 1, description: 'Event t=10: meeting ends. Active = 1. Peak was 2.', activeCount: 1 },
    { intervals: [[0,30],[5,10],[15,20]], merged: [], current: 2, description: 'Event t=15: meeting starts. Active = 2. Ties peak!', activeCount: 2 },
    { intervals: [[0,30],[5,10],[15,20]], merged: [], current: 2, description: 'Event t=20: ends. t=30: ends. Max concurrent = 2 rooms needed!', activeCount: 0, done: true },
  ]
}

function generateJobSchedulingSteps(): Step[] {
  // Jobs: [start,end,profit] = [[1,3,50],[2,5,20],[4,6,70],[6,8,60]]
  return [
    { intervals: [[1,3],[2,5],[4,6],[6,8]], merged: [], current: -1, description: 'Jobs sorted by end: [1-3,$50],[2-5,$20],[4-6,$70],[6-8,$60]. Maximize profit.' },
    { intervals: [[1,3],[2,5],[4,6],[6,8]], merged: [[1,3]], current: 0, description: 'Job 1 [1,3,$50]: take it. dp[1]=50. Best profit so far: 50.' },
    { intervals: [[1,3],[2,5],[4,6],[6,8]], merged: [[1,3]], current: 1, description: 'Job 2 [2,5,$20]: skip(50) vs take(20). Skip is better. dp[2]=50.' },
    { intervals: [[1,3],[2,5],[4,6],[6,8]], merged: [[1,3],[4,6]], current: 2, description: 'Job 3 [4,6,$70]: skip(50) vs take(50+70=120). Take! dp[3]=120.' },
    { intervals: [[1,3],[2,5],[4,6],[6,8]], merged: [[1,3],[4,6],[6,8]], current: 3, description: 'Job 4 [6,8,$60]: skip(120) vs take(120+60=180). Take! dp[4]=180.', done: true },
  ]
}

export function IntervalsViz({ problem, speed }: IntervalsVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = problem === 'merge-intervals' ? generateMergeIntervalsSteps()
    : problem === 'meeting-rooms' ? generateMeetingRoomsSteps()
    : generateJobSchedulingSteps()

  const step = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null

  useEffect(() => { setCurrentStep(-1); setIsPlaying(false); if (intervalRef.current) clearInterval(intervalRef.current) }, [problem])

  useEffect(() => {
    if (!isPlaying) { if (intervalRef.current) clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => { if (prev >= steps.length - 1) { setIsPlaying(false); return prev } return prev + 1 })
    }, 2500 / speed)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isPlaying, speed, steps.length])

  const maxTime = problem === 'merge-intervals' ? 20 : problem === 'meeting-rooms' ? 32 : 9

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
        <div className="space-y-2">
          {step?.intervals.map((interval, i) => {
            const isCurrent = step.current === i
            const isMerged = step.merged?.some(m => m[0] <= interval[0] && m[1] >= interval[1])
            return (
              <div key={i} className="relative h-7 flex items-center">
                <motion.div className={`absolute h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${isCurrent ? 'bg-yellow-500/40 border border-yellow-500' : isMerged ? 'bg-green-500/30 border border-green-500/60' : 'bg-muted/40 border border-border/50'}`} style={{ left: `${(interval[0] / maxTime) * 100}%`, width: `${Math.max(((interval[1] - interval[0]) / maxTime) * 100, 8)}%` }} animate={{ scale: isCurrent ? 1.05 : 1 }}>
                  [{interval[0]},{interval[1]}]
                </motion.div>
              </div>
            )
          })}
          {step?.merged && step.merged.length > 0 && problem === 'merge-intervals' && (
            <div className="border-t border-border/30 pt-2 mt-2">
              <div className="text-[10px] text-muted-foreground mb-1">Merged result:</div>
              {step.merged.map((m, i) => (
                <div key={i} className="relative h-6">
                  <div className="absolute h-4 rounded-full bg-primary/30 border border-primary flex items-center justify-center text-[10px] font-bold" style={{ left: `${(m[0] / maxTime) * 100}%`, width: `${Math.max(((m[1] - m[0]) / maxTime) * 100, 8)}%` }}>
                    [{m[0]},{m[1]}]
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {step?.activeCount !== undefined && (
          <div className="mt-3 text-center text-sm font-medium">
            Active meetings: <span className="text-primary">{step.activeCount}</span>
          </div>
        )}
      </div>

      <div className={`rounded-lg border p-4 text-sm ${step?.done ? 'border-green-500/40 bg-green-500/5' : 'bg-card/50'}`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step to begin.</p>}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <h4 className="font-semibold">{problem === 'merge-intervals' ? 'Merge Overlapping Intervals' : problem === 'meeting-rooms' ? 'Sweep Line (Meeting Rooms)' : 'Weighted Job Scheduling (DP)'}</h4>
        </div>
        <p className="text-sm text-foreground/80">
          {problem === 'merge-intervals' && 'Sort by start. If next.start <= current.end, merge (extend end). Otherwise start new interval. O(n log n).'}
          {problem === 'meeting-rooms' && 'Convert to events (+1 start, -1 end). Sort. Sweep and track max concurrent = rooms needed.'}
          {problem === 'job-scheduling' && 'Sort by end. DP[i] = max(skip: DP[i-1], take: profit[i] + DP[last compatible]). Binary search for compatibility.'}
        </p>
      </div>
    </div>
  )
}
