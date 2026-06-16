'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface RenderingVizProps {
  strategy: string
  networkSpeed: string
  pageComplexity: number
  showHydration: boolean
}

interface Phase {
  name: string
  color: string
  startMs: number
  durationMs: number
}

interface Milestone {
  label: string
  timeMs: number
  color: string
}

function getTimings(strategy: string, networkSpeed: string, pageComplexity: number) {
  const networkMultiplier = networkSpeed === 'fast-3g' ? 2.5 : networkSpeed === '4g' ? 1.0 : 0.5
  const complexityMultiplier = 0.6 + pageComplexity * 0.2

  const base = {
    dns: 50 * networkMultiplier,
    tcp: 80 * networkMultiplier,
    htmlTransfer: 100 * networkMultiplier,
    cssTransfer: 150 * networkMultiplier * complexityMultiplier,
    jsTransfer: 400 * networkMultiplier * complexityMultiplier,
    jsExecution: 300 * complexityMultiplier,
    hydration: 200 * complexityMultiplier,
    dataFetch: 300 * networkMultiplier,
    render: 100 * complexityMultiplier,
  }

  let phases: Phase[] = []
  let milestones: Milestone[] = []

  switch (strategy) {
    case 'csr': {
      let t = 0
      phases = [
        { name: 'DNS + TCP', color: 'bg-slate-400', startMs: t, durationMs: base.dns + base.tcp },
        { name: 'HTML Shell', color: 'bg-blue-400', startMs: (t += base.dns + base.tcp), durationMs: base.htmlTransfer * 0.3 },
        { name: 'CSS Download', color: 'bg-purple-400', startMs: (t += base.htmlTransfer * 0.3), durationMs: base.cssTransfer },
        { name: 'JS Bundle Download', color: 'bg-yellow-500', startMs: (t += base.cssTransfer), durationMs: base.jsTransfer },
        { name: 'JS Execution', color: 'bg-orange-500', startMs: (t += base.jsTransfer), durationMs: base.jsExecution },
        { name: 'Data Fetch (API)', color: 'bg-cyan-400', startMs: (t += base.jsExecution), durationMs: base.dataFetch },
        { name: 'Render Content', color: 'bg-green-500', startMs: (t += base.dataFetch), durationMs: base.render },
      ]
      const totalEnd = t + base.render
      milestones = [
        { label: 'FCP', timeMs: t - base.dataFetch + base.render * 0.1, color: 'text-orange-400' },
        { label: 'LCP', timeMs: totalEnd, color: 'text-red-400' },
        { label: 'TTI', timeMs: totalEnd + 50, color: 'text-green-400' },
      ]
      break
    }
    case 'ssr': {
      let t = 0
      const serverRender = 200 * complexityMultiplier
      phases = [
        { name: 'DNS + TCP', color: 'bg-slate-400', startMs: t, durationMs: base.dns + base.tcp },
        { name: 'Server Render', color: 'bg-emerald-500', startMs: (t += base.dns + base.tcp), durationMs: serverRender },
        { name: 'HTML Transfer', color: 'bg-blue-400', startMs: (t += serverRender), durationMs: base.htmlTransfer * 1.5 },
        { name: 'CSS Download', color: 'bg-purple-400', startMs: (t += base.htmlTransfer * 1.5), durationMs: base.cssTransfer * 0.7 },
        { name: 'JS Download', color: 'bg-yellow-500', startMs: (t += base.cssTransfer * 0.7), durationMs: base.jsTransfer * 0.8 },
        { name: 'Hydration', color: 'bg-orange-500', startMs: (t += base.jsTransfer * 0.8), durationMs: base.hydration },
      ]
      const fcpTime = base.dns + base.tcp + serverRender + base.htmlTransfer * 1.5 + base.cssTransfer * 0.7
      milestones = [
        { label: 'FCP', timeMs: fcpTime, color: 'text-green-400' },
        { label: 'LCP', timeMs: fcpTime + 100, color: 'text-yellow-400' },
        { label: 'TTI', timeMs: t + base.hydration, color: 'text-orange-400' },
      ]
      break
    }
    case 'ssg': {
      let t = 0
      phases = [
        { name: 'DNS + TCP', color: 'bg-slate-400', startMs: t, durationMs: (base.dns + base.tcp) * 0.6 },
        { name: 'CDN HTML (cached)', color: 'bg-green-400', startMs: (t += (base.dns + base.tcp) * 0.6), durationMs: base.htmlTransfer * 0.4 },
        { name: 'CSS Download', color: 'bg-purple-400', startMs: (t += base.htmlTransfer * 0.4), durationMs: base.cssTransfer * 0.5 },
        { name: 'JS Download', color: 'bg-yellow-500', startMs: (t += base.cssTransfer * 0.5), durationMs: base.jsTransfer * 0.5 },
        { name: 'Hydration', color: 'bg-orange-500', startMs: (t += base.jsTransfer * 0.5), durationMs: base.hydration * 0.7 },
      ]
      const fcpTime = (base.dns + base.tcp) * 0.6 + base.htmlTransfer * 0.4 + base.cssTransfer * 0.5
      milestones = [
        { label: 'FCP', timeMs: fcpTime, color: 'text-green-400' },
        { label: 'LCP', timeMs: fcpTime + 50, color: 'text-green-400' },
        { label: 'TTI', timeMs: t + base.hydration * 0.7, color: 'text-yellow-400' },
      ]
      break
    }
    case 'isr': {
      let t = 0
      phases = [
        { name: 'DNS + TCP', color: 'bg-slate-400', startMs: t, durationMs: (base.dns + base.tcp) * 0.6 },
        { name: 'CDN HTML (stale)', color: 'bg-green-400', startMs: (t += (base.dns + base.tcp) * 0.6), durationMs: base.htmlTransfer * 0.4 },
        { name: 'CSS Download', color: 'bg-purple-400', startMs: (t += base.htmlTransfer * 0.4), durationMs: base.cssTransfer * 0.5 },
        { name: 'JS Download', color: 'bg-yellow-500', startMs: (t += base.cssTransfer * 0.5), durationMs: base.jsTransfer * 0.5 },
        { name: 'Hydration', color: 'bg-orange-500', startMs: (t += base.jsTransfer * 0.5), durationMs: base.hydration * 0.7 },
        { name: 'BG Revalidation', color: 'bg-teal-400', startMs: t + base.hydration * 0.3, durationMs: 300 * networkMultiplier },
      ]
      const fcpTime = (base.dns + base.tcp) * 0.6 + base.htmlTransfer * 0.4 + base.cssTransfer * 0.5
      milestones = [
        { label: 'FCP', timeMs: fcpTime, color: 'text-green-400' },
        { label: 'LCP', timeMs: fcpTime + 50, color: 'text-green-400' },
        { label: 'TTI', timeMs: t + base.hydration * 0.7, color: 'text-yellow-400' },
        { label: 'Revalidated', timeMs: t + base.hydration * 0.3 + 300 * networkMultiplier, color: 'text-teal-400' },
      ]
      break
    }
    case 'streaming-ssr': {
      let t = 0
      const serverStart = 80 * complexityMultiplier
      phases = [
        { name: 'DNS + TCP', color: 'bg-slate-400', startMs: t, durationMs: base.dns + base.tcp },
        { name: 'Server Start (shell)', color: 'bg-emerald-400', startMs: (t += base.dns + base.tcp), durationMs: serverStart },
        { name: 'Stream Chunk 1 (nav+layout)', color: 'bg-blue-400', startMs: (t += serverStart), durationMs: 80 },
        { name: 'CSS (inlined critical)', color: 'bg-purple-400', startMs: t, durationMs: 40 },
        { name: 'Stream Chunk 2 (content)', color: 'bg-blue-500', startMs: (t += 80), durationMs: 150 * complexityMultiplier },
        { name: 'Stream Chunk 3 (deferred)', color: 'bg-blue-600', startMs: (t += 150 * complexityMultiplier), durationMs: 200 * complexityMultiplier },
        { name: 'JS + Selective Hydration', color: 'bg-orange-500', startMs: t - 100, durationMs: base.hydration * 0.8 },
      ]
      const fcpTime = base.dns + base.tcp + serverStart + 80 + 40
      milestones = [
        { label: 'FCP (streamed)', timeMs: fcpTime, color: 'text-green-400' },
        { label: 'LCP', timeMs: fcpTime + 150 * complexityMultiplier, color: 'text-yellow-400' },
        { label: 'TTI (progressive)', timeMs: t + base.hydration * 0.5, color: 'text-orange-400' },
      ]
      break
    }
  }

  return { phases, milestones }
}

