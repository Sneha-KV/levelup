'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface SystemArchitectureDiagramVizProps {
  conversationType: string
  architectureLayer: string
  showLatency: boolean
  showFailureModes: boolean
}

export function SystemArchitectureDiagramViz({ conversationType, architectureLayer, showLatency, showFailureModes }: SystemArchitectureDiagramVizProps) {
  const [step, setStep] = useState(0)
  const isEscalation = conversationType === 'escalation'

  const layers = architectureLayer === 'full-system'
    ? ['User Input', 'Intent Router', 'RAG / Tools', 'LLM Generate', 'Response']
    : architectureLayer === 'intent-routing'
    ? ['Classify Intent', 'Extract Slots', 'Route to Handler']
    : architectureLayer === 'rag-pipeline'
    ? ['Embed Query', 'Retrieve Docs', 'Rerank', 'Generate']
    : architectureLayer === 'state-management'
    ? ['Load State', 'Validate Slots', 'Execute Action', 'Update State']
    : ['Detect Frustration', 'Check Threshold', 'Handoff to Human']

  useEffect(() => {
    const interval = setInterval(() => setStep((s) => (s + 1) % (layers.length + 1)), 900)
    return () => clearInterval(interval)
  }, [layers.length])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6" style={{ minHeight: 220 }}>
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4 text-center">
          {conversationType.replace(/-/g, ' ')} | Layer: {architectureLayer.replace(/-/g, ' ')}
        </div>

        {/* Architecture flow */}
        <div className="flex flex-col items-center gap-2 max-w-sm mx-auto">
          {layers.map((layer, i) => (
            <div key={layer} className="flex items-center gap-2 w-full">
              <motion.div
                className={`flex-1 rounded-lg border-2 px-3 py-2 text-xs text-center ${
                  step > i ? 'border-green-500/50 bg-green-500/10 text-green-400' :
                  step === i ? 'border-primary/50 bg-primary/10 text-primary' :
                  'border-border bg-card text-muted-foreground'
                }`}
                animate={step === i ? { scale: [1, 1.03, 1] } : {}}
              >
                {layer}
              </motion.div>
              {showLatency && step > i && (
                <span className="text-[10px] text-muted-foreground w-12">{
                  layer.includes('LLM') || layer.includes('Generate') ? '800ms' :
                  layer.includes('Retrieve') || layer.includes('RAG') ? '120ms' : '50ms'
                }</span>
              )}
            </div>
          ))}
        </div>

        {/* Failure points */}
        {showFailureModes && step >= 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center mt-3 gap-2">
            <span className="text-[10px] px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30">
              {conversationType === 'troubleshooting' ? 'Hallucination risk' :
               isEscalation ? 'False negative escalation' : 'Intent misclassification'}
            </span>
          </motion.div>
        )}

        {/* Escalation indicator */}
        {isEscalation && step >= layers.length - 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center mt-2">
            <span className="text-[10px] px-3 py-1 rounded bg-orange-500/20 text-orange-400 border border-orange-500/30">
              Escalating to human agent...
            </span>
          </motion.div>
        )}
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">Support Bot Architecture</h4>
        <p className="text-sm text-muted-foreground">
          {architectureLayer === 'full-system' && 'End-to-end flow: intent classification routes to specialized handlers (FAQ, workflows, troubleshooting), each backed by RAG and tool execution.'}
          {architectureLayer === 'intent-routing' && 'Intent router classifies user message, extracts slots (order ID, issue type), and dispatches to the appropriate workflow handler.'}
          {architectureLayer === 'rag-pipeline' && 'Knowledge retrieval: embed the query, search vector DB for relevant docs, rerank for precision, then generate answer grounded in retrieved context.'}
          {architectureLayer === 'state-management' && 'Multi-turn state tracks slot filling progress, validates inputs, executes actions (refunds, cancellations), and manages conversation flow.'}
          {architectureLayer === 'escalation-logic' && 'Monitors sentiment, repeated failures, and explicit requests to determine when to hand off to a human agent.'}
        </p>
      </div>
    </div>
  )
}
