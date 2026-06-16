'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface BinarySearchVizProps {
  problem: string
  speed: number
}

interface Step {
  left: number
  right: number
  mid: number
  description: string
  eliminated?: 'left' | 'right'
  found?: boolean
}

function generateFindTargetSteps(): { data: number[]; target: number; steps: Step[] } {
  const data = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72]
  const target = 23
  const steps: Step[] = [
    { left: 0, right: 9, mid: 4, description: 'Mid=16 < 23. Target is in RIGHT half. Eliminate left.', eliminated: 'left' },
    { left: 5, right: 9, mid: 7, description: 'Mid=45 > 23. Target is in LEFT half. Eliminate right.', eliminated: 'right' },
    { left: 5, right: 6, mid: 5, description: 'Mid=23 == 23. Found at index 5!', found: true },
  ]
  return { data, target, steps }
}

function generateFirstOccurrenceSteps(): { data: number[]; target: number; steps: Step[] } {
  const data = [1, 3, 5, 5, 5, 5, 8, 9]
  const target = 5
  const steps: Step[] = [
    { left: 0, right: 7, mid: 3, description: 'Mid=5 == target! But is it the FIRST? Keep searching LEFT.', eliminated: 'right' },
    { left: 0, right: 2, mid: 1, description: 'Mid=3 < 5. First occurrence must be RIGHT of here.', eliminated: 'left' },
    { left: 2, right: 2, mid: 2, description: 'Mid=5 == target! left==right. Index 2 is the first occurrence.', found: true },
  ]
  return { data, target, steps }
}

function generateSearchOnAnswerSteps(): { data: number[]; target: number; steps: Step[] } {
  const data = [3, 6, 7, 11]
  const target = 8
  const steps: Step[] = [
    { left: 1, right: 11, mid: 6, description: 'Speed=6: hours=1+1+2+2=6 ≤ 8. Can go slower! Search LEFT.', eliminated: 'right' },
    { left: 1, right: 6, mid: 3, description: 'Speed=3: hours=1+2+3+4=10 > 8. Too slow! Search RIGHT.', eliminated: 'left' },
    { left: 4, right: 6, mid: 5, description: 'Speed=5: hours=1+2+2+3=8 ≤ 8. Can go slower! Search LEFT.', eliminated: 'right' },
    { left: 4, right: 5, mid: 4, description: 'Speed=4: hours=1+2+2+3=8 ≤ 8. Can go slower! Search LEFT.', eliminated: 'right' },
    { left: 4, right: 4, mid: 4, description: 'left==right==4. Minimum speed = 4 bananas/hour!', found: true },
  ]
  return { data, target, steps }
}

