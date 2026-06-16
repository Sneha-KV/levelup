'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface BuilderPatternVizProps {
  builderSteps: number
  builderVariant: string
  validationMode: string
}

const STEP_NAMES = ['method', 'url', 'headers', 'body', 'timeout', 'retry', 'auth', 'cache']

export function BuilderPatternViz({ builderSteps, builderVariant, validationMode }: BuilderPatternVizProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isBuilding, setIsBuilding] = useState(false)
  const [built, setBuilt] = useState(false)

  const steps = STEP_NAMES.slice(0, builderSteps)

  useEffect(() => { setCurrentStep(0); setBuilt(false) }, [builderSteps, builderVariant])

  useEffect(() => {
    if (!isBuilding) return
    const iv = setInterval(() => {
      setCurrentStep((s) => {
        if (s >= steps.length) {
          setIsBuilding(false)
          setBuilt(true)
          return steps.length
        }
        return s + 1
      })
    }, 600)
    return () => clearInterval(iv)
  }, [isBuilding, steps.length])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => { setCurrentStep(0); setBuilt(false); setIsBuilding(true) }}
          className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all"
        >
          {isBuilding ? 'Building...' : 'Build Object'}
        </button>
        <span className="text-xs text-muted-foreground">{builderVariant.replace(/-/g, ' ')}</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-start gap-6">
          {/* Builder chain */}
          <div className="flex-1">
            <div className="text-xs font-medium text-muted-foreground mb-2">Builder Chain</div>
            <div className="space-y-1">
              {steps.map((step, i) => (
                <motion.div
                  key={step}
                  className={`text-[10px] font-mono rounded border p-1.5 ${currentStep > i ? 'border-green-500/50 bg-green-500/10 text-green-400' : currentStep === i && isBuilding ? 'border-primary/50 bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}
                  animate={currentStep === i && isBuilding ? { x: [0, 4, 0] } : {}}
                  transition={{ duration: 0.3 }}
                >
                  .set{step.charAt(0).toUpperCase() + step.slice(1)}({step === 'method' ? '"GET"' : step === 'url' ? '"/api"' : '...'})
                </motion.div>
              ))}
              {built && (
                <motion.div
                  className="text-[10px] font-mono rounded border border-primary/60 bg-primary/10 text-primary p-1.5 font-bold"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  .build() {validationMode !== 'none' ? '// validated' : ''}
                </motion.div>
              )}
            </div>
          </div>

          {/* Product */}
          <div className="flex-1">
            <div className="text-xs font-medium text-muted-foreground mb-2">Product (accumulating)</div>
            <div className="rounded-lg border border-border p-3 min-h-[100px]">
              <AnimatePresence>
                {steps.slice(0, currentStep).map((step) => (
                  <motion.div
                    key={step}
                    className="text-[10px] text-foreground/70"
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {step}: <span className="text-green-400">set</span>
                  </motion.div>
                ))}
              </AnimatePresence>
              {built && (
                <motion.div
                  className="mt-2 text-[10px] font-bold text-primary border-t border-border pt-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  Object complete and immutable
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {builderVariant === 'step-builder' && (
          <div className="mt-3 text-[10px] text-purple-400 text-center">Step Builder: each method returns the next step interface (compile-time order enforcement)</div>
        )}
        {builderVariant === 'director-pattern' && (
          <div className="mt-3 text-[10px] text-cyan-400 text-center">Director: encapsulates common build recipes, reuses builder for different configs</div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Builder Pattern</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Purpose: </span>
            Construct complex objects step-by-step. The same construction process can create different representations.
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Validation: </span>
            {validationMode === 'build-time' && 'Validates at build() call - throws if required fields missing.'}
            {validationMode === 'compile-time' && 'Step builder enforces order at compile time - impossible to miss required fields.'}
            {validationMode === 'none' && 'No validation - caller responsible for completeness.'}
          </p>
        </div>
      </div>
    </div>
  )
}