export function RenderingViz({ strategy, networkSpeed, pageComplexity, showHydration }: RenderingVizProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const animRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const { phases, milestones } = getTimings(strategy, networkSpeed, pageComplexity)
  const totalDuration = Math.max(...phases.map((p) => p.startMs + p.durationMs), ...milestones.map((m) => m.timeMs)) + 100

  const filteredPhases = showHydration ? phases : phases.filter((p) => !p.name.toLowerCase().includes('hydration'))

  useEffect(() => {
    setProgress(0)
    setIsPlaying(false)
  }, [strategy, networkSpeed, pageComplexity, showHydration])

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
        return prev + 0.8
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
      <div className="flex items-center justify-between">
        <button
          onClick={handlePlay}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            isPlaying
              ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
          }`}
        >
          {isPlaying ? 'Playing...' : progress >= 100 ? 'Replay' : 'Play Timeline'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">
            Total: {Math.round(totalDuration)}ms
          </span>
          <span className="rounded-full bg-green-500/10 px-2 py-1 text-green-400">
            FCP: {Math.round(milestones.find((m) => m.label.includes('FCP'))?.timeMs || 0)}ms
          </span>
          <span className="rounded-full bg-orange-500/10 px-2 py-1 text-orange-400">
            TTI: {Math.round(milestones.find((m) => m.label.includes('TTI'))?.timeMs || 0)}ms
          </span>
        </div>
      </div>

      {/* Timeline Visualization */}
      <div className="rounded-xl border bg-card/50 p-6 space-y-3">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {strategy.toUpperCase().replace('-', ' ')} Timeline
          </span>
          <span className="text-xs text-muted-foreground">
            Network: {networkSpeed} | Complexity: {pageComplexity}/5
          </span>
        </div>

        {/* Phase bars */}
        <div className="space-y-2">
          {filteredPhases.map((phase, i) => {
            const leftPercent = (phase.startMs / totalDuration) * 100
            const widthPercent = (phase.durationMs / totalDuration) * 100
            const isActive = currentTimeMs >= phase.startMs && currentTimeMs <= phase.startMs + phase.durationMs
            const isCompleted = currentTimeMs > phase.startMs + phase.durationMs

            return (
              <div key={i} className="relative h-7 flex items-center">
                <div className="absolute left-0 w-24 text-[10px] text-muted-foreground truncate pr-1">
                  {phase.name}
                </div>
                <div className="ml-24 flex-1 relative h-5">
                  <motion.div
                    className={`absolute h-full rounded-md ${phase.color} ${
                      isActive ? 'opacity-100 ring-1 ring-white/30' : isCompleted ? 'opacity-70' : 'opacity-30'
                    }`}
                    style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: isCompleted || isActive ? 1 : 0.3, opacity: isCompleted ? 0.7 : isActive ? 1 : 0.3 }}
                    transition={{ duration: 0.3 }}
                  />
                  {isActive && (
                    <motion.div
                      className={`absolute h-full rounded-md ${phase.color}`}
                      style={{ left: `${leftPercent}%` }}
                      animate={{
                        width: `${((currentTimeMs - phase.startMs) / phase.durationMs) * widthPercent}%`,
                      }}
                      transition={{ duration: 0.05 }}
                    />
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Milestone markers */}
        <div className="relative h-8 ml-24">
          <div className="absolute inset-x-0 top-3 h-px bg-border" />
          {milestones.map((milestone, i) => {
            const leftPercent = (milestone.timeMs / totalDuration) * 100
            const isReached = currentTimeMs >= milestone.timeMs

            return (
              <motion.div
                key={i}
                className="absolute top-0 flex flex-col items-center"
                style={{ left: `${leftPercent}%` }}
                animate={{ opacity: isReached ? 1 : 0.4 }}
              >
                <div className={`h-6 w-px ${isReached ? 'bg-current' : 'bg-muted-foreground/40'} ${milestone.color}`} />
                <span className={`text-[9px] font-bold mt-0.5 whitespace-nowrap ${milestone.color} ${isReached ? '' : 'opacity-40'}`}>
                  {milestone.label} ({Math.round(milestone.timeMs)}ms)
                </span>
              </motion.div>
            )
          })}
          {/* Progress cursor */}
          <motion.div
            className="absolute top-0 h-6 w-0.5 bg-primary rounded-full"
            style={{ left: `${progress}%` }}
          />
        </div>

        {/* Browser preview */}
        <div className="mt-4 rounded-lg border bg-muted/20 p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex gap-1">
              <div className="h-2 w-2 rounded-full bg-red-400/60" />
              <div className="h-2 w-2 rounded-full bg-yellow-400/60" />
              <div className="h-2 w-2 rounded-full bg-green-400/60" />
            </div>
            <div className="flex-1 h-4 rounded bg-muted/40 flex items-center px-2">
              <span className="text-[9px] text-muted-foreground">example.com/page</span>
            </div>
          </div>
          <div className="h-20 rounded border bg-background/50 flex items-center justify-center overflow-hidden relative">
            <AnimatePresence mode="wait">
              {currentTimeMs < (milestones.find((m) => m.label.includes('FCP'))?.timeMs || 9999) ? (
                <motion.div
                  key="blank"
                  className="text-xs text-muted-foreground/40"
                  exit={{ opacity: 0 }}
                >
                  {strategy === 'csr' ? 'Blank white screen...' : 'Waiting for server...'}
                </motion.div>
              ) : currentTimeMs < (milestones.find((m) => m.label.includes('TTI'))?.timeMs || 9999) ? (
                <motion.div
                  key="content"
                  className="w-full h-full p-2 space-y-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="h-2 w-20 rounded bg-foreground/20" />
                  <div className="h-8 w-full rounded bg-primary/10 border border-primary/20" />
                  <div className="flex gap-1">
                    <div className="h-2 w-12 rounded bg-foreground/10" />
                    <div className="h-2 w-16 rounded bg-foreground/10" />
                  </div>
                  <div className="absolute bottom-1 right-1 text-[8px] text-orange-400">
                    Content visible, not yet interactive
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="interactive"
                  className="w-full h-full p-2 space-y-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="h-2 w-20 rounded bg-foreground/40" />
                  <div className="h-8 w-full rounded bg-primary/20 border border-primary/40" />
                  <div className="flex gap-1">
                    <div className="h-2 w-12 rounded bg-foreground/30" />
                    <div className="h-2 w-16 rounded bg-foreground/30" />
                  </div>
                  <div className="absolute bottom-1 right-1 text-[8px] text-green-400">
                    Fully interactive
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Explanation Panel */}
      <RenderingExplanation
        strategy={strategy}
        networkSpeed={networkSpeed}
        pageComplexity={pageComplexity}
        milestones={milestones}
        totalDuration={totalDuration}
        isPlaying={isPlaying}
        progress={progress}
      />
    </div>
  )
}

function RenderingExplanation({
  strategy,
  networkSpeed,
  pageComplexity,
  milestones,
  totalDuration,
  isPlaying,
  progress,
}: {
  strategy: string
  networkSpeed: string
  pageComplexity: number
  milestones: Milestone[]
  totalDuration: number
  isPlaying: boolean
  progress: number
}) {
  const explanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    csr: {
      title: 'Client-Side Rendering (CSR)',
      how: 'The server sends a minimal HTML shell (often just a <div id="root">). The browser downloads, parses, and executes the full JavaScript bundle, which then fetches data from APIs and builds the DOM entirely in the browser. No meaningful content is visible until JS completes.',
      observation: 'Notice the long blank-screen period — the user sees nothing until JS downloads AND executes AND fetches data. On slow networks/devices, this gap is painful. FCP and LCP happen very late because content depends entirely on client-side JS execution.',
      tradeoff: 'Simple deployment (static hosting), rich interactivity after load, and smooth SPA navigation. But terrible initial load performance, no SEO without pre-rendering, and poor experience on low-end devices where JS execution is slow.',
      realWorld: 'Create React App (legacy), Vite SPA mode. Best for: authenticated dashboards, internal tools, or apps where the user waits for login anyway. Avoid for: public pages needing SEO or fast initial load.',
    },
    ssr: {
      title: 'Server-Side Rendering (SSR)',
      how: 'The server executes your component code on each request, generating complete HTML. The browser receives ready-to-display HTML — content is visible immediately after HTML/CSS loads. Then JS downloads and "hydrates" (attaches event listeners) to make the page interactive.',
      observation: 'FCP happens much earlier than CSR — content is visible before JS loads. But there is a "uncanny valley" gap between FCP and TTI where the page looks interactive but button clicks do nothing (hydration has not completed). This is the hydration gap.',
      tradeoff: 'Fast content visibility + SEO-friendly. But: higher TTFB (server must render), hydration gap hurts perceived interactivity, and server compute costs scale with traffic. Each request requires server CPU time.',
      realWorld: 'Next.js pages with getServerSideProps, Remix loaders. Ideal for: dynamic personalized pages needing SEO — product pages with real-time pricing, social feeds, search results.',
    },
    ssg: {
      title: 'Static Site Generation (SSG)',
      how: 'Pages are pre-rendered to HTML at build time. The resulting static files are deployed to a CDN, served instantly from edge locations near the user. No server computation per request. JS still hydrates for interactivity.',
      observation: 'Fastest possible FCP — HTML arrives from CDN cache with minimal latency. No server render time (TTFB is just CDN response time). The only delay is network transfer + hydration. This is the gold standard for content that does not change per request.',
      tradeoff: 'Unbeatable speed and zero runtime cost. But content is frozen at build time — stale until the next build. Build times grow linearly with page count. Cannot show user-specific content without client-side fetching after load.',
      realWorld: 'Next.js with getStaticProps, Astro, Gatsby. Perfect for: documentation sites, blogs, marketing pages, any content that changes infrequently (deploys trigger rebuilds).',
    },
    isr: {
      title: 'Incremental Static Regeneration (ISR)',
      how: 'Serves the cached static page instantly (like SSG), then triggers a background re-generation after a configured revalidation interval. The next visitor gets the fresh page. Combines CDN speed with reasonable freshness.',
      observation: 'Initial load is as fast as SSG (CDN-served). The "BG Revalidation" phase happens asynchronously — it does not affect the current user. The trade-off: the first visitor after the interval sees stale content (they trigger the regeneration for the next visitor).',
      tradeoff: 'CDN speed + near-real-time freshness without full rebuilds. But: first-visitor-after-interval gets stale data, cache invalidation adds complexity, and it is primarily a Next.js/Vercel feature (less portable).',
      realWorld: 'Next.js revalidate option, on-demand ISR via revalidateTag(). Ideal for: e-commerce product catalogs (price changes every few minutes), news sites, large content sites where full rebuild is impractical.',
    },
    'streaming-ssr': {
      title: 'Streaming SSR',
      how: 'The server sends HTML progressively in chunks as data resolves. The shell and above-the-fold content stream immediately while slower data (recommendations, comments) resolve later. Each Suspense boundary defines a streaming chunk. Hydration also happens selectively per chunk.',
      observation: 'FCP happens extremely early (shell streams immediately). Content appears progressively — no single blocking data fetch delays the entire page. Selective hydration means interactive elements become usable as their JS loads, without waiting for the full page to hydrate.',
      tradeoff: 'Best perceived performance — users see content immediately and interactivity arrives progressively. But: more complex architecture (Suspense boundaries, streaming infrastructure), harder to cache (chunked responses), and requires runtime server (cannot be purely static).',
      realWorld: 'Next.js App Router (React Server Components + Suspense), Remix with defer(). Optimal for: pages with mixed data speeds — show instant content while slower APIs resolve in parallel.',
    },
  }

  const info = explanations[strategy] || explanations.csr
  const fcpMs = milestones.find((m) => m.label.includes('FCP'))?.timeMs || 0
  const ttiMs = milestones.find((m) => m.label.includes('TTI'))?.timeMs || 0
  const hydrationGap = ttiMs - fcpMs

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
              Hydration gap (FCP to TTI): <span className={`font-semibold ${hydrationGap < 200 ? 'text-green-400' : hydrationGap < 500 ? 'text-yellow-400' : 'text-red-400'}`}>{Math.round(hydrationGap)}ms</span>
              {hydrationGap < 200 && ' — minimal gap, page feels instant'}
              {hydrationGap >= 200 && hydrationGap < 500 && ' — noticeable delay before interactions work'}
              {hydrationGap >= 500 && ' — significant "uncanny valley" — page looks ready but is not interactive'}
            </p>
            <p>
              Total load time: <span className={`font-semibold ${totalDuration < 1000 ? 'text-green-400' : totalDuration < 2500 ? 'text-yellow-400' : 'text-red-400'}`}>{Math.round(totalDuration)}ms</span>
              {networkSpeed === 'fast-3g' && ' — 3G network adds significant transfer delays'}
              {pageComplexity >= 4 && ' — high complexity increases JS execution and hydration time'}
            </p>
            {strategy === 'csr' && (
              <p className="text-yellow-400">
                CSR blank-screen time: {Math.round(fcpMs)}ms — users see nothing during this period. On mobile 3G this becomes 5-8 seconds of blank screen.
              </p>
            )}
            {strategy === 'streaming-ssr' && (
              <p className="text-green-400">
                Streaming advantage: shell visible in ~{Math.round(fcpMs)}ms. Remaining content streams progressively without blocking the initial paint.
              </p>
            )}
            {strategy === 'isr' && (
              <p>
                Note: The background revalidation does not affect this user. The NEXT visitor after revalidation completes will get fresh content.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
