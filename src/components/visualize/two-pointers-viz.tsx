'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'

interface TwoPointersVizProps {
  problem: string
  speed: number
}

interface Step {
  left: number
  right: number
  description: string
  highlight?: 'found' | 'move-left' | 'move-right' | 'skip'
  found?: boolean
}

function generateTwoSumSteps(): { data: number[]; target: number; steps: Step[] } {
  const data = [1, 3, 5, 7, 9, 11, 15, 18]
  const target = 16
  const steps: Step[] = [
    { left: 0, right: 7, description: 'Start: left=0 (1), right=7 (18). Sum = 1+18 = 19 > 16', highlight: 'move-right' },
    { left: 0, right: 6, description: 'Move right←. left=0 (1), right=6 (15). Sum = 1+15 = 16 = target!', highlight: 'found', found: true },
  ]
  return { data, target, steps }
}

function generatePalindromeSteps(): { data: string[]; target: number; steps: Step[] } {
  const word = 'racecar'
  const data = word.split('')
  const steps: Step[] = [
    { left: 0, right: 6, description: 'Compare "r" and "r" — match! Move both inward.', highlight: 'found' },
    { left: 1, right: 5, description: 'Compare "a" and "a" — match! Move both inward.', highlight: 'found' },
    { left: 2, right: 4, description: 'Compare "c" and "c" — match! Move both inward.', highlight: 'found' },
    { left: 3, right: 3, description: 'Pointers met! All characters matched — it IS a palindrome.', highlight: 'found', found: true },
  ]
  return { data, target: 0, steps }
}

function generateRemoveDupsSteps(): { data: number[]; target: number; steps: Step[] } {
  const data = [1, 1, 2, 2, 3, 4, 4, 5]
  const steps: Step[] = [
    { left: 0, right: 1, description: 'slow=0, fast=1. nums[1]=1 == nums[0]=1 → skip (duplicate)', highlight: 'skip' },
    { left: 0, right: 2, description: 'slow=0, fast=2. nums[2]=2 ≠ nums[0]=1 → copy to slow+1, advance slow', highlight: 'found' },
    { left: 1, right: 3, description: 'slow=1, fast=3. nums[3]=2 == nums[1]=2 → skip (duplicate)', highlight: 'skip' },
    { left: 1, right: 4, description: 'slow=1, fast=4. nums[4]=3 ≠ nums[1]=2 → copy to slow+1, advance slow', highlight: 'found' },
    { left: 2, right: 5, description: 'slow=2, fast=5. nums[5]=4 ≠ nums[2]=3 → copy to slow+1, advance slow', highlight: 'found' },
    { left: 3, right: 6, description: 'slow=3, fast=6. nums[6]=4 == nums[3]=4 → skip (duplicate)', highlight: 'skip' },
    { left: 3, right: 7, description: 'slow=3, fast=7. nums[7]=5 ≠ nums[3]=4 → copy to slow+1, advance slow', highlight: 'found' },
    { left: 4, right: 7, description: 'Done! Result: [1,2,3,4,5] — 5 unique elements (slow+1)', found: true, highlight: 'found' },
  ]
  return { data, target: 0, steps }
}

