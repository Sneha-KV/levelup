'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface RecsysPipelineVizProps {
  retrievalMethod: string
  rankingObjective: string
  coldStartHandling: string
  candidateCount: number
}

const PIPELINE_STAGES = [
  { id: 'candidates', label: 'Candidate Gen', icon: '🎯' },
  { id: 'filter', label: 'Filtering', icon: '🔽' },
  { id: 'rank', label: 'Ranking', icon: '📊' },
  { id: 'rerank', label: 'Re-ranking', icon: '⚖️' },
  { id: 'serve', label: 'Serve Top-N', icon: '✨' },
]

export function RecsysPipelineViz({ retrievalMethod, rankingObjective, coldStartHandling, candidateCount }: RecsysPipelineVizProps) {
  const [activeStage, setActiveStage] = useState(-1)

  const handleStart = () => {
    setActiveStage(0)
    let step = 0
    const iv = setInterval(() => {
      step++
      if (step >= PIPELINE_STAGES.length) { clearInterval(iv); return }
      setActiveStage(step)
    }, 600)
  }

  const funnel = [candidateCount, Math.round(candidateCount * 0.4), Math.round(candidateCount * 0.1), Math.round(candidateCount * 0.04), 10]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={handleStart} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          {activeStage >= PIPELINE_STAGES.length - 1 ? 'Replay' : 'Start Pipeline'}
        </button>
        <span className="text-xs text-muted-foreground">{retrievalMethod} | {candidateCount} candidates</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Recommendation Funnel</div>

        <div className="flex items-center gap-2">
          {PIPELINE_STAGES.map((stage, i) => (
            <div key={stage.id} className="flex items-center">
              <motion.div
                className={`rounded-lg border p-2 min-w-[80px] text-center ${activeStage === i ? 'border-primary bg-primary/5 ring-1 ring-primary/30' : activeStage > i ? 'border-border opacity-60' : 'border-border opacity-30'}`}
                animate={{ scale: activeStage === i ? 1.05 : 1 }}
              >
                <div className="text-sm">{stage.icon}</div>
                <div className="text-[9px] font-medium mt-1">{stage.label}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">{funnel[i]} items</div>
              </motion.div>
              {i < PIPELINE_STAGES.length - 1 && <span className="mx-1 text-muted-foreground/30">→</span>}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs border-t border-border/30 pt-3">
          <div className="rounded-lg border p-2">
            <div className="text-muted-foreground">Retrieval</div>
            <div className="font-medium mt-1">{retrievalMethod.replace('-', ' ')}</div>
          </div>
          <div className="rounded-lg border p-2">
            <div className="text-muted-foreground">Ranking</div>
            <div className="font-medium mt-1">{rankingObjective.replace('-', ' ')}</div>
          </div>
          <div className="rounded-lg border p-2">
            <div className="text-muted-foreground">Cold Start</div>
            <div className="font-medium mt-1">{coldStartHandling.replace('-', ' ')}</div>
          </div>
        </div>

        {coldStartHandling === 'llm-augmented' && activeStage >= 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs p-2 rounded-lg border border-dashed border-purple-500/30 text-purple-400">
            LLM generates synthetic embeddings for new items with no interaction history
          </motion.div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Recommendation Pipeline</h4>
        <p className="text-sm text-foreground/80">
          {retrievalMethod === 'two-tower' && 'Two-tower architecture: user tower and item tower produce embeddings independently, enabling sub-millisecond ANN retrieval at serving time.'}
          {retrievalMethod === 'collaborative-filtering' && 'Collaborative filtering finds similar users/items based on interaction patterns. Simple but suffers from cold-start.'}
          {retrievalMethod === 'content-based' && 'Content-based retrieval uses item features (text, images) to find similar items. Works for cold-start but lacks serendipity.'}
          {retrievalMethod === 'graph-based' && 'Graph-based retrieval leverages social connections and interaction graphs to surface socially-relevant recommendations.'}
        </p>
      </div>
    </div>
  )
}
