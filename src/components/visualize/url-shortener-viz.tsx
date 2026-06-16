'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface UrlShortenerVizProps {
  encoding: string
  cacheEnabled: boolean
  redirectType: string
}

export function UrlShortenerViz({ encoding, cacheEnabled, redirectType }: UrlShortenerVizProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [step, setStep] = useState(0)
  const [stats, setStats] = useState({ writes: 0, cacheHits: 0, dbReads: 0 })
  const [mode, setMode] = useState<'write' | 'read'>('write')

  useEffect(() => { setStep(0) }, [encoding, cacheEnabled, redirectType])

  useEffect(() => {
    if (!isRunning) return
    const iv = setInterval(() => {
      setStep((s) => {
        if (s >= 4) {
          setIsRunning(false)
          if (mode === 'write') setStats((p) => ({ ...p, writes: p.writes + 1 }))
          else if (cacheEnabled && Math.random() > 0.3) setStats((p) => ({ ...p, cacheHits: p.cacheHits + 1 }))
          else setStats((p) => ({ ...p, dbReads: p.dbReads + 1 }))
          return 4
        }
        return s + 1
      })
    }, 500)
    return () => clearInterval(iv)
  }, [isRunning, mode, cacheEnabled])

  const writeStages = ['Hash/Encode URL', `Generate Key (${encoding.replace(/-/g, ' ')})`, 'Store in DB', 'Return short URL']
  const readStages = ['Receive short URL', cacheEnabled ? 'Check Redis Cache' : 'Query DB', cacheEnabled ? 'Cache Hit/Miss' : 'Fetch long URL', `${redirectType} Redirect`]
  const stages = mode === 'write' ? writeStages : readStages

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => { setMode('write'); setStep(0); setIsRunning(true) }}
            className="rounded-lg px-3 py-2 text-sm font-medium bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-all"
          >
            Create Short URL
          </button>
          <button
            onClick={() => { setMode('read'); setStep(0); setIsRunning(true) }}
            className="rounded-lg px-3 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all"
          >
            Resolve URL
          </button>
        </div>
        <div className="flex gap-2 text-[10px]">
          <span className="text-muted-foreground">Writes: {stats.writes}</span>
          <span className="text-green-400">Cache Hits: {stats.cacheHits}</span>
          <span className="text-orange-400">DB Reads: {stats.dbReads}</span>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="text-xs text-muted-foreground mb-3 font-medium">{mode === 'write' ? 'Write Path' : 'Read Path'}</div>
        <div className="flex items-center justify-between gap-2">
          {stages.map((stage, i) => (
            <motion.div
              key={`${mode}-${i}`}
              className={`flex-1 text-center rounded-lg border p-2 text-[10px] ${step > i ? 'border-green-500/50 bg-green-500/10 text-green-400' : step === i ? 'border-primary/50 bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}
              animate={step === i ? { scale: [1, 1.05, 1] } : {}}
              transition={{ duration: 0.4, repeat: Infinity }}
            >
              {stage}
            </motion.div>
          ))}
        </div>

        <div className="mt-4 flex justify-center">
          <div className="text-xs font-mono bg-muted/30 rounded px-3 py-1.5">
            {mode === 'write' ? 'https://example.com/very-long-url -> short.ly/abc123' : 'short.ly/abc123 -> https://example.com/very-long-url'}
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">URL Shortener</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Encoding: </span>
            {encoding === 'base62-counter' && 'Base62 counter: sequential IDs encoded as [a-zA-Z0-9]. Simple, no collisions, but predictable.'}
            {encoding === 'md5-hash' && 'MD5 hash truncated to 7 chars. Chance of collision requires resolution strategy.'}
            {encoding === 'pre-generated-keys' && 'Pre-generated key pool: keys created offline, assigned at write time. No collision, no computation at request time.'}
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Redirect: </span>
            {redirectType === '301-permanent' ? '301 (permanent): browser caches, fewer server hits but no analytics tracking.' : '302 (temporary): browser always hits server, enabling click analytics.'}
          </p>
        </div>
      </div>
    </div>
  )
}