export function TwoPointersViz({ problem, speed }: TwoPointersVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const { data, target, steps } = problem === 'two-sum-sorted'
    ? generateTwoSumSteps()
    : problem === 'valid-palindrome'
    ? generatePalindromeSteps()
    : generateRemoveDupsSteps()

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
        if (prev >= steps.length - 1) {
          setIsPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, 2000 / speed)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isPlaying, speed, steps.length])

  const handlePlay = useCallback(() => {
    if (currentStep >= steps.length - 1) setCurrentStep(-1)
    setIsPlaying(true)
  }, [currentStep, steps.length])

  const handleStepForward = useCallback(() => {
    setIsPlaying(false)
    setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1))
  }, [steps.length])

  const handleStepBack = useCallback(() => {
    setIsPlaying(false)
    setCurrentStep((prev) => Math.max(prev - 1, -1))
  }, [])

  const handleReset = useCallback(() => {
    setIsPlaying(false)
    setCurrentStep(-1)
  }, [])

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center gap-2">
        <button onClick={handleReset} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">Reset</button>
        <button onClick={handleStepBack} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">← Step</button>
        <button
          onClick={isPlaying ? () => setIsPlaying(false) : handlePlay}
          className={`rounded-md px-4 py-1.5 text-xs font-medium ${isPlaying ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}
        >
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button onClick={handleStepForward} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">Step →</button>
        <span className="ml-auto text-xs text-muted-foreground">
          Step {Math.max(0, currentStep + 1)} / {steps.length}
        </span>
      </div>

      {/* Problem Info */}
      <div className="rounded-lg border bg-card/50 px-4 py-2 text-xs">
        {problem === 'two-sum-sorted' && <span>Find two numbers that sum to <strong className="text-primary">{target}</strong> (array is sorted)</span>}
        {problem === 'valid-palindrome' && <span>Check if &quot;<strong className="text-primary">{data.join('')}</strong>&quot; is a palindrome</span>}
        {problem === 'remove-duplicates' && <span>Remove duplicates in-place from sorted array. <strong className="text-muted-foreground">slow</strong>=write position, <strong className="text-primary">fast</strong>=scanner</span>}
      </div>

      {/* Array Visualization */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-end justify-center gap-1.5">
          {data.map((item, i) => {
            const isLeft = step && i === step.left
            const isRight = step && i === step.right
            const isBetween = step && i > step.left && i < step.right
            const isFound = step?.found && (isLeft || isRight)

            return (
              <div key={i} className="flex flex-col items-center gap-1">
                {/* Pointer labels */}
                <div className="h-5 text-[10px] font-bold">
                  {isLeft && (
                    <motion.span
                      className={`${problem === 'remove-duplicates' ? 'text-muted-foreground' : 'text-blue-400'}`}
                      layoutId="left-pointer"
                    >
                      {problem === 'remove-duplicates' ? 'slow' : 'L'}
                    </motion.span>
                  )}
                  {isRight && (
                    <motion.span
                      className="text-primary"
                      layoutId="right-pointer"
                    >
                      {problem === 'remove-duplicates' ? 'fast' : 'R'}
                    </motion.span>
                  )}
                </div>
                {/* Array cell */}
                <motion.div
                  className={`flex h-12 w-12 items-center justify-center rounded-lg border-2 text-sm font-bold transition-all ${
                    isFound
                      ? 'border-green-500 bg-green-500/20 text-green-400 scale-110'
                      : isLeft
                      ? 'border-blue-400 bg-blue-500/10 text-blue-400'
                      : isRight
                      ? 'border-primary bg-primary/10 text-primary'
                      : step?.highlight === 'skip' && (isLeft || isRight)
                      ? 'border-yellow-500 bg-yellow-500/10 text-yellow-400'
                      : 'border-border bg-muted/30 text-muted-foreground'
                  }`}
                  animate={{ scale: (isLeft || isRight) ? 1.05 : 1 }}
                >
                  {item}
                </motion.div>
                {/* Index */}
                <span className="text-[10px] text-muted-foreground">{i}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Step Description */}
      <div className={`rounded-lg border p-4 text-sm transition-colors ${
        step?.found ? 'border-green-500/40 bg-green-500/5' :
        step?.highlight === 'skip' ? 'border-yellow-500/30 bg-yellow-500/5' :
        'bg-card/50'
      }`}>
        {step ? (
          <p>{step.description}</p>
        ) : (
          <p className="text-muted-foreground">Click Play or Step → to begin the visualization.</p>
        )}
      </div>

      {/* Explanation */}
      <TwoPointersExplanation problem={problem} step={step} currentStep={currentStep} totalSteps={steps.length} />
    </div>
  )
}

function TwoPointersExplanation({ problem, step, currentStep, totalSteps }: { problem: string; step: Step | null; currentStep: number; totalSteps: number }) {
  const explanations: Record<string, { title: string; how: string; why: string; complexity: string }> = {
    'two-sum-sorted': {
      title: 'Two Sum II (Opposite Direction)',
      how: 'Left pointer starts at index 0, right at last index. If sum < target → left++ (need bigger). If sum > target → right-- (need smaller). If sum == target → found!',
      why: 'Because the array is sorted, moving left right increases the sum, moving right left decreases it. We never miss a solution because we only skip pairs that are provably too small or too large.',
      complexity: 'O(n) time — each pointer moves at most n times. O(1) space.',
    },
    'valid-palindrome': {
      title: 'Valid Palindrome (Opposite Direction)',
      how: 'Compare characters at left and right pointers. If they match, move both inward. If they don\'t match, it\'s NOT a palindrome. If pointers meet, it IS a palindrome.',
      why: 'A palindrome reads the same forwards and backwards. By comparing from both ends simultaneously, we check symmetry in a single pass without creating a reversed copy.',
      complexity: 'O(n) time — at most n/2 comparisons. O(1) space.',
    },
    'remove-duplicates': {
      title: 'Remove Duplicates (Same Direction / Fast-Slow)',
      how: 'Slow pointer marks the last position of unique elements. Fast pointer scans ahead. When fast finds a new value ≠ slow\'s value, copy it to slow+1 and advance slow.',
      why: 'The array is sorted, so duplicates are adjacent. Slow maintains the "clean" prefix. Fast finds the next unique element to append. In-place with no extra array needed.',
      complexity: 'O(n) time — fast pointer visits each element once. O(1) space — in-place modification.',
    },
  }

  const info = explanations[problem] || explanations['two-sum-sorted']

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
        <h4 className="font-semibold">{info.title}</h4>
      </div>

      <div className="space-y-3 text-sm">
        <div>
          <p className="font-medium text-muted-foreground">How it works</p>
          <p className="mt-1 text-foreground/80">{info.how}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">Why it&apos;s correct</p>
          <p className="mt-1 text-foreground/80">{info.why}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">Complexity</p>
          <p className="mt-1 text-foreground/80">{info.complexity}</p>
        </div>
      </div>

      {currentStep >= 0 && (
        <div className="mt-4 space-y-1.5 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-green-400">Progress</p>
          <p className="text-xs text-muted-foreground">
            Step {currentStep + 1} of {totalSteps}.
            {step?.found && ' Solution found!'}
            {step?.highlight === 'skip' && ' Skipping — pointer advances without action.'}
            {step?.highlight === 'move-left' && ' Sum too small — moving left pointer right to increase.'}
            {step?.highlight === 'move-right' && ' Sum too large — moving right pointer left to decrease.'}
          </p>
        </div>
      )}
    </div>
  )
}
