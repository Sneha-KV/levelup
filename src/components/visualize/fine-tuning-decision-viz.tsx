'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface FineTuningDecisionVizProps {
  dailyVolume: number
  knowledgeType: string
  trainingDataAvailable: number
}

interface ApproachScores {
  setupCost: number
  ongoingCost: number
  quality: number
  latency: number
  freshness: number
  customization: number
}

function getScores(dailyVolume: number, knowledgeType: string, trainingDataAvailable: number): Record<string, ApproachScores> {
  // Base scores (1-10 scale, higher is better)
  const prompting: ApproachScores = { setupCost: 9, ongoingCost: 5, quality: 6, latency: 7, freshness: 9, customization: 4 }
  const rag: ApproachScores = { setupCost: 5, ongoingCost: 6, quality: 7, latency: 5, freshness: 9, customization: 6 }
  const fineTuning: ApproachScores = { setupCost: 3, ongoingCost: 8, quality: 8, latency: 9, freshness: 3, customization: 9 }

  // Adjust based on knowledge type
  switch (knowledgeType) {
    case 'factual-changing':
      // Facts that change frequently — RAG shines, fine-tuning suffers
      rag.quality = 9
      rag.freshness = 10
      fineTuning.quality = 5
      fineTuning.freshness = 2
      prompting.quality = 4
      prompting.freshness = 3
      break
    case 'behavioral-style':
      // Tone, style, formatting — fine-tuning excels
      fineTuning.quality = 9
      fineTuning.customization = 10
      rag.quality = 5
      rag.customization = 4
      prompting.quality = 6
      prompting.customization = 6
      break
    case 'domain-static':
      // Static domain knowledge — RAG and fine-tuning both work
      rag.quality = 8
      fineTuning.quality = 9
      fineTuning.freshness = 6
      prompting.quality = 5
      break
    case 'reasoning-pattern':
      // Complex reasoning patterns — fine-tuning is strongest
      fineTuning.quality = 10
      fineTuning.customization = 9
      rag.quality = 5
      prompting.quality = 7
      prompting.customization = 5
      break
    case 'mixed':
      // Mixed needs — hybrid approaches needed
      rag.quality = 7
      fineTuning.quality = 7
      prompting.quality = 6
      break
  }

  // Adjust based on daily volume (cost impact)
  if (dailyVolume > 50000) {
    // At high volume, fine-tuning's per-request cost advantage is massive
    fineTuning.ongoingCost = 9
    prompting.ongoingCost = 3
    rag.ongoingCost = 4
  } else if (dailyVolume > 10000) {
    fineTuning.ongoingCost = 8
    prompting.ongoingCost = 5
    rag.ongoingCost = 5
  } else if (dailyVolume < 1000) {
    // Low volume — fine-tuning setup cost not worth it
    fineTuning.setupCost = 2
    prompting.setupCost = 10
    rag.setupCost = 7
  }

  // Adjust based on training data availability
  if (trainingDataAvailable < 100) {
    // Insufficient data — can't fine-tune effectively
    fineTuning.quality = Math.max(2, fineTuning.quality - 4)
    fineTuning.setupCost = 1
  } else if (trainingDataAvailable < 500) {
    fineTuning.quality = Math.max(4, fineTuning.quality - 2)
    fineTuning.setupCost = 2
  } else if (trainingDataAvailable >= 5000) {
    fineTuning.quality = Math.min(10, fineTuning.quality + 1)
  }

  return { prompting, rag, fineTuning }
}

function getRecommendation(scores: Record<string, ApproachScores>, knowledgeType: string, trainingDataAvailable: number, dailyVolume: number): string {
  // Weighted scoring
  const weights = { setupCost: 0.1, ongoingCost: 0.2, quality: 0.3, latency: 0.15, freshness: 0.15, customization: 0.1 }

  const totals: Record<string, number> = {}
  for (const [approach, approachScores] of Object.entries(scores)) {
    totals[approach] = Object.entries(weights).reduce(
      (sum, [key, weight]) => sum + (approachScores[key as keyof ApproachScores] * weight),
      0
    )
  }

  // Hard constraints override scoring
  if (trainingDataAvailable < 100) {
    // Cannot fine-tune
    delete totals.fineTuning
  }
  if (knowledgeType === 'factual-changing') {
    // Fine-tuning is unsuitable for rapidly changing facts
    totals.fineTuning = (totals.fineTuning || 0) * 0.5
  }

  const best = Object.entries(totals).reduce((a, b) => (a[1] > b[1] ? a : b))

  // Check if hybrid is better
  if (knowledgeType === 'mixed' || (knowledgeType === 'domain-static' && trainingDataAvailable >= 500 && dailyVolume > 5000)) {
    return 'hybrid'
  }

  return best[0]
}

