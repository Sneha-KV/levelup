'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'

interface LinkedListVizProps {
  operation: string
  speed: number
  listSize: number
}

interface Step {
  description: string
  highlight?: string[]
  pointers?: Record<string, number>
  nodes: { val: number; next: number | null; reversed?: boolean }[]
  found?: boolean
}

function generateReversalSteps(size: number): Step[] {
  const vals = Array.from({ length: size }, (_, i) => (i + 1) * 10)
  const steps: Step[] = []

  steps.push({
    description: 'Initial list. We will reverse using prev=null, curr=head, next=temp.',
    pointers: { prev: -1, curr: 0 },
    nodes: vals.map((v, i) => ({ val: v, next: i < vals.length - 1 ? i + 1 : null })),
  })

  for (let i = 0; i < vals.length; i++) {
    const nodes = vals.map((v, j) => ({
      val: v,
      next: j < i ? (j === 0 ? null : j - 1) : j < vals.length - 1 ? j + 1 : null,
      reversed: j <= i,
    }))
    steps.push({
      description: `Step ${i + 1}: curr.next = prev (node ${vals[i]} now points backward). Advance prev and curr.`,
      pointers: { prev: i, curr: i + 1 < vals.length ? i + 1 : -1 },
      highlight: [String(i)],
      nodes,
      found: i === vals.length - 1,
    })
  }

  return steps
}

function generateCycleDetectionSteps(size: number): Step[] {
  const cycleStart = Math.floor(size / 2)
  const vals = Array.from({ length: size }, (_, i) => (i + 1) * 10)
  const steps: Step[] = []
  const nodes = vals.map((v, i) => ({
    val: v,
    next: i < vals.length - 1 ? i + 1 : cycleStart,
  }))

  steps.push({
    description: `List has a cycle: last node (${vals[size - 1]}) points back to node at index ${cycleStart} (${vals[cycleStart]}). Slow moves 1 step, fast moves 2.`,
    pointers: { slow: 0, fast: 0 },
    nodes,
  })

  let slow = 0, fast = 0
  let met = false
  for (let iter = 0; iter < size * 2 && !met; iter++) {
    slow = nodes[slow].next!
    fast = nodes[nodes[fast].next!].next!
    steps.push({
      description: `slow → index ${slow} (${vals[slow]}), fast → index ${fast} (${vals[fast]}).${slow === fast ? ' They meet! Cycle detected!' : ''}`,
      pointers: { slow, fast },
      highlight: slow === fast ? [String(slow)] : [String(slow), String(fast)],
      nodes,
      found: slow === fast,
    })
    if (slow === fast) met = true
  }

  return steps
}

function generateMergeSteps(size: number): Step[] {
  const half = Math.ceil(size / 2)
  const list1 = Array.from({ length: half }, (_, i) => i * 3 + 1)
  const list2 = Array.from({ length: size - half }, (_, i) => i * 3 + 2)
  const steps: Step[] = []
  const merged: number[] = []
  let i = 0, j = 0

  steps.push({
    description: `Merge two sorted lists: [${list1.join(',')}] and [${list2.join(',')}]. Compare heads, append smaller.`,
    pointers: { p1: 0, p2: 0 },
    nodes: [],
  })

  while (i < list1.length && j < list2.length) {
    if (list1[i] <= list2[j]) {
      merged.push(list1[i])
      steps.push({
        description: `Compare ${list1[i]} vs ${list2[j]}: take ${list1[i]} from list1. Merged: [${merged.join(',')}]`,
        pointers: { p1: i + 1, p2: j },
        highlight: [`l1-${i}`],
        nodes: merged.map((v, k) => ({ val: v, next: k < merged.length - 1 ? k + 1 : null })),
      })
      i++
    } else {
      merged.push(list2[j])
      steps.push({
        description: `Compare ${list1[i]} vs ${list2[j]}: take ${list2[j]} from list2. Merged: [${merged.join(',')}]`,
        pointers: { p1: i, p2: j + 1 },
        highlight: [`l2-${j}`],
        nodes: merged.map((v, k) => ({ val: v, next: k < merged.length - 1 ? k + 1 : null })),
      })
      j++
    }
  }

  while (i < list1.length) { merged.push(list1[i]); i++ }
  while (j < list2.length) { merged.push(list2[j]); j++ }

  steps.push({
    description: `Done! Merged list: [${merged.join(',')}]. All elements in sorted order.`,
    pointers: {},
    nodes: merged.map((v, k) => ({ val: v, next: k < merged.length - 1 ? k + 1 : null })),
    found: true,
  })

  return steps
}

