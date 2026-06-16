'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface ReplicationVizProps {
  replicationMode: string
  replicaCount: number
  networkDelay: number
  nodeFailure: boolean
}

export function ReplicationViz({ replicationMode, replicaCount, networkDelay, nodeFailure }: ReplicationVizProps) {
  const [writeStep, setWriteStep] = useState(0)
  const isSync = replicationMode === 'leader-follower-sync'
  const isMultiLeader = replicationMode === 'multi-leader'
  const isLeaderless = replicationMode === 'leaderless-quorum'

  useEffect(() => {
    const interval = setInterval(() => setWriteStep((s) => (s + 1) % 4), 1200 + networkDelay * 2)
    return () => clearInterval(interval)
  }, [networkDelay])

  const nodes = Array.from({ length: replicaCount }, (_, i) => ({
    id: i,
    isLeader: isLeaderless ? false : isMultiLeader ? i < 2 : i === 0,
    failed: nodeFailure && i === replicaCount - 1,
  }))

  return (
    <div className="space-y-4">
      <div className="relative flex flex-col items-center gap-4 rounded-xl border bg-card/50 p-6" style={{ minHeight: 220 }}>
        {/* Write indicator */}
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {replicationMode.replace(/-/g, ' ')} | Delay: {networkDelay}ms
        </div>

        <div className="flex items-center justify-center gap-4 flex-wrap">
          {nodes.map((node) => (
            <motion.div
              key={node.id}
              className={`flex flex-col items-center gap-1 rounded-lg border-2 px-4 py-3 ${
                node.failed ? 'border-red-500/50 bg-red-500/10 opacity-50' :
                node.isLeader ? 'border-primary/60 bg-primary/10' : 'border-border bg-card'
              }`}
              animate={
                !node.failed && writeStep > 0 && (node.isLeader || writeStep >= 2)
                  ? { scale: [1, 1.05, 1] } : {}
              }
              transition={{ duration: 0.3 }}
            >
              <div className={`h-3 w-3 rounded-full ${
                node.failed ? 'bg-red-500' : node.isLeader ? 'bg-primary' : 'bg-green-400'
              }`} />
              <span className="text-xs font-mono">
                {node.isLeader ? (isLeaderless ? `N${node.id + 1}` : 'L') : `R${node.id}`}
              </span>
              {node.failed && <span className="text-[10px] text-red-400">DOWN</span>}
            </motion.div>
          ))}
        </div>

        {/* Data flow arrows */}
        <div className="flex items-center gap-2">
          {writeStep >= 1 && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xs px-2 py-1 rounded bg-primary/20 text-primary"
            >
              Write → {isLeaderless ? 'W nodes' : 'Leader'}
            </motion.div>
          )}
          {writeStep >= 2 && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xs px-2 py-1 rounded bg-green-500/20 text-green-400"
            >
              Replicate → {isSync ? 'sync ack' : 'async'}
            </motion.div>
          )}
          {writeStep >= 3 && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xs px-2 py-1 rounded bg-blue-500/20 text-blue-400"
            >
              {isSync ? 'Client ACK after replica confirms' : 'Client ACK (replicas may lag)'}
            </motion.div>
          )}
        </div>
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">How {replicationMode.replace(/-/g, ' ')} works</h4>
        <p className="text-sm text-muted-foreground">
          {isSync && 'Leader waits for replica acknowledgment before confirming write to client. Guarantees no data loss but adds latency.'}
          {replicationMode === 'leader-follower-async' && 'Leader confirms write immediately, replicates in background. Fast writes but replicas may serve stale reads.'}
          {isMultiLeader && 'Multiple leaders accept writes independently and sync asynchronously. Enables multi-region writes but requires conflict resolution.'}
          {isLeaderless && 'Any node accepts reads/writes. Uses quorum (W + R > N) to ensure consistency. No single point of failure.'}
        </p>
        {nodeFailure && (
          <p className="text-xs text-yellow-400 mt-1">Node failure active: traffic rerouted to healthy replicas.</p>
        )}
      </div>
    </div>
  )
}
