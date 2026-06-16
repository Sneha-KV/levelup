'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'

interface DpVizProps {
  problem: string
  speed: number
  showRecursionTree: boolean
}

interface Step {
  description: string
  table: (number | string)[][] | (number | string)[]
  current?: { row?: number; col?: number; idx?: number }
  recurrence?: string
  found?: boolean
  treeNodes?: { label: string; x: number; y: number; cached?: boolean; active?: boolean }[]
}

function generateCoinChangeSteps(): Step[] {
  const coins = [1, 3, 4]
  const amount = 6
  const dp = Array(amount + 1).fill(Infinity)
  dp[0] = 0
  const steps: Step[] = []

  steps.push({
    description: `Coin Change: coins=[${coins.join(',')}], amount=${amount}. dp[i] = min coins to make amount i. dp[0]=0.`,
    table: [dp.map(v => v === Infinity ? 'inf' : v)],
    recurrence: 'dp[a] = min(dp[a - coin] + 1) for each coin',
  })

  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (a - coin >= 0 && dp[a - coin] + 1 < dp[a]) {
        dp[a] = dp[a - coin] + 1
      }
    }
    steps.push({
      description: `dp[${a}] = ${dp[a] === Infinity ? 'inf (unreachable)' : dp[a]}. Checked: ${coins.filter(c => a - c >= 0).map(c => `dp[${a}-${c}]+1=${dp[a - c] === Infinity ? 'inf' : dp[a - c] + 1}`).join(', ')}. Take min.`,
      table: [dp.map(v => v === Infinity ? 'inf' : v)],
      current: { idx: a },
      recurrence: `dp[${a}] = min(${coins.filter(c => a - c >= 0).map(c => `dp[${a - c}]+1`).join(', ')})`,
      found: a === amount,
    })
  }

  return steps
}

function generateLCSSteps(): Step[] {
  const s1 = 'ACE'
  const s2 = 'ABCDE'
  const m = s1.length, n = s2.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
  const steps: Step[] = []

  steps.push({
    description: `LCS of "${s1}" and "${s2}". dp[i][j] = LCS length of s1[0..i-1] and s2[0..j-1]. Base: dp[0][*]=dp[*][0]=0.`,
    table: dp.map(row => [...row]),
    recurrence: 'if match: dp[i-1][j-1]+1, else: max(dp[i-1][j], dp[i][j-1])',
  })

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s1[i - 1] === s2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1
        steps.push({
          description: `s1[${i - 1}]="${s1[i - 1]}" == s2[${j - 1}]="${s2[j - 1]}": dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1 = ${dp[i][j]}. Characters match — extend LCS!`,
          table: dp.map(row => [...row]),
          current: { row: i, col: j },
          recurrence: `dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1 = ${dp[i][j]}`,
        })
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])
        steps.push({
          description: `s1[${i - 1}]="${s1[i - 1]}" != s2[${j - 1}]="${s2[j - 1]}": dp[${i}][${j}] = max(dp[${i - 1}][${j}], dp[${i}][${j - 1}]) = max(${dp[i - 1][j]}, ${dp[i][j - 1]}) = ${dp[i][j]}.`,
          table: dp.map(row => [...row]),
          current: { row: i, col: j },
          recurrence: `dp[${i}][${j}] = max(${dp[i - 1][j]}, ${dp[i][j - 1]}) = ${dp[i][j]}`,
        })
      }
    }
  }

  steps[steps.length - 1].found = true
  steps[steps.length - 1].description += ` LCS length = ${dp[m][n]}!`
  return steps
}

