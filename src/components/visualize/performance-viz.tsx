'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface PerformanceVizProps {
  optimization: string
  network: string
  device: string
}

interface WaterfallItem {
  label: string
  category: 'network' | 'parse' | 'render' | 'js' | 'image' | 'font'
  startMs: number
  durationMs: number
  color: string
  blocking?: boolean
}

interface VitalMarker {
  label: string
  timeMs: number
  target: number
  color: string
}

function getWaterfallData(optimization: string, network: string, device: string) {
  const netFactor = network === 'slow-3g' ? 4.0 : network === 'fast-3g' ? 2.0 : network === '4g' ? 1.0 : 0.5
  const deviceFactor = device === 'low-end-mobile' ? 2.5 : device === 'mid-range-mobile' ? 1.5 : 1.0

  const base = {
    dns: 30 * netFactor,
    tcp: 50 * netFactor,
    tls: 40 * netFactor,
    htmlDownload: 80 * netFactor,
    cssDownload: 120 * netFactor,
    jsDownload: 350 * netFactor,
    jsExec: 400 * deviceFactor,
    imgDownload: 250 * netFactor,
    fontDownload: 80 * netFactor,
    parse: 50 * deviceFactor,
  }

  let items: WaterfallItem[] = []
  let vitals: VitalMarker[] = []

  switch (optimization) {
    case 'none': {
      let t = 0
      items = [
        { label: 'DNS Lookup', category: 'network', startMs: t, durationMs: base.dns, color: 'bg-slate-400' },
        { label: 'TCP + TLS', category: 'network', startMs: (t += base.dns), durationMs: base.tcp + base.tls, color: 'bg-slate-500' },
        { label: 'HTML Document', category: 'network', startMs: (t += base.tcp + base.tls), durationMs: base.htmlDownload, color: 'bg-blue-400' },
        { label: 'CSS (render blocking)', category: 'parse', startMs: (t += base.htmlDownload), durationMs: base.cssDownload, color: 'bg-purple-500', blocking: true },
        { label: 'JS Bundle (render blocking)', category: 'js', startMs: (t += base.cssDownload), durationMs: base.jsDownload, color: 'bg-yellow-500', blocking: true },
        { label: 'JS Parse + Execute', category: 'js', startMs: (t += base.jsDownload), durationMs: base.jsExec, color: 'bg-orange-500' },
        { label: 'Hero Image (2MB)', category: 'image', startMs: t - base.jsExec * 0.5, durationMs: base.imgDownload * 2, color: 'bg-green-500' },
        { label: 'Web Font', category: 'font', startMs: t - base.jsExec * 0.8, durationMs: base.fontDownload * 1.5, color: 'bg-pink-400' },
        { label: 'Below-fold Images (6)', category: 'image', startMs: t, durationMs: base.imgDownload * 3, color: 'bg-green-400' },
        { label: 'Third-party Scripts', category: 'js', startMs: t, durationMs: base.jsExec * 0.6, color: 'bg-red-400' },
      ]
      const fcpTime = base.dns + base.tcp + base.tls + base.htmlDownload + base.cssDownload + base.jsDownload + base.jsExec * 0.3
      const lcpTime = fcpTime + base.imgDownload * 2
      const ttiTime = t + base.jsExec * 0.6
      vitals = [
        { label: 'FCP', timeMs: fcpTime, target: 1800, color: 'text-green-400' },
        { label: 'LCP', timeMs: lcpTime, target: 2500, color: 'text-orange-400' },
        { label: 'TTI', timeMs: ttiTime, target: 3800, color: 'text-blue-400' },
      ]
      break
    }
    case 'code-splitting': {
      let t = 0
      const splitJsDownload = base.jsDownload * 0.35
      items = [
        { label: 'DNS Lookup', category: 'network', startMs: t, durationMs: base.dns, color: 'bg-slate-400' },
        { label: 'TCP + TLS', category: 'network', startMs: (t += base.dns), durationMs: base.tcp + base.tls, color: 'bg-slate-500' },
        { label: 'HTML Document', category: 'network', startMs: (t += base.tcp + base.tls), durationMs: base.htmlDownload, color: 'bg-blue-400' },
        { label: 'CSS (render blocking)', category: 'parse', startMs: (t += base.htmlDownload), durationMs: base.cssDownload, color: 'bg-purple-500', blocking: true },
        { label: 'JS Route Chunk (40% smaller)', category: 'js', startMs: (t += base.cssDownload), durationMs: splitJsDownload, color: 'bg-yellow-400' },
        { label: 'JS Parse + Execute', category: 'js', startMs: (t += splitJsDownload), durationMs: base.jsExec * 0.5, color: 'bg-orange-400' },
        { label: 'Hero Image', category: 'image', startMs: t - base.jsExec * 0.3, durationMs: base.imgDownload * 2, color: 'bg-green-500' },
        { label: 'Web Font', category: 'font', startMs: t - base.jsExec * 0.4, durationMs: base.fontDownload, color: 'bg-pink-400' },
        { label: 'Deferred Chunks (on interact)', category: 'js', startMs: t + base.jsExec * 0.3, durationMs: base.jsDownload * 0.4, color: 'bg-yellow-300' },
      ]
      const fcpTime = base.dns + base.tcp + base.tls + base.htmlDownload + base.cssDownload + splitJsDownload + base.jsExec * 0.2
      const lcpTime = fcpTime + base.imgDownload * 1.5
      vitals = [
        { label: 'FCP', timeMs: fcpTime, target: 1800, color: 'text-green-400' },
        { label: 'LCP', timeMs: lcpTime, target: 2500, color: 'text-orange-400' },
        { label: 'TTI', timeMs: t + base.jsExec * 0.5, target: 3800, color: 'text-blue-400' },
      ]
      break
    }
    case 'lazy-loading': {
      let t = 0
      items = [
        { label: 'DNS Lookup', category: 'network', startMs: t, durationMs: base.dns, color: 'bg-slate-400' },
        { label: 'TCP + TLS', category: 'network', startMs: (t += base.dns), durationMs: base.tcp + base.tls, color: 'bg-slate-500' },
        { label: 'HTML Document', category: 'network', startMs: (t += base.tcp + base.tls), durationMs: base.htmlDownload, color: 'bg-blue-400' },
        { label: 'CSS (render blocking)', category: 'parse', startMs: (t += base.htmlDownload), durationMs: base.cssDownload, color: 'bg-purple-500', blocking: true },
        { label: 'JS Bundle', category: 'js', startMs: (t += base.cssDownload), durationMs: base.jsDownload, color: 'bg-yellow-500', blocking: true },
        { label: 'JS Parse + Execute', category: 'js', startMs: (t += base.jsDownload), durationMs: base.jsExec, color: 'bg-orange-500' },
        { label: 'Hero Image (preloaded, optimized)', category: 'image', startMs: base.dns + base.tcp + base.tls + base.htmlDownload * 0.5, durationMs: base.imgDownload * 0.6, color: 'bg-green-500' },
        { label: 'Web Font (preloaded)', category: 'font', startMs: base.dns + base.tcp + base.tls + base.htmlDownload * 0.5, durationMs: base.fontDownload * 0.7, color: 'bg-pink-400' },
        { label: 'Below-fold (lazy, on scroll)', category: 'image', startMs: t + 500, durationMs: base.imgDownload, color: 'bg-green-300' },
      ]
      const fcpTime = base.dns + base.tcp + base.tls + base.htmlDownload + base.cssDownload + base.jsDownload + base.jsExec * 0.3
      const lcpTime = base.dns + base.tcp + base.tls + base.htmlDownload * 0.5 + base.imgDownload * 0.6
      vitals = [
        { label: 'FCP', timeMs: fcpTime, target: 1800, color: 'text-green-400' },
        { label: 'LCP', timeMs: lcpTime, target: 2500, color: 'text-orange-400' },
        { label: 'TTI', timeMs: t + base.jsExec, target: 3800, color: 'text-blue-400' },
      ]
      break
    }
    case 'critical-css': {
      let t = 0
      items = [
        { label: 'DNS Lookup', category: 'network', startMs: t, durationMs: base.dns, color: 'bg-slate-400' },
        { label: 'TCP + TLS', category: 'network', startMs: (t += base.dns), durationMs: base.tcp + base.tls, color: 'bg-slate-500' },
        { label: 'HTML + Inlined Critical CSS', category: 'network', startMs: (t += base.tcp + base.tls), durationMs: base.htmlDownload * 1.2, color: 'bg-blue-400' },
        { label: 'First Paint (critical CSS ready)', category: 'render', startMs: (t += base.htmlDownload * 1.2), durationMs: base.parse * 0.5, color: 'bg-emerald-400' },
        { label: 'Full CSS (async, non-blocking)', category: 'parse', startMs: t, durationMs: base.cssDownload * 0.8, color: 'bg-purple-300' },
        { label: 'JS (async, deferred)', category: 'js', startMs: t, durationMs: base.jsDownload, color: 'bg-yellow-400' },
        { label: 'JS Execute', category: 'js', startMs: t + base.jsDownload, durationMs: base.jsExec * 0.8, color: 'bg-orange-400' },
        { label: 'Hero Image', category: 'image', startMs: t, durationMs: base.imgDownload * 1.5, color: 'bg-green-500' },
      ]
      const fcpTime = base.dns + base.tcp + base.tls + base.htmlDownload * 1.2 + base.parse * 0.3
      vitals = [
        { label: 'FCP', timeMs: fcpTime, target: 1800, color: 'text-green-400' },
        { label: 'LCP', timeMs: t + base.imgDownload * 1.5, target: 2500, color: 'text-orange-400' },
        { label: 'TTI', timeMs: t + base.jsDownload + base.jsExec * 0.8, target: 3800, color: 'text-blue-400' },
      ]
      break
    }
    case 'all-optimizations': {
      let t = 0
      const splitJs = base.jsDownload * 0.3
      items = [
        { label: 'DNS (preconnected)', category: 'network', startMs: t, durationMs: base.dns * 0.3, color: 'bg-slate-400' },
        { label: 'TCP + TLS (reused)', category: 'network', startMs: (t += base.dns * 0.3), durationMs: (base.tcp + base.tls) * 0.5, color: 'bg-slate-500' },
        { label: 'HTML + Critical CSS', category: 'network', startMs: (t += (base.tcp + base.tls) * 0.5), durationMs: base.htmlDownload * 1.1, color: 'bg-blue-400' },
        { label: 'First Paint', category: 'render', startMs: (t += base.htmlDownload * 1.1), durationMs: base.parse * 0.3, color: 'bg-emerald-400' },
        { label: 'JS Route Chunk (async)', category: 'js', startMs: t, durationMs: splitJs, color: 'bg-yellow-400' },
        { label: 'Hero Image (preloaded, WebP)', category: 'image', startMs: t - base.htmlDownload * 0.5, durationMs: base.imgDownload * 0.4, color: 'bg-green-500' },
        { label: 'Font (preloaded, swap)', category: 'font', startMs: t - base.htmlDownload * 0.5, durationMs: base.fontDownload * 0.5, color: 'bg-pink-400' },
        { label: 'JS Execute (minimal)', category: 'js', startMs: t + splitJs, durationMs: base.jsExec * 0.3, color: 'bg-orange-300' },
        { label: 'Full CSS (async)', category: 'parse', startMs: t + splitJs * 0.5, durationMs: base.cssDownload * 0.5, color: 'bg-purple-300' },
        { label: 'Deferred Chunks (idle)', category: 'js', startMs: t + splitJs + base.jsExec * 0.3 + 200, durationMs: base.jsDownload * 0.4, color: 'bg-yellow-200' },
      ]
      const fcpTime = t + base.parse * 0.2
      const lcpTime = Math.max(fcpTime, t - base.htmlDownload * 0.5 + base.imgDownload * 0.4)
      vitals = [
        { label: 'FCP', timeMs: fcpTime, target: 1800, color: 'text-green-400' },
        { label: 'LCP', timeMs: lcpTime, target: 2500, color: 'text-green-400' },
        { label: 'TTI', timeMs: t + splitJs + base.jsExec * 0.3, target: 3800, color: 'text-green-400' },
      ]
      break
    }
  }

  return { items, vitals }
}

