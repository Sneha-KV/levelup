'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface BacktrackingVizProps {
  problem: string
  speed: number
}

interface Step {
  path: number[]
  action: 'choose' | 'explore' | 'backtrack' | 'solution'
  description: string
  solutions?: number[][]
}

function generateSubsetsSteps(): Step[] {
  return [
    { path: [], action: 'explore', description: 'Start with empty path []. Decision: include 1 or skip?', solutions: [[]] },
    { path: [1], action: 'choose', description: 'Choose 1. Path = [1]. Decision: include 2 or skip?', solutions: [[]] },
    { path: [1, 2], action: 'choose', description: 'Choose 2. Path = [1,2]. Decision: include 3 or skip?', solutions: [[]] },
    { path: [1, 2, 3], action: 'solution', description: 'Choose 3. Path = [1,2,3] is a valid subset!', solutions: [[], [1, 2, 3]] },
    { path: [1, 2], action: 'backtrack', description: 'Backtrack: remove 3. Skip 3. Path = [1,2] is a subset!', solutions: [[], [1, 2, 3], [1, 2]] },
    { path: [1, 3], action: 'choose', description: 'Backtrack: remove 2. Skip 2, choose 3. Path = [1,3]', solutions: [[], [1, 2, 3], [1, 2], [1, 3]] },
    { path: [1], action: 'backtrack', description: 'Backtrack: remove 3. Path = [1] is a subset!', solutions: [[], [1, 2, 3], [1, 2], [1, 3], [1]] },
    { path: [2, 3], action: 'choose', description: 'Backtrack: remove 1, skip 1, choose 2 then 3. Path = [2,3]', solutions: [[], [1, 2, 3], [1, 2], [1, 3], [1], [2, 3]] },
    { path: [2], action: 'backtrack', description: 'Backtrack. Subsets [2], [3] also found. All 8 subsets complete!', solutions: [[], [1, 2, 3], [1, 2], [1, 3], [1], [2, 3], [2], [3]] },
  ]
}

function generatePermutationsSteps(): Step[] {
  return [
    { path: [], action: 'explore', description: 'Start empty. Available: {1,2,3}. Choose first element.', solutions: [] },
    { path: [1], action: 'choose', description: 'Choose 1. Available: {2,3}. Choose second element.', solutions: [] },
    { path: [1, 2], action: 'choose', description: 'Choose 2. Available: {3}. Choose third element.', solutions: [] },
    { path: [1, 2, 3], action: 'solution', description: 'Choose 3. Path = [1,2,3]. Found permutation!', solutions: [[1, 2, 3]] },
    { path: [1, 3], action: 'backtrack', description: 'Backtrack: undo 3, undo 2. Choose 3 instead.', solutions: [[1, 2, 3]] },
    { path: [1, 3, 2], action: 'solution', description: 'Choose 2. Path = [1,3,2]. Found permutation!', solutions: [[1, 2, 3], [1, 3, 2]] },
    { path: [2, 1, 3], action: 'solution', description: 'Backtrack to root. Choose 2 first. Found [2,1,3]!', solutions: [[1, 2, 3], [1, 3, 2], [2, 1, 3]] },
    { path: [2, 3, 1], action: 'solution', description: 'Backtrack. Found [2,3,1]!', solutions: [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1]] },
    { path: [3, 1, 2], action: 'solution', description: 'Choose 3 first. Found [3,1,2] and [3,2,1]. All 6 permutations!', solutions: [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]] },
  ]
}

function generateNQueensSteps(): Step[] {
  return [
    { path: [0], action: 'choose', description: 'Row 0: place queen at col 0.', solutions: [] },
    { path: [0, 2], action: 'choose', description: 'Row 1: col 0 (same col), col 1 (diagonal). Try col 2.', solutions: [] },
    { path: [0, 2], action: 'backtrack', description: 'Row 2: all cols attacked! Backtrack from row 1.', solutions: [] },
    { path: [0, 3], action: 'choose', description: 'Row 1: try col 3. No conflicts!', solutions: [] },
    { path: [0, 3, 1], action: 'choose', description: 'Row 2: col 1 is safe! Place queen.', solutions: [] },
    { path: [0, 3, 1], action: 'backtrack', description: 'Row 3: all cols attacked! Backtrack.', solutions: [] },
    { path: [1, 3, 0, 2], action: 'solution', description: 'Try col 1 in row 0. Found solution: [1,3,0,2]!', solutions: [[1, 3, 0, 2]] },
    { path: [2, 0, 3, 1], action: 'solution', description: 'Continue searching. Found [2,0,3,1]!', solutions: [[1, 3, 0, 2], [2, 0, 3, 1]] },
    { path: [], action: 'explore', description: 'All positions explored. 4-Queens has exactly 2 solutions.', solutions: [[1, 3, 0, 2], [2, 0, 3, 1]] },
  ]
}

