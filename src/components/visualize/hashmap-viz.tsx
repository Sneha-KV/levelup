'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'

interface HashmapVizProps {
  pattern: string
  speed: number
  bucketCount: number
}

interface Step {
  description: string
  buckets: { key: string; val: string }[][]
  highlight?: { bucket: number; item?: number }
  hashComputation?: string
  found?: boolean
}

function generateChainingSteps(bucketCount: number): Step[] {
  const keys = ['apple', 'banana', 'cherry', 'avocado', 'blueberry', 'coconut']
  const steps: Step[] = []
  const buckets: { key: string; val: string }[][] = Array.from({ length: bucketCount }, () => [])

  steps.push({
    description: `Empty hash table with ${bucketCount} buckets. We will insert keys and observe collisions.`,
    buckets: buckets.map(b => [...b]),
  })

  for (const key of keys) {
    const hash = key.split('').reduce((sum, c) => sum + c.charCodeAt(0), 0)
    const bucket = hash % bucketCount

    buckets[bucket].push({ key, val: String(key.length) })
    const collision = buckets[bucket].length > 1

    steps.push({
      description: `Insert "${key}": hash("${key}") = ${hash}, bucket = ${hash} % ${bucketCount} = ${bucket}.${collision ? ` COLLISION! Chain to existing entries in bucket ${bucket}.` : ''}`,
      buckets: buckets.map(b => [...b]),
      highlight: { bucket, item: buckets[bucket].length - 1 },
      hashComputation: `hash("${key}") = ${hash} → bucket ${bucket}`,
    })
  }

  steps[steps.length - 1].found = true
  steps[steps.length - 1].description += ' All keys inserted!'
  return steps
}

function generateTwoSumSteps(bucketCount: number): Step[] {
  const nums = [2, 7, 11, 15, 3, 6]
  const target = 9
  const steps: Step[] = []
  const buckets: { key: string; val: string }[][] = Array.from({ length: bucketCount }, () => [])

  steps.push({
    description: `Two Sum: find two numbers in [${nums.join(', ')}] that sum to ${target}. For each num, check if (target - num) is in the map.`,
    buckets: buckets.map(b => [...b]),
  })

  for (let i = 0; i < nums.length; i++) {
    const num = nums[i]
    const complement = target - num
    const compBucket = Math.abs(complement) % bucketCount
    const found = buckets[compBucket].some(entry => entry.key === String(complement))

    if (found) {
      steps.push({
        description: `Check complement: ${target} - ${num} = ${complement}. FOUND ${complement} in map! Pair: (${complement}, ${num}) = ${target}.`,
        buckets: buckets.map(b => [...b]),
        highlight: { bucket: compBucket },
        hashComputation: `lookup(${complement}) → bucket ${compBucket} → FOUND!`,
        found: true,
      })
      break
    } else {
      const bucket = Math.abs(num) % bucketCount
      buckets[bucket].push({ key: String(num), val: `idx:${i}` })
      steps.push({
        description: `Check complement: ${target} - ${num} = ${complement}. Not in map. Store ${num} → bucket ${bucket}.`,
        buckets: buckets.map(b => [...b]),
        highlight: { bucket, item: buckets[bucket].length - 1 },
        hashComputation: `lookup(${complement}) → miss. store(${num}) → bucket ${bucket}`,
      })
    }
  }

  return steps
}

function generateFrequencySteps(bucketCount: number): Step[] {
  const items = ['a', 'b', 'a', 'c', 'b', 'a', 'b', 'c', 'a']
  const steps: Step[] = []
  const freq: Record<string, number> = {}
  const buckets: { key: string; val: string }[][] = Array.from({ length: bucketCount }, () => [])

  steps.push({
    description: `Frequency counting: count occurrences in "${items.join('')}". For each char, increment map[char].`,
    buckets: buckets.map(b => [...b]),
  })

  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    freq[item] = (freq[item] || 0) + 1
    const bucket = item.charCodeAt(0) % bucketCount

    // Update buckets to reflect current frequency
    const existing = buckets[bucket].findIndex(e => e.key === item)
    if (existing >= 0) {
      buckets[bucket][existing].val = String(freq[item])
    } else {
      buckets[bucket].push({ key: item, val: String(freq[item]) })
    }

    steps.push({
      description: `Process "${item}" (position ${i}): freq["${item}"] = ${freq[item]}. Current counts: ${Object.entries(freq).map(([k, v]) => `${k}:${v}`).join(', ')}`,
      buckets: buckets.map(b => b.map(e => ({ ...e }))),
      highlight: { bucket, item: existing >= 0 ? existing : buckets[bucket].length - 1 },
      hashComputation: `map["${item}"]++ → ${freq[item]}`,
    })
  }

  steps[steps.length - 1].found = true
  steps[steps.length - 1].description += ` Done! Most frequent: "${Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0]}" (${Object.entries(freq).sort((a, b) => b[1] - a[1])[0][1]} times).`
  return steps
}

