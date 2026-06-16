'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'

interface ConsistentHashingVizProps {
  nodeCount: number
  vnodesPerNode: number
  keyCount: number
  showAddRemove: boolean
}

const NODE_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#F97316']

function betterHash(str: string, seed: number = 0): number {
  let h = seed
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(31, h) + str.charCodeAt(i)
    h = h ^ (h >>> 16)
    h = Math.imul(h, 0x45d9f3b)
    h = h ^ (h >>> 16)
  }
  return ((Math.abs(h) % 3600) / 10)
}

export function ConsistentHashingViz({ nodeCount, vnodesPerNode, keyCount, showAddRemove }: ConsistentHashingVizProps) {
  const [removedNode, setRemovedNode] = useState<number | null>(null)
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const [hoveredNode, setHoveredNode] = useState<number | null>(null)

  const nodes = useMemo(() => {
    const result: { id: number; physicalNode: number; position: number; label: string }[] = []
    for (let n = 0; n < nodeCount; n++) {
      for (let v = 0; v < vnodesPerNode; v++) {
        const position = betterHash(`server${n}vnode${v}`, n * 137 + v * 51)
        result.push({
          id: n * 1000 + v,
          physicalNode: n,
          position,
          label: vnodesPerNode > 3 ? `S${n + 1}` : `S${n + 1}${vnodesPerNode > 1 ? `.${v + 1}` : ''}`,
        })
      }
    }
    return result.sort((a, b) => a.position - b.position)
  }, [nodeCount, vnodesPerNode])

  const keys = useMemo(() => {
    return Array.from({ length: keyCount }, (_, i) => {
      const position = betterHash(`datakey${i}`, i * 97 + 13)
      return { name: `key-${i}`, position, label: `k${i + 1}` }
    })
  }, [keyCount])

  const activeNodes = useMemo(() => {
    return nodes.filter((n) => n.physicalNode !== removedNode)
  }, [nodes, removedNode])

  const keyAssignments = useMemo(() => {
    if (activeNodes.length === 0) return keys.map((k) => ({ ...k, assignedTo: 0 }))
    return keys.map((key) => {
      let assigned = activeNodes.find((n) => n.position >= key.position)
      if (!assigned) assigned = activeNodes[0]
      return { ...key, assignedTo: assigned.physicalNode }
    })
  }, [keys, activeNodes])

  // Distribution with all nodes active (for showing what a removed node HAD)
  const fullDistribution = useMemo(() => {
    const allActive = nodes
    if (allActive.length === 0) return {} as Record<number, number>
    const assignments = keys.map((key) => {
      let assigned = allActive.find((n) => n.position >= key.position)
      if (!assigned) assigned = allActive[0]
      return assigned.physicalNode
    })
    const counts: Record<number, number> = {}
    for (let i = 0; i < nodeCount; i++) counts[i] = 0
    assignments.forEach((a) => { counts[a] = (counts[a] || 0) + 1 })
    return counts
  }, [nodes, keys, nodeCount])

  // Current distribution (after removal)
  const distribution = useMemo(() => {
    const counts: Record<number, number> = {}
    for (let i = 0; i < nodeCount; i++) counts[i] = 0
    keyAssignments.forEach((k) => { counts[k.assignedTo] = (counts[k.assignedTo] || 0) + 1 })
    return counts
  }, [keyAssignments, nodeCount])

  const ringSize = 340
  const cx = ringSize / 2
  const cy = ringSize / 2
  const radius = 130
  const keyRadius = radius - 22
  const nodeRadius = radius + 20

  function posToXY(deg: number, r: number) {
    const rad = ((deg - 90) * Math.PI) / 180
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
  }

  const hoveredKeyData = hoveredKey ? keyAssignments.find((k) => k.name === hoveredKey) : null
  const hoveredKeyNode = hoveredKeyData ? activeNodes.find((n) => n.physicalNode === hoveredKeyData.assignedTo && n.position >= hoveredKeyData.position) || activeNodes.find((n) => n.physicalNode === hoveredKeyData.assignedTo) : null

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-start lg:justify-center">
        {/* Ring SVG */}
        <div className="relative flex-shrink-0">
          <svg width={ringSize} height={ringSize} className="overflow-visible">
            {/* Ring circle */}
            <circle cx={cx} cy={cy} r={radius} fill="none" stroke="currentColor" strokeWidth="1.5" className="text-border" strokeDasharray="4 2" />

            {/* Clockwise arrow indicator */}
            <path
              d={`M ${cx + radius + 8} ${cy - 8} A ${radius + 8} ${radius + 8} 0 0 1 ${cx + radius + 8} ${cy + 8}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              className="text-muted-foreground/40"
              markerEnd="url(#arrowhead)"
            />
            <defs>
              <marker id="arrowhead" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                <path d="M0,0 L6,3 L0,6 Z" fill="currentColor" className="text-muted-foreground/40" />
              </marker>
              <marker id="arrowhead-assign" markerWidth="5" markerHeight="5" refX="2.5" refY="2.5" orient="auto">
                <path d="M0,0 L5,2.5 L0,5 Z" fill="currentColor" className="text-primary" />
              </marker>
            </defs>

            {/* Arcs showing ownership (colored segments) — each node owns the arc BEFORE it (from predecessor to itself) */}
            {activeNodes.map((node, i) => {
              const prevNode = activeNodes[(i - 1 + activeNodes.length) % activeNodes.length]
              const startAngle = prevNode.position
              const endAngle = node.position
              const arcLength = ((endAngle - startAngle + 360) % 360)
              if (arcLength === 0) return null

              const startRad = ((startAngle - 90) * Math.PI) / 180
              const endRad = ((startAngle + arcLength - 90) * Math.PI) / 180
              const largeArc = arcLength > 180 ? 1 : 0
              const r = radius
              const x1 = cx + r * Math.cos(startRad)
              const y1 = cy + r * Math.sin(startRad)
              const x2 = cx + r * Math.cos(endRad)
              const y2 = cy + r * Math.sin(endRad)

              return (
                <path
                  key={`arc-${node.id}`}
                  d={`M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`}
                  fill="none"
                  stroke={NODE_COLORS[node.physicalNode % NODE_COLORS.length]}
                  strokeWidth="3"
                  opacity={hoveredNode === node.physicalNode ? 0.8 : 0.2}
                  className="transition-opacity duration-200"
                />
              )
            })}

            {/* Assignment line for hovered key */}
            {hoveredKeyData && hoveredKeyNode && (
              <line
                x1={posToXY(hoveredKeyData.position, keyRadius).x}
                y1={posToXY(hoveredKeyData.position, keyRadius).y}
                x2={posToXY(hoveredKeyNode.position, nodeRadius).x}
                y2={posToXY(hoveredKeyNode.position, nodeRadius).y}
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="3 2"
                className="text-primary"
                markerEnd="url(#arrowhead-assign)"
              />
            )}

            {/* Node positions on ring (outer) */}
            {nodes.map((node) => {
              const { x, y } = posToXY(node.position, nodeRadius)
              const isRemoved = node.physicalNode === removedNode
              const isHighlighted = hoveredNode === node.physicalNode
              const size = vnodesPerNode > 8 ? 5 : vnodesPerNode > 3 ? 6 : 8

              return (
                <motion.g
                  key={node.id}
                  animate={{ opacity: isRemoved ? 0.15 : 1, scale: isHighlighted ? 1.3 : 1 }}
                  transition={{ duration: 0.3 }}
                  onMouseEnter={() => setHoveredNode(node.physicalNode)}
                  onMouseLeave={() => setHoveredNode(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={size}
                    fill={NODE_COLORS[node.physicalNode % NODE_COLORS.length]}
                    stroke={isHighlighted ? 'white' : 'none'}
                    strokeWidth="2"
                  />
                  {isRemoved && (
                    <>
                      <line x1={x - 4} y1={y - 4} x2={x + 4} y2={y + 4} stroke="#EF4444" strokeWidth="2" />
                      <line x1={x + 4} y1={y - 4} x2={x - 4} y2={y + 4} stroke="#EF4444" strokeWidth="2" />
                    </>
                  )}
                  {vnodesPerNode <= 3 && !isRemoved && (
                    <text x={x} y={y - 12} textAnchor="middle" className="fill-foreground text-[9px] font-medium">
                      {node.label}
                    </text>
                  )}
                </motion.g>
              )
            })}

            {/* Key positions on ring (inner) */}
            {keyAssignments.map((key) => {
              const { x, y } = posToXY(key.position, keyRadius)
              const isHovered = hoveredKey === key.name
              const color = NODE_COLORS[key.assignedTo % NODE_COLORS.length]

              return (
                <motion.g
                  key={key.name}
                  onMouseEnter={() => setHoveredKey(key.name)}
                  onMouseLeave={() => setHoveredKey(null)}
                  className="cursor-pointer"
                  animate={{ scale: isHovered ? 1.5 : 1 }}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={isHovered ? 5 : 3.5}
                    fill={color}
                    stroke={isHovered ? 'white' : 'rgba(255,255,255,0.3)'}
                    strokeWidth={isHovered ? 2 : 0.5}
                  />
                  {isHovered && (
                    <>
                      <rect x={x - 28} y={y + 8} width="56" height="16" rx="3" fill="rgba(0,0,0,0.8)" />
                      <text x={x} y={y + 20} textAnchor="middle" className="fill-white text-[9px] font-medium">
                        {key.label} → S{key.assignedTo + 1}
                      </text>
                    </>
                  )}
                </motion.g>
              )
            })}

            {/* Center label */}
            <text x={cx} y={cy - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">
              {activeNodes.length} positions
            </text>
            <text x={cx} y={cy + 8} textAnchor="middle" className="fill-muted-foreground text-[9px]">
              {keyCount} keys
            </text>
            <text x={cx} y={cy + 20} textAnchor="middle" className="fill-muted-foreground/50 text-[8px]">
              clockwise →
            </text>
          </svg>

          {/* Legend */}
          <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1">
            {Array.from({ length: nodeCount }, (_, i) => (
              <div
                key={i}
                className={`flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs transition-all cursor-pointer ${
                  removedNode === i ? 'opacity-30 line-through' : hoveredNode === i ? 'bg-muted' : ''
                }`}
                onMouseEnter={() => setHoveredNode(i)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: NODE_COLORS[i] }} />
                <span className="font-mono">S{i + 1}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Distribution Panel */}
        <div className="flex-1 space-y-4 min-w-[280px]">
          <h4 className="text-sm font-medium">Key Distribution</h4>
          <div className="space-y-2.5">
            {Array.from({ length: nodeCount }, (_, i) => {
              const count = distribution[i] || 0
              const percentage = keyCount > 0 ? Math.round((count / keyCount) * 100) : 0
              const activeCount = removedNode !== null ? nodeCount - 1 : nodeCount
              const ideal = activeCount > 0 ? Math.round(100 / activeCount) : 0
              const isRemoved = i === removedNode
              return (
                <motion.div
                  key={i}
                  className={`flex items-center gap-3 ${isRemoved ? 'opacity-30' : ''}`}
                  animate={{ opacity: isRemoved ? 0.3 : 1 }}
                  transition={{ duration: 0.4 }}
                  onMouseEnter={() => setHoveredNode(i)}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  <div className="flex items-center gap-2 w-12">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: NODE_COLORS[i] }} />
                    <span className="text-xs font-mono">S{i + 1}</span>
                  </div>
                  <div className="flex-1 h-5 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: NODE_COLORS[i] }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                    />
                  </div>
                  <span className="text-xs font-mono w-20 text-right">
                    {count} keys ({percentage}%)
                  </span>
                  {!isRemoved && ideal > 0 && Math.abs(percentage - ideal) > ideal && (
                    <span className="text-[10px] text-yellow-400">skewed</span>
                  )}
                  {isRemoved && <span className="text-[10px] text-red-400">removed</span>}
                </motion.div>
              )
            })}
          </div>

          {/* Node Add/Remove */}
          <div className="space-y-3 border-t border-border pt-4">
            <p className="text-xs font-medium text-muted-foreground">Simulate node failure:</p>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: nodeCount }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setRemovedNode(removedNode === i ? null : i)}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                    removedNode === i
                      ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                      : 'bg-muted hover:bg-muted/80 border border-border'
                  }`}
                >
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: NODE_COLORS[i] }} />
                  {removedNode === i ? 'Restore' : 'Remove'} S{i + 1}
                </button>
              ))}
            </div>
            {removedNode !== null && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-3 text-xs"
              >
                <p className="font-medium text-yellow-400">Node S{removedNode + 1} removed!</p>
                <p className="mt-1 text-muted-foreground">
                  It owned {fullDistribution[removedNode] || 0} keys ({Math.round(((fullDistribution[removedNode] || 0) / keyCount) * 100)}% of total) which redistributed clockwise to neighboring nodes.
                </p>
                <p className="mt-1 text-muted-foreground">
                  With simple <code className="rounded bg-muted px-1">hash % N</code>, removing 1 of {nodeCount} servers would remap <strong className="text-red-400">~{Math.round((1 - 1/nodeCount) * 100)}%</strong> of all keys. Consistent hashing only moved <strong className="text-green-400">~{Math.round(((fullDistribution[removedNode] || 0) / keyCount) * 100)}%</strong>.
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Explanation */}
      <HashRingExplanation
        vnodesPerNode={vnodesPerNode}
        nodeCount={nodeCount}
        keyCount={keyCount}
        distribution={distribution}
        fullDistribution={fullDistribution}
        removedNode={removedNode}
      />
    </div>
  )
}