export function LinkedListViz({ operation, speed, listSize }: LinkedListVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = operation === 'reversal'
    ? generateReversalSteps(listSize)
    : operation === 'cycle-detection'
    ? generateCycleDetectionSteps(listSize)
    : generateMergeSteps(listSize)

  const step = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null

  useEffect(() => {
    setCurrentStep(-1)
    setIsPlaying(false)
    if (intervalRef.current) clearInterval(intervalRef.current)
  }, [operation, listSize])

  useEffect(() => {
    if (!isPlaying) { if (intervalRef.current) clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= steps.length - 1) { setIsPlaying(false); return prev }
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
        <button onClick={handleStepBack} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">&larr; Step</button>
        <button
          onClick={isPlaying ? () => setIsPlaying(false) : handlePlay}
          className={`rounded-md px-4 py-1.5 text-xs font-medium ${isPlaying ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}
        >
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button onClick={handleStepForward} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">Step &rarr;</button>
        <span className="ml-auto text-xs text-muted-foreground">
          Step {Math.max(0, currentStep + 1)} / {steps.length}
        </span>
      </div>

      {/* Visualization */}
      <div className="rounded-xl border bg-card/50 p-6">
        {operation === 'reversal' && <ReversalView step={step} listSize={listSize} />}
        {operation === 'cycle-detection' && <CycleView step={step} listSize={listSize} />}
        {operation === 'merge-sorted' && <MergeView step={step} listSize={listSize} />}
      </div>

      {/* Step Description */}
      <div className={`rounded-lg border p-4 text-sm transition-colors ${
        step?.found ? 'border-green-500/40 bg-green-500/5' : 'bg-card/50'
      }`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step &rarr; to begin the visualization.</p>}
      </div>

      {/* Explanation */}
      <LinkedListExplanation operation={operation} currentStep={currentStep} totalSteps={steps.length} found={step?.found} />
    </div>
  )
}

function NodeBox({ val, highlighted, pointerLabel, reversed }: { val: number; highlighted?: boolean; pointerLabel?: string; reversed?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1">
      {pointerLabel && (
        <motion.span
          className={`text-[10px] font-bold ${pointerLabel === 'slow' ? 'text-blue-400' : pointerLabel === 'fast' ? 'text-red-400' : pointerLabel === 'prev' ? 'text-yellow-400' : 'text-primary'}`}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {pointerLabel}
        </motion.span>
      )}
      <motion.div
        className={`flex h-11 w-11 items-center justify-center rounded-lg border-2 text-xs font-bold ${
          highlighted
            ? 'border-green-500 bg-green-500/20 text-green-400'
            : reversed
            ? 'border-yellow-500 bg-yellow-500/10 text-yellow-400'
            : 'border-border bg-muted/30 text-foreground'
        }`}
        animate={{ scale: highlighted ? 1.1 : 1 }}
      >
        {val}
      </motion.div>
    </div>
  )
}

function Arrow({ reversed }: { reversed?: boolean }) {
  return (
    <motion.span
      className={`text-sm ${reversed ? 'text-yellow-400' : 'text-muted-foreground'}`}
      animate={{ rotate: reversed ? 180 : 0 }}
    >
      &rarr;
    </motion.span>
  )
}

function ReversalView({ step, listSize }: { step: Step | null; listSize: number }) {
  const vals = Array.from({ length: listSize }, (_, i) => (i + 1) * 10)
  const nodes: { val: number; next: number | null; reversed?: boolean }[] = step?.nodes || vals.map((v, i) => ({ val: v, next: i < vals.length - 1 ? i + 1 : null }))

  return (
    <div className="flex items-center justify-center gap-2 flex-wrap">
      {nodes.map((node, i) => {
        const isHighlighted = step?.highlight?.includes(String(i))
        const pointerLabels: string[] = []
        if (step?.pointers?.prev === i) pointerLabels.push('prev')
        if (step?.pointers?.curr === i) pointerLabels.push('curr')
        return (
          <div key={i} className="flex items-center gap-2">
            <NodeBox val={node.val} highlighted={isHighlighted} pointerLabel={pointerLabels[0]} reversed={node.reversed} />
            {i < nodes.length - 1 && <Arrow reversed={node.reversed} />}
          </div>
        )
      })}
      <span className="text-xs text-muted-foreground ml-1">null</span>
    </div>
  )
}

function CycleView({ step, listSize }: { step: Step | null; listSize: number }) {
  const vals = Array.from({ length: listSize }, (_, i) => (i + 1) * 10)
  const cycleStart = Math.floor(listSize / 2)

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center justify-center gap-2 flex-wrap">
        {vals.map((val, i) => {
          const isHighlighted = step?.highlight?.includes(String(i))
          const pointerLabels: string[] = []
          if (step?.pointers?.slow === i) pointerLabels.push('slow')
          if (step?.pointers?.fast === i) pointerLabels.push('fast')
          const label = pointerLabels.join('/')
          return (
            <div key={i} className="flex items-center gap-2">
              <NodeBox val={val} highlighted={isHighlighted || step?.found && step?.pointers?.slow === i} pointerLabel={label || undefined} />
              {i < vals.length - 1 && <Arrow />}
            </div>
          )
        })}
      </div>
      <motion.div
        className="text-xs text-primary/70 border border-dashed border-primary/30 rounded px-2 py-1"
        animate={{ opacity: 1 }}
      >
        &#x21B0; cycle: last node &rarr; index {cycleStart} ({vals[cycleStart]})
      </motion.div>
    </div>
  )
}

function MergeView({ step, listSize }: { step: Step | null; listSize: number }) {
  const half = Math.ceil(listSize / 2)
  const list1 = Array.from({ length: half }, (_, i) => i * 3 + 1)
  const list2 = Array.from({ length: listSize - half }, (_, i) => i * 3 + 2)
  const merged = step?.nodes || []

  return (
    <div className="space-y-4">
      <div className="flex gap-8 justify-center flex-wrap">
        <div className="space-y-1">
          <span className="text-[10px] text-blue-400 font-medium">List 1</span>
          <div className="flex items-center gap-1">
            {list1.map((v, i) => (
              <div key={i} className="flex items-center gap-1">
                <motion.div
                  className={`flex h-9 w-9 items-center justify-center rounded border-2 text-xs font-bold ${
                    step?.highlight?.includes(`l1-${i}`) ? 'border-green-500 bg-green-500/20 text-green-400' : 'border-blue-400/50 bg-blue-500/10 text-blue-400'
                  }`}
                  animate={{ scale: step?.highlight?.includes(`l1-${i}`) ? 1.1 : 1 }}
                >
                  {v}
                </motion.div>
                {i < list1.length - 1 && <span className="text-xs text-muted-foreground">&rarr;</span>}
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          <span className="text-[10px] text-purple-400 font-medium">List 2</span>
          <div className="flex items-center gap-1">
            {list2.map((v, i) => (
              <div key={i} className="flex items-center gap-1">
                <motion.div
                  className={`flex h-9 w-9 items-center justify-center rounded border-2 text-xs font-bold ${
                    step?.highlight?.includes(`l2-${i}`) ? 'border-green-500 bg-green-500/20 text-green-400' : 'border-purple-400/50 bg-purple-500/10 text-purple-400'
                  }`}
                  animate={{ scale: step?.highlight?.includes(`l2-${i}`) ? 1.1 : 1 }}
                >
                  {v}
                </motion.div>
                {i < list2.length - 1 && <span className="text-xs text-muted-foreground">&rarr;</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
      {merged.length > 0 && (
        <div className="space-y-1">
          <span className="text-[10px] text-green-400 font-medium">Merged</span>
          <div className="flex items-center gap-1 justify-center">
            {merged.map((node, i) => (
              <div key={i} className="flex items-center gap-1">
                <motion.div
                  className="flex h-9 w-9 items-center justify-center rounded border-2 border-green-500/50 bg-green-500/10 text-xs font-bold text-green-400"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  {node.val}
                </motion.div>
                {i < merged.length - 1 && <span className="text-xs text-muted-foreground">&rarr;</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function LinkedListExplanation({ operation, currentStep, totalSteps, found }: { operation: string; currentStep: number; totalSteps: number; found?: boolean }) {
  const explanations: Record<string, { title: string; how: string; why: string; complexity: string }> = {
    'reversal': {
      title: 'Iterative Linked List Reversal',
      how: 'Use three pointers: prev (initially null), curr (head), and next (temp). At each step: save curr.next, point curr.next to prev, advance prev = curr, curr = next. When curr is null, prev is the new head.',
      why: 'We reverse each link one by one. The key insight is that we need to save the next pointer BEFORE overwriting curr.next, otherwise we lose access to the rest of the list.',
      complexity: 'O(n) time — single pass. O(1) space — only 3 pointer variables.',
    },
    'cycle-detection': {
      title: "Floyd's Cycle Detection (Tortoise and Hare)",
      how: 'Slow pointer moves 1 step per iteration, fast pointer moves 2 steps. If there is a cycle, fast will eventually lap slow and they will meet inside the cycle. If fast reaches null, no cycle exists.',
      why: 'Fast closes the gap by 1 node each step. If the cycle has length C, fast will meet slow within C iterations after slow enters the cycle. Total: O(n) steps.',
      complexity: 'O(n) time — at most 2n steps before meeting. O(1) space — just two pointers.',
    },
    'merge-sorted': {
      title: 'Merge Two Sorted Linked Lists',
      how: 'Use a dummy node as the merge result head. Compare the current nodes of both lists: append the smaller one to the result and advance that list pointer. When one list is exhausted, append the remainder of the other.',
      why: 'Since both lists are already sorted, comparing heads always gives us the globally smallest unmerged element. The dummy node eliminates special-case handling for the first append.',
      complexity: 'O(n + m) time — each node visited exactly once. O(1) extra space — we reuse existing nodes.',
    },
  }

  const info = explanations[operation] || explanations['reversal']

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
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
          <p className="text-xs font-medium uppercase tracking-wider text-blue-400">Progress</p>
          <p className="text-xs text-muted-foreground">
            Step {currentStep + 1} of {totalSteps}.
            {found && ' Operation complete!'}
          </p>
        </div>
      )}
    </div>
  )
}
