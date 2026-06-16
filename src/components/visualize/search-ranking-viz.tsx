'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface SearchRankingVizProps {
  retrievalStage: string
  rankingModel: string
  personalization: boolean
  candidatesReranked: number
}

const RESULTS = [
  { title: 'How to build a RAG system', score: 0.95, personal: 0.9 },
  { title: 'Vector databases comparison', score: 0.88, personal: 0.7 },
  { title: 'LLM fine-tuning guide', score: 0.82, personal: 0.95 },
  { title: 'Prompt engineering tips', score: 0.79, personal: 0.85 },
  { title: 'AI deployment patterns', score: 0.74, personal: 0.6 },
]

export function SearchRankingViz({ retrievalStage, rankingModel, personalization, candidatesReranked }: SearchRankingVizProps) {
  const [queried, setQueried] = useState(false)

  const sortedResults = [...RESULTS].sort((a, b) => {
    const scoreA = personalization ? a.score * 0.6 + a.personal * 0.4 : a.score
    const scoreB = personalization ? b.score * 0.6 + b.personal * 0.4 : b.score
    return scoreB - scoreA
  })

  const latency = rankingModel === 'bm25-baseline' ? 15 : rankingModel === 'lambdamart' ? 30 : rankingModel === 'cross-encoder' ? 80 : 200

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={() => setQueried(true)} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          Run Search Query
        </button>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">{retrievalStage}</span>
          <span className="rounded-full bg-purple-500/10 px-2 py-1 text-purple-400">~{latency}ms</span>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Search Pipeline: query → retrieve → rank → serve</div>

        {/* Pipeline stages */}
        <div className="flex items-center gap-2 text-xs">
          {['Query Understanding', `Retrieve (${retrievalStage})`, `Rank (${rankingModel})`, personalization ? 'Personalize' : 'Serve'].map((step, i) => (
            <div key={step} className="flex items-center gap-1">
              <motion.div className={`rounded px-2 py-1 border ${queried ? 'border-primary/40 bg-primary/5' : 'border-border'}`} animate={{ opacity: queried ? 1 : 0.5 }} transition={{ delay: i * 0.15 }}>
                {step}
              </motion.div>
              {i < 3 && <span className="text-muted-foreground/30">→</span>}
            </div>
          ))}
        </div>

        {/* Results */}
        {queried && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2 border-t border-border/30 pt-3">
            <div className="text-xs text-muted-foreground">Top results (from {candidatesReranked} re-ranked)</div>
            {sortedResults.slice(0, 4).map((r, i) => {
              const score = personalization ? r.score * 0.6 + r.personal * 0.4 : r.score
              return (
                <div key={r.title} className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground w-4">#{i + 1}</span>
                  <div className="flex-1 h-5 bg-muted/20 rounded overflow-hidden">
                    <motion.div className="h-full bg-primary/40 rounded" initial={{ width: 0 }} animate={{ width: `${score * 100}%` }} transition={{ delay: i * 0.1 }} />
                  </div>
                  <span className="text-xs truncate max-w-[150px]">{r.title}</span>
                  <span className="text-xs text-muted-foreground">{(score * 100).toFixed(0)}%</span>
                </div>
              )
            })}
          </motion.div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Search & Ranking</h4>
        <p className="text-sm text-foreground/80">
          {rankingModel === 'cross-encoder' && 'Cross-encoders jointly encode query+document for highest relevance accuracy, but are too slow for first-stage retrieval. Used to re-rank the top candidates.'}
          {rankingModel === 'llm-reranker' && 'LLM re-rankers use instruction-following models to score relevance. Highest quality but most expensive — only practical for small candidate sets.'}
          {rankingModel === 'lambdamart' && 'LambdaMART is a gradient-boosted tree model trained on click data. Fast, interpretable, and the industry workhorse for production ranking.'}
          {rankingModel === 'bm25-baseline' && 'BM25 is term-frequency scoring without learned ranking. Fast and simple, but misses semantic relevance.'}
          {personalization && ' Personalization re-weights results based on user history and preferences.'}
        </p>
      </div>
    </div>
  )
}