export function PerformanceViz({ optimization, network, device }: PerformanceVizProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const animRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const { items, vitals } = getWaterfallData(optimization, network, device)
  const totalDuration = Math.max(...items.map((item) => item.startMs + item.durationMs), ...vitals.map((v) => v.timeMs)) + 100

  useEffect(() => {
    setProgress(0)
    setIsPlaying(false)
  }, [optimization, network, device])

  useEffect(() => {
    if (!isPlaying) {
      if (animRef.current) clearInterval(animRef.current)
      return
    }

    animRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setIsPlaying(false)
          return 100
        }
        return prev + 0.6
      })
    }, 30)

    return () => { if (animRef.current) clearInterval(animRef.current) }
  }, [isPlaying])

  const currentTimeMs = (progress / 100) * totalDuration

  const handlePlay = () => {
    if (progress >= 100) setProgress(0)
    setIsPlaying(true)
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <button
          onClick={handlePlay}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            isPlaying
              ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
          }`}
        >
          {isPlaying ? 'Loading...' : progress >= 100 ? 'Replay' : 'Simulate Page Load'}
        </button>
        <div className="flex gap-2 text-xs flex-wrap">
          {vitals.map((vital) => {
            const status = vital.timeMs <= vital.target ? 'good' : vital.timeMs <= vital.target * 1.5 ? 'needs-improvement' : 'poor'
            return (
              <span
                key={vital.label}
                className={`rounded-full px-2 py-1 ${
                  status === 'good' ? 'bg-green-500/10 text-green-400' :
                  status === 'needs-improvement' ? 'bg-yellow-500/10 text-yellow-400' :
                  'bg-red-500/10 text-red-400'
                }`}
              >
                {vital.label}: {Math.round(vital.timeMs)}ms
              </span>
            )
          })}
        </div>
      </div>

      {/* Waterfall Visualization */}
      <div className="rounded-xl border bg-card/50 p-6 space-y-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Resource Waterfall — {optimization === 'none' ? 'No Optimization' : optimization.replace(/-/g, ' ')}
          </span>
          <span className="text-xs text-muted-foreground">
            {network} | {device.replace(/-/g, ' ')}
          </span>
        </div>

        {/* Time axis */}
        <div className="relative h-4 ml-40">
          {[0, 25, 50, 75, 100].map((pct) => (
            <span
              key={pct}
              className="absolute text-[9px] text-muted-foreground/60 -translate-x-1/2"
              style={{ left: `${pct}%` }}
            >
              {Math.round((pct / 100) * totalDuration)}ms
            </span>
          ))}
        </div>

        {/* Waterfall bars */}
        <div className="space-y-1.5">
          {items.map((item, i) => {
            const leftPercent = (item.startMs / totalDuration) * 100
            const widthPercent = (item.durationMs / totalDuration) * 100
            const isActive = currentTimeMs >= item.startMs && currentTimeMs < item.startMs + item.durationMs
            const isCompleted = currentTimeMs >= item.startMs + item.durationMs

            return (
              <div key={i} className="flex items-center gap-2 h-6">
                <div className="w-40 text-[10px] text-muted-foreground truncate text-right pr-2 flex items-center justify-end gap-1">
                  {item.blocking && (
                    <span className="text-[8px] bg-red-500/20 text-red-400 px-1 rounded">blocking</span>
                  )}
                  {item.label}
                </div>
                <div className="flex-1 relative h-4">
                  <motion.div
                    className={`absolute h-full rounded-sm ${item.color} ${
                      isActive ? 'opacity-100 ring-1 ring-white/20' : isCompleted ? 'opacity-60' : 'opacity-20'
                    }`}
                    style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
                    initial={false}
                    animate={{
                      opacity: isCompleted ? 0.6 : isActive ? 1 : 0.2,
                    }}
                    transition={{ duration: 0.2 }}
                  />
                  {isActive && (
                    <motion.div
                      className={`absolute h-full rounded-sm ${item.color}`}
                      style={{ left: `${leftPercent}%` }}
                      animate={{
                        width: `${Math.min(widthPercent, ((currentTimeMs - item.startMs) / item.durationMs) * widthPercent)}%`,
                      }}
                      transition={{ duration: 0.05 }}
                    />
                  )}
                  {isCompleted && (
                    <span
                      className="absolute text-[8px] text-muted-foreground/80 top-0.5"
                      style={{ left: `${leftPercent + widthPercent + 0.5}%` }}
                    >
                      {Math.round(item.durationMs)}ms
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Vital markers */}
        <div className="relative h-10 ml-40 mt-3 border-t border-border pt-2">
          {vitals.map((vital, i) => {
            const leftPercent = (vital.timeMs / totalDuration) * 100
            const isReached = currentTimeMs >= vital.timeMs
            const status = vital.timeMs <= vital.target ? 'good' : vital.timeMs <= vital.target * 1.5 ? 'needs-improvement' : 'poor'

            return (
              <motion.div
                key={i}
                className="absolute flex flex-col items-center"
                style={{ left: `${leftPercent}%` }}
                animate={{ opacity: isReached ? 1 : 0.3 }}
              >
                <div className={`h-5 w-0.5 rounded ${
                  status === 'good' ? 'bg-green-400' : status === 'needs-improvement' ? 'bg-yellow-400' : 'bg-red-400'
                }`} />
                <span className={`text-[9px] font-bold mt-0.5 whitespace-nowrap ${vital.color}`}>
                  {vital.label}
                </span>
              </motion.div>
            )
          })}
          {/* Progress line */}
          <motion.div
            className="absolute top-0 h-5 w-0.5 bg-primary rounded-full"
            style={{ left: `${progress}%` }}
          />
        </div>

        {/* Core Web Vitals Score Cards */}
        {progress >= 100 && (
          <motion.div
            className="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-border"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {vitals.map((vital) => {
              const status = vital.timeMs <= vital.target ? 'good' : vital.timeMs <= vital.target * 1.5 ? 'needs-improvement' : 'poor'
              return (
                <div
                  key={vital.label}
                  className={`rounded-lg border p-3 text-center ${
                    status === 'good' ? 'border-green-500/30 bg-green-500/5' :
                    status === 'needs-improvement' ? 'border-yellow-500/30 bg-yellow-500/5' :
                    'border-red-500/30 bg-red-500/5'
                  }`}
                >
                  <div className="text-xs text-muted-foreground">{vital.label}</div>
                  <div className={`text-lg font-bold mt-1 ${
                    status === 'good' ? 'text-green-400' :
                    status === 'needs-improvement' ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {Math.round(vital.timeMs)}ms
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    target: &lt;{vital.target}ms
                  </div>
                  <div className={`text-[10px] font-medium mt-1 ${
                    status === 'good' ? 'text-green-400' :
                    status === 'needs-improvement' ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {status === 'good' ? 'GOOD' : status === 'needs-improvement' ? 'NEEDS IMPROVEMENT' : 'POOR'}
                  </div>
                </div>
              )
            })}
          </motion.div>
        )}
      </div>

      {/* Explanation Panel */}
      <PerformanceExplanation
        optimization={optimization}
        network={network}
        device={device}
        vitals={vitals}
        totalDuration={totalDuration}
        isPlaying={isPlaying}
        progress={progress}
      />
    </div>
  )
}

function PerformanceExplanation({
  optimization,
  network,
  device,
  vitals,
  totalDuration,
  isPlaying,
  progress,
}: {
  optimization: string
  network: string
  device: string
  vitals: VitalMarker[]
  totalDuration: number
  isPlaying: boolean
  progress: number
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    none: {
      title: 'No Optimization (Baseline)',
      how: 'All resources load in their default order. CSS and JS in <head> are render-blocking — the browser cannot paint until they fully download and parse. Images load at full size regardless of viewport. Third-party scripts execute synchronously on the main thread.',
      observation: 'Notice the long chain of blocking resources: HTML → CSS (blocks render) → JS (blocks parse) → Execute → Paint. The user sees nothing until this entire chain completes. Images and fonts further delay LCP. Below-fold images waste bandwidth loading eagerly.',
      tradeoff: 'This is the "zero effort" baseline. Simple to reason about (everything loads in order), but catastrophic for performance. Every resource on the critical path adds directly to time-to-first-paint.',
      realWorld: 'Unfortunately, many production sites ship like this. Google found that the median mobile page takes 15.3 seconds to become fully interactive. Most of that is render-blocking resources and unoptimized images.',
    },
    'code-splitting': {
      title: 'Code Splitting',
      how: 'The JavaScript bundle is split into route-specific chunks. Only the code needed for the current page downloads initially. Other routes and heavy components load on demand (React.lazy, dynamic import). Shared vendor code is split into a separate cacheable chunk.',
      observation: 'The initial JS chunk is 60% smaller — dramatically reducing download AND parse/execute time. The "Deferred Chunks" bar shows code that loads later (on navigation or interaction). Main-thread blocking time drops proportionally to bundle reduction.',
      tradeoff: 'Fastest impact-to-effort ratio of any optimization. Reduces JS blocking time proportionally. But: route transitions may briefly stall while the next chunk loads (mitigate with prefetch on hover). Over-splitting creates too many HTTP requests.',
      realWorld: 'Next.js does this automatically per page. Webpack/Vite support dynamic import(). A typical app sees 40-60% reduction in initial JS. Companies like Airbnb and Twitter report 50%+ TTI improvements from code splitting alone.',
    },
    'lazy-loading': {
      title: 'Lazy Loading + Resource Hints',
      how: 'Critical resources (hero image, font) are preloaded early using <link rel="preload">. Below-fold images use loading="lazy" or Intersection Observer to defer until near-viewport. The hero image uses fetchpriority="high" and modern formats (WebP/AVIF).',
      observation: 'The hero image and font start loading much earlier (preloaded alongside HTML). Below-fold images do not load until needed (saving bandwidth). LCP improves dramatically because the LCP element (hero image) is prioritized and optimized.',
      tradeoff: 'LCP improves significantly (preloaded + optimized hero). Bandwidth saved from lazy-loaded below-fold content. But: lazy-loaded content may flash when scrolled into view (mitigate with rootMargin buffer). Requires identifying the LCP element correctly.',
      realWorld: 'YouTube lazy-loads recommendation thumbnails saving 500KB+ on initial load. Pinterest preloads hero pin images and saw LCP drop from 4.7s to 2.6s. Modern image CDNs (Cloudinary, imgix) auto-serve WebP/AVIF.',
    },
    'critical-css': {
      title: 'Critical CSS + Async Loading',
      how: 'Above-the-fold CSS is inlined in the HTML <head> (eliminates render-blocking CSS request). Full CSS loads asynchronously (non-blocking). JS is deferred (download in parallel, execute after HTML parse). The browser can paint immediately after the inlined critical CSS is parsed.',
      observation: 'FCP happens dramatically earlier — the browser paints as soon as HTML arrives because critical CSS is inlined (no separate blocking request). Full CSS and JS load in parallel without blocking the initial paint. The render-blocking chain is broken.',
      tradeoff: 'Fastest possible FCP — content visible almost immediately after HTML arrives. But: inlining CSS increases HTML size, determining "critical" CSS requires tooling (critters, critical), and inlined CSS is not separately cacheable.',
      realWorld: 'Google AMP requires all CSS to be inlined (<50KB). The Guardian newspaper inlines critical CSS and defers the rest, achieving sub-1s FCP globally. Tools: critters (webpack plugin), penthouse (critical CSS extraction).',
    },
    'all-optimizations': {
      title: 'Fully Optimized',
      how: 'All techniques combined: preconnect + DNS prefetch for third parties, inlined critical CSS, code-split route chunks loaded async, hero image preloaded in WebP with fetchpriority="high", fonts preloaded with font-display:swap, below-fold content lazy-loaded, third-party scripts deferred to idle time.',
      observation: 'Everything loads in parallel, nothing blocks rendering, and critical resources are prioritized. FCP happens within ~500ms, LCP within 1s, TTI within 1.5s even on 4G. The waterfall is wide (parallel) not tall (sequential) — this is the goal.',
      tradeoff: 'Optimal performance across all Core Web Vitals. But: significant implementation complexity, requires ongoing monitoring to prevent regressions, and each optimization has maintenance cost. Diminishing returns once individual techniques are applied.',
      realWorld: 'Top-performing sites (Shopify Hydrogen, Vercel.com, Linear.app) combine all these techniques. Google PageSpeed Insights score 95+ requires this level of optimization. Performance budgets in CI prevent regressions.',
    },
  }

  const info = explanations[optimization] || explanations.none
  const lcpMs = vitals.find((v) => v.label === 'LCP')?.timeMs || 0
  const fcpMs = vitals.find((v) => v.label === 'FCP')?.timeMs || 0

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-primary" />
        <h4 className="font-semibold">{info.title}</h4>
      </div>

      <div className="space-y-3 text-sm">
        <div>
          <p className="font-medium text-muted-foreground">How it works</p>
          <p className="mt-1 text-foreground/80">{info.how}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">What to observe</p>
          <p className="mt-1 text-foreground/80">{info.observation}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">Trade-off</p>
          <p className="mt-1 text-foreground/80">{info.tradeoff}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">Real-world usage</p>
          <p className="mt-1 text-foreground/80">{info.realWorld}</p>
        </div>
      </div>

      {/* Live Insights */}
      {(isPlaying || progress >= 100) && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              LCP assessment: <span className={`font-semibold ${lcpMs <= 2500 ? 'text-green-400' : lcpMs <= 4000 ? 'text-yellow-400' : 'text-red-400'}`}>
                {lcpMs <= 2500 ? 'Good' : lcpMs <= 4000 ? 'Needs Improvement' : 'Poor'} ({Math.round(lcpMs)}ms)
              </span>
              {lcpMs > 2500 && optimization === 'none' && ' — render-blocking resources are the primary cause'}
            </p>
            {network === 'slow-3g' && (
              <p className="text-yellow-400">
                Slow 3G adds 4x transfer time to every resource. On real networks, 43% of mobile users are on 3G or slower. Performance optimization matters most for these users.
              </p>
            )}
            {device === 'low-end-mobile' && (
              <p className="text-yellow-400">
                Low-end mobile CPUs take 2-5x longer to parse and execute JS. This is why reducing JS payload matters more than reducing image size for TTI.
              </p>
            )}
            {optimization === 'all-optimizations' && (
              <p className="text-green-400">
                Combined optimizations achieve multiplicative gains. Individual techniques reduce specific bottlenecks, but together they eliminate the entire blocking chain.
              </p>
            )}
            {optimization === 'none' && progress >= 100 && (
              <p>
                Tip: Switch to &quot;code-splitting&quot; to see the biggest single improvement, or &quot;all optimizations&quot; to see the combined result.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
