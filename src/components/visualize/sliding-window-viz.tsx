'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'

interface SlidingWindowVizProps {
  problem: string
  speed: number
}

interface Step {
  left: number
  right: number
  description: string
  windowValue?: string
  bestValue?: string
  highlight?: 'expand' | 'shrink' | 'found' | 'update'
}

function generateMaxSumSteps(): { data: number[]; steps: Step[] } {
  const data = [2, 1, 5, 1, 3, 2, 8, 1]
  const k = 3
  const steps: Step[] = [
    { left: 0, right: 2, description: 'Initial window [2,1,5]: sum = 8', windowValue: 'sum=8', bestValue: 'max=8', highlight: 'found' },
    { left: 1, right: 3, description: 'Slide: remove 2, add 1. Window [1,5,1]: sum = 7', windowValue: 'sum=7', bestValue: 'max=8' , highlight: 'expand'},
    { left: 2, right: 4, description: 'Slide: remove 1, add 3. Window [5,1,3]: sum = 9. New max!', windowValue: 'sum=9', bestValue: 'max=9', highlight: 'update' },
    { left: 3, right: 5, description: 'Slide: remove 5, add 2. Window [1,3,2]: sum = 6', windowValue: 'sum=6', bestValue: 'max=9', highlight: 'expand' },
    { left: 4, right: 6, description: 'Slide: remove 1, add 8. Window [3,2,8]: sum = 13. New max!', windowValue: 'sum=13', bestValue: 'max=13', highlight: 'update' },
    { left: 5, right: 7, description: 'Slide: remove 3, add 1. Window [2,8,1]: sum = 11. Done! Answer: 13', windowValue: 'sum=11', bestValue: 'max=13', highlight: 'found' },
  ]
  return { data, steps }
}

function generateLongestUniqueSteps(): { data: string[]; steps: Step[] } {
  const data = 'abcabcbb'.split('')
  const steps: Step[] = [
    { left: 0, right: 0, description: 'Window "a": unique chars={a}', windowValue: '"a"', bestValue: 'max=1', highlight: 'expand' },
    { left: 0, right: 1, description: 'Expand → "ab": unique chars={a,b}', windowValue: '"ab"', bestValue: 'max=2', highlight: 'expand' },
    { left: 0, right: 2, description: 'Expand → "abc": unique chars={a,b,c}. New max!', windowValue: '"abc"', bestValue: 'max=3', highlight: 'update' },
    { left: 0, right: 3, description: 'Expand → "abca": duplicate "a"! Shrink from left.', windowValue: '"abca"', bestValue: 'max=3', highlight: 'shrink' },
    { left: 1, right: 3, description: 'Shrink → "bca": unique again. Continue expanding.', windowValue: '"bca"', bestValue: 'max=3', highlight: 'expand' },
    { left: 1, right: 4, description: 'Expand → "bcab": duplicate "b"! Shrink.', windowValue: '"bcab"', bestValue: 'max=3', highlight: 'shrink' },
    { left: 2, right: 4, description: 'Shrink → "cab": unique. Continue.', windowValue: '"cab"', bestValue: 'max=3', highlight: 'expand' },
    { left: 2, right: 5, description: 'Expand → "cabc": duplicate "c"! Shrink.', windowValue: '"cabc"', bestValue: 'max=3', highlight: 'shrink' },
    { left: 3, right: 5, description: 'Shrink → "abc": unique. Expand.', windowValue: '"abc"', bestValue: 'max=3', highlight: 'expand' },
    { left: 3, right: 6, description: 'Expand → "abcb": duplicate "b"! Shrink.', windowValue: '"abcb"', bestValue: 'max=3', highlight: 'shrink' },
    { left: 5, right: 7, description: 'After shrinking → "bb": duplicate. Shrink more → "b". Done! Answer: 3', windowValue: '"b"', bestValue: 'max=3', highlight: 'found' },
  ]
  return { data, steps }
}

function generateMinSubarraySteps(): { data: number[]; steps: Step[] } {
  const data = [2, 3, 1, 2, 4, 3]
  const steps: Step[] = [
    { left: 0, right: 0, description: 'Window [2]: sum=2 < 7. Expand.', windowValue: 'sum=2', bestValue: 'min=∞', highlight: 'expand' },
    { left: 0, right: 1, description: 'Window [2,3]: sum=5 < 7. Expand.', windowValue: 'sum=5', bestValue: 'min=∞', highlight: 'expand' },
    { left: 0, right: 2, description: 'Window [2,3,1]: sum=6 < 7. Expand.', windowValue: 'sum=6', bestValue: 'min=∞', highlight: 'expand' },
    { left: 0, right: 3, description: 'Window [2,3,1,2]: sum=8 ≥ 7! Record len=4. Shrink.', windowValue: 'sum=8', bestValue: 'min=4', highlight: 'update' },
    { left: 1, right: 3, description: 'Shrink → [3,1,2]: sum=6 < 7. Expand.', windowValue: 'sum=6', bestValue: 'min=4', highlight: 'shrink' },
    { left: 1, right: 4, description: 'Window [3,1,2,4]: sum=10 ≥ 7! Record len=4. Shrink.', windowValue: 'sum=10', bestValue: 'min=4', highlight: 'update' },
    { left: 2, right: 4, description: 'Shrink → [1,2,4]: sum=7 ≥ 7! Record len=3. New min! Shrink.', windowValue: 'sum=7', bestValue: 'min=3', highlight: 'update' },
    { left: 3, right: 4, description: 'Shrink → [2,4]: sum=6 < 7. Expand.', windowValue: 'sum=6', bestValue: 'min=3', highlight: 'shrink' },
    { left: 3, right: 5, description: 'Window [2,4,3]: sum=9 ≥ 7! Record len=3. Shrink.', windowValue: 'sum=9', bestValue: 'min=3', highlight: 'update' },
    { left: 4, right: 5, description: 'Shrink → [4,3]: sum=7 ≥ 7! Record len=2. New min! Done! Answer: 2', windowValue: 'sum=7', bestValue: 'min=2', highlight: 'found' },
  ]
  return { data, steps }
}

