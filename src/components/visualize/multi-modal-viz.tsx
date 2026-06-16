'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface MultiModalVizProps {
  inputModalities: string
  fusionStrategy: string
  processingBudget: string
}

const MODALITY_INFO: Record<string, { icon: string; label: string; color: string }> = {
  text: { icon: '📝', label: 'Text', color: 'border-blue-500/40 bg-blue-500/10' },
  image: { icon: '🖼️', label: 'Image', color: 'border-purple-500/40 bg-purple-500/10' },
  audio: { icon: '🎤', label: 'Audio', color: 'border-green-500/40 bg-green-500/10' },
  video: { icon: '🎬', label: 'Video', color: 'border-orange-500/40 bg-orange-500/10' },
}

function getActiveModalities(input: string): string[] {
  if (input === 'text-only') return ['text']
  if (input === 'text-image') return ['text', 'image']
  if (input === 'text-audio') return ['text', 'audio']
  if (input === 'text-image-audio') return ['text', 'image', 'audio']
  return ['text', 'image', 'audio', 'video']
}

export function MultiModalViz({ inputModalities, fusionStrategy, processingBudget }: MultiModalVizProps) {
  const [processed, setProcessed] = useState(false)
  const active = getActiveModalities(inputModalities)

  const costMultiplier = processingBudget === 'economy' ? 0.3 : processingBudget === 'balanced' ? 1 : 2.5
  const qualityScore = (active.length * 20 + (fusionStrategy === 'hybrid' ? 15 : fusionStrategy === 'early-fusion' ? 10 : 5)) * Math.min(costMultiplier, 1.2)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={() => setProcessed(true)} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          Process Input
        </button>
        <span className="text-xs text-muted-foreground">{fusionStrategy} | {processingBudget}</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Input Modalities → Fusion → Output</div>

        <div className="flex items-center gap-4">
          {/* Input modalities */}
          <div className="space-y-2">
            {active.map((mod) => {
              const info = MODALITY_INFO[mod]
              return (
                <motion.div key={mod} className={`rounded-lg border-2 px-3 py-2 ${info.color}`} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
                  <span className="text-sm">{info.icon} {info.label}</span>
                </motion.div>
              )
            })}
          </div>

          {/* Arrows */}
          <div className="flex flex-col items-center">
            {active.map((_, i) => (
              <motion.div key={i} className="w-8 h-0.5 bg-muted-foreground/30 my-2" animate={{ opacity: processed ? 1 : 0.3 }} />
            ))}
          </div>

          {/* Fusion box */}
          <motion.div
            className="rounded-lg border-2 border-primary/40 bg-primary/5 px-4 py-4 text-center"
            animate={{ scale: processed ? 1.05 : 1 }}
          >
            <div className="text-lg">🔀</div>
            <div className="text-xs font-medium mt-1">{fusionStrategy.replace('-', ' ')}</div>
          </motion.div>

          {/* Arrow */}
          <div className="w-8 h-0.5 bg-muted-foreground/30" />

          {/* Output */}
          <motion.div className="rounded-lg border-2 border-emerald-500/40 bg-emerald-500/10 px-4 py-4 text-center" animate={{ opacity: processed ? 1 : 0.4 }}>
            <div className="text-lg">🎯</div>
            <div className="text-xs font-medium mt-1">Unified Output</div>
          </motion.div>
        </div>

        {processed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 pt-3 border-t border-border/30 text-xs">
            <span>Quality: <span className="font-medium text-green-400">{qualityScore.toFixed(0)}%</span></span>
            <span>Cost: <span className="font-medium text-yellow-400">{costMultiplier}x base</span></span>
            <span>Modalities: <span className="font-medium">{active.length}</span></span>
          </motion.div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Fusion Strategies</h4>
        <p className="text-sm text-foreground/80">
          {fusionStrategy === 'early-fusion' && 'Early fusion combines raw modality features before any processing. The model learns cross-modal patterns but requires more compute and training data.'}
          {fusionStrategy === 'late-fusion' && 'Late fusion processes each modality independently with specialized encoders, then combines the final representations. Simpler but misses cross-modal interactions.'}
          {fusionStrategy === 'hybrid' && 'Hybrid fusion combines both: early interaction for tightly coupled modalities (text+image) with late fusion for loosely coupled ones (audio). Best quality but highest complexity.'}
        </p>
      </div>
    </div>
  )
}
