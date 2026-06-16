'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ModelSelectionVizProps {
  workloadType: string
  requestVolume: number
  routingEnabled: boolean
}

interface ModelProfile {
  name: string
  quality: number
  latency: number
  costPer1K: number
  contextWindow: number
  color: string
}

function getModels(workloadType: string): ModelProfile[] {
  const baseModels: ModelProfile[] = [
    { name: 'Claude Opus', quality: 98, latency: 2800, costPer1K: 15.0, contextWindow: 200000, color: 'bg-purple-500' },
    { name: 'Claude Sonnet', quality: 90, latency: 1200, costPer1K: 3.0, contextWindow: 200000, color: 'bg-blue-500' },
    { name: 'Claude Haiku', quality: 78, latency: 400, costPer1K: 0.25, contextWindow: 200000, color: 'bg-cyan-500' },
    { name: 'GPT-4o', quality: 91, latency: 1400, costPer1K: 5.0, contextWindow: 128000, color: 'bg-green-500' },
    { name: 'Llama 70B', quality: 82, latency: 900, costPer1K: 0.9, contextWindow: 128000, color: 'bg-orange-500' },
    { name: 'Mistral 7B', quality: 65, latency: 200, costPer1K: 0.1, contextWindow: 32000, color: 'bg-yellow-500' },
  ]

  // Adjust scores based on workload type
  return baseModels.map((m) => {
    const model = { ...m }
    switch (workloadType) {
      case 'code-generation':
        // Code gen heavily favors quality — smaller models drop more
        if (model.name === 'Mistral 7B') model.quality = 45
        if (model.name === 'Llama 70B') model.quality = 72
        if (model.name === 'Claude Haiku') model.quality = 68
        break
      case 'classification':
        // Classification is simpler — smaller models do well
        if (model.name === 'Mistral 7B') model.quality = 80
        if (model.name === 'Claude Haiku') model.quality = 88
        if (model.name === 'Llama 70B') model.quality = 87
        // Premium models still win but barely
        if (model.name === 'Claude Opus') model.quality = 95
        if (model.name === 'Claude Sonnet') model.quality = 93
        break
      case 'summarization':
        if (model.name === 'Mistral 7B') model.quality = 60
        if (model.name === 'Claude Haiku') model.quality = 82
        if (model.name === 'Llama 70B') model.quality = 84
        break
      case 'complex-reasoning':
        if (model.name === 'Mistral 7B') model.quality = 45
        if (model.name === 'Claude Haiku') model.quality = 65
        if (model.name === 'Llama 70B') model.quality = 72
        if (model.name === 'Claude Sonnet') model.quality = 88
        break
      case 'mixed':
        if (model.name === 'Mistral 7B') model.quality = 60
        if (model.name === 'Claude Haiku') model.quality = 78
        if (model.name === 'Llama 70B') model.quality = 76
        if (model.name === 'GPT-4o') model.quality = 90
        break
    }
    return model
  })
}

function getRecommended(models: ModelProfile[], workloadType: string): string {
  switch (workloadType) {
    case 'code-generation':
      return 'Claude Opus'
    case 'classification':
      return 'Claude Haiku'
    case 'summarization':
      return 'Claude Sonnet'
    case 'complex-reasoning':
      return 'Claude Opus'
    case 'mixed':
      return 'Claude Sonnet'
    default:
      return 'Claude Sonnet'
  }
}

