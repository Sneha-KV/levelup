'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface AiCostVizProps {
  dailyRequests: string
  optimizationStrategy: string
  cacheHitRate: number
}

const VOLUME: Record<string, number> = { '10k': 10000, '100k': 100000, '1m': 1000000, '10m': 10000000 }

function calculateCosts(volume: number, strategy: string, cacheHit: number) {
  const baseCostPer1k = 0.015 // $15/million tokens avg
  const baseCost = (volume / 1000) * baseCostPer1k

  let cacheSavings = 0, routingSavings = 0, compressionSavings = 0
  if (strategy === 'caching-only' || strategy === 'full-stack') cacheSavings = baseCost * (cacheHit / 100)
  if (strategy === 'routing-only' || strategy === 'full-stack') routingSavings = (baseCost - cacheSavings) * 0.45
  if (strategy === 'full-stack') compressionSavings = (baseCost - cacheSavings - routingSavings) * 0.2

  const optimizedCost = baseCost - cacheSavings - routingSavings - compressionSavings
  const savingsPercent = ((baseCost - optimizedCost) / baseCost) * 100
  return { baseCost, optimizedCost, cacheSavings, routingSavings, compressionSavings, savingsPercent }
}

export function AiCostViz({ dailyRequests, optimizationStrategy, cacheHitRate }: AiCostVizProps) {
  const [showBreakdown, setShowBreakdown] = useState(false)
  const volume = VOLUME[dailyRequests] || 100000
  const costs = calculateCosts(volume, optimizationStrategy, cacheHitRate)

  const bars = [
    { label: 'Baseline', value: costs.baseCost, color: 'bg-red-400', percent: 100 },
    { label: 'Optimized', value: costs.optimizedCost, color: 'bg-green-400', percent: (costs.optimizedCost / costs.baseCost) * 100 },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={() => setShowBreakdown(!showBreakdown)} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          {showBreakdown ? 'Hide Breakdown' : 'Show Breakdown'}
        </button>
        <span className={`text-sm font-bold ${costs.savingsPercent > 50 ? 'text-green-400' : 'text-yellow-400'}`}>
          {costs.savingsPercent.toFixed(0)}% savings
        </span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Daily Cost Comparison</div>
        <div className="space-y-3">
          {bars.map((bar) => (
            <div key={bar.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span>{bar.label}</span>
                <span className="font-mono">${bar.value.toFixed(2)}/day</span>
              </div>
              <div className="h-6 rounded-full bg-muted/30 overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${bar.color}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${bar.percent}%` }}
                  transition={{ duration: 0.6 }}
                />
              </div>
            </div>
          ))}
        </div>

        {showBreakdown && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="border-t border-border/30 pt-3 space-y-2">
            <div className="text-xs font-medium text-muted-foreground">Savings Breakdown</div>
            {costs.cacheSavings > 0 && (
              <div className="flex justify-between text-xs"><span className="text-cyan-400">Cache savings ({cacheHitRate}% hit)</span><span>-${costs.cacheSavings.toFixed(2)}</span></div>
            )}
            {costs.routingSavings > 0 && (
              <div className="flex justify-between text-xs"><span className="text-purple-400">Model routing (cheap for simple)</span><span>-${costs.routingSavings.toFixed(2)}</span></div>
            )}
            {costs.compressionSavings > 0 && (
              <div className="flex justify-between text-xs"><span className="text-orange-400">Prompt compression</span><span>-${costs.compressionSavings.toFixed(2)}</span></div>
            )}
          </motion.div>
        )}

        <div className="text-xs text-muted-foreground pt-2 border-t border-border/30">
          Monthly: baseline ${(costs.baseCost * 30).toFixed(0)} vs optimized ${(costs.optimizedCost * 30).toFixed(0)}
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Key insight</h4>
        <p className="text-sm text-foreground/80">
          {optimizationStrategy === 'none' && 'Without optimization, every request goes to the most capable model. At scale, this becomes extremely expensive.'}
          {optimizationStrategy === 'caching-only' && `Semantic caching at ${cacheHitRate}% hit rate eliminates redundant LLM calls. Similar questions get instant cached answers.`}
          {optimizationStrategy === 'routing-only' && 'Model routing sends simple queries to cheap models (Haiku) and only uses expensive models (Opus) for complex tasks. 70-80% of queries are simple.'}
          {optimizationStrategy === 'full-stack' && 'Combining caching + routing + compression yields multiplicative savings. Each layer reduces the load for the next.'}
        </p>
      </div>
    </div>
  )
}
