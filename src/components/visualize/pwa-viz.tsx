'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface PwaVizProps {
  cachingStrategy: string
  networkState: string
  cacheState: string
  showLifecycle: boolean
}

export function PwaViz({ cachingStrategy, networkState, cacheState, showLifecycle }: PwaVizProps) {
  const [step, setStep] = useState(0)
  const isOffline = networkState === 'offline'
  const isSlow = networkState === 'online-slow'
  const hasCache = cacheState !== 'empty'

  useEffect(() => {
    const interval = setInterval(() => setStep((s) => (s + 1) % 5), 1100)
    return () => clearInterval(interval)
  }, [])

  const getResponse = () => {
    if (cachingStrategy === 'cache-first') return hasCache ? 'From Cache' : (isOffline ? 'OFFLINE ERROR' : 'From Network')
    if (cachingStrategy === 'network-first') return isOffline ? (hasCache ? 'From Cache (fallback)' : 'OFFLINE ERROR') : 'From Network'
    if (cachingStrategy === 'stale-while-revalidate') return hasCache ? 'From Cache (updating bg)' : (isOffline ? 'OFFLINE ERROR' : 'From Network')
    return isOffline ? 'OFFLINE ERROR' : 'From Network'
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6" style={{ minHeight: 220 }}>
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4 text-center">
          {cachingStrategy.replace(/-/g, ' ')} | Network: {networkState} | Cache: {cacheState}
        </div>

        {/* Request flow diagram */}
        <div className="flex items-center justify-between max-w-sm mx-auto">
          <div className="flex flex-col items-center gap-1">
            <motion.div className="h-12 w-12 rounded-lg border-2 border-blue-500/50 bg-blue-500/10 flex items-center justify-center text-[10px]"
              animate={step === 0 ? { scale: [1, 1.1, 1] } : {}}
            >Browser</motion.div>
          </div>

          <motion.div className="h-0.5 flex-1 mx-2" animate={{ opacity: step >= 1 ? 1 : 0.3 }}>
            <div className="h-full bg-primary/40" />
          </motion.div>

          <div className="flex flex-col items-center gap-1">
            <motion.div className="h-12 w-12 rounded-lg border-2 border-yellow-500/50 bg-yellow-500/10 flex items-center justify-center text-[10px]"
              animate={step >= 1 ? { scale: [1, 1.05, 1] } : {}}
            >SW</motion.div>
          </div>

          <motion.div className="h-0.5 flex-1 mx-2" animate={{ opacity: step >= 2 ? 1 : 0.3 }}>
            <div className="h-full bg-green-400/40" />
          </motion.div>

          <div className="flex flex-col items-center gap-1">
            <motion.div className={`h-12 w-12 rounded-lg border-2 flex items-center justify-center text-[10px] ${
              hasCache ? 'border-green-500/50 bg-green-500/10' : 'border-border bg-muted/20'
            }`}>Cache</motion.div>
          </div>

          <motion.div className="h-0.5 flex-1 mx-2" animate={{ opacity: step >= 3 && !isOffline ? 1 : 0.3 }}>
            <div className={`h-full ${isOffline ? 'bg-red-400/40' : 'bg-purple-400/40'}`} />
          </motion.div>

          <div className="flex flex-col items-center gap-1">
            <motion.div className={`h-12 w-12 rounded-lg border-2 flex items-center justify-center text-[10px] ${
              isOffline ? 'border-red-500/50 bg-red-500/10' : 'border-purple-500/50 bg-purple-500/10'
            }`}>{isOffline ? 'DOWN' : 'Server'}</motion.div>
          </div>
        </div>

        {/* Result */}
        {step >= 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center mt-4">
            <div className={`text-xs px-3 py-1.5 rounded ${
              getResponse().includes('ERROR') ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
            }`}>
              {getResponse()}
              {isSlow && !hasCache && ' (slow)'}
            </div>
          </motion.div>
        )}

        {/* SW Lifecycle */}
        {showLifecycle && (
          <div className="flex justify-center gap-2 mt-3">
            {['Install', 'Activate', 'Fetch'].map((s, i) => (
              <span key={s} className={`text-[10px] px-2 py-0.5 rounded ${
                step >= i ? 'bg-yellow-500/20 text-yellow-400' : 'bg-muted text-muted-foreground'
              }`}>{s}</span>
            ))}
          </div>
        )}
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">{cachingStrategy.replace(/-/g, ' ')}</h4>
        <p className="text-sm text-muted-foreground">
          {cachingStrategy === 'cache-first' && 'Serve from cache if available, fall back to network. Fast loads but may serve stale content.'}
          {cachingStrategy === 'network-first' && 'Try network first, fall back to cache on failure. Fresh content but slower offline fallback.'}
          {cachingStrategy === 'stale-while-revalidate' && 'Serve stale cache immediately, update in background. Best UX: instant load + eventual freshness.'}
          {cachingStrategy === 'network-only' && 'Always fetch from network. No offline support but always fresh.'}
        </p>
      </div>
    </div>
  )
}
