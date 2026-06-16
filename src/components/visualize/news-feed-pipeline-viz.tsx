'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface NewsFeedPipelineVizProps {
  fanOutStrategy: string
  posterType: string
  rankingEnabled: boolean
}

export function NewsFeedPipelineViz({ fanOutStrategy, posterType, rankingEnabled }: NewsFeedPipelineVizProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [step, setStep] = useState(0)
  const [fanOutCount, setFanOutCount] = useState(0)

  const isCelebrity = posterType === 'celebrity-10M-followers'
  const usePush = fanOutStrategy === 'push-only' || (fanOutStrategy === 'hybrid' && !isCelebrity)

  useEffect(() => {
    setStep(0)
    setFanOutCount(0)
  }, [fanOutStrategy, posterType, rankingEnabled])

  useEffect(() => {
    if (!isRunning) return
    const iv = setInterval(() => {
      setStep((s) => {
        if (s >= 5) { setIsRunning(false); return 5 }
        if (s === 2 && usePush) setFanOutCount((f) => Math.min(isCelebrity ? 1000 : 50, f + 10))
        return s + 1
      })
    }, 800)
    return () => clearInterval(iv)
  }, [isRunning, usePush, isCelebrity])

  const stages = [
    { label: 'Post Created', active: step >= 1 },
    { label: usePush ? 'Fan-out (Push)' : 'Stored (Pull)', active: step >= 2 },
    { label: rankingEnabled ? 'ML Ranking' : 'Chronological', active: step >= 3 },
    { label: 'Feed Cache', active: step >= 4 },
    { label: 'Delivered', active: step >= 5 },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => { setStep(0); setFanOutCount(0); setIsRunning(true) }}
          className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all"
        >
          {isRunning ? 'Running...' : 'Publish Post'}
        </button>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">{isCelebrity ? '10M followers' : '500 followers'}</span>
          {usePush && <span className="rounded-full bg-orange-500/10 px-2 py-1 text-orange-400">Fan-out: {fanOutCount}</span>}
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between">
          {stages.map((stage, i) => (
            <div key={i} className="flex flex-col items-center gap-2 flex-1">
              <motion.div
                className={`h-12 w-12 rounded-lg border-2 flex items-center justify-center text-[10px] font-medium text-center px-1 ${stage.active ? 'border-green-500/60 bg-green-500/10 text-green-400' : 'border-border bg-card text-muted-foreground'}`}
                animate={stage.active ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 0.3 }}
              >
                {stage.label.split(' ')[0]}
              </motion.div>
              <span className="text-[9px] text-muted-foreground text-center">{stage.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 h-2 relative">
          <div className="w-full border-t border-dashed border-muted-foreground/30" />
          <AnimatePresence>
            {isRunning && (
              <motion.div
                className="absolute top-0 h-2 w-2 rounded-full bg-primary -translate-y-1/2"
                initial={{ left: '0%' }}
                animate={{ left: `${(step / 5) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            )}
          </AnimatePresence>
        </div>

        {isCelebrity && fanOutStrategy === 'hybrid' && (
          <div className="mt-3 text-xs text-center text-purple-400">
            Celebrity post: NOT fanned out at write time. Merged into feeds at read time.
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">News Feed Pipeline</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Strategy: </span>
            {fanOutStrategy === 'push-only' && 'Push (fan-out on write): post is written to every follower feed cache immediately. Fast reads but expensive writes for popular users.'}
            {fanOutStrategy === 'pull-only' && 'Pull (fan-out on read): feeds are assembled at read time by querying followed users posts. Cheaper writes but slower reads.'}
            {fanOutStrategy === 'hybrid' && 'Hybrid: push for normal users (<5K followers), pull for celebrities. Best of both worlds.'}
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Ranking: </span>
            {rankingEnabled ? 'ML model scores posts by engagement probability, recency, and relationship strength.' : 'Chronological order - newest first. Simple but lower engagement.'}
          </p>
        </div>
      </div>
    </div>
  )
}
