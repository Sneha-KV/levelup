'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface ArchitectureDiagramVizProps {
  integrationType: string
  numMicroApps: number
  showSharedDeps: boolean
  showCommunication: boolean
}

const APP_NAMES = ['Catalog', 'Cart', 'Checkout', 'Account', 'Search', 'Analytics']
const APP_COLORS = ['border-blue-500/40 bg-blue-500/10', 'border-purple-500/40 bg-purple-500/10', 'border-green-500/40 bg-green-500/10', 'border-orange-500/40 bg-orange-500/10', 'border-cyan-500/40 bg-cyan-500/10', 'border-pink-500/40 bg-pink-500/10']

export function ArchitectureDiagramViz({ integrationType, numMicroApps, showSharedDeps, showCommunication }: ArchitectureDiagramVizProps) {
  const [loaded, setLoaded] = useState(false)
  const apps = APP_NAMES.slice(0, numMicroApps)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={() => setLoaded(true)} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          Load Architecture
        </button>
        <span className="text-xs text-muted-foreground">{integrationType} | {numMicroApps} apps</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Micro-Frontend Architecture</div>

        {/* Shell */}
        <div className="rounded-lg border-2 border-primary/40 bg-primary/5 p-4">
          <div className="text-xs font-medium text-primary mb-3">App Shell (Host)</div>

          {/* Micro-apps grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {apps.map((app, i) => (
              <motion.div
                key={app}
                className={`rounded-lg border-2 p-3 text-center ${APP_COLORS[i]}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: loaded ? 1 : 0.4, scale: loaded ? 1 : 0.9 }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="text-xs font-medium">{app}</div>
                <div className="text-[9px] text-muted-foreground mt-1">
                  {integrationType === 'module-federation' && 'Remote Module'}
                  {integrationType === 'iframe' && 'Iframe Sandbox'}
                  {integrationType === 'web-components' && 'Web Component'}
                  {integrationType === 'build-time' && 'Package Import'}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Shared deps */}
          {showSharedDeps && integrationType !== 'iframe' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: loaded ? 1 : 0 }} className="mt-3 flex gap-2 flex-wrap">
              {['React', 'Router', 'Design System'].map((dep) => (
                <span key={dep} className="text-[9px] rounded-full border px-2 py-0.5 text-muted-foreground">
                  shared: {dep}
                </span>
              ))}
            </motion.div>
          )}
        </div>

        {/* Communication */}
        {showCommunication && loaded && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 p-2 rounded-lg border border-dashed border-yellow-500/30">
            <span className="text-xs text-yellow-400">
              {integrationType === 'iframe' ? 'postMessage API' : integrationType === 'module-federation' ? 'Shared state / Custom events' : integrationType === 'web-components' ? 'Custom events / Attributes' : 'Direct imports (build-time)'}
            </span>
          </motion.div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Micro-Frontend Integration</h4>
        <p className="text-sm text-foreground/80">
          {integrationType === 'module-federation' && 'Module Federation (Webpack 5) loads remote modules at runtime, sharing dependencies across separately deployed apps. Best DX but webpack-specific.'}
          {integrationType === 'iframe' && 'Iframes provide strong isolation (separate JS contexts) but limit shared styling, add performance overhead, and require postMessage for communication.'}
          {integrationType === 'web-components' && 'Web Components provide framework-agnostic encapsulation via Shadow DOM. Good for embedding third-party widgets with style isolation.'}
          {integrationType === 'build-time' && 'Build-time composition imports micro-apps as packages. Simplest approach but couples deployments — all apps must be rebuilt together.'}
        </p>
      </div>
    </div>
  )
}