const dimensionLabels: Record<string, string> = {
  setupCost: 'Setup Cost',
  ongoingCost: 'Ongoing Cost',
  quality: 'Quality',
  latency: 'Latency',
  freshness: 'Freshness',
  customization: 'Customization',
}

const dimensionDescriptions: Record<string, string> = {
  setupCost: 'Initial investment to get started (higher = cheaper to start)',
  ongoingCost: 'Per-request cost at scale (higher = cheaper per request)',
  quality: 'Output quality for this specific use case',
  latency: 'Response speed (higher = faster)',
  freshness: 'Ability to incorporate new/changing information',
  customization: 'Degree of behavioral control and customization',
}

export function FineTuningDecisionViz({ dailyVolume, knowledgeType, trainingDataAvailable }: FineTuningDecisionVizProps) {
  const [showDetails, setShowDetails] = useState<string | null>(null)
  const [animationKey, setAnimationKey] = useState(0)

  const scores = getScores(dailyVolume, knowledgeType, trainingDataAvailable)
  const recommendation = getRecommendation(scores, knowledgeType, trainingDataAvailable, dailyVolume)

  useEffect(() => {
    setAnimationKey((prev) => prev + 1)
  }, [dailyVolume, knowledgeType, trainingDataAvailable])

  const approaches = [
    { key: 'prompting', label: 'Prompting', color: 'blue', icon: 'P', description: 'Zero-shot / few-shot prompt engineering with a base model' },
    { key: 'rag', label: 'RAG', color: 'green', icon: 'R', description: 'Retrieval-Augmented Generation: vector DB + base model' },
    { key: 'fineTuning', label: 'Fine-Tuning', color: 'purple', icon: 'F', description: 'Train model weights on your specific data' },
  ]

  const recommendationLabel = recommendation === 'hybrid' ? 'Hybrid (RAG + Fine-Tuning)' :
    approaches.find((a) => a.key === recommendation)?.label || 'Prompting'

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Recommended:</span>
          <motion.span
            key={recommendation}
            className="rounded-lg bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            {recommendationLabel}
          </motion.span>
        </div>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">
            {dailyVolume.toLocaleString()} req/day
          </span>
          <span className="rounded-full bg-green-500/10 px-2 py-1 text-green-400">
            {trainingDataAvailable.toLocaleString()} examples
          </span>
        </div>
      </div>

      {/* Three-column comparison */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Approach Comparison
          </span>
          <span className="text-xs text-muted-foreground">
            Knowledge: {knowledgeType.replace('-', ' ')} | Data: {trainingDataAvailable} examples
          </span>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {approaches.map((approach) => {
            const approachScores = scores[approach.key]
            const isRecommended = recommendation === approach.key || (recommendation === 'hybrid' && (approach.key === 'rag' || approach.key === 'fineTuning'))
            const colorClasses = {
              blue: { bg: 'bg-blue-500', border: 'border-blue-400/50', bgLight: 'bg-blue-500/10', text: 'text-blue-400' },
              green: { bg: 'bg-green-500', border: 'border-green-400/50', bgLight: 'bg-green-500/10', text: 'text-green-400' },
              purple: { bg: 'bg-purple-500', border: 'border-purple-400/50', bgLight: 'bg-purple-500/10', text: 'text-purple-400' },
            }[approach.color]!

            return (
              <motion.div
                key={`${approach.key}-${animationKey}`}
                className={`rounded-lg border p-4 transition-all cursor-pointer ${
                  isRecommended ? `${colorClasses.border} ${colorClasses.bgLight}` : 'border-border bg-muted/10 hover:bg-muted/20'
                }`}
                onClick={() => setShowDetails(showDetails === approach.key ? null : approach.key)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: approaches.indexOf(approach) * 0.1 }}
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={`h-6 w-6 rounded-md ${colorClasses.bg} flex items-center justify-center text-[10px] font-bold text-white`}>
                      {approach.icon}
                    </div>
                    <span className="text-sm font-semibold">{approach.label}</span>
                  </div>
                  {isRecommended && (
                    <motion.span
                      className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${colorClasses.bgLight} ${colorClasses.text}`}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', delay: 0.3 }}
                    >
                      RECOMMENDED
                    </motion.span>
                  )}
                </div>

                <p className="text-[10px] text-muted-foreground mb-3">{approach.description}</p>

                {/* Dimension bars */}
                <div className="space-y-2">
                  {Object.entries(approachScores).map(([dim, value], dimIdx) => (
                    <div key={dim} className="space-y-0.5">
                      <div className="flex justify-between">
                        <span className="text-[9px] text-muted-foreground">{dimensionLabels[dim]}</span>
                        <span className="text-[9px] font-medium">{value}/10</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-muted/30 overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${colorClasses.bg}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${value * 10}%` }}
                          transition={{ duration: 0.5, delay: dimIdx * 0.05 }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total score */}
                <div className="mt-3 pt-2 border-t border-border/50 flex justify-between items-center">
                  <span className="text-[10px] text-muted-foreground">Weighted Score</span>
                  <span className={`text-sm font-bold ${colorClasses.text}`}>
                    {(Object.values(approachScores).reduce((a, b) => a + b, 0) / 6).toFixed(1)}
                  </span>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Decision Tree Visual */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Decision Tree
          </span>
        </div>

        <div className="space-y-3">
          {/* Decision node 1: Data availability */}
          <motion.div
            className={`flex items-center gap-3 p-3 rounded-lg border ${
              trainingDataAvailable < 100 ? 'border-red-400/50 bg-red-500/5' : 'border-green-400/50 bg-green-500/5'
            }`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className={`h-5 w-5 rounded-full flex items-center justify-center text-[9px] font-bold ${
              trainingDataAvailable < 100 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
            }`}>1</div>
            <div className="flex-1">
              <p className="text-xs font-medium">Do you have 100+ labeled training examples?</p>
              <p className="text-[10px] text-muted-foreground">
                You have {trainingDataAvailable} examples.{' '}
                {trainingDataAvailable < 100
                  ? 'Insufficient for fine-tuning. Use prompting or RAG.'
                  : trainingDataAvailable < 500
                  ? 'Minimal — fine-tuning possible but results may be limited.'
                  : 'Sufficient for effective fine-tuning.'}
              </p>
            </div>
            <span className={`text-xs font-semibold ${trainingDataAvailable < 100 ? 'text-red-400' : 'text-green-400'}`}>
              {trainingDataAvailable < 100 ? 'NO' : 'YES'}
            </span>
          </motion.div>

          {/* Decision node 2: Knowledge type */}
          <motion.div
            className={`flex items-center gap-3 p-3 rounded-lg border ${
              knowledgeType === 'factual-changing' ? 'border-blue-400/50 bg-blue-500/5' : 'border-purple-400/50 bg-purple-500/5'
            }`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className={`h-5 w-5 rounded-full flex items-center justify-center text-[9px] font-bold ${
              knowledgeType === 'factual-changing' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
            }`}>2</div>
            <div className="flex-1">
              <p className="text-xs font-medium">Does the knowledge change frequently?</p>
              <p className="text-[10px] text-muted-foreground">
                Knowledge type: {knowledgeType.replace('-', ' ')}.{' '}
                {knowledgeType === 'factual-changing'
                  ? 'Yes — use RAG to ensure freshness. Fine-tuning stales quickly.'
                  : knowledgeType === 'behavioral-style'
                  ? 'No — style/behavior is stable. Fine-tuning encodes it permanently.'
                  : knowledgeType === 'reasoning-pattern'
                  ? 'No — reasoning patterns are stable. Fine-tuning teaches them effectively.'
                  : 'Partially — consider hybrid approach for stability + freshness.'}
              </p>
            </div>
            <span className={`text-xs font-semibold ${
              knowledgeType === 'factual-changing' ? 'text-blue-400' : 'text-purple-400'
            }`}>
              {knowledgeType === 'factual-changing' ? 'YES -> RAG' : 'NO -> FT viable'}
            </span>
          </motion.div>

          {/* Decision node 3: Volume */}
          <motion.div
            className={`flex items-center gap-3 p-3 rounded-lg border ${
              dailyVolume > 10000 ? 'border-purple-400/50 bg-purple-500/5' : 'border-blue-400/50 bg-blue-500/5'
            }`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className={`h-5 w-5 rounded-full flex items-center justify-center text-[9px] font-bold ${
              dailyVolume > 10000 ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'
            }`}>3</div>
            <div className="flex-1">
              <p className="text-xs font-medium">Is volume high enough to justify setup investment?</p>
              <p className="text-[10px] text-muted-foreground">
                {dailyVolume.toLocaleString()} requests/day.{' '}
                {dailyVolume > 50000
                  ? 'Very high volume — fine-tuning ROI is excellent (amortized setup cost is negligible).'
                  : dailyVolume > 10000
                  ? 'High enough to justify fine-tuning if quality improvement is significant.'
                  : dailyVolume > 1000
                  ? 'Moderate — fine-tuning may be worthwhile if quality gap is large.'
                  : 'Low volume — prompting/RAG preferred. Fine-tuning setup cost is hard to justify.'}
              </p>
            </div>
            <span className={`text-xs font-semibold ${dailyVolume > 10000 ? 'text-purple-400' : 'text-blue-400'}`}>
              {dailyVolume > 10000 ? 'HIGH' : dailyVolume > 1000 ? 'MODERATE' : 'LOW'}
            </span>
          </motion.div>

          {/* Final recommendation */}
          <motion.div
            className="flex items-center gap-3 p-3 rounded-lg border border-primary/50 bg-primary/5"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-[9px] font-bold text-primary">*</span>
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold text-primary">Recommendation: {recommendationLabel}</p>
              <p className="text-[10px] text-muted-foreground">
                {recommendation === 'prompting' && `With ${trainingDataAvailable < 100 ? 'insufficient training data' : 'low volume'}, start with optimized prompting. Iterate on system prompts and few-shot examples.`}
                {recommendation === 'rag' && `Your ${knowledgeType.replace('-', ' ')} knowledge needs freshness. Build a vector store + retrieval pipeline for dynamic context injection.`}
                {recommendation === 'fineTuning' && `With ${trainingDataAvailable}+ examples and ${knowledgeType.replace('-', ' ')} knowledge, fine-tuning will produce the best quality and lowest per-request cost at ${dailyVolume.toLocaleString()} req/day.`}
                {recommendation === 'hybrid' && `Combine RAG for factual retrieval with fine-tuning for behavioral patterns. This handles both changing knowledge and specialized output style.`}
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Cost Analysis */}
      <div className="rounded-lg border bg-card/50 p-4">
        <p className="text-xs font-medium text-muted-foreground mb-3">Monthly Cost Estimate</p>
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              label: 'Prompting',
              setup: '$0',
              monthly: `$${Math.round(dailyVolume * 30 * 0.003 * (knowledgeType === 'factual-changing' ? 2 : 1))}`,
              note: 'Pay per token, longer prompts for context',
            },
            {
              label: 'RAG',
              setup: '$500-2K',
              monthly: `$${Math.round(dailyVolume * 30 * 0.002 + 200)}`,
              note: 'API cost + vector DB hosting + embedding cost',
            },
            {
              label: 'Fine-Tuning',
              setup: `$${Math.round(trainingDataAvailable * 0.5 + 500)}`,
              monthly: `$${Math.round(dailyVolume * 30 * 0.001)}`,
              note: 'Training cost + cheaper inference (smaller model works)',
            },
          ].map((cost) => (
            <div key={cost.label} className="p-2 rounded bg-muted/10 border border-border/50">
              <p className="text-[10px] font-semibold">{cost.label}</p>
              <p className="text-[9px] text-muted-foreground mt-1">Setup: {cost.setup}</p>
              <p className="text-xs font-bold mt-0.5">{cost.monthly}/mo</p>
              <p className="text-[8px] text-muted-foreground mt-0.5">{cost.note}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Explanation Panel */}
      <FineTuningExplanation
        dailyVolume={dailyVolume}
        knowledgeType={knowledgeType}
        trainingDataAvailable={trainingDataAvailable}
        recommendation={recommendation}
        recommendationLabel={recommendationLabel}
        scores={scores}
      />
    </div>
  )
}

function FineTuningExplanation({
  dailyVolume,
  knowledgeType,
  trainingDataAvailable,
  recommendation,
  recommendationLabel,
  scores,
}: {
  dailyVolume: number
  knowledgeType: string
  trainingDataAvailable: number
  recommendation: string
  recommendationLabel: string
  scores: Record<string, ApproachScores>
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'factual-changing': {
      title: 'Decision Framework: Rapidly Changing Knowledge',
      how: 'When knowledge changes frequently (prices, inventory, news, policies), it cannot be reliably encoded in model weights because fine-tuning creates a static snapshot. RAG solves this by retrieving current information at inference time from an up-to-date vector store or document index. The base model provides reasoning; the retrieval provides facts.',
      observation: 'Notice how fine-tuning scores very low on "Freshness" — once trained, the model is frozen until re-trained (days/weeks). RAG scores 10/10 because updating the document store is instant. The quality gap is also notable: RAG provides cited, verifiable information vs. fine-tuned hallucination risk on outdated facts.',
      tradeoff: 'RAG adds latency (retrieval step) and infrastructure complexity (vector DB, embedding pipeline, chunking strategy). But for changing knowledge, it is the only approach that avoids stale/hallucinated responses. The alternative — continuous fine-tuning — is expensive and creates data pipeline complexity.',
      realWorld: 'Customer support bots with RAG over knowledge base (Intercom, Zendesk AI). Financial assistants pulling real-time data. Healthcare bots referencing latest clinical guidelines. Any system where "I don\'t know, but here\'s the latest..." is better than confidently wrong.',
    },
    'behavioral-style': {
      title: 'Decision Framework: Behavioral & Style Patterns',
      how: 'When you need the model to adopt a specific voice, format, reasoning pattern, or behavioral style that is consistent across all interactions, fine-tuning encodes these patterns directly into the model weights. This is more reliable than prompting (which can be ignored/drifted) and more efficient than RAG (which adds unnecessary retrieval for non-factual needs).',
      observation: 'Fine-tuning dominates on "Customization" (10/10) and "Latency" (9/10) because the behavior is internalized — no retrieval needed, no long system prompts. Quality is also high because the model has seen hundreds of examples of the desired behavior pattern, making it natural rather than forced.',
      tradeoff: 'Requires substantial high-quality training data (500+ examples minimum for meaningful behavioral change). Training takes hours/days and the model is frozen until retrained. But once trained, every response naturally follows the learned style without repeated instruction.',
      realWorld: 'Brand voice fine-tuning (specific tone/personality for chatbots). Code style enforcement (company conventions). Medical note formatting (SOAP notes, specific templates). Legal document generation (jurisdiction-specific language patterns).',
    },
    'domain-static': {
      title: 'Decision Framework: Static Domain Knowledge',
      how: 'For stable, specialized domain knowledge (medical terminology, legal precedents, internal company processes), both RAG and fine-tuning work well. The choice depends on volume, data availability, and whether you need cited sources. Fine-tuning internalizes knowledge; RAG retrieves it on demand with attribution.',
      observation: 'Both RAG and fine-tuning score well on quality (8-9/10). The differentiators are: fine-tuning wins on latency and per-request cost (no retrieval overhead), RAG wins on freshness and transparency (cited sources). At high volume, fine-tuning\'s per-request savings compound significantly.',
      tradeoff: 'Fine-tuning: higher upfront cost, lower ongoing cost, no source attribution. RAG: moderate upfront cost (vector pipeline), higher per-request cost (embedding + retrieval + longer context), but provides source citations and is easier to audit/debug.',
      realWorld: 'Internal knowledge bases: RAG for searchable Q&A with citations. Domain-specific assistants: fine-tuned for specialized terminology. Legal research: RAG for case citations. Medical diagnosis support: fine-tuned for reasoning patterns + RAG for latest guidelines (hybrid).',
    },
    'reasoning-pattern': {
      title: 'Decision Framework: Complex Reasoning Patterns',
      how: 'When you need the model to apply specific reasoning frameworks, multi-step analysis patterns, or domain-specific logic that base models do not naturally exhibit, fine-tuning teaches the model HOW to think about problems. This is fundamentally different from RAG (which provides WHAT to think about) or prompting (which provides temporary instructions).',
      observation: 'Fine-tuning scores 10/10 on quality for reasoning patterns because the model internalizes the reasoning approach itself, not just facts. Prompting can partially achieve this with chain-of-thought examples, but is less reliable and uses more tokens per request. RAG is nearly irrelevant here — you cannot "retrieve" a reasoning pattern.',
      tradeoff: 'Requires expert-crafted training examples showing the reasoning process (not just input-output pairs). Chain-of-thought annotations in training data are essential. But once trained, the model reliably applies the reasoning pattern without needing extensive prompting.',
      realWorld: 'Financial analysis models (DCF reasoning, risk assessment). Security vulnerability assessment (threat modeling patterns). Code review models (architectural pattern recognition). Diagnostic reasoning in specialized domains.',
    },
    'mixed': {
      title: 'Decision Framework: Mixed Requirements',
      how: 'When requirements span multiple knowledge types — some changing facts, some stable reasoning patterns, some behavioral expectations — no single approach dominates. The hybrid approach combines fine-tuning (for behavioral patterns and reasoning) with RAG (for factual knowledge that changes). The fine-tuned model is trained to effectively USE retrieved context.',
      observation: 'In the comparison, all three approaches show moderate scores — none clearly wins. This is the signal that a hybrid is needed. The hybrid approach uses fine-tuning to teach the model how to integrate retrieved information, maintain style, and apply reasoning patterns, while RAG supplies current facts.',
      tradeoff: 'Maximum complexity: requires both a training pipeline AND a retrieval pipeline. But this is the architecture used by most production AI systems — the "just prompt it" approach rarely survives contact with real-world complexity at scale.',
      realWorld: 'Enterprise AI assistants (company knowledge via RAG + company voice via fine-tuning). Customer support (product knowledge via RAG + resolution patterns via fine-tuning). The most sophisticated production systems combine all three: prompting for task-specific instructions, RAG for knowledge, fine-tuning for behavior.',
    },
  }

  const info = explanations[knowledgeType] || explanations['mixed']

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-green-400" />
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

      {/* Live Insights */}
      <div className="mt-4 space-y-2 border-t border-border pt-3">
        <p className="text-xs font-medium uppercase tracking-wider text-green-400">Live Insights</p>
        <div className="space-y-1.5 text-xs text-muted-foreground">
          <p>
            For your scenario ({dailyVolume.toLocaleString()} req/day, {knowledgeType.replace('-', ' ')}, {trainingDataAvailable} training examples),{' '}
            <span className="font-semibold text-primary">{recommendationLabel}</span> is optimal.
          </p>
          {trainingDataAvailable < 100 && (
            <p className="text-red-400">
              Critical: {trainingDataAvailable} training examples is insufficient for fine-tuning. Minimum viable is ~100 for basic pattern learning, 500+ for reliable quality. Focus on data collection before considering fine-tuning.
            </p>
          )}
          {trainingDataAvailable >= 100 && trainingDataAvailable < 500 && recommendation === 'fineTuning' && (
            <p className="text-yellow-400">
              Caution: {trainingDataAvailable} examples is at the lower bound for fine-tuning. Results may be inconsistent. Consider active learning — fine-tune on current data, collect failures, retrain iteratively.
            </p>
          )}
          {dailyVolume > 50000 && recommendation !== 'fineTuning' && (
            <p className="text-yellow-400">
              At {dailyVolume.toLocaleString()} daily requests, even a $0.001 per-request saving = ${Math.round(dailyVolume * 30 * 0.001).toLocaleString()}/month. Consider fine-tuning a smaller model to reduce per-request cost, even if using RAG for knowledge.
            </p>
          )}
          <p>
            ROI breakeven: fine-tuning setup cost is amortized over {dailyVolume > 10000 ? 'days' : dailyVolume > 1000 ? 'weeks' : 'months'} at your volume.
            {dailyVolume > 10000 && ' The per-request cost savings make fine-tuning pay for itself quickly.'}
          </p>
        </div>
      </div>
    </div>
  )
}
