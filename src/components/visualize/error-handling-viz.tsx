'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface ErrorHandlingVizProps {
  errorType: string
  boundaryPlacement: string
  recoveryStrategy: string
  showPropagation: boolean
}

export function ErrorHandlingViz({ errorType, boundaryPlacement, recoveryStrategy, showPropagation }: ErrorHandlingVizProps) {
  const [step, setStep] = useState(0)
  const noBoundary = boundaryPlacement === 'none'
  const blastRadius = noBoundary ? 'full' : boundaryPlacement === 'page-level' ? 'page' : boundaryPlacement === 'section-level' ? 'section' : 'component'

  useEffect(() => {
    const interval = setInterval(() => setStep((s) => (s + 1) % 5), 1000)
    return () => clearInterval(interval)
  }, [])

  const tree = [
    { id: 'app', label: 'App', depth: 0 },
    { id: 'page', label: 'Page', depth: 1 },
    { id: 'section', label: 'Section', depth: 2 },
    { id: 'widget', label: 'Widget', depth: 3 },
  ]

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6" style={{ minHeight: 200 }}>
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4 text-center">
          {errorType.replace(/-/g, ' ')} | Boundary: {boundaryPlacement} | Recovery: {recoveryStrategy}
        </div>

        {/* Component tree */}
        <div className="flex flex-col items-center gap-2 max-w-xs mx-auto">
          {tree.map((node, i) => {
            const isErrorSource = i === 3
            const isCrashed = step >= 2 && (noBoundary || (blastRadius === 'page' && i >= 1) || (blastRadius === 'section' && i >= 2) || (blastRadius === 'component' && i >= 3))
            const isBoundary = boundaryPlacement !== 'none' && (
              (boundaryPlacement === 'page-level' && i === 1) ||
              (boundaryPlacement === 'section-level' && i === 2) ||
              (boundaryPlacement === 'component-level' && i === 3)
            )
            const isCaught = isBoundary && step >= 2
            const showRecovery = isCaught && step >= 3 && recoveryStrategy !== 'none'

            return (
              <motion.div
                key={node.id}
                className={`w-full rounded-lg border-2 px-3 py-2 text-xs font-mono text-center ${
                  isErrorSource && step >= 1 ? 'border-red-500/60 bg-red-500/10' :
                  isCaught ? 'border-orange-500/50 bg-orange-500/10' :
                  isCrashed && !isBoundary ? (noBoundary ? 'border-red-500/30 bg-red-500/5' : '') :
                  'border-border bg-card'
                }`}
                style={{ marginLeft: node.depth * 16 }}
                animate={isErrorSource && step === 1 ? { x: [-2, 2, -2, 0] } : {}}
                transition={{ duration: 0.3 }}
              >
                {node.label}
                {isBoundary && <span className="ml-1 text-orange-400">[Boundary]</span>}
                {isErrorSource && step >= 1 && <span className="ml-1 text-red-400">ERROR</span>}
                {showRecovery && <span className="ml-1 text-green-400">{recoveryStrategy === 'auto-retry' ? 'Retrying...' : 'Fallback'}</span>}
                {noBoundary && step >= 2 && i === 0 && <span className="ml-1 text-red-400">WHITE SCREEN</span>}
              </motion.div>
            )
          })}
        </div>

        {showPropagation && step >= 1 && (
          <div className="flex justify-center mt-3">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] text-muted-foreground">
              Error propagates {noBoundary ? 'to root (unmounts entire app)' : `up to ${blastRadius}-level boundary`}
            </motion.div>
          </div>
        )}
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">Error Boundaries: {boundaryPlacement}</h4>
        <p className="text-sm text-muted-foreground">
          {noBoundary && 'Without boundaries, any render error crashes the entire React tree. Users see a white screen.'}
          {boundaryPlacement === 'page-level' && 'Page-level boundaries contain errors to the current page. Other routes remain functional.'}
          {boundaryPlacement === 'section-level' && 'Section-level boundaries isolate errors to a widget group. Most of the page remains interactive.'}
          {boundaryPlacement === 'component-level' && 'Component-level boundaries provide maximum isolation. Only the failing widget shows a fallback.'}
        </p>
        <p className="text-xs text-muted-foreground">Recovery: {
          recoveryStrategy === 'auto-retry' ? 'Automatic retry with exponential backoff' :
          recoveryStrategy === 'user-retry' ? 'Show retry button for user-initiated recovery' :
          recoveryStrategy === 'fallback-content' ? 'Display static fallback content' : 'No recovery (error stays)'
        }</p>
      </div>
    </div>
  )
}