export function ModelSelectionViz({ workloadType, requestVolume, routingEnabled }: ModelSelectionVizProps) {
  const [activeModel, setActiveModel] = useState<string | null>(null)
  const [cascadeStep, setCascadeStep] = useState(0)
  const [isCascading, setIsCascading] = useState(false)

  const models = getModels(workloadType)
  const recommended = getRecommended(models, workloadType)

  // Calculate total monthly cost based on request volume
  const calculateMonthlyCost = (costPer1K: number) => {
    // requestVolume is requests per day, avg 500 tokens per request
    const tokensPerDay = requestVolume * 500
    const tokensPerMonth = tokensPerDay * 30
    return (tokensPerMonth / 1000) * costPer1K
  }

  // Cascade animation when routing is enabled
  useEffect(() => {
    if (!routingEnabled || !isCascading) return
    const steps = [
      { step: 1, delay: 0 },
      { step: 2, delay: 1200 },
      { step: 3, delay: 2400 },
    ]
    steps.forEach(({ step, delay }) => {
      setTimeout(() => setCascadeStep(step), delay)
    })
    const timeout = setTimeout(() => {
      setIsCascading(false)
      setCascadeStep(0)
    }, 4000)
    return () => clearTimeout(timeout)
  }, [isCascading, routingEnabled])

  const handleTriggerCascade = () => {
    if (routingEnabled) {
      setCascadeStep(0)
      setIsCascading(true)
    }
  }

  const maxCost = Math.max(...models.map((m) => m.costPer1K))
  const maxLatency = Math.max(...models.map((m) => m.latency))

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleTriggerCascade}
          disabled={!routingEnabled}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            routingEnabled
              ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
              : 'bg-muted/20 text-muted-foreground cursor-not-allowed'
          }`}
        >
          {isCascading ? 'Cascading...' : routingEnabled ? 'Trigger Cascade Demo' : 'Enable Routing for Cascade'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-purple-500/10 px-2 py-1 text-purple-400">
            Workload: {workloadType.replace('-', ' ')}
          </span>
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">
            {requestVolume.toLocaleString()} req/day
          </span>
        </div>
      </div>

      {/* Model Comparison Cards */}
      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Model Comparison for {workloadType.replace('-', ' ')}
          </span>
          <span className="text-xs text-muted-foreground">
            Sorted by quality score
          </span>
        </div>

        <div className="space-y-2">
          {/* Header */}
          <div className="grid grid-cols-12 gap-2 text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 pb-1 border-b border-border/50">
            <div className="col-span-3">Model</div>
            <div className="col-span-2">Quality</div>
            <div className="col-span-2">Latency</div>
            <div className="col-span-2">Cost/1K</div>
            <div className="col-span-2">Context</div>
            <div className="col-span-1">$/mo</div>
          </div>

          {/* Model rows */}
          {models
            .sort((a, b) => b.quality - a.quality)
            .map((model, i) => {
              const isRecommended = model.name === recommended
              const monthlyCost = calculateMonthlyCost(model.costPer1K)
              const isActive = activeModel === model.name

              return (
                <motion.div
                  key={model.name}
                  className={`grid grid-cols-12 gap-2 items-center px-3 py-2 rounded-lg cursor-pointer transition-all ${
                    isRecommended
                      ? 'bg-primary/10 border border-primary/30'
                      : isActive
                      ? 'bg-muted/40 border border-border'
                      : 'hover:bg-muted/20'
                  }`}
                  onClick={() => setActiveModel(isActive ? null : model.name)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <div className="col-span-3 flex items-center gap-2">
                    <div className={`h-2.5 w-2.5 rounded-full ${model.color}`} />
                    <span className="text-xs font-medium truncate">{model.name}</span>
                    {isRecommended && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-primary/20 text-primary font-semibold">
                        REC
                      </span>
                    )}
                  </div>
                  <div className="col-span-2">
                    <div className="flex items-center gap-1">
                      <div className="flex-1 h-1.5 rounded-full bg-muted/30 overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${model.quality >= 90 ? 'bg-green-400' : model.quality >= 75 ? 'bg-yellow-400' : 'bg-red-400'}`}
                          animate={{ width: `${model.quality}%` }}
                          transition={{ duration: 0.5, delay: i * 0.05 }}
                        />
                      </div>
                      <span className="text-[10px] text-muted-foreground w-6">{model.quality}</span>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="flex items-center gap-1">
                      <div className="flex-1 h-1.5 rounded-full bg-muted/30 overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${model.latency <= 500 ? 'bg-green-400' : model.latency <= 1500 ? 'bg-yellow-400' : 'bg-red-400'}`}
                          animate={{ width: `${(model.latency / maxLatency) * 100}%` }}
                          transition={{ duration: 0.5, delay: i * 0.05 }}
                        />
                      </div>
                      <span className="text-[10px] text-muted-foreground w-8">{model.latency < 1000 ? `${model.latency}ms` : `${(model.latency / 1000).toFixed(1)}s`}</span>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[10px] text-muted-foreground">${model.costPer1K.toFixed(2)}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[10px] text-muted-foreground">{(model.contextWindow / 1000).toFixed(0)}K</span>
                  </div>
                  <div className="col-span-1">
                    <span className={`text-[10px] font-medium ${monthlyCost > 10000 ? 'text-red-400' : monthlyCost > 1000 ? 'text-yellow-400' : 'text-green-400'}`}>
                      ${monthlyCost >= 1000 ? `${(monthlyCost / 1000).toFixed(1)}K` : monthlyCost.toFixed(0)}
                    </span>
                  </div>
                </motion.div>
              )
            })}
        </div>
      </div>

      {/* Cascade / Routing Flow */}
      <AnimatePresence>
        {routingEnabled && (
          <motion.div
            className="rounded-xl border bg-card/50 p-6"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Cascade Routing Flow
              </span>
              <span className="text-[10px] text-muted-foreground">
                Cheap model tries first, escalates on low confidence
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              {/* Step 1: Fast/cheap model */}
              <motion.div
                className={`flex-1 rounded-lg border p-3 text-center transition-all ${
                  cascadeStep >= 1 ? 'border-cyan-400/50 bg-cyan-500/10' : 'border-border bg-muted/10'
                }`}
                animate={{ scale: cascadeStep === 1 ? 1.02 : 1 }}
              >
                <div className="h-2 w-2 rounded-full bg-cyan-500 mx-auto mb-1" />
                <p className="text-[10px] font-semibold">Haiku</p>
                <p className="text-[9px] text-muted-foreground">$0.25/1K</p>
                {cascadeStep === 1 && (
                  <motion.p
                    className="text-[9px] text-cyan-400 mt-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    Processing... confidence: 0.62
                  </motion.p>
                )}
              </motion.div>

              {/* Arrow 1 */}
              <div className="flex flex-col items-center">
                <motion.div
                  className={`text-xs ${cascadeStep >= 2 ? 'text-yellow-400' : 'text-muted-foreground/30'}`}
                  animate={{ opacity: cascadeStep >= 2 ? 1 : 0.3 }}
                >
                  conf &lt; 0.8
                </motion.div>
                <div className={`w-8 h-px ${cascadeStep >= 2 ? 'bg-yellow-400' : 'bg-border'}`} />
                <span className={`text-[9px] ${cascadeStep >= 2 ? 'text-yellow-400' : 'text-muted-foreground/30'}`}>escalate</span>
              </div>

              {/* Step 2: Medium model */}
              <motion.div
                className={`flex-1 rounded-lg border p-3 text-center transition-all ${
                  cascadeStep >= 2 ? 'border-blue-400/50 bg-blue-500/10' : 'border-border bg-muted/10'
                }`}
                animate={{ scale: cascadeStep === 2 ? 1.02 : 1 }}
              >
                <div className="h-2 w-2 rounded-full bg-blue-500 mx-auto mb-1" />
                <p className="text-[10px] font-semibold">Sonnet</p>
                <p className="text-[9px] text-muted-foreground">$3.00/1K</p>
                {cascadeStep === 2 && (
                  <motion.p
                    className="text-[9px] text-blue-400 mt-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    Processing... confidence: 0.73
                  </motion.p>
                )}
              </motion.div>

              {/* Arrow 2 */}
              <div className="flex flex-col items-center">
                <motion.div
                  className={`text-xs ${cascadeStep >= 3 ? 'text-yellow-400' : 'text-muted-foreground/30'}`}
                  animate={{ opacity: cascadeStep >= 3 ? 1 : 0.3 }}
                >
                  conf &lt; 0.8
                </motion.div>
                <div className={`w-8 h-px ${cascadeStep >= 3 ? 'bg-yellow-400' : 'bg-border'}`} />
                <span className={`text-[9px] ${cascadeStep >= 3 ? 'text-yellow-400' : 'text-muted-foreground/30'}`}>escalate</span>
              </div>

              {/* Step 3: Premium model */}
              <motion.div
                className={`flex-1 rounded-lg border p-3 text-center transition-all ${
                  cascadeStep >= 3 ? 'border-purple-400/50 bg-purple-500/10' : 'border-border bg-muted/10'
                }`}
                animate={{ scale: cascadeStep === 3 ? 1.02 : 1 }}
              >
                <div className="h-2 w-2 rounded-full bg-purple-500 mx-auto mb-1" />
                <p className="text-[10px] font-semibold">Opus</p>
                <p className="text-[9px] text-muted-foreground">$15.00/1K</p>
                {cascadeStep === 3 && (
                  <motion.p
                    className="text-[9px] text-green-400 mt-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    Final answer (confidence: 0.95)
                  </motion.p>
                )}
              </motion.div>
            </div>

            {/* Cost savings estimate */}
            <div className="mt-4 p-3 rounded-lg bg-muted/20 border border-border/50">
              <div className="flex justify-between text-[10px]">
                <span className="text-muted-foreground">Estimated cascade savings vs. always using Opus:</span>
                <span className="text-green-400 font-semibold">
                  ~{workloadType === 'classification' ? '85' : workloadType === 'complex-reasoning' ? '30' : workloadType === 'mixed' ? '55' : '45'}% cost reduction
                </span>
              </div>
              <p className="text-[9px] text-muted-foreground mt-1">
                {workloadType === 'classification'
                  ? 'Most classification tasks are resolved by Haiku with high confidence. Only ~15% escalate.'
                  : workloadType === 'code-generation'
                  ? 'Complex code generation often escalates to Opus, limiting savings to simpler completions handled by Sonnet.'
                  : 'Moderate savings — many requests are answered by Sonnet, with complex ones escalating to Opus.'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Explanation Panel */}
      <ModelSelectionExplanation
        workloadType={workloadType}
        requestVolume={requestVolume}
        routingEnabled={routingEnabled}
        recommended={recommended}
        models={models}
      />
    </div>
  )
}

