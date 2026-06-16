'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Node {
  id: number
  value: number
  partition: 'majority' | 'minority' | 'none'
  acceptingWrites: boolean
  lastWrite: number
  diverged: boolean
}

interface WriteOp {
  id: number
  targetNode: number
  value: number
  phase: 'writing' | 'replicating' | 'committed' | 'rejected'
}

interface CapTheoremVizProps {
  systemType: string
  nodeCount: number
  partitionActive: boolean
  writeRate: number
}

export function CapTheoremViz({ systemType, nodeCount, partitionActive, writeRate }: CapTheoremVizProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [nodes, setNodes] = useState<Node[]>([])
  const [writes, setWrites] = useState<WriteOp[]>([])
  const [stats, setStats] = useState({ totalWrites: 0, committed: 0, rejected: 0, divergences: 0 })
  const [healed, setHealed] = useState(false)
  const nextWriteId = useRef(0)
  const valueCounter = useRef(0)

  // Initialize nodes
  useEffect(() => {
    const minority = Math.floor(nodeCount / 2) // Minority partition
    const newNodes: Node[] = Array.from({ length: nodeCount }, (_, i) => ({
      id: i,
      value: 0,
      partition: 'none',
      acceptingWrites: true,
      lastWrite: 0,
      diverged: false,
    }))
    setNodes(newNodes)
    setWrites([])
    setStats({ totalWrites: 0, committed: 0, rejected: 0, divergences: 0 })
    setHealed(false)
    valueCounter.current = 0
  }, [nodeCount, systemType])

  // Apply partition
  useEffect(() => {
    if (partitionActive) {
      const minoritySize = Math.floor(nodeCount / 2)
      setNodes(prev => prev.map((n, i) => {
        const inMinority = i >= nodeCount - minoritySize
        const partition = inMinority ? 'minority' : 'majority'
        let acceptingWrites = true

        if (systemType === 'cp-system' && inMinority) {
          acceptingWrites = false // CP: minority rejects writes
        }
        // AP: both sides accept writes
        // Tunable quorum: depends on W value
        if (systemType === 'tunable-quorum' && inMinority) {
          const W = Math.ceil(nodeCount / 2) + 1
          const majoritySize = nodeCount - minoritySize
          acceptingWrites = minoritySize >= W ? true : false
        }

        return { ...n, partition, acceptingWrites }
      }))
      setHealed(false)
    } else {
      // Heal partition
      if (nodes.some(n => n.partition !== 'none')) {
        setHealed(true)
        // Converge values
        setTimeout(() => {
          setNodes(prev => {
            const maxValue = Math.max(...prev.map(n => n.value))
            return prev.map(n => ({ ...n, partition: 'none', acceptingWrites: true, value: maxValue, diverged: false }))
          })
          setHealed(false)
        }, 1500)
      } else {
        setNodes(prev => prev.map(n => ({ ...n, partition: 'none', acceptingWrites: true })))
      }
    }
  }, [partitionActive, systemType, nodeCount])

  // Write simulation
  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      const writeId = nextWriteId.current++
      const newValue = ++valueCounter.current

      // Pick a random node to write to
      const targetIdx = Math.floor(Math.random() * nodeCount)
      const targetNode = nodes[targetIdx]

      if (!targetNode) return

      setStats(s => ({ ...s, totalWrites: s.totalWrites + 1 }))

      if (!targetNode.acceptingWrites) {
        // CP system: reject write in minority partition
        setWrites(prev => [...prev.slice(-15), { id: writeId, targetNode: targetIdx, value: newValue, phase: 'rejected' }])
        setStats(s => ({ ...s, rejected: s.rejected + 1 }))
        setTimeout(() => {
          setWrites(prev => prev.filter(w => w.id !== writeId))
        }, 1000)
        return
      }

      // Accept write
      setWrites(prev => [...prev.slice(-15), { id: writeId, targetNode: targetIdx, value: newValue, phase: 'writing' }])

      setTimeout(() => {
        setWrites(prev => prev.map(w => w.id === writeId ? { ...w, phase: 'replicating' } : w))

        // Replicate to same-partition nodes
        setNodes(prev => prev.map((n, i) => {
          if (i === targetIdx) return { ...n, value: newValue, lastWrite: Date.now() }
          // Only replicate within same partition (or if no partition)
          if (n.partition === 'none' || n.partition === targetNode.partition) {
            return { ...n, value: newValue }
          }
          // Partition blocks replication - divergence!
          if (partitionActive && n.partition !== targetNode.partition) {
            return { ...n, diverged: true }
          }
          return n
        }))

        if (partitionActive && systemType === 'ap-system') {
          // Check for divergence
          setStats(s => ({ ...s, divergences: s.divergences + 1 }))
        }

        setStats(s => ({ ...s, committed: s.committed + 1 }))
      }, 200)

      setTimeout(() => {
        setWrites(prev => prev.map(w => w.id === writeId ? { ...w, phase: 'committed' } : w))
      }, 400)

      setTimeout(() => {
        setWrites(prev => prev.filter(w => w.id !== writeId))
      }, 800)
    }, 1000 / Math.max(1, writeRate / 3))

    return () => clearInterval(interval)
  }, [isRunning, writeRate, nodes, partitionActive, systemType, nodeCount])

  const majorityNodes = nodes.filter(n => n.partition === 'majority' || n.partition === 'none')
  const minorityNodes = nodes.filter(n => n.partition === 'minority')

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            isRunning
              ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
          }`}
        >
          {isRunning ? 'Stop Simulation' : 'Start Simulation'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-green-500/10 px-2 py-1 text-green-400">Committed: {stats.committed}</span>
          <span className="rounded-full bg-red-500/10 px-2 py-1 text-red-400">Rejected: {stats.rejected}</span>
          {systemType === 'ap-system' && (
            <span className="rounded-full bg-yellow-500/10 px-2 py-1 text-yellow-400">Divergences: {stats.divergences}</span>
          )}
        </div>
      </div>

      {/* Visualization */}
      <div className="relative rounded-xl border bg-card/50 p-6" style={{ minHeight: 320 }}>
        {/* Partition line */}
        {partitionActive && (
          <motion.div
            className="absolute left-1/2 top-8 bottom-8 w-0.5 -translate-x-1/2"
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
          >
            <div className="h-full w-full bg-red-500/50 relative">
              <motion.div
                className="absolute -top-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-red-500/20 px-2 py-0.5 text-xs text-red-400 font-medium"
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                NETWORK PARTITION
              </motion.div>
              {/* Lightning bolts */}
              {[20, 40, 60, 80].map(pct => (
                <motion.div
                  key={pct}
                  className="absolute left-1/2 -translate-x-1/2 text-red-400 text-sm"
                  style={{ top: `${pct}%` }}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1, delay: pct / 100 }}
                >
                  ⚡
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Healing animation */}
        <AnimatePresence>
          {healed && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center rounded-xl bg-background/60 backdrop-blur-sm z-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="text-center">
                <motion.div
                  className="text-2xl"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                >
                  🔄
                </motion.div>
                <p className="mt-2 text-sm font-medium text-green-400">Partition healed — converging data...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-start justify-between gap-4">
          {/* Majority partition / All nodes */}
          <div className={`flex-1 ${partitionActive ? 'pr-6' : ''}`}>
            {partitionActive && (
              <div className="text-xs font-medium text-green-400 uppercase tracking-wider mb-3 text-center">
                Majority ({majorityNodes.length} nodes)
              </div>
            )}
            <div className="flex flex-wrap justify-center gap-3">
              {(partitionActive ? majorityNodes : nodes).map(node => (
                <motion.div
                  key={node.id}
                  className={`relative flex flex-col items-center gap-1 rounded-lg border p-3 ${
                    node.acceptingWrites
                      ? 'border-green-500/40 bg-green-500/5'
                      : 'border-red-500/40 bg-red-500/5'
                  }`}
                  animate={writes.some(w => w.targetNode === node.id && w.phase === 'writing')
                    ? { scale: [1, 1.1, 1] }
                    : {}
                  }
                  transition={{ duration: 0.3 }}
                >
                  <div className={`h-3 w-3 rounded-full ${node.acceptingWrites ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="text-xs font-mono">N{node.id + 1}</span>
                  <span className="text-xs font-mono text-muted-foreground">v={node.value}</span>
                  {node.id === 0 && systemType !== 'ap-system' && (
                    <span className="text-xs text-primary">leader</span>
                  )}
                </motion.div>
              ))}
            </div>
            {partitionActive && systemType === 'cp-system' && (
              <div className="mt-3 text-center text-xs text-green-400">
                Accepts writes (has quorum)
              </div>
            )}
            {partitionActive && systemType === 'ap-system' && (
              <div className="mt-3 text-center text-xs text-yellow-400">
                Accepts writes (may diverge)
              </div>
            )}
          </div>

          {/* Minority partition */}
          {partitionActive && minorityNodes.length > 0 && (
            <div className="flex-1 pl-6">
              <div className="text-xs font-medium text-red-400 uppercase tracking-wider mb-3 text-center">
                Minority ({minorityNodes.length} nodes)
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                {minorityNodes.map(node => (
                  <motion.div
                    key={node.id}
                    className={`relative flex flex-col items-center gap-1 rounded-lg border p-3 ${
                      node.acceptingWrites
                        ? 'border-yellow-500/40 bg-yellow-500/5'
                        : 'border-red-500/40 bg-red-500/5'
                    }`}
                    animate={node.diverged ? { borderColor: ['rgba(234,179,8,0.4)', 'rgba(234,179,8,0.8)', 'rgba(234,179,8,0.4)'] } : {}}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    <div className={`h-3 w-3 rounded-full ${node.acceptingWrites ? 'bg-yellow-500' : 'bg-red-500'}`} />
                    <span className="text-xs font-mono">N{node.id + 1}</span>
                    <span className={`text-xs font-mono ${node.diverged ? 'text-yellow-400' : 'text-muted-foreground'}`}>
                      v={node.value}
                    </span>
                    {node.diverged && (
                      <span className="text-xs text-yellow-400">stale</span>
                    )}
                  </motion.div>
                ))}
              </div>
              {systemType === 'cp-system' && (
                <div className="mt-3 text-center text-xs text-red-400">
                  Rejects writes (no quorum)
                </div>
              )}
              {systemType === 'ap-system' && (
                <div className="mt-3 text-center text-xs text-yellow-400">
                  Accepts writes (diverging!)
                </div>
              )}
            </div>
          )}
        </div>

        {/* Write operations */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <AnimatePresence>
            {writes.slice(-8).map(w => (
              <motion.div
                key={`w-${w.id}`}
                className={`rounded-full px-2 py-0.5 text-xs ${
                  w.phase === 'rejected'
                    ? 'bg-red-500/20 text-red-400'
                    : w.phase === 'committed'
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-blue-500/20 text-blue-400'
                }`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                {w.phase === 'rejected' ? 'REJECTED' : w.phase === 'committed' ? 'OK' : 'WRITE'} v={w.value} → N{w.targetNode + 1}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Consistency Spectrum */}
      <div className="rounded-lg border p-4">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Consistency Spectrum</div>
        <div className="relative h-6 rounded-full bg-gradient-to-r from-green-500/20 via-yellow-500/20 to-red-500/20 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-between px-3 text-xs">
            <span className="text-green-400">Strong</span>
            <span className="text-yellow-400">Causal</span>
            <span className="text-orange-400">Eventual</span>
          </div>
          <motion.div
            className="absolute top-0 h-full w-1 bg-primary rounded-full"
            animate={{
              left: systemType === 'cp-system' ? '5%' :
                    systemType === 'tunable-quorum' ? '40%' : '85%'
            }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>CP (ZooKeeper, Spanner)</span>
          <span>Tunable (Cassandra)</span>
          <span>AP (DynamoDB, DNS)</span>
        </div>
      </div>

      {/* Explanation */}
      <CapExplanation
        systemType={systemType}
        partitionActive={partitionActive}
        nodeCount={nodeCount}
        stats={stats}
        nodes={nodes}
        isRunning={isRunning}
      />
    </div>
  )
}

function CapExplanation({
  systemType,
  partitionActive,
  nodeCount,
  stats,
  nodes,
  isRunning,
}: {
  systemType: string
  partitionActive: boolean
  nodeCount: number
  stats: { totalWrites: number; committed: number; rejected: number; divergences: number }
  nodes: Node[]
  isRunning: boolean
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'cp-system': {
      title: 'CP System (Consistency + Partition Tolerance)',
      how: 'During a network partition, nodes in the minority partition (less than quorum) STOP accepting writes. This prevents divergence — all committed writes are guaranteed to be consistent. The majority partition continues operating normally.',
      observation: 'Toggle the network partition ON. Nodes in the minority (right side) turn red and reject writes. The majority (left side) continues accepting writes. This means some clients experience unavailability, but data never diverges.',
      tradeoff: 'Perfect consistency — no stale reads ever. But during partitions, clients connected to minority nodes get errors (503 Unavailable). Write availability = majority_size/total_nodes during partition.',
      realWorld: 'ZooKeeper (leader election), etcd (config stores), Google Spanner (global transactions), HBase. Choose CP when: money is involved, inventory counts matter, or stale reads are unacceptable.',
    },
    'ap-system': {
      title: 'AP System (Availability + Partition Tolerance)',
      how: 'During a network partition, ALL nodes continue accepting reads AND writes independently. Data may temporarily diverge between partition sides. After healing, conflict resolution merges the divergent states.',
      observation: 'Toggle the partition ON. Both sides keep working (yellow = accepting writes with divergence risk). Watch the "v=" values differ between sides. When you toggle partition OFF, values converge (conflict resolution).',
      tradeoff: 'Always available — never returns errors, great UX. But reads may return stale data, and concurrent writes create conflicts that need resolution (LWW, vector clocks, CRDTs). Application must handle inconsistency.',
      realWorld: 'DynamoDB (eventual consistency mode), Cassandra, DNS, shopping carts. Choose AP when: availability matters more than perfect accuracy, brief staleness is acceptable, or you can merge conflicts.',
    },
    'tunable-quorum': {
      title: 'Tunable Quorum (W + R > N)',
      how: 'Instead of fixed CP or AP, configure write quorum (W) and read quorum (R) per operation. If W + R > N, reads are guaranteed to overlap with the latest write. Tune per-operation: strong reads (R=majority) or fast reads (R=1).',
      observation: 'With N=' + nodeCount + ', a quorum requires W=' + (Math.ceil(nodeCount / 2) + 1) + ' nodes to acknowledge. During partition, only the side with enough nodes for quorum can write. The other side can still READ (serving potentially stale data).',
      tradeoff: 'Maximum flexibility — tune consistency per-query. W=1 for fast writes (AP-like), W=N for strongest consistency (CP-like). The formula W+R>N guarantees read-your-writes when both are majority.',
      realWorld: 'Apache Cassandra (QUORUM, ONE, ALL levels), Riak, DynamoDB (strongly consistent reads = R from leader). Production pattern: W=QUORUM for writes, R=ONE for most reads, R=QUORUM for critical reads.',
    },
  }

  const info = explanations[systemType] || explanations['cp-system']
  const quorum = Math.ceil(nodeCount / 2) + 1
  const majorityCount = nodes.filter(n => n.partition === 'majority' || n.partition === 'none').length
  const hasDivergence = nodes.some(n => n.diverged)

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-primary" />
        <h4 className="font-semibold">{info.title}</h4>
      </div>

      <div className="space-y-3 text-sm">
        <div>
          <p className="font-medium text-muted-foreground">How it works</p>
          <p className="mt-1 text-foreground/80">{info.how}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">What to observe</p>
          <p className="mt-1 text-foreground/80">{info.observation}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">Trade-off</p>
          <p className="mt-1 text-foreground/80">{info.tradeoff}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">Real-world usage</p>
          <p className="mt-1 text-foreground/80">{info.realWorld}</p>
        </div>
      </div>

      {isRunning && stats.totalWrites > 3 && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Write success rate: <span className={`font-semibold ${stats.rejected === 0 ? 'text-green-400' : 'text-yellow-400'}`}>
                {Math.round((stats.committed / Math.max(stats.totalWrites, 1)) * 100)}%
              </span>
              {' '}({stats.committed}/{stats.totalWrites} writes committed)
            </p>
            {partitionActive && systemType === 'cp-system' && (
              <p className="text-red-400">
                Partition active — {stats.rejected} writes rejected from minority side. In production, clients would get 503 errors and retry against majority nodes. Quorum requires {quorum}/{nodeCount} nodes.
              </p>
            )}
            {partitionActive && systemType === 'ap-system' && hasDivergence && (
              <p className="text-yellow-400">
                Data divergence detected! Nodes in different partitions have different values. After partition heals, conflict resolution (Last-Writer-Wins, vector clocks, or CRDTs) will merge state.
              </p>
            )}
            {!partitionActive && stats.totalWrites > 10 && (
              <p className="text-green-400">
                No partition — all {nodeCount} nodes are consistent. Toggle "Network partition" to see how this {systemType === 'cp-system' ? 'CP' : systemType === 'ap-system' ? 'AP' : 'quorum'} system handles failures.
              </p>
            )}
            {systemType === 'tunable-quorum' && (
              <p>
                Quorum config: N={nodeCount}, W={quorum} (write quorum), R={quorum} (read quorum). W+R={quorum * 2} {'>'} N={nodeCount} — reads guaranteed to see latest write.
              </p>
            )}
            {stats.divergences > 0 && (
              <p className="text-orange-400">
                {stats.divergences} divergence events — in a real AP system, these resolve via: (1) Last-Writer-Wins (simple, lossy), (2) Vector Clocks (track causality), or (3) CRDTs (mathematically guaranteed merge).
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
