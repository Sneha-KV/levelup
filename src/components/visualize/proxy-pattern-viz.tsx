'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface ProxyPatternVizProps {
  proxyType: string
  requestCount: number
  cacheHitRate: number
}

interface RequestLog {
  id: number
  result: 'hit' | 'miss' | 'allowed' | 'denied' | 'deferred'
}

export function ProxyPatternViz({ proxyType, requestCount, cacheHitRate }: ProxyPatternVizProps) {
  const [logs, setLogs] = useState<RequestLog[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [initialized, setInitialized] = useState(false)

  useEffect(() => { setLogs([]); setInitialized(false) }, [proxyType, requestCount, cacheHitRate])

  useEffect(() => {
    if (!isRunning) return
    let count = 0
    const iv = setInterval(() => {
      if (count >= requestCount) { setIsRunning(false); clearInterval(iv); return }
      count++

      if (proxyType === 'virtual-lazy') {
        if (!initialized) {
          setLogs((p) => [...p, { id: count, result: 'deferred' }])
          setInitialized(true)
        } else {
          setLogs((p) => [...p, { id: count, result: 'allowed' }])
        }
      } else if (proxyType === 'caching') {
        const isHit = Math.random() * 100 < cacheHitRate
        setLogs((p) => [...p, { id: count, result: isHit ? 'hit' : 'miss' }])
      } else if (proxyType === 'protection') {
        const allowed = Math.random() > 0.3
        setLogs((p) => [...p, { id: count, result: allowed ? 'allowed' : 'denied' }])
      } else {
        setLogs((p) => [...p, { id: count, result: 'allowed' }])
      }
    }, 300)
    return () => clearInterval(iv)
  }, [isRunning, proxyType, requestCount, cacheHitRate, initialized])

  const hits = logs.filter((l) => l.result === 'hit').length
  const misses = logs.filter((l) => l.result === 'miss').length
  const denied = logs.filter((l) => l.result === 'denied').length

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => { setLogs([]); setInitialized(false); setIsRunning(true) }}
          className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all"
        >
          {isRunning ? 'Running...' : 'Send Requests'}
        </button>
        <div className="flex gap-2 text-xs">
          {proxyType === 'caching' && <><span className="text-green-400">Hits: {hits}</span><span className="text-orange-400">Misses: {misses}</span></>}
          {proxyType === 'protection' && <><span className="text-green-400">Allowed: {logs.length - denied}</span><span className="text-red-400">Denied: {denied}</span></>}
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-center gap-6">
          <div className="rounded-lg border p-3 text-center">
            <div className="text-xs font-medium">Client</div>
          </div>
          <div className="text-muted-foreground">{'--->'}</div>
          <motion.div
            className="rounded-lg border-2 border-yellow-500/50 bg-yellow-500/10 p-3 text-center"
            animate={isRunning ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 0.8, repeat: Infinity }}
          >
            <div className="text-xs font-bold text-yellow-400">PROXY</div>
            <div className="text-[9px] text-muted-foreground mt-0.5">{proxyType.replace(/-/g, ' ')}</div>
          </motion.div>
          <div className="text-muted-foreground">{'--->'}</div>
          <div className={`rounded-lg border p-3 text-center ${proxyType === 'virtual-lazy' && !initialized ? 'opacity-30' : ''}`}>
            <div className="text-xs font-medium">Real Subject</div>
            {proxyType === 'virtual-lazy' && !initialized && <div className="text-[9px] text-orange-400">Not created</div>}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1 max-h-[60px] overflow-y-auto">
          {logs.slice(-30).map((log) => (
            <motion.div
              key={log.id}
              className={`h-4 w-4 rounded-sm text-[7px] flex items-center justify-center ${
                log.result === 'hit' ? 'bg-green-500/30' : log.result === 'miss' ? 'bg-orange-500/30' : log.result === 'denied' ? 'bg-red-500/30' : log.result === 'deferred' ? 'bg-purple-500/30' : 'bg-blue-500/30'
              }`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
            >
              {log.result[0].toUpperCase()}
            </motion.div>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Proxy Pattern</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Purpose: </span>
            Provide a surrogate or placeholder that controls access to the real object. Same interface, different behavior.
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Type: </span>
            {proxyType === 'virtual-lazy' && 'Virtual/Lazy proxy: defers expensive object creation until first access. Saves memory for rarely-used heavy objects.'}
            {proxyType === 'caching' && `Caching proxy: stores results of expensive operations. Hit rate: ${hits + misses > 0 ? Math.round((hits / (hits + misses)) * 100) : 0}%.`}
            {proxyType === 'protection' && 'Protection proxy: checks access permissions before forwarding requests. Rejects unauthorized calls.'}
            {proxyType === 'logging' && 'Logging proxy: records all method calls and timing. Useful for debugging and monitoring.'}
          </p>
        </div>
      </div>
    </div>
  )
}
