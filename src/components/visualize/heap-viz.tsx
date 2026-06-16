'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface HeapVizProps {
  problem: string
  speed: number
}

interface Step {
  heap: number[]
  stream?: number[]
  output?: number[]
  description: string
  highlight?: number
  done?: boolean
}

function generateTopKSteps(): Step[] {
  // Stream: [3,1,5,12,2,8,7], K=3. Maintain min-heap of size 3
  return [
    { heap: [], stream: [3,1,5,12,2,8,7], output: [], description: 'Find top 3 largest from stream [3,1,5,12,2,8,7]. Min-heap of size K=3.' },
    { heap: [3], stream: [1,5,12,2,8,7], output: [], highlight: 0, description: 'Push 3. Heap: [3]. Size < K, just add.' },
    { heap: [1, 3], stream: [5,12,2,8,7], output: [], highlight: 0, description: 'Push 1. Heap: [1,3]. Size < K, just add.' },
    { heap: [1, 3, 5], stream: [12,2,8,7], output: [], highlight: 2, description: 'Push 5. Heap: [1,3,5]. Size = K. Root (1) = Kth largest.' },
    { heap: [3, 12, 5], stream: [2,8,7], output: [], highlight: 0, description: '12 > root(1). Pop 1, push 12. Heap: [3,5,12]. Kth largest = 3.' },
    { heap: [3, 12, 5], stream: [8,7], output: [], description: '2 < root(3). Skip! 2 cant be in top-3.' },
    { heap: [5, 12, 8], stream: [7], output: [], highlight: 0, description: '8 > root(3). Pop 3, push 8. Heap: [5,8,12]. Kth largest = 5.' },
    { heap: [7, 12, 8], stream: [], output: [7, 8, 12], highlight: 0, description: '7 > root(5). Pop 5, push 7. Final heap: [7,8,12]. Top-3: {7,8,12}!', done: true },
  ]
}

function generateMergeKSortedSteps(): Step[] {
  // Lists: [1,4,7], [2,5,8], [3,6,9]
  return [
    { heap: [1, 2, 3], stream: [], output: [], description: 'Merge 3 sorted lists. Init heap with heads: [1,2,3].' },
    { heap: [2, 4, 3], output: [1], highlight: 0, description: 'Extract min=1 (from list 1). Push next from list 1: 4. Heap: [2,3,4].' },
    { heap: [3, 4, 5], output: [1, 2], highlight: 0, description: 'Extract min=2 (from list 2). Push next: 5. Heap: [3,4,5].' },
    { heap: [4, 5, 6], output: [1, 2, 3], highlight: 0, description: 'Extract min=3 (from list 3). Push next: 6. Heap: [4,5,6].' },
    { heap: [5, 7, 6], output: [1, 2, 3, 4], highlight: 0, description: 'Extract min=4. Push 7. Output growing in sorted order!' },
    { heap: [6, 7, 8], output: [1, 2, 3, 4, 5], highlight: 0, description: 'Extract min=5. Push 8. Heap always gives global minimum.' },
    { heap: [7, 9, 8], output: [1, 2, 3, 4, 5, 6], highlight: 0, description: 'Extract min=6. Push 9. Almost done!' },
    { heap: [], output: [1, 2, 3, 4, 5, 6, 7, 8, 9], description: 'Extract remaining 7, 8, 9. Merged: [1..9]. O(N log K) total!', done: true },
  ]
}

function generateStreamingMedianSteps(): Step[] {
  // Stream: [5, 2, 8, 1, 9]. maxHeap (lower), minHeap (upper)
  return [
    { heap: [5], stream: [2,8,1,9], output: [], description: 'Stream: [5,2,8,1,9]. maxHeap=lower half, minHeap=upper half.' },
    { heap: [5], stream: [2,8,1,9], output: [5], highlight: 0, description: 'Add 5. maxHeap=[5], minHeap=[]. Median = 5.' },
    { heap: [2, 5], stream: [8,1,9], output: [5, 3.5], description: 'Add 2. maxHeap=[2], minHeap=[5]. Median = (2+5)/2 = 3.5.' },
    { heap: [2, 5, 8], stream: [1,9], output: [5, 3.5, 5], highlight: 1, description: 'Add 8. maxHeap=[2,5], minHeap=[8]. Median = 5 (middle of odd count).' },
    { heap: [1, 2, 5, 8], stream: [9], output: [5, 3.5, 5, 3.5], description: 'Add 1. maxHeap=[1,2], minHeap=[5,8]. Median = (2+5)/2 = 3.5.' },
    { heap: [1, 2, 5, 8, 9], stream: [], output: [5, 3.5, 5, 3.5, 5], description: 'Add 9. maxHeap=[1,2,5], minHeap=[8,9]. Median = 5. O(log n) insert, O(1) median!', done: true },
  ]
}

export function HeapViz({ problem, speed }: HeapVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = problem === 'top-k' ? generateTopKSteps()
    : problem === 'merge-k-sorted' ? generateMergeKSortedSteps()
    : generateStreamingMedianSteps()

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
          <div className="text-xs text-muted-foreground font-medium">Heap (array representation):</div>
          <div className="flex gap-1 flex-wrap justify-center">
            {step && step.heap.length > 0 ? step.heap.map((v, i) => (
              <motion.div key={i} className={`h-10 w-10 flex items-center justify-center rounded-lg border-2 text-sm font-bold ${i === 0 ? 'border-primary bg-primary/15 text-primary' : step.highlight === i ? 'border-yellow-500 bg-yellow-500/10 text-yellow-400' : 'border-border bg-muted/30'}`} initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
                {v}
              </motion.div>
            )) : <span className="text-muted-foreground text-sm">[ empty ]</span>}
          </div>
          {step?.output && step.output.length > 0 && (
            <div className="mt-2">
              <div className="text-xs text-muted-foreground mb-1">Output:</div>
              <div className="flex gap-1 flex-wrap justify-center">
                {step.output.map((v, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-green-500/10 text-green-400 text-xs font-mono">{v}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={`rounded-lg border p-4 text-sm ${step?.done ? 'border-green-500/40 bg-green-500/5' : 'bg-card/50'}`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step to begin.</p>}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-cyan-500" />
          <h4 className="font-semibold">{problem === 'top-k' ? 'Top-K with Min-Heap' : problem === 'merge-k-sorted' ? 'Merge K Sorted Lists' : 'Two-Heap Streaming Median'}</h4>
        </div>
        <p className="text-sm text-foreground/80">
          {problem === 'top-k' && 'Min-heap of size K: root is the Kth largest. If new element > root, swap. O(n log K) total.'}
          {problem === 'merge-k-sorted' && 'Heap holds one element from each list. Extract-min gives global min. Push next from same list. O(N log K).'}
          {problem === 'streaming-median' && 'Max-heap (lower half) + min-heap (upper half). Balance sizes. Median from tops. O(log n) insert.'}
        </p>
      </div>
    </div>
  )
}