function HashRingExplanation({
  vnodesPerNode,
  nodeCount,
  keyCount,
  distribution,
  fullDistribution,
  removedNode,
}: {
  vnodesPerNode: number
  nodeCount: number
  keyCount: number
  distribution: Record<number, number>
  fullDistribution: Record<number, number>
  removedNode: number | null
}) {
  const activeCounts = Object.entries(distribution)
    .filter(([i]) => Number(i) !== removedNode)
    .map(([, v]) => v)
  const mean = activeCounts.length > 0 ? activeCounts.reduce((a, b) => a + b, 0) / activeCounts.length : 0
  const stdDev = activeCounts.length > 0
    ? Math.sqrt(activeCounts.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / activeCounts.length)
    : 0
  // Coefficient of variation as imbalance (0% = perfect, 100% = terrible)
  const imbalance = mean > 0 ? Math.round((stdDev / mean) * 100) : 0

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-primary" />
        <h4 className="font-semibold">Consistent Hashing Ring</h4>
      </div>

      <div className="space-y-3 text-sm">
        <div>
          <p className="font-medium text-muted-foreground">How it works</p>
          <p className="mt-1 text-foreground/80">
            Servers (outer ring, colored dots) and keys (inner ring, small dots) are hashed onto a circle.
            Each key is assigned to the first server found going <strong>clockwise</strong>.
            The key inherits the color of its assigned server. Hover keys to see the assignment arrow.
          </p>
        </div>

        <div>
          <p className="font-medium text-muted-foreground">What to observe</p>
          <p className="mt-1 text-foreground/80">
            {vnodesPerNode === 1
              ? 'With 1 vNode per server, the colored arcs (ownership ranges) are very uneven — some servers own huge arcs while others own tiny ones. Increase the "Virtual Nodes" slider to 5-10 and watch the distribution equalize.'
              : vnodesPerNode < 5
              ? `With ${vnodesPerNode} vNodes, distribution is improving but still uneven. Try 10+ vNodes for production-like balance.`
              : `With ${vnodesPerNode} vNodes per server (${nodeCount * vnodesPerNode} total ring positions), the distribution is much more even. Each server owns many small arcs instead of one large one.`
            }
          </p>
        </div>

        <div>
          <p className="font-medium text-muted-foreground">Key insight</p>
          <p className="mt-1 text-foreground/80">
            Remove a node and observe: only keys in its immediate clockwise range move to the next server. All other keys stay put. This is why consistent hashing is essential for distributed caches and databases — adding/removing capacity doesn&apos;t invalidate everything.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2 border-t border-border pt-3">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
        <div className="space-y-1.5 text-xs text-muted-foreground">
          <p>
            Distribution evenness: <span className={`font-semibold ${imbalance < 30 ? 'text-green-400' : imbalance < 60 ? 'text-yellow-400' : 'text-red-400'}`}>
              {imbalance < 30 ? 'Good' : imbalance < 60 ? 'Moderate' : 'Poor'}
            </span>
            {' '}(CV: {imbalance}%)
            {imbalance < 30 && ' — servers share load fairly evenly'}
            {imbalance >= 30 && imbalance < 60 && ' — some skew, more vNodes or more keys would help'}
            {imbalance >= 60 && ' — very uneven! Increase virtual nodes to spread load'}
          </p>
          <p>
            Ring positions: {nodeCount * vnodesPerNode} ({nodeCount} servers × {vnodesPerNode} vNodes).
            Ideal: each server owns ~{Math.round(100 / (removedNode !== null ? nodeCount - 1 : nodeCount))}% of keys.
          </p>
          {vnodesPerNode <= 2 && imbalance > 40 && (
            <p className="text-yellow-400">
              Try increasing virtual nodes to 10-15 — you&apos;ll see the distribution become more even.
            </p>
          )}
          {vnodesPerNode >= 5 && imbalance > 40 && keyCount < nodeCount * 5 && (
            <p className="text-yellow-400">
              The key count ({keyCount}) is low relative to servers ({nodeCount}). With more keys (increase the slider), distribution evens out further — law of large numbers.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