function generateFibonacciSteps(showTree: boolean): Step[] {
  const n = 6
  const dp: number[] = Array(n + 1).fill(0)
  dp[0] = 0; dp[1] = 1
  const steps: Step[] = []

  if (showTree) {
    // Show recursion tree with caching
    const treeLayout = [
      { label: 'f(5)', x: 200, y: 20, cached: false, active: false },
      { label: 'f(4)', x: 120, y: 60, cached: false, active: false },
      { label: 'f(3)', x: 280, y: 60, cached: true, active: false },
      { label: 'f(3)', x: 70, y: 100, cached: false, active: false },
      { label: 'f(2)', x: 170, y: 100, cached: true, active: false },
      { label: 'f(2)', x: 40, y: 140, cached: false, active: false },
      { label: 'f(1)', x: 100, y: 140, cached: false, active: false },
      { label: 'f(1)', x: 20, y: 175, cached: false, active: false },
      { label: 'f(0)', x: 60, y: 175, cached: false, active: false },
    ]

    steps.push({
      description: 'Fibonacci recursion tree for f(5). Without memoization, f(3) and f(2) are computed multiple times!',
      table: [[0, 1, '?', '?', '?', '?']],
      treeNodes: treeLayout,
      recurrence: 'f(n) = f(n-1) + f(n-2)',
    })

    steps.push({
      description: 'f(0)=0, f(1)=1 (base cases). Start building bottom-up.',
      table: [[0, 1, '?', '?', '?', '?']],
      current: { idx: 1 },
      treeNodes: treeLayout.map((n, i) => ({ ...n, active: i >= 7 })),
      recurrence: 'Base: f(0)=0, f(1)=1',
    })

    steps.push({
      description: 'f(2) = f(1) + f(0) = 1. Store in memo — never recompute!',
      table: [[0, 1, 1, '?', '?', '?']],
      current: { idx: 2 },
      treeNodes: treeLayout.map((n, i) => ({ ...n, active: i === 5, cached: i === 4 ? true : n.cached })),
      recurrence: 'f(2) = f(1) + f(0) = 1',
    })

    steps.push({
      description: 'f(3) = f(2) + f(1) = 2. Cached! When f(3) is needed again, O(1) lookup.',
      table: [[0, 1, 1, 2, '?', '?']],
      current: { idx: 3 },
      treeNodes: treeLayout.map((n, i) => ({ ...n, active: i === 3, cached: i === 2 ? true : n.cached })),
      recurrence: 'f(3) = f(2) + f(1) = 2 [CACHED]',
    })

    steps.push({
      description: 'f(4) = f(3) + f(2) = 3. Both subproblems already cached!',
      table: [[0, 1, 1, 2, 3, '?']],
      current: { idx: 4 },
      treeNodes: treeLayout.map((n, i) => ({ ...n, active: i === 1 })),
      recurrence: 'f(4) = f(3) + f(2) = 3',
    })

    steps.push({
      description: 'f(5) = f(4) + f(3) = 5. With memoization: O(n) calls instead of O(2^n)!',
      table: [[0, 1, 1, 2, 3, 5]],
      current: { idx: 5 },
      treeNodes: treeLayout.map((n, i) => ({ ...n, active: i === 0 })),
      recurrence: 'f(5) = f(4) + f(3) = 5',
      found: true,
    })
  } else {
    steps.push({
      description: `Fibonacci bottom-up: compute f(0) through f(${n}). dp[i] = dp[i-1] + dp[i-2].`,
      table: [[0, 1, ...Array(n - 1).fill('?')]],
      recurrence: 'dp[i] = dp[i-1] + dp[i-2]',
    })

    for (let i = 2; i <= n; i++) {
      dp[i] = dp[i - 1] + dp[i - 2]
      steps.push({
        description: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}.`,
        table: [dp.slice(0, n + 1).map((v, j) => j <= i ? v : '?')],
        current: { idx: i },
        recurrence: `dp[${i}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}`,
        found: i === n,
      })
    }
  }

  return steps
}

function generateGridPathsSteps(): Step[] {
  const rows = 3, cols = 4
  const dp: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0))
  const steps: Step[] = []

  // Initialize first row and column
  for (let i = 0; i < rows; i++) dp[i][0] = 1
  for (let j = 0; j < cols; j++) dp[0][j] = 1

  steps.push({
    description: `Grid Paths: ${rows}x${cols} grid. dp[i][j] = paths from (0,0) to (i,j). First row/col = 1 (only one way: straight line).`,
    table: dp.map(row => [...row]),
    recurrence: 'dp[i][j] = dp[i-1][j] + dp[i][j-1]',
  })

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      dp[i][j] = dp[i - 1][j] + dp[i][j - 1]
      steps.push({
        description: `dp[${i}][${j}] = dp[${i - 1}][${j}] + dp[${i}][${j - 1}] = ${dp[i - 1][j]} + ${dp[i][j - 1]} = ${dp[i][j]} paths.`,
        table: dp.map(row => [...row]),
        current: { row: i, col: j },
        recurrence: `dp[${i}][${j}] = ${dp[i - 1][j]}(from above) + ${dp[i][j - 1]}(from left) = ${dp[i][j]}`,
      })
    }
  }

  steps[steps.length - 1].found = true
  steps[steps.length - 1].description += ` Total paths to (${rows - 1},${cols - 1}) = ${dp[rows - 1][cols - 1]}!`
  return steps
}

export function DpViz({ problem, speed, showRecursionTree }: DpVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = problem === 'coin-change'
    ? generateCoinChangeSteps()
    : problem === 'longest-common-subsequence'
    ? generateLCSSteps()
    : problem === 'grid-paths'
    ? generateGridPathsSteps()
    : generateFibonacciSteps(showRecursionTree)

  const step = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null

  useEffect(() => {
    setCurrentStep(-1)
    setIsPlaying(false)
    if (intervalRef.current) clearInterval(intervalRef.current)
  }, [problem, showRecursionTree])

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

  const is2D = step?.table && Array.isArray(step.table[0]) && step.table.length > 1
  const displayTable = step?.table || (problem === 'longest-common-subsequence' || problem === 'grid-paths'
    ? [[0]]
    : [[]])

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

      {/* Recurrence */}
      {step?.recurrence && (
        <div className="rounded-lg border bg-card/50 px-4 py-2 text-xs font-mono">
          <span className="text-primary">{step.recurrence}</span>
        </div>
      )}

      {/* Recursion Tree (if fibonacci with tree) */}
      {step?.treeNodes && (
        <div className="rounded-xl border bg-card/50 p-4">
          <svg viewBox="0 0 400 200" className="w-full h-36">
            {/* Edges */}
            <line x1={200} y1={30} x2={120} y2={60} className="stroke-muted-foreground/40" strokeWidth={1} />
            <line x1={200} y1={30} x2={280} y2={60} className="stroke-muted-foreground/40" strokeWidth={1} />
            <line x1={120} y1={60} x2={70} y2={100} className="stroke-muted-foreground/40" strokeWidth={1} />
            <line x1={120} y1={60} x2={170} y2={100} className="stroke-muted-foreground/40" strokeWidth={1} />
            <line x1={70} y1={100} x2={40} y2={140} className="stroke-muted-foreground/40" strokeWidth={1} />
            <line x1={70} y1={100} x2={100} y2={140} className="stroke-muted-foreground/40" strokeWidth={1} />
            <line x1={40} y1={140} x2={20} y2={175} className="stroke-muted-foreground/40" strokeWidth={1} />
            <line x1={40} y1={140} x2={60} y2={175} className="stroke-muted-foreground/40" strokeWidth={1} />
            {/* Nodes */}
            {step.treeNodes.map((node, i) => (
              <g key={i}>
                <motion.circle
                  cx={node.x} cy={node.y} r={14}
                  className={
                    node.active ? 'fill-green-500/20 stroke-green-500' :
                    node.cached ? 'fill-yellow-500/20 stroke-yellow-500' :
                    'fill-muted/30 stroke-border'
                  }
                  strokeWidth={1.5}
                  animate={{ scale: node.active ? 1.15 : 1 }}
                />
                <text x={node.x} y={node.y + 3} textAnchor="middle" className={`text-[8px] font-bold ${
                  node.active ? 'fill-green-400' : node.cached ? 'fill-yellow-400' : 'fill-muted-foreground'
                }`}>
                  {node.label}
                </text>
              </g>
            ))}
          </svg>
          <div className="flex gap-4 justify-center text-[10px] mt-2">
            <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-green-500" /> Computing</span>
            <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-yellow-500" /> Cached (reused)</span>
          </div>
        </div>
      )}

      {/* DP Table Visualization */}
      <div className="rounded-xl border bg-card/50 p-4 overflow-x-auto">
        {is2D ? (
          <table className="mx-auto border-collapse">
            <thead>
              <tr>
                <th className="w-8" />
                {(displayTable[0] as (number | string)[]).map((_, j) => (
                  <th key={j} className="px-1 text-[10px] text-muted-foreground font-mono">{j}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(displayTable as (number | string)[][]).map((row, i) => (
                <tr key={i}>
                  <td className="text-[10px] text-muted-foreground font-mono pr-1">{i}</td>
                  {row.map((cell, j) => {
                    const isCurrent = step?.current?.row === i && step?.current?.col === j
                    const isComputed = typeof cell === 'number' && cell > 0
                    return (
                      <td key={j} className="p-0.5">
                        <motion.div
                          className={`flex h-8 w-8 items-center justify-center rounded text-[10px] font-bold border ${
                            isCurrent
                              ? 'border-green-500 bg-green-500/20 text-green-400'
                              : isComputed
                              ? 'border-primary/40 bg-primary/10 text-primary'
                              : 'border-border/50 bg-muted/20 text-muted-foreground'
                          }`}
                          animate={{ scale: isCurrent ? 1.15 : 1 }}
                        >
                          {cell}
                        </motion.div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex items-end justify-center gap-1 flex-wrap">
            {((displayTable[0] || []) as (number | string)[]).map((cell, i) => {
              const isCurrent = step?.current?.idx === i
              const isComputed = typeof cell === 'number'
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <motion.div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg border-2 text-xs font-bold ${
                      isCurrent
                        ? 'border-green-500 bg-green-500/20 text-green-400'
                        : isComputed
                        ? 'border-primary/40 bg-primary/10 text-primary'
                        : 'border-border bg-muted/20 text-muted-foreground'
                    }`}
                    animate={{ scale: isCurrent ? 1.1 : 1 }}
                  >
                    {cell}
                  </motion.div>
                  <span className="text-[9px] text-muted-foreground font-mono">{i}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Step Description */}
      <div className={`rounded-lg border p-4 text-sm transition-colors ${
        step?.found ? 'border-green-500/40 bg-green-500/5' : 'bg-card/50'
      }`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step &rarr; to begin the visualization.</p>}
      </div>

      {/* Explanation */}
      <DpExplanation problem={problem} currentStep={currentStep} totalSteps={steps.length} found={step?.found} showRecursionTree={showRecursionTree} />
    </div>
  )
}