export function BinarySearchViz({ problem, speed }: BinarySearchVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const { data, target, steps } = problem === 'find-target'
    ? generateFindTargetSteps()
    : problem === 'first-occurrence'
    ? generateFirstOccurrenceSteps()
    : generateSearchOnAnswerSteps()

  const step = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null
  const isAnswerSpace = problem === 'search-on-answer'

  useEffect(() => {
    setCurrentStep(-1)
    setIsPlaying(false)
    if (intervalRef.current) clearInterval(intervalRef.current)
  }, [problem])

  useEffect(() => {
    if (!isPlaying) { if (intervalRef.current) clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= steps.length - 1) { setIsPlaying(false); return prev }
        return prev + 1
      })
    }, 2500 / speed)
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

      {/* Target info */}
      <div className="rounded-lg border bg-card/50 px-4 py-2 text-xs">
        {!isAnswerSpace && <span>Find <strong className="text-primary">{target}</strong> in the sorted array</span>}
        {isAnswerSpace && <span>Find minimum speed to eat piles [{data.join(', ')}] in <strong className="text-primary">{target}</strong> hours</span>}
      </div>

      {/* Array/Search Space Visualization */}
      <div className="rounded-xl border bg-card/50 p-6">
        {!isAnswerSpace ? (
          <div className="flex items-end justify-center gap-1">
            {data.map((item, i) => {
              const isMid = step && i === step.mid
              const isActive = step && i >= step.left && i <= step.right
              const isEliminated = step && (
                (step.eliminated === 'left' && i < step.left) ||
                (step.eliminated === 'right' && i > step.right) ||
                (currentStep > 0 && i < (steps[currentStep]?.left ?? 0)) ||
                (currentStep > 0 && i > (steps[currentStep]?.right ?? data.length - 1))
              )
              const isFound = step?.found && isMid

              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="h-4 text-[10px] font-bold text-center">
                    {step && i === step.left && <span className="text-blue-400">L</span>}
                    {isMid && <span className="text-yellow-400">M</span>}
                    {step && i === step.right && !isMid && <span className="text-blue-400">R</span>}
                  </div>
                  <motion.div
                    className={`flex h-11 w-11 items-center justify-center rounded-lg border-2 text-xs font-bold ${
                      isFound ? 'border-green-500 bg-green-500/20 text-green-400' :
                      isMid ? 'border-yellow-500 bg-yellow-500/10 text-yellow-400' :
                      isEliminated ? 'border-border/30 bg-muted/10 text-muted-foreground/30' :
                      isActive ? 'border-border bg-muted/30 text-foreground' :
                      'border-border/30 bg-muted/10 text-muted-foreground/30'
                    }`}
                    animate={{ scale: isMid ? 1.1 : 1, opacity: isEliminated ? 0.3 : 1 }}
                  >
                    {item}
                  </motion.div>
                  <span className="text-[9px] text-muted-foreground">{i}</span>
                </div>
              )
            })}
          </div>
        ) : (
          // Answer space visualization (speed 1..11)
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Speed: 1</span>
              <span>Speed: {Math.max(...data)}</span>
            </div>
            <div className="relative h-8 rounded-full bg-muted/30 overflow-hidden">
              {step && (
                <>
                  <motion.div
                    className="absolute h-full bg-primary/20 rounded-full"
                    animate={{ left: `${((step.left - 1) / Math.max(...data)) * 100}%`, width: `${((step.right - step.left + 1) / Math.max(...data)) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                  <motion.div
                    className={`absolute top-0 h-full w-1 ${step.found ? 'bg-green-500' : 'bg-yellow-500'}`}
                    animate={{ left: `${((step.mid - 1) / Math.max(...data)) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </>
              )}
            </div>
            {step && (
              <div className="flex justify-center gap-4 text-xs">
                <span className="text-blue-400">low={step.left}</span>
                <span className="text-yellow-400">mid={step.mid}</span>
                <span className="text-blue-400">high={step.right}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Description */}
      <div className={`rounded-lg border p-4 text-sm ${step?.found ? 'border-green-500/40 bg-green-500/5' : 'bg-card/50'}`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step → to begin.</p>}
      </div>

      {/* Explanation */}
      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
          <h4 className="font-semibold">
            {problem === 'find-target' ? 'Classic Binary Search' : problem === 'first-occurrence' ? 'Find First Occurrence' : 'Binary Search on Answer Space'}
          </h4>
        </div>
        <p className="text-sm text-foreground/80">
          {problem === 'find-target' && 'Each step eliminates half the array. Compare middle element to target — if target is bigger, search right half; if smaller, search left. O(log n) = ~3 steps for 10 elements.'}
          {problem === 'first-occurrence' && 'When we find the target, we DON\'T stop — we continue searching LEFT to find an earlier occurrence. Only stop when left > right. The last "found" position is the first occurrence.'}
          {problem === 'search-on-answer' && 'We\'re not searching an array — we\'re searching over possible speeds [1..max_pile]. For each candidate speed, check if it\'s feasible (can finish in H hours). Find the minimum feasible speed.'}
        </p>
        {currentStep >= 0 && (
          <p className="text-xs text-muted-foreground border-t border-border pt-2 mt-2">
            Search space narrowed from {data.length} to {step ? step.right - step.left + 1 : '?'} — eliminated {step ? Math.round((1 - (step.right - step.left + 1) / data.length) * 100) : 0}% so far.
          </p>
        )}
      </div>
    </div>
  )
}