export function SlidingWindowViz({ problem, speed }: SlidingWindowVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const { data, steps } = problem === 'max-sum-k'
    ? generateMaxSumSteps()
    : problem === 'longest-unique-substring'
    ? generateLongestUniqueSteps()
    : generateMinSubarraySteps()

  const step = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null

  useEffect(() => {
    setCurrentStep(-1)
    setIsPlaying(false)
    if (intervalRef.current) clearInterval(intervalRef.current)
  }, [problem])

  useEffect(() => {
    if (!isPlaying) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= steps.length - 1) { setIsPlaying(false); return prev }
        return prev + 1
      })
    }, 2000 / speed)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isPlaying, speed, steps.length])

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center gap-2">
        <button onClick={() => { setIsPlaying(false); setCurrentStep(-1) }} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">Reset</button>
        <button onClick={() => { setIsPlaying(false); setCurrentStep((p) => Math.max(p - 1, -1)) }} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">← Step</button>
        <button
          onClick={() => { if (currentStep >= steps.length - 1) setCurrentStep(-1); setIsPlaying(!isPlaying) }}
          className={`rounded-md px-4 py-1.5 text-xs font-medium ${isPlaying ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}
        >
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button onClick={() => { setIsPlaying(false); setCurrentStep((p) => Math.min(p + 1, steps.length - 1)) }} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">Step →</button>
        <span className="ml-auto text-xs text-muted-foreground">Step {Math.max(0, currentStep + 1)} / {steps.length}</span>
      </div>

      {/* Array with window highlight */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-end justify-center gap-1.5">
          {data.map((item, i) => {
            const inWindow = step && i >= step.left && i <= step.right
            const isEdge = step && (i === step.left || i === step.right)

            return (
              <div key={i} className="flex flex-col items-center gap-1">
                <motion.div
                  className={`flex h-12 w-12 items-center justify-center rounded-lg border-2 text-sm font-bold ${
                    step?.highlight === 'found' && inWindow ? 'border-green-500 bg-green-500/20 text-green-400' :
                    step?.highlight === 'update' && inWindow ? 'border-yellow-500 bg-yellow-500/20 text-yellow-400' :
                    inWindow ? 'border-primary bg-primary/10 text-primary' :
                    'border-border bg-muted/30 text-muted-foreground'
                  }`}
                  animate={{ scale: isEdge ? 1.05 : 1 }}
                >
                  {item}
                </motion.div>
                <span className="text-[10px] text-muted-foreground">{i}</span>
              </div>
            )
          })}
        </div>
        {/* Window bracket */}
        {step && (
          <div className="mt-2 flex justify-center">
            <div className="flex items-center gap-2 text-xs">
              {step.windowValue && <span className="rounded bg-primary/10 px-2 py-0.5 text-primary font-mono">{step.windowValue}</span>}
              {step.bestValue && <span className="rounded bg-green-500/10 px-2 py-0.5 text-green-400 font-mono">{step.bestValue}</span>}
            </div>
          </div>
        )}
      </div>

      {/* Description */}
      <div className={`rounded-lg border p-4 text-sm ${
        step?.highlight === 'found' ? 'border-green-500/40 bg-green-500/5' :
        step?.highlight === 'update' ? 'border-yellow-500/30 bg-yellow-500/5' :
        step?.highlight === 'shrink' ? 'border-red-500/30 bg-red-500/5' :
        'bg-card/50'
      }`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step → to begin.</p>}
      </div>

      {/* Explanation */}
      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">
            {problem === 'max-sum-k' ? 'Fixed-Size Window (K=3)' : problem === 'longest-unique-substring' ? 'Variable Window — Longest Unique' : 'Variable Window — Minimum Sum ≥ 7'}
          </h4>
        </div>
        <div className="text-sm space-y-2">
          <p className="text-foreground/80">
            {problem === 'max-sum-k' && 'Fixed window of size 3 slides right — add new element, remove old. Track maximum sum seen. O(n) because each element enters and leaves exactly once.'}
            {problem === 'longest-unique-substring' && 'Window expands right until a duplicate is found, then shrinks from left until all characters are unique again. Track maximum window size. Uses a set/map to track characters in window.'}
            {problem === 'min-subarray-sum' && 'Window expands right until sum ≥ target, then shrinks from left while still valid — tracking the minimum length. Both pointers only move forward → O(n).'}
          </p>
        </div>
      </div>
    </div>
  )
}
