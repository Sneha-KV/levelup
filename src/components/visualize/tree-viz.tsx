'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'

interface TreeVizProps {
  traversal: string
  speed: number
  treeType: string
}

interface TreeNode {
  val: number
  left?: number
  right?: number
  x: number
  y: number
}

interface Step {
  description: string
  visited: number[]
  current: number
  found?: boolean
  bounds?: { min: string; max: string }
  invalid?: boolean
}

function buildTree(type: string): TreeNode[] {
  if (type === 'balanced-bst') {
    return [
      { val: 8, left: 1, right: 2, x: 200, y: 30 },
      { val: 4, left: 3, right: 4, x: 100, y: 90 },
      { val: 12, left: 5, right: 6, x: 300, y: 90 },
      { val: 2, x: 50, y: 150 },
      { val: 6, x: 150, y: 150 },
      { val: 10, x: 250, y: 150 },
      { val: 14, x: 350, y: 150 },
    ]
  }
  if (type === 'skewed') {
    return [
      { val: 1, right: 1, x: 100, y: 30 },
      { val: 2, right: 2, x: 160, y: 80 },
      { val: 3, right: 3, x: 220, y: 130 },
      { val: 4, right: 4, x: 280, y: 180 },
      { val: 5, x: 340, y: 230 },
    ]
  }
  if (type === 'invalid-bst') {
    return [
      { val: 5, left: 1, right: 2, x: 200, y: 30 },
      { val: 3, left: 3, right: 4, x: 100, y: 90 },
      { val: 8, left: 5, right: 6, x: 300, y: 90 },
      { val: 1, x: 50, y: 150 },
      { val: 7, x: 150, y: 150 }, // invalid: 7 > 5 but in left subtree
      { val: 6, x: 250, y: 150 },
      { val: 9, x: 350, y: 150 },
    ]
  }
  // complete
  return [
    { val: 1, left: 1, right: 2, x: 200, y: 30 },
    { val: 2, left: 3, right: 4, x: 100, y: 90 },
    { val: 3, left: 5, right: 6, x: 300, y: 90 },
    { val: 4, x: 50, y: 150 },
    { val: 5, x: 150, y: 150 },
    { val: 6, x: 250, y: 150 },
    { val: 7, x: 350, y: 150 },
  ]
}

function generateInorderSteps(tree: TreeNode[]): Step[] {
  const steps: Step[] = []
  const visited: number[] = []

  function inorder(idx: number) {
    if (idx === undefined || idx >= tree.length) return
    const node = tree[idx]
    if (node.left !== undefined) inorder(node.left)
    visited.push(idx)
    steps.push({
      description: `Visit node ${node.val} (left-root-right). Visited so far: [${visited.map(i => tree[i].val).join(', ')}]`,
      visited: [...visited],
      current: idx,
    })
    if (node.right !== undefined) inorder(node.right)
  }

  inorder(0)
  steps[steps.length - 1].found = true
  steps[steps.length - 1].description += ' — Traversal complete!'
  return steps
}

function generatePreorderSteps(tree: TreeNode[]): Step[] {
  const steps: Step[] = []
  const visited: number[] = []

  function preorder(idx: number) {
    if (idx === undefined || idx >= tree.length) return
    const node = tree[idx]
    visited.push(idx)
    steps.push({
      description: `Visit node ${node.val} (root-left-right). Visited so far: [${visited.map(i => tree[i].val).join(', ')}]`,
      visited: [...visited],
      current: idx,
    })
    if (node.left !== undefined) preorder(node.left)
    if (node.right !== undefined) preorder(node.right)
  }

  preorder(0)
  steps[steps.length - 1].found = true
  steps[steps.length - 1].description += ' — Traversal complete!'
  return steps
}

function generatePostorderSteps(tree: TreeNode[]): Step[] {
  const steps: Step[] = []
  const visited: number[] = []

  function postorder(idx: number) {
    if (idx === undefined || idx >= tree.length) return
    const node = tree[idx]
    if (node.left !== undefined) postorder(node.left)
    if (node.right !== undefined) postorder(node.right)
    visited.push(idx)
    steps.push({
      description: `Visit node ${node.val} (left-right-root). Visited so far: [${visited.map(i => tree[i].val).join(', ')}]`,
      visited: [...visited],
      current: idx,
    })
  }

  postorder(0)
  steps[steps.length - 1].found = true
  steps[steps.length - 1].description += ' — Traversal complete!'
  return steps
}