function DpExplanation({ problem, currentStep, totalSteps, found, showRecursionTree }: { problem: string; currentStep: number; totalSteps: number; found?: boolean; showRecursionTree: boolean }) {
  const explanations: Record<string, { title: string; how: string; why: string; complexity: string }> = {
    'coin-change': {
      title: 'Coin Change (1D DP)',
      how: 'dp[a] = minimum coins to make amount a. For each amount from 1 to target, try every coin denomination: dp[a] = min(dp[a - coin] + 1) for each valid coin. Base: dp[0] = 0.',
      why: 'Optimal substructure: the best way to make amount a using coin c requires 1 + the best way to make (a - c). Overlapping subproblems: dp[5] needs dp[4], dp[2], dp[1] which are shared across computations.',
      complexity: 'O(amount * coins) time. O(amount) space for the DP array.',
    },
    'longest-common-subsequence': {
      title: 'Longest Common Subsequence (2D DP)',
      how: 'dp[i][j] = LCS length of s1[0..i-1] and s2[0..j-1]. If characters match: dp[i-1][j-1]+1 (extend LCS). If not: max(dp[i-1][j], dp[i][j-1]) (skip one character from either string).',
      why: 'Matching characters always extend the LCS optimally. Non-matching means the LCS excludes at least one — try both options and take the better. Each cell depends only on its top, left, and diagonal neighbors.',
      complexity: 'O(m*n) time. O(m*n) space (can optimize to O(min(m,n)) with two rows).',
    },
    'fibonacci': {
      title: showRecursionTree ? 'Fibonacci with Memoization' : 'Fibonacci (Bottom-Up Tabulation)',
      how: showRecursionTree
        ? 'Recursive: f(n) = f(n-1) + f(n-2). With memoization, each subproblem computed once and cached. Subsequent calls return in O(1).'
        : 'Iterative: fill dp[0]=0, dp[1]=1, then dp[i] = dp[i-1] + dp[i-2] for i=2..n.',
      why: showRecursionTree
        ? 'Without memo: f(5) calls f(3) twice, f(2) three times — exponential O(2^n). With memo: only n unique subproblems, each computed once — linear O(n).'
        : 'Bottom-up avoids recursion overhead and stack overflow risk. Each value depends only on previous two, so we can even reduce to O(1) space with two variables.',
      complexity: 'O(n) time, O(n) space (or O(1) space with variable optimization).',
    },
    'grid-paths': {
      title: 'Grid Paths (2D DP)',
      how: 'dp[i][j] = number of paths from (0,0) to (i,j), only moving right or down. dp[i][j] = dp[i-1][j] + dp[i][j-1]. First row and column are all 1 (only one way: straight line).',
      why: 'To reach (i,j), you must come from either above (i-1,j) or left (i,j-1). Total paths = sum of paths to those two cells. No overlapping choices — simple additive combination.',
      complexity: 'O(rows * cols) time. O(cols) space with row-by-row optimization.',
    },
  }

  const info = explanations[problem] || explanations['coin-change']

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-purple-500" />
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
          <p className="text-xs font-medium uppercase tracking-wider text-purple-400">Progress</p>
          <p className="text-xs text-muted-foreground">
            Step {currentStep + 1} of {totalSteps}.
            {found && ' Computation complete!'}
          </p>
        </div>
      )}
    </div>
  )
}
