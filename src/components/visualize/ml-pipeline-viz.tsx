'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface MlPipelineVizProps {
  featureStoreType: string
  retrainingTrigger: string
  deploymentStrategy: string
}

const STAGES = [
  { id: 'ingest', label: 'Data Ingestion', icon: '📥', color: 'border-blue-500/40 bg-blue-500/10' },
  { id: 'features', label: 'Feature Store', icon: '🧮', color: 'border-purple-500/40 bg-purple-500/10' },
  { id: 'train', label: 'Training', icon: '🏋️', color: 'border-orange-500/40 bg-orange-500/10' },
  { id: 'validate', label: 'Validation', icon: '✅', color: 'border-green-500/40 bg-green-500/10' },
  { id: 'deploy', label: 'Deployment', icon: '🚀', color: 'border-cyan-500/40 bg-cyan-500/10' },
  { id: 'monitor', label: 'Monitoring', icon: '📊', color: 'border-yellow-500/40 bg-yellow-500/10' },
]

export function MlPipelineViz({ featureStoreType, retrainingTrigger, deploymentStrategy }: MlPipelineVizProps) {
  const [activeStage, setActiveStage] = useState(-1)

  const handleStart = () => {
    setActiveStage(0)
    let step = 0
    const iv = setInterval(() => {
      step++
      if (step >= STAGES.length) { clearInterval(iv); return }
      setActiveStage(step)
    }, 600)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={handleStart} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          {activeStage >= STAGES.length - 1 ? 'Replay Pipeline' : 'Start Pipeline'}
        </button>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-purple-500/10 px-2 py-1 text-purple-400">{featureStoreType}</span>
          <span className="rounded-full bg-orange-500/10 px-2 py-1 text-orange-400">{retrainingTrigger}</span>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">ML Pipeline DAG</div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {STAGES.map((stage, i) => (
            <div key={stage.id} className="flex items-center">
              <motion.div
                className={`rounded-lg border-2 p-3 min-w-[90px] text-center ${stage.color} ${activeStage === i ? 'ring-2 ring-primary/50' : activeStage > i ? 'opacity-60' : activeStage >= 0 && activeStage < i ? 'opacity-30' : ''}`}
                animate={{ scale: activeStage === i ? 1.05 : 1 }}
              >
                <div className="text-lg">{stage.icon}</div>
                <div className="text-[10px] font-medium mt-1">{stage.label}</div>
              </motion.div>
              {i < STAGES.length - 1 && (
                <div className="mx-1 w-4 h-0.5 bg-muted-foreground/20" />
              )}
            </div>
          ))}
        </div>

        {/* Feedback loop arrow */}
        {retrainingTrigger !== 'scheduled-daily' && activeStage >= STAGES.length - 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 flex items-center gap-2 p-2 rounded-lg border border-dashed border-yellow-500/30">
            <span className="text-xs text-yellow-400">
              {retrainingTrigger === 'drift-based' ? '🔄 Drift detected → trigger retraining' : '📉 Performance below threshold → retrain'}
            </span>
          </motion.div>
        )}

        <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-lg border p-2 text-center">
            <div className="text-muted-foreground">Feature Store</div>
            <div className="font-medium mt-1">{featureStoreType === 'offline-only' ? 'Batch only' : featureStoreType === 'online-offline' ? 'Online + Offline' : 'Streaming'}</div>
          </div>
          <div className="rounded-lg border p-2 text-center">
            <div className="text-muted-foreground">Retrain</div>
            <div className="font-medium mt-1">{retrainingTrigger.replace('-', ' ')}</div>
          </div>
          <div className="rounded-lg border p-2 text-center">
            <div className="text-muted-foreground">Deploy</div>
            <div className="font-medium mt-1">{deploymentStrategy.replace('-', ' ')}</div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">ML Pipeline Architecture</h4>
        <p className="text-sm text-foreground/80">
          {deploymentStrategy === 'canary' && 'Canary deployment routes a small percentage of traffic to the new model, monitoring for quality regressions before full rollout.'}
          {deploymentStrategy === 'blue-green' && 'Blue-green deployment maintains two identical environments and switches traffic atomically once validation passes.'}
          {deploymentStrategy === 'shadow-mode' && 'Shadow mode runs the new model in parallel without serving its predictions, comparing outputs for safety before going live.'}
        </p>
      </div>
    </div>
  )
}
