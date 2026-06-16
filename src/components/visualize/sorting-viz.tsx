'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface SortingVizProps {
  algorithm: string
  speed: number
}

interface Step {
  array: number[]
  comparing?: [number, number]
  swapping?: [number, number]
  pivot?: number
  sorted?: number[]
  description: string
  done?: boolean
}

function generateQuicksortSteps(): Step[] {
  return [
    { array: [6, 3, 8, 2, 7, 1, 5], description: 'Quicksort [6,3,8,2,7,1,5]. Choose pivot = 5 (last element).' },
    { array: [6, 3, 8, 2, 7, 1, 5], pivot: 6, comparing: [0, 6], description: 'Partition around pivot 5. Scan: 6>5 skip. 3<5 swap to front.', sorted: [] },
    { array: [3, 2, 1, 6, 7, 8, 5], pivot: 6, comparing: [1, 2], description: 'After partition: [3,2,1] | 5 | [6,7,8]. Elements < pivot on left.', sorted: [3] },
    { array: [3, 2, 1, 5, 7, 8, 6], pivot: 3, swapping: [0, 2], description: 'Pivot 5 in final position (index 3). Recurse on left [3,2,1].', sorted: [3] },
    { array: [1, 2, 3, 5, 7, 8, 6], pivot: 3, description: 'Left partition sorted: [1,2,3]. Pivot 3 placed. Recurse on right [7,8,6].', sorted: [0, 1, 2, 3] },
    { array: [1, 2, 3, 5, 6, 7, 8], pivot: 5, description: 'Right partition: pivot=6, [7,8] right. Final: [1,2,3,5,6,7,8]. Sorted!', sorted: [0, 1, 2, 3, 4, 5, 6], done: true },
  ]
}

function generateMergesortSteps(): Step[] {
  return [
    { array: [5, 2, 8, 1, 9, 3], description: 'Mergesort [5,2,8,1,9,3]. Divide in half recursively.' },
    { array: [5, 2, 8, 1, 9, 3], comparing: [0, 2], description: 'Split: [5,2,8] and [1,9,3]. Split again: [5],[2,8] and [1],[9,3].' },
    { array: [2, 5, 8, 1, 9, 3], comparing: [1, 2], description: 'Merge [2] and [8] -> [2,8]. Merge [5] and [2,8] -> [2,5,8].' },
    { array: [2, 5, 8, 1, 3, 9], comparing: [3, 5], description: 'Merge [9] and [3] -> [3,9]. Merge [1] and [3,9] -> [1,3,9].' },
    { array: [1, 2, 3, 5, 8, 9], comparing: [0, 3], description: 'Merge [2,5,8] and [1,3,9]: compare fronts, pick smaller each time.' },
    { array: [1, 2, 3, 5, 8, 9], description: 'Final merge complete: [1,2,3,5,8,9]. Guaranteed O(n log n)!', sorted: [0, 1, 2, 3, 4, 5], done: true },
  ]
}

function generateCountingSortSteps(): Step[] {
  // Array of values 0-5
  return [
    { array: [3, 1, 4, 1, 5, 2, 3, 0], description: 'Counting sort [3,1,4,1,5,2,3,0]. Range: 0-5. Count occurrences.' },
    { array: [3, 1, 4, 1, 5, 2, 3, 0], description: 'Count array: [1,2,1,2,1,1] (one 0, two 1s, one 2, two 3s, one 4, one 5).' },
    { array: [0, 1, 1, 3, 3, 5, 3, 0], description: 'Compute positions: [0,1,3,4,6,7]. Position[v] = where value v starts in output.' },
    { array: [0, 1, 1, 2, 3, 3, 4, 5], description: 'Place each element at its computed position. Result: [0,1,1,2,3,3,4,5].', sorted: [0, 1, 2, 3, 4, 5, 6, 7], done: true },
  ]
}

export function SortingViz({ algorithm, speed }: SortingVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = algorithm === 'quicksort' ? generateQuicksortSteps()
    : algorithm === 'mergesort' ? generateMergesortSteps()
    : generateCountingSortSteps()

  const step = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null

  useEffect(() => { setCurrentStep(-1); setIsPlaying(false); if (intervalRef.current) clearInterval(intervalRef.current) }, [algorithm])

  useEffect(() => {
    if (!isPlaying) { if (intervalRef.current) clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => { if (prev >= steps.length - 1) { setIsPlaying(false); return prev } return prev + 1 })
    }, 2500 / speed)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isPlaying, speed, steps.length])

  const maxVal = Math.max(...(step?.array || [1]))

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
        <div className="flex items-end justify-center gap-1 h-32">
          {step ? step.array.map((val, i) => {
            const isComparing = step.comparing && (i === step.comparing[0] || i === step.comparing[1])
            const isSwapping = step.swapping && (i === step.swapping[0] || i === step.swapping[1])
            const isSorted = step.sorted?.includes(i)
            return (
              <motion.div key={i} className="flex flex-col items-center gap-1">
                <motion.div className={`w-8 rounded-t-md border-2 ${isSorted ? 'border-green-500 bg-green-500/30' : isSwapping ? 'border-red-500 bg-red-500/20' : isComparing ? 'border-yellow-500 bg-yellow-500/20' : 'border-border bg-primary/20'}`} animate={{ height: `${(val / maxVal) * 90 + 10}%` }} style={{ minHeight: 16 }} />
                <span className="text-[10px] font-bold">{val}</span>
              </motion.div>
            )
          }) : (
            <span className="text-muted-foreground text-sm">Click Play to begin</span>
          )}
        </div>
      </div>

      <div className={`rounded-lg border p-4 text-sm ${step?.done ? 'border-green-500/40 bg-green-500/5' : 'bg-card/50'}`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step to begin.</p>}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-pink-500" />
          <h4 className="font-semibold">{algorithm === 'quicksort' ? 'Quicksort (Partition)' : algorithm === 'mergesort' ? 'Mergesort (Divide & Merge)' : 'Counting Sort (Non-Comparison)'}</h4>
        </div>
        <p className="text-sm text-foreground/80">
          {algorithm === 'quicksort' && 'Choose pivot, partition around it (smaller left, larger right). Recurse. O(n log n) avg, O(n^2) worst. In-place.'}
          {algorithm === 'mergesort' && 'Split in half, sort each half, merge sorted halves. Guaranteed O(n log n). Stable. O(n) extra space.'}
          {algorithm === 'counting-sort' && 'Count occurrences of each value, compute positions, place directly. O(n+k) time. Not comparison-based.'}
        </p>
      </div>
    </div>
  )
}
