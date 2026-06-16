'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface AdapterVizProps {
  adapterType: string
  interfaceComplexity: number
  showTranslation: string
}

export function AdapterViz({ adapterType, interfaceComplexity, showTranslation }: AdapterVizProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [activeMethod, setActiveMethod] = useState(-1)

  const methods = Array.from({ length: interfaceComplexity }, (_, i) => ({
    client: `client.method${i + 1}()`,
    adapter: `adapt${i + 1}()`,
    service: `legacy.oldMethod${i + 1}()`,
  }))

  useEffect(() => {
    if (!isRunning) return
    let idx = 0
    const iv = setInterval(() => {
      setActiveMethod(idx % methods.length)
      idx++
    }, 800)
    return () => clearInterval(iv)
  }, [isRunning, methods.length])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${isRunning ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'}`}
        >
          {isRunning ? 'Stop' : 'Start Calls'}
        </button>
        <span className="text-xs rounded-full bg-indigo-500/10 px-2 py-1 text-indigo-400">{adapterType.replace(/-/g, ' ')}</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between gap-4">
          {/* Client */}
          <div className="flex-1">
            <div className="text-xs font-medium text-blue-400 mb-2 text-center">Client Interface</div>
            <div className="space-y-1">
              {methods.map((m, i) => (
                <motion.div
                  key={i}
                  className={`text-[10px] font-mono rounded border p-1.5 text-center ${activeMethod === i ? 'border-blue-500/60 bg-blue-500/10 text-blue-400' : 'border-border text-muted-foreground'}`}
                  animate={activeMethod === i ? { scale: [1, 1.05, 1] } : {}}
                >
                  {m.client}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Adapter */}
          <div className="flex flex-col items-center gap-1">
            <motion.div
              className="rounded-lg border-2 border-yellow-500/50 bg-yellow-500/10 p-3 text-center"
              animate={activeMethod >= 0 && isRunning ? { borderColor: ['rgba(234,179,8,0.5)', 'rgba(234,179,8,1)', 'rgba(234,179,8,0.5)'] } : {}}
              transition={{ duration: 1, repeat: Infinity }}
            >
              <div className="text-[10px] font-bold text-yellow-400">ADAPTER</div>
              <div className="text-[9px] text-muted-foreground mt-1">Translates</div>
            </motion.div>
            {showTranslation === 'data-transformation' && activeMethod >= 0 && isRunning && (
              <div className="text-[9px] text-yellow-400 font-mono">JSON {'<->'} XML</div>
            )}
          </div>

          {/* Service */}
          <div className="flex-1">
            <div className="text-xs font-medium text-green-400 mb-2 text-center">Legacy Service</div>
            <div className="space-y-1">
              {methods.map((m, i) => (
                <motion.div
                  key={i}
                  className={`text-[10px] font-mono rounded border p-1.5 text-center ${activeMethod === i ? 'border-green-500/60 bg-green-500/10 text-green-400' : 'border-border text-muted-foreground'}`}
                  animate={activeMethod === i ? { scale: [1, 1.05, 1] } : {}}
                  transition={{ delay: 0.2 }}
                >
                  {m.service}
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {adapterType === 'two-way-adapter' && (
          <div className="mt-3 text-center text-[10px] text-purple-400">Bidirectional: calls flow both directions through adapter</div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Adapter Pattern</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Purpose: </span>
            Convert one interface into another that clients expect. Enables incompatible classes to work together without modifying either.
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Key insight: </span>
            {adapterType === 'object-adapter' && 'Object adapter: uses composition (holds reference to adaptee). More flexible, can adapt subclasses.'}
            {adapterType === 'class-adapter' && 'Class adapter: uses inheritance (extends adaptee). Simpler but limited to one adaptee class.'}
            {adapterType === 'two-way-adapter' && 'Two-way adapter: implements both interfaces, allowing either side to call the other.'}
          </p>
        </div>
      </div>
    </div>
  )
}