function generateLevelOrderSteps(tree: TreeNode[]): Step[] {
  const steps: Step[] = []
  const visited: number[] = []
  const queue: number[] = [0]
  let level = 0

  while (queue.length > 0) {
    const size = queue.length
    const levelNodes: number[] = []
    for (let i = 0; i < size; i++) {
      const idx = queue.shift()!
      visited.push(idx)
      levelNodes.push(idx)
      const node = tree[idx]
      if (node.left !== undefined) queue.push(node.left)
      if (node.right !== undefined) queue.push(node.right)
    }
    steps.push({
      description: `Level ${level}: visit [${levelNodes.map(i => tree[i].val).join(', ')}]. Process all nodes at this depth before going deeper.`,
      visited: [...visited],
      current: levelNodes[levelNodes.length - 1],
    })
    level++
  }

  steps[steps.length - 1].found = true
  steps[steps.length - 1].description += ' — BFS complete!'
  return steps
}

function generateValidateBSTSteps(tree: TreeNode[]): Step[] {
  const steps: Step[] = []
  const visited: number[] = []

  function validate(idx: number, min: number, max: number): boolean {
    if (idx === undefined || idx >= tree.length) return true
    const node = tree[idx]
    visited.push(idx)
    const minStr = min === -Infinity ? '-inf' : String(min)
    const maxStr = max === Infinity ? '+inf' : String(max)
    const valid = node.val > min && node.val < max

    steps.push({
      description: valid
        ? `Check node ${node.val}: valid range (${minStr}, ${maxStr}). ${node.val} is within bounds.`
        : `Check node ${node.val}: valid range (${minStr}, ${maxStr}). INVALID! ${node.val} violates BST property!`,
      visited: [...visited],
      current: idx,
      bounds: { min: minStr, max: maxStr },
      invalid: !valid,
      found: !valid,
    })

    if (!valid) return false
    return validate(node.left!, min, node.val) && validate(node.right!, node.val, max)
  }

  const result = validate(0, -Infinity, Infinity)
  if (result) {
    steps[steps.length - 1].found = true
    steps[steps.length - 1].description += ' — Valid BST confirmed!'
  }
  return steps
}

