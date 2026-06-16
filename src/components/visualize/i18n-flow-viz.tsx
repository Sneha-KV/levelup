'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface I18nFlowVizProps {
  architecture: string
  locale: string
  showLoading: boolean
  showRtl: boolean
}

const TRANSLATIONS: Record<string, Record<string, string>> = {
  'en-US': { greeting: 'Hello', action: 'Submit', direction: 'ltr' },
  'de-DE': { greeting: 'Hallo', action: 'Absenden', direction: 'ltr' },
  'ja-JP': { greeting: 'こんにちは', action: '送信', direction: 'ltr' },
  'ar-SA': { greeting: 'مرحبا', action: 'إرسال', direction: 'rtl' },
}

export function I18nFlowViz({ architecture, locale, showLoading, showRtl }: I18nFlowVizProps) {
  const [loaded, setLoaded] = useState(false)
  const t = TRANSLATIONS[locale] || TRANSLATIONS['en-US']
  const isRtl = t.direction === 'rtl'

  const handleLoad = () => {
    setLoaded(false)
    if (architecture === 'compile-time') { setLoaded(true); return }
    setTimeout(() => setLoaded(true), architecture === 'runtime' ? 800 : 400)
  }

  const pipelineSteps = architecture === 'compile-time'
    ? ['Extract strings', 'Translate (build)', 'Inline in bundle', 'Serve']
    : architecture === 'runtime'
    ? ['User selects locale', 'Fetch JSON bundle', 'Parse & cache', 'Re-render UI']
    : ['Static strings (build)', 'Dynamic strings (runtime)', 'Merge', 'Render']

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={handleLoad} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          Switch to {locale}
        </button>
        <span className="text-xs text-muted-foreground">{architecture} | {locale}</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">i18n Pipeline</div>

        <div className="flex items-center gap-2 flex-wrap">
          {pipelineSteps.map((step, i) => (
            <div key={step} className="flex items-center gap-1">
              <motion.div className="rounded px-2 py-1 text-[10px] border border-border bg-background/50" animate={{ opacity: loaded ? 1 : 0.5 }} transition={{ delay: i * 0.1 }}>
                {step}
              </motion.div>
              {i < pipelineSteps.length - 1 && <span className="text-muted-foreground/30 text-xs">→</span>}
            </div>
          ))}
        </div>

        {showLoading && !loaded && architecture !== 'compile-time' && (
          <div className="text-xs text-yellow-400 flex items-center gap-2">
            <motion.div className="h-2 w-2 rounded-full bg-yellow-400" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 0.8 }} />
            Loading locale bundle for {locale}...
          </div>
        )}

        {/* Preview */}
        {loaded && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`rounded-lg border p-4 ${isRtl ? 'text-right' : 'text-left'}`} dir={t.direction}>
            <div className="text-xs text-muted-foreground mb-2">UI Preview ({locale})</div>
            <div className="space-y-2">
              <div className="text-sm font-medium">{t.greeting}</div>
              <div className={`inline-block rounded px-3 py-1 text-xs bg-primary/20 text-primary ${isRtl ? 'float-left' : ''}`}>
                {t.action}
              </div>
            </div>
          </motion.div>
        )}

        {showRtl && isRtl && loaded && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs p-2 rounded-lg border border-dashed border-orange-500/30 text-orange-400">
            RTL layout active: CSS logical properties mirror margins, paddings, and flex direction automatically
          </motion.div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Internationalization</h4>
        <p className="text-sm text-foreground/80">
          {architecture === 'compile-time' && 'Compile-time i18n inlines translations at build time. Zero runtime cost but requires a rebuild per locale and cannot support dynamic locale switching.'}
          {architecture === 'runtime' && 'Runtime i18n loads translation bundles on demand. Supports dynamic switching but adds loading latency and bundle size to the client.'}
          {architecture === 'hybrid' && 'Hybrid combines build-time inlining for critical strings with runtime loading for dynamic content. Balances performance with flexibility.'}
        </p>
      </div>
    </div>
  )
}
