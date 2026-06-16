'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface VideoPipelineVizProps {
  pipelineStage: string
  videoQuality: string
  cdnHit: boolean
}

export function VideoPipelineViz({ pipelineStage, videoQuality, cdnHit }: VideoPipelineVizProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => { setProgress(0) }, [pipelineStage, videoQuality, cdnHit])

  useEffect(() => {
    if (!isRunning) return
    const iv = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) { setIsRunning(false); return 100 }
        return p + 5
      })
    }, 200)
    return () => clearInterval(iv)
  }, [isRunning])

  const qualityLevels = ['240p', '480p', '720p', '1080p', '4K']
  const currentQuality = videoQuality === 'low-1mbps' ? 1 : videoQuality === 'medium-5mbps' ? 3 : 4

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => { setProgress(0); setIsRunning(true) }}
          className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all"
        >
          {isRunning ? 'Running...' : 'Start Pipeline'}
        </button>
        <span className="text-xs text-muted-foreground capitalize">{pipelineStage.replace(/-/g, ' ')}</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        {pipelineStage === 'transcoding' && (
          <div className="space-y-3">
            <div className="text-xs font-medium text-muted-foreground">Transcoding DAG - Parallel Workers</div>
            <div className="grid grid-cols-5 gap-2">
              {qualityLevels.map((q, i) => (
                <motion.div
                  key={q}
                  className={`rounded border p-2 text-center text-[10px] ${progress > i * 20 ? 'border-green-500/50 bg-green-500/10 text-green-400' : 'border-border text-muted-foreground'}`}
                  animate={progress > i * 20 && progress < (i + 1) * 20 ? { scale: [1, 1.05, 1] } : {}}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  <div className="font-medium">{q}</div>
                  <div className="mt-1">{progress > (i + 1) * 20 ? 'Done' : progress > i * 20 ? `${Math.min(100, (progress - i * 20) * 5)}%` : 'Queued'}</div>
                </motion.div>
              ))}
            </div>
            <div className="h-2 bg-muted/30 rounded-full overflow-hidden">
              <motion.div className="h-full bg-primary rounded-full" animate={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        {pipelineStage === 'playback' && (
          <div className="space-y-3">
            <div className="text-xs font-medium text-muted-foreground">Adaptive Bitrate Streaming (ABR)</div>
            <div className="flex items-end gap-1 h-20">
              {qualityLevels.map((q, i) => (
                <motion.div
                  key={q}
                  className={`flex-1 rounded-t ${i <= currentQuality ? 'bg-primary/50' : 'bg-muted/20'} relative`}
                  animate={{ height: `${(i + 1) * 20}%` }}
                >
                  {i === currentQuality && (
                    <motion.div
                      className="absolute -top-4 left-1/2 -translate-x-1/2 text-[8px] text-primary font-bold"
                      animate={{ opacity: [1, 0.5, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      Active
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
            <div className="flex justify-between text-[9px] text-muted-foreground">
              {qualityLevels.map((q) => <span key={q}>{q}</span>)}
            </div>
            <div className="text-xs text-center text-muted-foreground">
              Bandwidth: {videoQuality.replace(/-/g, ' ')} | Playing: {qualityLevels[currentQuality]}
            </div>
          </div>
        )}

        {pipelineStage === 'cdn-delivery' && (
          <div className="space-y-3">
            <div className="flex items-center justify-center gap-4">
              <div className="rounded-lg border p-3 text-center text-xs">
                <div className="font-medium">Edge PoP</div>
                <div className={`mt-1 ${cdnHit ? 'text-green-400' : 'text-orange-400'}`}>{cdnHit ? 'Cache HIT' : 'Cache MISS'}</div>
              </div>
              <div className="text-muted-foreground">{'--->'}</div>
              {!cdnHit && <>
                <div className="rounded-lg border p-3 text-center text-xs">
                  <div className="font-medium">Origin</div>
                  <div className="mt-1 text-blue-400">Fetch</div>
                </div>
                <div className="text-muted-foreground">{'--->'}</div>
              </>}
              <div className="rounded-lg border p-3 text-center text-xs">
                <div className="font-medium">Viewer</div>
                <div className="mt-1 text-green-400">{cdnHit ? '<2ms' : '~80ms'}</div>
              </div>
            </div>
          </div>
        )}

        {pipelineStage === 'upload' && (
          <div className="space-y-3">
            <div className="text-xs font-medium text-muted-foreground">Resumable Upload (chunked)</div>
            <div className="h-3 bg-muted/30 rounded-full overflow-hidden">
              <motion.div className="h-full bg-blue-500 rounded-full" animate={{ width: `${progress}%` }} />
            </div>
            <div className="text-xs text-center text-muted-foreground">{progress}% uploaded | Resumable on failure</div>
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Video Streaming Pipeline</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Pipeline: </span>
            Upload (resumable chunks) then Transcode (parallel per quality level) then CDN distribution then Adaptive playback.
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">ABR: </span>
            Player monitors buffer and throughput. Switches quality to match bandwidth without interrupting playback.
          </p>
        </div>
      </div>
    </div>
  )
}
