'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface BundleDiagramVizProps {
  bundler: string
  optimization: string
  appSize: number
  showSizes: boolean
}

function getChunks(optimization: string, appSize: number) {
  const baseSize = appSize * 2 // KB per module approx
  if (optimization === 'code-splitting') {
    return [
      { name: 'vendor.js', size: baseSize * 0.4, color: 'bg-blue-400' },
      { name: 'main.js', size: baseSize * 0.2, color: 'bg-green-400' },
      { name: 'route-home.js', size: baseSize * 0.15, color: 'bg-purple-400' },
      { name: 'route-dashboard.js', size: baseSize * 0.15, color: 'bg-orange-400' },
      { name: 'route-settings.js', size: baseSize * 0.1, color: 'bg-cyan-400' },
    ]
  }
  if (optimization === 'tree-shaking') {
    return [
      { name: 'bundle.js (before)', size: baseSize, color: 'bg-red-400' },
      { name: 'bundle.js (after)', size: baseSize * 0.6, color: 'bg-green-400' },
      { name: 'dead code removed', size: baseSize * 0.4, color: 'bg-muted-foreground/20' },
    ]
  }
  if (optimization === 'hmr-flow') {
    return [
      { name: 'changed module', size: baseSize * 0.02, color: 'bg-yellow-400' },
      { name: 'affected modules', size: baseSize * 0.05, color: 'bg-orange-400' },
      { name: 'unchanged', size: baseSize * 0.93, color: 'bg-muted-foreground/20' },
    ]
  }
  return [
    { name: 'bundle.js', size: baseSize * 0.7, color: 'bg-blue-400' },
    { name: 'vendor.js', size: baseSize * 0.3, color: 'bg-purple-400' },
  ]
}

export function BundleDiagramViz({ bundler, optimization, appSize, showSizes }: BundleDiagramVizProps) {
  const [built, setBuilt] = useState(false)
  const chunks = getChunks(optimization, appSize)
  const totalSize = chunks.reduce((s, c) => s + c.size, 0)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={() => setBuilt(true)} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          Run Build
        </button>
        <span className="text-xs text-muted-foreground">{bundler} | {appSize} modules</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{optimization.replace('-', ' ')} — {bundler}</div>

        <div className="space-y-2">
          {chunks.map((chunk, i) => (
            <div key={chunk.name} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span>{chunk.name}</span>
                {showSizes && <span className="font-mono text-muted-foreground">{(chunk.size / 1024).toFixed(0)}KB</span>}
              </div>
              <div className="h-5 rounded bg-muted/20 overflow-hidden">
                <motion.div
                  className={`h-full rounded ${chunk.color}`}
                  initial={{ width: 0 }}
                  animate={{ width: built ? `${(chunk.size / totalSize) * 100}%` : '0%' }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                />
              </div>
            </div>
          ))}
        </div>

        {built && showSizes && (
          <div className="text-xs text-muted-foreground border-t border-border/30 pt-2">
            Total output: {(totalSize / 1024).toFixed(0)}KB | {chunks.length} chunks
            {optimization === 'tree-shaking' && ` | ${((chunks[2]?.size || 0) / totalSize * 100).toFixed(0)}% dead code eliminated`}
          </div>
        )}

        {optimization === 'hmr-flow' && built && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs p-2 rounded-lg border border-dashed border-yellow-500/30 text-yellow-400">
            HMR update: only the changed module is sent to the browser ({(chunks[0]?.size / 1024).toFixed(1)}KB), not the full bundle
          </motion.div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Build Optimization</h4>
        <p className="text-sm text-foreground/80">
          {optimization === 'code-splitting' && 'Code splitting creates separate chunks per route/feature. Users only download code for the current page, reducing initial load time.'}
          {optimization === 'tree-shaking' && 'Tree shaking removes unused exports from the bundle via static analysis of ES module imports. Can reduce bundle size by 30-50%.'}
          {optimization === 'hmr-flow' && 'Hot Module Replacement sends only changed modules to the browser during development, preserving application state without a full reload.'}
          {optimization === 'full-pipeline' && 'The full pipeline combines code splitting, tree shaking, minification, and compression for optimal production bundles.'}
        </p>
      </div>
    </div>
  )
}
