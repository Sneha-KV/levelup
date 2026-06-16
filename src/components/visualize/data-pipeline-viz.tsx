'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface DataPipelineVizProps {
  generationMethod: string
  filterStrictness: string
  datasetSize: number
  showQualityScores: boolean
}

export function DataPipelineViz({ generationMethod, filterStrictness, datasetSize, showQualityScores }: DataPipelineVizProps) {
  const [step, setStep] = useState(0)
  const keepRate = filterStrictness === 'low-keep-80pct' ? 0.8 : filterStrictness === 'medium-keep-50pct' ? 0.5 : 0.2
  const generated = Math.round(datasetSize / keepRate)
  const filtered = datasetSize

  const stages = generationMethod === 'production-flywheel'
    ? ['Collect Logs', 'Filter Quality', 'Annotate', 'Train', 'Deploy']
    : generationMethod === 'evol-instruct'
    ? ['Base Instructions', 'Evolve Complexity', 'Generate Responses', 'Filter', 'Dataset']
    : generationMethod === 'constitutional'
    ? ['Generate', 'Critique', 'Revise', 'Filter', 'Dataset']
    : ['Seed Examples', 'Self-Instruct', 'Generate Pairs', 'Filter', 'Dataset']

  useEffect(() => {
    const interval = setInterval(() => setStep((s) => (s + 1) % (stages.length + 1)), 900)
    return () => clearInterval(interval)
  }, [stages.length])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6" style={{ minHeight: 220 }}>
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4 text-center">
          {generationMethod.replace(/-/g, ' ')} | Target: {datasetSize}K | Filter: keep {Math.round(keepRate * 100)}%
        </div>

        {/* Pipeline stages */}
        <div className="flex items-center justify-center gap-1 flex-wrap mb-4">
          {stages.map((stage, i) => (
            <div key={stage} className="flex items-center">
              <motion.div
                className={`text-[10px] px-2 py-1.5 rounded-lg border ${
                  step > i ? 'border-green-500/50 bg-green-500/10 text-green-400' :
                  step === i ? 'border-primary/50 bg-primary/10 text-primary' :
                  'border-border bg-card text-muted-foreground'
                }`}
                animate={step === i ? { scale: [1, 1.05, 1] } : {}}
              >
                {stage}
              </motion.div>
              {i < stages.length - 1 && <span className="text-muted-foreground/50 mx-0.5">→</span>}
            </div>
          ))}
        </div>

        {/* Funnel metrics */}
        <div className="flex items-center justify-center gap-4">
          <div className="text-center">
            <div className="text-sm font-bold text-muted-foreground">{generated}K</div>
            <div className="text-[10px] text-muted-foreground">Generated</div>
          </div>
          <span className="text-muted-foreground">→</span>
          <div className="text-center">
            <div className="text-sm font-bold text-primary">{filtered}K</div>
            <div className="text-[10px] text-muted-foreground">After filtering</div>
          </div>
        </div>

        {/* Quality distribution */}
        {showQualityScores && step >= 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 max-w-xs mx-auto">
            <div className="text-[10px] text-muted-foreground text-center mb-1">Quality Score Distribution</div>
            <div className="flex items-end justify-center gap-0.5 h-10">
              {[10, 20, 35, 55, 80, 95, 75, 50, 30, 15].map((h, i) => (
                <motion.div
                  key={i}
                  className={`w-3 rounded-t ${i >= (10 - Math.round(keepRate * 10)) ? 'bg-green-400' : 'bg-muted-foreground/30'}`}
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ delay: i * 0.05 }}
                />
              ))}
            </div>
            <div className="flex justify-between text-[9px] text-muted-foreground mt-0.5">
              <span>Low</span>
              <span>Quality →</span>
              <span>High</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">{generationMethod.replace(/-/g, ' ')}</h4>
        <p className="text-sm text-muted-foreground">
          {generationMethod === 'self-instruct' && 'Start with seed examples, use LLM to generate new instruction-response pairs. Simple bootstrap from minimal human data.'}
          {generationMethod === 'evol-instruct' && 'Iteratively evolve base instructions through complexity scaling (add constraints, deepen reasoning, broaden scope).'}
          {generationMethod === 'magpie' && 'Generate diverse instructions by prompting the model with only system context. Leverages model creativity for diversity.'}
          {generationMethod === 'constitutional' && 'Generate then self-critique against principles. Revise until outputs meet constitutional criteria.'}
          {generationMethod === 'production-flywheel' && 'Collect real user interactions, filter by quality signals (ratings, completions), and continuously fine-tune the deployed model.'}
        </p>
        <p className="text-xs text-muted-foreground">
          Generating {generated}K examples and filtering to {filtered}K ({Math.round(keepRate * 100)}% keep rate) balances diversity with quality.
        </p>
      </div>
    </div>
  )
}
