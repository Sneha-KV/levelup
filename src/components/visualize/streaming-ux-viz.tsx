'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface StreamingUxVizProps {
  renderingMode: string
  ttftMs: number
  tokensPerSecond: number
  showToolCalls: boolean
}

const SAMPLE_TEXT = 'The key to building responsive AI interfaces is streaming tokens to the user as they are generated, rather than waiting for the complete response. This reduces perceived latency significantly.'

export function StreamingUxViz({ renderingMode, ttftMs, tokensPerSecond, showToolCalls }: StreamingUxVizProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [visibleChars, setVisibleChars] = useState(0)
  const [phase, setPhase] = useState<'waiting' | 'streaming' | 'tool' | 'done'>('waiting')
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const handleStart = () => {
    setVisibleChars(0)
    setPhase('waiting')
    setIsPlaying(true)

    setTimeout(() => {
      setPhase('streaming')
      const charsPerTick = (tokensPerSecond * 4) / 20 // ~4 chars per token, 20 ticks/sec
      intervalRef.current = setInterval(() => {
        setVisibleChars((prev) => {
          if (prev >= SAMPLE_TEXT.length) {
            if (intervalRef.current) clearInterval(intervalRef.current)
            if (showToolCalls) { setPhase('tool'); setTimeout(() => setPhase('done'), 1200) }
            else setPhase('done')
            setIsPlaying(false)
            return SAMPLE_TEXT.length
          }
          return prev + Math.ceil(charsPerTick)
        })
      }, 50)
    }, ttftMs)
  }

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current) }, [])

  const displayText = SAMPLE_TEXT.slice(0, visibleChars)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={handleStart} disabled={isPlaying} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          {phase === 'done' ? 'Replay' : isPlaying ? 'Streaming...' : 'Start Stream'}
        </button>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">TTFT: {ttftMs}ms</span>
          <span className="rounded-full bg-purple-500/10 px-2 py-1 text-purple-400">{tokensPerSecond} tok/s</span>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
          {renderingMode.replace(/-/g, ' ')}
        </div>

        <div className="rounded-lg border bg-background/50 p-4 min-h-[100px] relative">
          {phase === 'waiting' && isPlaying && (
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                <motion.div className="h-2 w-2 rounded-full bg-muted-foreground" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} />
                <motion.div className="h-2 w-2 rounded-full bg-muted-foreground" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} />
                <motion.div className="h-2 w-2 rounded-full bg-muted-foreground" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} />
              </div>
              <span className="text-xs text-muted-foreground">Waiting for first token...</span>
            </div>
          )}

          {(phase === 'streaming' || phase === 'tool' || phase === 'done') && (
            <div className="text-sm text-foreground/90">
              {renderingMode === 'no-streaming' && phase !== 'done' ? (
                <span className="text-muted-foreground italic">Loading complete response...</span>
              ) : (
                <>
                  {displayText}
                  {phase === 'streaming' && <motion.span className="inline-block w-0.5 h-4 bg-primary ml-0.5" animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.8 }} />}
                </>
              )}
            </div>
          )}

          {phase === 'tool' && showToolCalls && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 p-2 rounded border border-dashed border-yellow-500/40 bg-yellow-500/5 text-xs text-yellow-400">
              Calling tool: web_search("AI streaming best practices")...
            </motion.div>
          )}
        </div>

        {phase !== 'waiting' && !isPlaying && phase === 'done' && (
          <div className="mt-2 text-xs text-muted-foreground">
            Total time: {ttftMs + Math.round((SAMPLE_TEXT.length / 4) / tokensPerSecond * 1000)}ms | Perceived wait: {renderingMode === 'no-streaming' ? `${ttftMs + Math.round((SAMPLE_TEXT.length / 4) / tokensPerSecond * 1000)}ms (full)` : `${ttftMs}ms (TTFT only)`}
          </div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Streaming UX Strategy</h4>
        <p className="text-sm text-foreground/80">
          {renderingMode === 'no-streaming' && 'Without streaming, users wait for the entire response. Perceived latency equals total generation time, which can be seconds for large responses.'}
          {renderingMode === 'raw-token-stream' && 'Raw token streaming shows text immediately but can feel janky with partial words and formatting jumps.'}
          {renderingMode === 'animated-characters' && 'Character animation adds polish to short responses, creating a typewriter effect that feels intentional.'}
          {renderingMode === 'progressive-markdown' && 'Progressive markdown renders formatting as complete blocks become available, balancing speed with readability.'}
        </p>
      </div>
    </div>
  )
}