export function TreeViz({ traversal, speed, treeType }: TreeVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const tree = buildTree(treeType)
  const steps = traversal === 'inorder'
    ? generateInorderSteps(tree)
    : traversal === 'preorder'
    ? generatePreorderSteps(tree)
    : traversal === 'postorder'
    ? generatePostorderSteps(tree)
    : traversal === 'level-order'
    ? generateLevelOrderSteps(tree)
    : generateValidateBSTSteps(tree)

  const step = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null

  useEffect(() => {
    setCurrentStep(-1)
    setIsPlaying(false)
    if (intervalRef.current) clearInterval(intervalRef.current)
  }, [traversal, treeType])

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

      {/* Tree Info */}
      <div className="rounded-lg border bg-card/50 px-4 py-2 text-xs">
        <span>
          {traversal === 'inorder' && 'Inorder (Left-Root-Right): produces sorted order for BSTs'}
          {traversal === 'preorder' && 'Preorder (Root-Left-Right): root is always first visited'}
          {traversal === 'postorder' && 'Postorder (Left-Right-Root): root is last visited'}
          {traversal === 'level-order' && 'Level-order (BFS): visit all nodes at depth d before d+1'}
          {traversal === 'validate-bst' && 'Validate BST: check that each node is within valid (min, max) bounds'}
        </span>
      </div>

      {/* Tree SVG Visualization */}
      <div className="rounded-xl border bg-card/50 p-4">
        <svg viewBox="0 0 400 200" className="w-full h-48">
          {/* Edges */}
          {tree.map((node, i) => (
            <g key={`edges-${i}`}>
              {node.left !== undefined && (
                <line
                  x1={node.x} y1={node.y + 12}
                  x2={tree[node.left].x} y2={tree[node.left].y - 12}
                  className="stroke-muted-foreground/40"
                  strokeWidth={1.5}
                />
              )}
              {node.right !== undefined && (
                <line
                  x1={node.x} y1={node.y + 12}
                  x2={tree[node.right].x} y2={tree[node.right].y - 12}
                  className="stroke-muted-foreground/40"
                  strokeWidth={1.5}
                />
              )}
            </g>
          ))}
          {/* Nodes */}
          {tree.map((node, i) => {
            const isVisited = step?.visited.includes(i)
            const isCurrent = step?.current === i
            const isInvalid = step?.invalid && isCurrent

            return (
              <g key={`node-${i}`}>
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r={16}
                  className={
                    isInvalid
                      ? 'fill-red-500/20 stroke-red-500'
                      : isCurrent
                      ? 'fill-green-500/20 stroke-green-500'
                      : isVisited
                      ? 'fill-primary/20 stroke-primary'
                      : 'fill-muted/30 stroke-border'
                  }
                  strokeWidth={2}
                  animate={{ scale: isCurrent ? 1.15 : 1 }}
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  className={`text-[11px] font-bold ${
                    isInvalid ? 'fill-red-400' : isCurrent ? 'fill-green-400' : isVisited ? 'fill-primary' : 'fill-muted-foreground'
                  }`}
                >
                  {node.val}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Bounds display for validate-bst */}
      {traversal === 'validate-bst' && step?.bounds && (
        <div className={`rounded-lg border px-4 py-2 text-xs ${step.invalid ? 'border-red-500/40 bg-red-500/5 text-red-400' : 'bg-card/50'}`}>
          Valid range: ({step.bounds.min}, {step.bounds.max})
        </div>
      )}

      {/* Step Description */}
      <div className={`rounded-lg border p-4 text-sm transition-colors ${
        step?.invalid ? 'border-red-500/40 bg-red-500/5' :
        step?.found ? 'border-green-500/40 bg-green-500/5' : 'bg-card/50'
      }`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step &rarr; to begin the visualization.</p>}
      </div>

      {/* Explanation */}
      <TreeExplanation traversal={traversal} currentStep={currentStep} totalSteps={steps.length} found={step?.found} invalid={step?.invalid} />
    </div>
  )
}

function TreeExplanation({ traversal, currentStep, totalSteps, found, invalid }: { traversal: string; currentStep: number; totalSteps: number; found?: boolean; invalid?: boolean }) {
  const explanations: Record<string, { title: string; how: string; why: string; complexity: string }> = {
    'inorder': {
      title: 'Inorder DFS Traversal (Left-Root-Right)',
      how: 'Recursively visit left subtree, then process current node, then right subtree. For BSTs, this produces values in ascending sorted order.',
      why: 'In a BST, all left descendants are smaller and all right descendants are larger. Visiting left-root-right naturally yields sorted order.',
      complexity: 'O(n) time — visit each node once. O(h) space — recursion stack depth equals tree height.',
    },
    'preorder': {
      title: 'Preorder DFS Traversal (Root-Left-Right)',
      how: 'Process current node first, then recursively visit left subtree, then right subtree. The root is always the first node visited.',
      why: 'Preorder captures the tree structure top-down — useful for serialization (you can reconstruct the tree from preorder + null markers).',
      complexity: 'O(n) time — visit each node once. O(h) space — recursion stack.',
    },
    'postorder': {
      title: 'Postorder DFS Traversal (Left-Right-Root)',
      how: 'Recursively visit left subtree, then right subtree, then process current node. The root is always the last node visited.',
      why: 'Postorder is natural for "bottom-up" computations: computing height, freeing memory, evaluating expressions — you need children results before processing parent.',
      complexity: 'O(n) time — visit each node once. O(h) space — recursion stack.',
    },
    'level-order': {
      title: 'Level-Order BFS Traversal',
      how: 'Use a queue. Start with root. For each level: process all nodes currently in queue, adding their children. This visits all nodes at depth d before any at depth d+1.',
      why: 'BFS naturally finds shortest paths and processes nodes level-by-level. Use queue size to track level boundaries.',
      complexity: 'O(n) time — visit each node once. O(w) space — max queue size equals max tree width (up to n/2).',
    },
    'validate-bst': {
      title: 'BST Validation with Range Bounds',
      how: 'Recursively validate each node against a valid range (min, max). Root: (-inf, +inf). Left child: (min, parent.val). Right child: (parent.val, max). If any node violates its range, the tree is not a valid BST.',
      why: 'Checking only immediate parent-child relationships is insufficient — a node deep in the left subtree must be less than ALL ancestors above it. Bounds propagation captures this.',
      complexity: 'O(n) time — visit each node once. O(h) space — recursion stack depth.',
    },
  }

  const info = explanations[traversal] || explanations['inorder']

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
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
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">Progress</p>
          <p className="text-xs text-muted-foreground">
            Step {currentStep + 1} of {totalSteps}.
            {found && !invalid && ' Traversal complete!'}
            {invalid && ' BST violation detected!'}
          </p>
        </div>
      )}
    </div>
  )
}
