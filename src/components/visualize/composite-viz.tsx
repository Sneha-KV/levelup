'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface CompositeVizProps {
  treeDepth: number
  branchingFactor: number
  operation: string
}

interface TreeNode {
  id: string
  isLeaf: boolean
  children: TreeNode[]
  value: number
  visited: boolean
}

function buildTree(depth: number, branching: number, prefix: string = '0'): TreeNode {
  if (depth <= 1) {
    return { id: prefix, isLeaf: true, children: [], value: Math.floor(Math.random() * 10) + 1, visited: false }
  }
  const children = Array.from({ length: branching }, (_, i) =>
    buildTree(depth - 1, branching, `${prefix}-${i}`)
  )
  return { id: prefix, isLeaf: false, children, value: 0, visited: false }
}

export function CompositeViz({ treeDepth, branchingFactor, operation }: CompositeVizProps) {
  const [tree, setTree] = useState<TreeNode>(buildTree(treeDepth, branchingFactor))
  const [isRunning, setIsRunning] = useState(false)
  const [result, setResult] = useState<number | null>(null)
  const [visitOrder, setVisitOrder] = useState<string[]>([])

  useEffect(() => {
    setTree(buildTree(treeDepth, branchingFactor))
    setResult(null)
    setVisitOrder([])
  }, [treeDepth, branchingFactor, operation])

  const collectNodes = (node: TreeNode): string[] => {
    if (node.isLeaf) return [node.id]
    const childIds = node.children.flatMap(collectNodes)
    return [...childIds, node.id]
  }

  useEffect(() => {
    if (!isRunning) return
    const order = collectNodes(tree)
    let idx = 0
    const iv = setInterval(() => {
      if (idx >= order.length) {
        setIsRunning(false)
        // Calculate result
        const countLeaves = (n: TreeNode): number => n.isLeaf ? 1 : n.children.reduce((s, c) => s + countLeaves(c), 0)
        const sumValues = (n: TreeNode): number => n.isLeaf ? n.value : n.children.reduce((s, c) => s + sumValues(c), 0)
        setResult(operation === 'count' ? countLeaves(tree) : sumValues(tree))
        return
      }
      setVisitOrder((prev) => [...prev, order[idx]])
      idx++
    }, 200)
    return () => clearInterval(iv)
  }, [isRunning])

  const renderNode = (node: TreeNode, depth: number): React.ReactNode => {
    const isVisited = visitOrder.includes(node.id)
    return (
      <div key={node.id} className="flex flex-col items-center">
        <motion.div
          className={`rounded border px-2 py-1 text-[9px] ${isVisited ? 'border-green-500/60 bg-green-500/10 text-green-400' : 'border-border text-muted-foreground'} ${node.isLeaf ? '' : 'font-medium'}`}
          animate={isVisited ? { scale: [1, 1.1, 1] } : {}}
          transition={{ duration: 0.2 }}
        >
          {node.isLeaf ? `${node.value}` : 'C'}
        </motion.div>
        {!node.isLeaf && depth < 3 && (
          <div className="flex gap-1 mt-1">
            {node.children.slice(0, 4).map((child) => renderNode(child, depth + 1))}
            {node.children.length > 4 && <span className="text-[8px] text-muted-foreground">+{node.children.length - 4}</span>}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => { setVisitOrder([]); setResult(null); setIsRunning(true) }}
          className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all"
        >
          {isRunning ? 'Running...' : `Run ${operation}`}
        </button>
        {result !== null && <span className="text-sm font-bold text-primary">Result: {result}</span>}
      </div>

      <div className="rounded-xl border bg-card/50 p-6 overflow-x-auto">
        <div className="flex justify-center">{renderNode(tree, 0)}</div>
        <div className="mt-3 text-center text-[10px] text-muted-foreground">
          C = Composite (delegates to children) | Numbers = Leaf values
        </div>
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Composite Pattern</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Purpose: </span>
            Compose objects into tree structures. Clients treat individual objects and compositions uniformly through a shared interface.
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Operation: </span>
            {operation === 'count' && 'Recursive count: each composite returns sum of children counts. Leaves return 1.'}
            {operation === 'render' && 'Recursive render: composites render children, leaves render themselves.'}
            {operation === 'find' && 'Depth-first search: traverse tree until predicate matches.'}
            {operation === 'aggregate-sum' && 'Aggregate: composites sum children values (like `du` computing directory sizes).'}
          </p>
        </div>
      </div>
    </div>
  )
}
