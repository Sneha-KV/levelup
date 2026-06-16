'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface PrefixSumVizProps {
  problem: string
  speed: number
}

interface Step {
  prefix: number[]
  highlight?: [number, number]
  map?: Record<number, number>
  description: string
  done?: boolean
  result?: number
}

function generateRangeSumSteps(): Step[] {
  // nums = [2, 4, 1, 3, 5, 2], build prefix, then query [1,4]
  return [
    { prefix: [0], description: 'Array: [2,4,1,3,5,2]. Build prefix sum: prefix[0]=0.' },
    { prefix: [0, 2], description: 'prefix[1] = prefix[0] + nums[0] = 0 + 2 = 2.' },
    { prefix: [0, 2, 6], description: 'prefix[2] = prefix[1] + nums[1] = 2 + 4 = 6.' },
    { prefix: [0, 2, 6, 7], description: 'prefix[3] = prefix[2] + nums[2] = 6 + 1 = 7.' },
    { prefix: [0, 2, 6, 7, 10, 15, 17], description: 'Complete prefix: [0,2,6,7,10,15,17]. Now answer range queries in O(1)!' },
    { prefix: [0, 2, 6, 7, 10, 15, 17], highlight: [1, 4], description: 'Query: sum(1,4) = prefix[5] - prefix[1] = 15 - 2 = 13. Verified: 4+1+3+5=13!', result: 13, done: true },
  ]
}

function generateSubarraySumKSteps(): Step[] {
  // nums = [1, 2, 3, -1, 1], K=3
  return [
    { prefix: [0], map: { 0: 1 }, description: 'Array: [1,2,3,-1,1], K=3. Map: {0:1}. Count subarrays summing to 3.' },
    { prefix: [0, 1], map: { 0: 1, 1: 1 }, description: 'sum=1. Check map[1-3]=map[-2]=0. Count=0. Add map[1]=1.' },
    { prefix: [0, 1, 3], map: { 0: 1, 1: 1, 3: 1 }, description: 'sum=3. Check map[3-3]=map[0]=1. Count=1! Found subarray [1,2]. Add map[3]=1.', result: 1 },
    { prefix: [0, 1, 3, 6], map: { 0: 1, 1: 1, 3: 1, 6: 1 }, description: 'sum=6. Check map[6-3]=map[3]=1. Count=2! Found subarray [3]. Add map[6]=1.', result: 2 },
    { prefix: [0, 1, 3, 6, 5], map: { 0: 1, 1: 1, 3: 1, 6: 1, 5: 1 }, description: 'sum=5. Check map[5-3]=map[2]=0. Count stays 2. Add map[5]=1.', result: 2 },
    { prefix: [0, 1, 3, 6, 5, 6], map: { 0: 1, 1: 1, 3: 2, 6: 1, 5: 1 }, description: 'sum=6. Check map[6-3]=map[3]=1. Count=3! Found [3,-1,1]. Total: 3 subarrays!', result: 3, done: true },
  ]
}

function generateDifferenceArraySteps(): Step[] {
  // Start: [0,0,0,0,0]. Updates: add 2 to [1,3], add 3 to [2,4]
  return [
    { prefix: [0, 0, 0, 0, 0], description: 'Initial array: [0,0,0,0,0]. Apply range updates using difference array.' },
    { prefix: [0, 2, 0, 0, -2], description: 'Update +2 to range [1,3]: diff[1]+=2, diff[4]-=2. Diff: [0,2,0,0,-2].' },
    { prefix: [0, 2, 3, 0, -2], description: 'Update +3 to range [2,4]: diff[2]+=3, diff[5]-=3. Diff: [0,2,3,0,-2].' },
    { prefix: [0, 2, 5, 5, 3], description: 'Compute prefix sum of diff: [0,2,5,5,3]. This is the final array!' },
    { prefix: [0, 2, 5, 5, 3], description: 'Verify: indices [1,3] got +2, indices [2,4] got +3. Both O(1) per update!', done: true },
  ]
}

export function PrefixSumViz({ problem, speed }: PrefixSumVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = problem === 'range-sum' ? generateRangeSumSteps()
    : problem === 'subarray-sum-k' ? generateSubarraySumKSteps()
    : generateDifferenceArraySteps()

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
        <div className="flex flex-col items-center gap-3">
          <div className="text-xs text-muted-foreground font-medium">{problem === 'difference-array' ? 'Difference / Result Array:' : 'Prefix Sum Array:'}</div>
          <div className="flex gap-1">
            {step ? step.prefix.map((v, i) => {
              const inRange = step.highlight && i > step.highlight[0] && i <= step.highlight[1] + 1
              return (
                <motion.div key={i} className={`h-11 w-11 flex flex-col items-center justify-center rounded-lg border-2 text-xs font-bold ${inRange ? 'border-primary bg-primary/15 text-primary' : 'border-border bg-muted/30'}`} animate={{ scale: inRange ? 1.1 : 1 }}>
                  <span>{v}</span>
                  <span className="text-[9px] text-muted-foreground">{i}</span>
                </motion.div>
              )
            }) : <span className="text-muted-foreground text-sm">Click Play to begin</span>}
          </div>
          {step?.result !== undefined && (
            <div className="text-sm font-medium text-green-400">Result: {step.result}</div>
          )}
        </div>
      </div>

      <div className={`rounded-lg border p-4 text-sm ${step?.done ? 'border-green-500/40 bg-green-500/5' : 'bg-card/50'}`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step to begin.</p>}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-teal-500" />
          <h4 className="font-semibold">{problem === 'range-sum' ? 'Range Sum Query O(1)' : problem === 'subarray-sum-k' ? 'Subarray Sum = K (Prefix + HashMap)' : 'Difference Array (Range Updates)'}</h4>
        </div>
        <p className="text-sm text-foreground/80">
          {problem === 'range-sum' && 'Build prefix once O(n). Answer any range query in O(1): sum(l,r) = prefix[r+1] - prefix[l].'}
          {problem === 'subarray-sum-k' && 'If prefix[j] - prefix[i] = K, subarray [i..j-1] sums to K. HashMap counts prefix sums for O(n) total.'}
          {problem === 'difference-array' && 'Range update [l,r] with +V: diff[l]+=V, diff[r+1]-=V. Each update O(1). Final array = prefix sum of diff.'}
        </p>
      </div>
    </div>
  )
}