export function BacktrackingViz({ problem, speed }: BacktrackingVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = problem === 'subsets' ? generateSubsetsSteps()
    : problem === 'permutations' ? generatePermutationsSteps()
    : generateNQueensSteps()

  const step = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null

  useEffect(() => { setCurrentStep(-1); setIsPlaying(false); if (intervalRef.current) clearInterval(intervalRef.current) }, [problem])

  useEffect(() => {
    if (!isPlaying) { if (intervalRef.current) clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => { if (prev >= steps.length - 1) { setIsPlaying(false); return prev } return prev + 1 })
    }, 2500 / speed)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isPlaying, speed, steps.length])

  const actionColor = step?.action === 'solution' ? 'text-green-400' : step?.action === 'backtrack' ? 'text-red-400' : step?.action === 'choose' ? 'text-yellow-400' : 'text-blue-400'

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
        {problem === 'n-queens' && step ? (
          <div className="flex justify-center">
            <div className="grid grid-cols-4 gap-0.5">
              {Array.from({ length: 16 }).map((_, i) => {
                const r = Math.floor(i / 4), c = i % 4
                const hasQueen = step.path[r] === c
                const isActive = r < step.path.length
                return (
                  <motion.div key={i} className={`h-10 w-10 flex items-center justify-center text-sm border rounded ${(r + c) % 2 === 0 ? 'bg-muted/40' : 'bg-muted/10'} ${hasQueen ? 'border-green-500 bg-green-500/20' : isActive ? 'border-primary/40' : 'border-border/30'}`} animate={{ scale: hasQueen ? 1.1 : 1 }}>
                    {hasQueen && <span className="text-lg">&#9819;</span>}
                  </motion.div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="text-sm text-muted-foreground">Current Path:</div>
            <div className="flex gap-1">
              {step && step.path.length > 0 ? step.path.map((v, i) => (
                <motion.div key={i} className="h-10 w-10 flex items-center justify-center rounded-lg border-2 border-primary bg-primary/10 text-sm font-bold" initial={{ scale: 0 }} animate={{ scale: 1 }}>
                  {v}
                </motion.div>
              )) : <span className="text-muted-foreground text-sm">[ empty ]</span>}
            </div>
            {step?.solutions && step.solutions.length > 0 && (
              <div className="mt-3 text-xs text-muted-foreground">
                <span className="text-green-400 font-medium">{step.solutions.length}</span> solution{step.solutions.length > 1 ? 's' : ''} found
              </div>
            )}
          </div>
        )}
      </div>

      <div className={`rounded-lg border p-4 text-sm ${step?.action === 'solution' ? 'border-green-500/40 bg-green-500/5' : 'bg-card/50'}`}>
        {step ? <p><span className={`font-medium ${actionColor}`}>[{step.action}]</span> {step.description}</p> : <p className="text-muted-foreground">Click Play or Step to begin.</p>}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-purple-500" />
          <h4 className="font-semibold">{problem === 'subsets' ? 'Subsets (Include/Exclude)' : problem === 'permutations' ? 'Permutations (Choose/Unchoose)' : 'N-Queens (Constraint Satisfaction)'}</h4>
        </div>
        <p className="text-sm text-foreground/80">
          {problem === 'subsets' && 'Each element has 2 choices: include or skip. Generates 2^n subsets via decision tree DFS.'}
          {problem === 'permutations' && 'At each position, try each unused element. Generates n! permutations by choosing and unchoosing.'}
          {problem === 'n-queens' && 'Place queens row by row. Track attacked columns and diagonals. Backtrack on conflicts.'}
        </p>
      </div>
    </div>
  )
}