export function HashmapViz({ pattern, speed, bucketCount }: HashmapVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = pattern === 'collision-chaining'
    ? generateChainingSteps(bucketCount)
    : pattern === 'two-sum-lookup'
    ? generateTwoSumSteps(bucketCount)
    : generateFrequencySteps(bucketCount)

  const step = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null

  useEffect(() => {
    setCurrentStep(-1)
    setIsPlaying(false)
    if (intervalRef.current) clearInterval(intervalRef.current)
  }, [pattern, bucketCount])

  useEffect(() => {
    if (!isPlaying) { if (intervalRef.current) clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= steps.length - 1) { setIsPlaying(false); return prev }
        return prev + 1
      })
    }, 2200 / speed)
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

  const displayBuckets = step?.buckets || Array.from({ length: bucketCount }, () => [])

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

      {/* Hash computation */}
      {step?.hashComputation && (
        <div className="rounded-lg border bg-card/50 px-4 py-2 text-xs font-mono">
          <span className="text-primary">{step.hashComputation}</span>
        </div>
      )}

      {/* Hash Table Visualization */}
      <div className="rounded-xl border bg-card/50 p-4">
        <div className="space-y-1.5">
          {displayBuckets.map((bucket, i) => {
            const isHighlightedBucket = step?.highlight?.bucket === i
            return (
              <div key={i} className="flex items-center gap-2">
                <span className={`w-6 text-right text-[10px] font-mono ${isHighlightedBucket ? 'text-primary font-bold' : 'text-muted-foreground'}`}>
                  [{i}]
                </span>
                <div className={`flex-1 flex items-center gap-1 rounded border px-2 py-1 min-h-[28px] ${
                  isHighlightedBucket ? 'border-primary/50 bg-primary/5' : 'border-border/50 bg-muted/10'
                }`}>
                  {bucket.length === 0 ? (
                    <span className="text-[10px] text-muted-foreground/50">empty</span>
                  ) : (
                    bucket.map((entry, j) => {
                      const isHighlightedItem = isHighlightedBucket && step?.highlight?.item === j
                      return (
                        <motion.div
                          key={`${entry.key}-${j}`}
                          className={`flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                            isHighlightedItem
                              ? 'bg-green-500/20 text-green-400 ring-1 ring-green-500/50'
                              : 'bg-muted/40 text-foreground/80'
                          }`}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                        >
                          <span className="font-bold">{entry.key}</span>
                          <span className="text-muted-foreground">:</span>
                          <span>{entry.val}</span>
                          {j < bucket.length - 1 && <span className="ml-1 text-muted-foreground">&rarr;</span>}
                        </motion.div>
                      )
                    })
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Step Description */}
      <div className={`rounded-lg border p-4 text-sm transition-colors ${
        step?.found ? 'border-green-500/40 bg-green-500/5' : 'bg-card/50'
      }`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step &rarr; to begin the visualization.</p>}
      </div>

      {/* Explanation */}
      <HashmapExplanation pattern={pattern} currentStep={currentStep} totalSteps={steps.length} found={step?.found} />
    </div>
  )
}

function HashmapExplanation({ pattern, currentStep, totalSteps, found }: { pattern: string; currentStep: number; totalSteps: number; found?: boolean }) {
  const explanations: Record<string, { title: string; how: string; why: string; complexity: string }> = {
    'collision-chaining': {
      title: 'Collision Handling with Chaining',
      how: 'Each bucket holds a linked list. Hash the key to find the bucket index (hash(key) % size). On collision, append to that bucket\'s chain. On lookup, traverse the chain comparing keys.',
      why: 'With finite buckets, collisions are inevitable (pigeonhole principle). Chaining handles them gracefully — performance only degrades when many keys share a bucket (rare with good hash functions).',
      complexity: 'Average O(1) per operation (with load factor < 1). Worst case O(n) if all keys hash to one bucket. Resize at load factor ~0.75.',
    },
    'two-sum-lookup': {
      title: 'Two Sum Pattern (Complement Lookup)',
      how: 'For each number, compute complement = target - num. Check if complement exists in the map. If yes, we found our pair! If no, store current num in the map for future lookups.',
      why: 'Instead of O(n^2) brute force checking all pairs, we use O(n) space to remember seen numbers. Each lookup is O(1), so total is O(n) time.',
      complexity: 'O(n) time — single pass with O(1) lookups. O(n) space — store up to n entries in the hash map.',
    },
    'frequency-counting': {
      title: 'Frequency Counting Pattern',
      how: 'For each element, increment its count in the hash map: map[elem] = map.get(elem, 0) + 1. After one pass, the map contains complete frequency information.',
      why: 'Hash map provides O(1) increment operations. This transforms "count occurrences" from O(n^2) nested loops into a single O(n) pass.',
      complexity: 'O(n) time to build frequency map. O(k) space where k = number of distinct elements.',
    },
  }

  const info = explanations[pattern] || explanations['collision-chaining']

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-orange-500" />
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
          <p className="text-xs font-medium uppercase tracking-wider text-orange-400">Progress</p>
          <p className="text-xs text-muted-foreground">
            Step {currentStep + 1} of {totalSteps}.
            {found && ' Operation complete!'}
          </p>
        </div>
      )}
    </div>
  )
}
