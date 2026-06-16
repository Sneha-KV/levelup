'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface FailureDiagnosisFlowchartVizProps {
  failureMode: string
  corpusSize: string
  contextLength: number
  showFix: boolean
}

export function FailureDiagnosisFlowchartViz({ failureMode, corpusSize, contextLength, showFix }: FailureDiagnosisFlowchartVizProps) {
  const [step, setStep] = useState(0)

  const diagnoses: Record<string, { symptom: string; cause: string; fix: string }> = {
    'lost-in-the-middle': {
      symptom: 'Correct info retrieved but answer wrong',
      cause: 'LLM ignores context placed in the middle of long prompts',
      fix: 'Place critical chunks first/last, reduce k, or use recursive summarization',
    },
    'irrelevant-retrieval': {
      symptom: 'Hallucinated answer from partial context',
      cause: 'Embedding similarity matched topic but not the specific answer',
      fix: 'Add reranker (cross-encoder), improve chunking, or use HyDE queries',
    },
    'chunk-splitting': {
      symptom: 'Partial/incomplete answers',
      cause: 'Answer spans chunk boundary — split across two chunks',
      fix: 'Use overlapping chunks, semantic chunking, or parent-doc retrieval',
    },
    'context-poisoning': {
      symptom: 'Confidently wrong answers',
      cause: 'Outdated or contradictory docs in retrieval results',
      fix: 'Add freshness scoring, deduplicate corpus, add metadata filters',
    },
    'query-mismatch': {
      symptom: 'Retrieves nothing relevant',
      cause: 'User query vocabulary differs from document vocabulary',
      fix: 'Query expansion, HyDE, or hybrid search (BM25 + semantic)',
    },
    'stale-embeddings': {
      symptom: 'Returns outdated information',
      cause: 'Documents updated but embeddings not re-indexed',
      fix: 'Incremental indexing pipeline, versioned embeddings, TTL on chunks',
    },
  }

  const d = diagnoses[failureMode] || diagnoses['irrelevant-retrieval']

  useEffect(() => {
    const interval = setInterval(() => setStep((s) => (s + 1) % 4), 1200)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6" style={{ minHeight: 200 }}>
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4 text-center">
          Failure: {failureMode.replace(/-/g, ' ')} | Corpus: {corpusSize} | k={contextLength}
        </div>

        {/* Diagnosis flowchart */}
        <div className="flex flex-col items-center gap-3 max-w-sm mx-auto">
          <motion.div
            className={`w-full rounded-lg border-2 px-3 py-2 text-xs text-center ${
              step >= 0 ? 'border-red-500/50 bg-red-500/10 text-red-400' : 'border-border bg-card'
            }`}
            animate={step === 0 ? { scale: [1, 1.03, 1] } : {}}
          >
            Symptom: {d.symptom}
          </motion.div>

          {step >= 1 && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-muted-foreground">↓</motion.span>}

          {step >= 1 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full rounded-lg border-2 border-orange-500/50 bg-orange-500/10 px-3 py-2 text-xs text-center text-orange-400"
            >
              Root Cause: {d.cause}
            </motion.div>
          )}

          {step >= 2 && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-muted-foreground">↓</motion.span>}

          {step >= 2 && showFix && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full rounded-lg border-2 border-green-500/50 bg-green-500/10 px-3 py-2 text-xs text-center text-green-400"
            >
              Fix: {d.fix}
            </motion.div>
          )}
        </div>

        {/* Context length warning */}
        {contextLength > 10 && failureMode === 'lost-in-the-middle' && (
          <div className="flex justify-center mt-3">
            <span className="text-[10px] px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400">
              k={contextLength} increases lost-in-the-middle risk
            </span>
          </div>
        )}
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">RAG Failure: {failureMode.replace(/-/g, ' ')}</h4>
        <p className="text-sm text-muted-foreground">
          {d.cause}. This is more likely with {corpusSize} corpus size and k={contextLength} chunks retrieved.
        </p>
        <p className="text-xs text-muted-foreground">
          Diagnosis approach: check retrieval quality first (are the right docs found?), then check generation quality (is the model using them correctly?).
        </p>
      </div>
    </div>
  )
}