function ModelSelectionExplanation({
  workloadType,
  requestVolume,
  routingEnabled,
  recommended,
  models,
}: {
  workloadType: string
  requestVolume: number
  routingEnabled: boolean
  recommended: string
  models: ModelProfile[]
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'code-generation': {
      title: 'Model Selection: Code Generation',
      how: 'Code generation requires strong reasoning, understanding of patterns, handling of edge cases, and generating syntactically correct, logically sound code. Larger models with stronger reasoning capabilities significantly outperform smaller ones. Quality differences are stark — a wrong code completion costs developer time to debug, making the premium worthwhile.',
      observation: 'Notice how quality scores drop steeply for smaller models on code-gen. Mistral 7B scores 45/100 vs Opus at 98 — a 2x gap. This is because code requires compositional reasoning over many tokens, where larger context windows and parameter counts dominate.',
      tradeoff: 'High-quality code models cost 60-150x more than cheap ones. The trade-off is clear: pay $15/1K tokens for near-perfect code, or pay $0.10 for code that needs extensive human review. For production code generation, premium models typically have positive ROI when factoring in developer time saved.',
      realWorld: 'GitHub Copilot uses GPT-4 class models for complex suggestions, Cursor uses Claude Sonnet/Opus for its AI features. Startups often use Sonnet as the sweet spot — 90% of Opus quality at 20% of the cost.',
    },
    'classification': {
      title: 'Model Selection: Classification',
      how: 'Text classification (sentiment, intent, toxicity, topic) is a relatively constrained task — the model maps input to one of N predefined categories. Even smaller models achieve high accuracy because the output space is small and the pattern recognition required is simpler than open-ended generation.',
      observation: 'Notice how scores cluster much tighter for classification — Haiku at 88 vs Opus at 95. The 7-point gap costs 60x more per token. For most production systems, the marginal quality gain does not justify the cost increase.',
      tradeoff: 'The optimal choice for classification is usually the cheapest model that meets your accuracy threshold. If you need 90%+ accuracy, Haiku or a fine-tuned smaller model is ideal. Only use premium models if: (1) edge cases are critical (medical/legal), or (2) zero-shot with no labeled data.',
      realWorld: 'Content moderation systems often use Haiku-class models at scale. OpenAI Moderation endpoint uses a specialized small model. Many companies fine-tune Mistral/Llama for classification to get premium quality at tiny-model cost.',
    },
    'summarization': {
      title: 'Model Selection: Summarization',
      how: 'Summarization requires understanding key points, maintaining factual accuracy, and producing fluent output. Mid-tier models handle this well because the information is already in the source text — the model extracts rather than reasons. However, faithfulness (not hallucinating facts) correlates with model size.',
      observation: 'Sonnet-class models hit the sweet spot for summarization — high quality without the cost of Opus. The gap between Sonnet (90) and Opus (98) rarely matters for summaries, but the gap between Haiku (82) and Sonnet (90) is noticeable in faithfulness.',
      tradeoff: 'Use Sonnet-tier for production summarization. Opus is rarely needed unless summarizing highly technical/legal content where every detail matters. Haiku works for simple extractive summaries but may miss nuance or introduce minor inaccuracies in abstractive summarization.',
      realWorld: 'Notion AI uses Sonnet-class for summarization. Meeting summarizers (Otter, Fireflies) typically use mid-tier models. Legal document summarizers often use premium models due to liability concerns.',
    },
    'complex-reasoning': {
      title: 'Model Selection: Complex Reasoning',
      how: 'Complex reasoning (multi-step logic, math, planning, scientific analysis) is where model size matters most. Larger models have more internal "compute" for maintaining reasoning chains. Smaller models lose coherence in multi-step problems, make logical errors, or take shortcuts.',
      observation: 'Notice the large quality gap: Opus (96) vs Haiku (65) — a 31-point difference. This is the widest gap across workload types. Complex reasoning is where you genuinely need premium models. Routing can help by identifying simple questions that don\'t require deep reasoning.',
      tradeoff: 'Premium models are essential for complex reasoning — no amount of prompt engineering makes a small model reason as well as Opus on hard problems. The cost is justified by correctness. For mixed workloads, use routing to send only genuinely complex queries to Opus.',
      realWorld: 'o1/o3 models (reasoning-optimized) exist for this. Claude Opus excels at code reasoning, scientific analysis, and multi-step planning. Legal analysis and medical reasoning require premium tier. Research assistants always use top-tier.',
    },
    'mixed': {
      title: 'Model Selection: Mixed Workloads',
      how: 'Real production workloads are rarely one type — a single API serves classification, generation, summarization, and reasoning requests. The challenge is routing: how to detect which requests need which tier, and how to balance cost vs quality across the mix.',
      observation: 'Sonnet-class is the default "safe" choice for mixed workloads — good enough for most tasks, with routing escalating the hard ones. The "recommended" model handles 70-80% of traffic well; routing catches the rest. Without routing, you overpay for simple queries or underserve complex ones.',
      tradeoff: 'Without routing: pick Sonnet (overpay for simple tasks, adequate for most). With routing: Haiku handles 60% (simple), Sonnet 30% (moderate), Opus 10% (complex) — achieving similar overall quality at 40-55% lower cost.',
      realWorld: 'Most production AI APIs (Notion, Jasper, Copy.ai) use model routing in production. OpenRouter and Martian provide automatic routing. Companies often build custom classifiers to route based on query complexity.',
    },
  }

  const info = explanations[workloadType] || explanations['mixed']
  const recommendedModel = models.find((m) => m.name === recommended)
  const cheapestModel = models.reduce((a, b) => (a.costPer1K < b.costPer1K ? a : b))
  const monthlyCostRecommended = (requestVolume * 500 * 30 / 1000) * (recommendedModel?.costPer1K || 3)
  const monthlyCostCheapest = (requestVolume * 500 * 30 / 1000) * cheapestModel.costPer1K

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-purple-400" />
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
        <p className="text-xs font-medium uppercase tracking-wider text-purple-400">Live Insights</p>
        <div className="space-y-1.5 text-xs text-muted-foreground">
          <p>
            Recommended: <span className="font-semibold text-primary">{recommended}</span> for {workloadType.replace('-', ' ')} workloads
            {' '}— quality score {recommendedModel?.quality}/100 at ${recommendedModel?.costPer1K.toFixed(2)}/1K tokens.
          </p>
          <p>
            Monthly cost at {requestVolume.toLocaleString()} req/day:{' '}
            <span className={`font-semibold ${monthlyCostRecommended > 10000 ? 'text-red-400' : monthlyCostRecommended > 1000 ? 'text-yellow-400' : 'text-green-400'}`}>
              ${monthlyCostRecommended >= 1000 ? `${(monthlyCostRecommended / 1000).toFixed(1)}K` : monthlyCostRecommended.toFixed(0)}
            </span>
            {' '}(vs ${monthlyCostCheapest >= 1000 ? `${(monthlyCostCheapest / 1000).toFixed(1)}K` : monthlyCostCheapest.toFixed(0)} with cheapest model)
          </p>
          {routingEnabled && (
            <p className="text-green-400">
              With cascade routing enabled, you can reduce costs by {workloadType === 'classification' ? '85' : workloadType === 'code-generation' ? '45' : '60'}% while maintaining quality — cheap models handle easy requests, expensive models handle only the hard ones.
            </p>
          )}
          {requestVolume > 50000 && (
            <p className="text-yellow-400">
              At {requestVolume.toLocaleString()} requests/day, cost optimization is critical. Consider: fine-tuning a smaller model on your data, caching common responses, or implementing confidence-based routing.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
