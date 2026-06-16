'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface TokenArchitectureVizProps {
  tokenLevel: string
  theme: string
  showResolution: boolean
  showOutput: boolean
}

const TOKEN_CHAINS: Record<string, { global: string; semantic: string; component: string; value: Record<string, string> }[]> = {
  light: [
    { global: 'blue-600', semantic: 'color-primary', component: 'button-bg', value: { light: '#2563eb', dark: '#3b82f6', 'high-contrast': '#1d4ed8', 'brand-b': '#7c3aed' } },
    { global: 'gray-100', semantic: 'color-surface', component: 'card-bg', value: { light: '#f3f4f6', dark: '#1f2937', 'high-contrast': '#ffffff', 'brand-b': '#faf5ff' } },
    { global: 'red-500', semantic: 'color-error', component: 'input-border-error', value: { light: '#ef4444', dark: '#f87171', 'high-contrast': '#dc2626', 'brand-b': '#e11d48' } },
  ],
  dark: [
    { global: 'blue-400', semantic: 'color-primary', component: 'button-bg', value: { light: '#2563eb', dark: '#3b82f6', 'high-contrast': '#1d4ed8', 'brand-b': '#7c3aed' } },
  ],
}

export function TokenArchitectureViz({ tokenLevel, theme, showResolution, showOutput }: TokenArchitectureVizProps) {
  const [selectedChain, setSelectedChain] = useState(0)
  const chains = TOKEN_CHAINS.light
  const showGlobal = tokenLevel === 'all-levels' || tokenLevel === 'global'
  const showSemantic = tokenLevel === 'all-levels' || tokenLevel === 'semantic'
  const showComponent = tokenLevel === 'all-levels' || tokenLevel === 'component'

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Design Token Hierarchy</span>
          <span className="text-xs text-muted-foreground">Theme: {theme}</span>
        </div>

        {/* Token levels */}
        <div className="flex items-center gap-3">
          {showGlobal && (
            <div className="flex-1 rounded-lg border-2 border-blue-500/40 bg-blue-500/5 p-3 text-center">
              <div className="text-[10px] text-muted-foreground uppercase">Global</div>
              <div className="text-xs font-mono mt-1">{chains[selectedChain]?.global}</div>
            </div>
          )}
          {showGlobal && showSemantic && (
            <span className="text-muted-foreground/40">→</span>
          )}
          {showSemantic && (
            <div className="flex-1 rounded-lg border-2 border-purple-500/40 bg-purple-500/5 p-3 text-center">
              <div className="text-[10px] text-muted-foreground uppercase">Semantic</div>
              <div className="text-xs font-mono mt-1">{chains[selectedChain]?.semantic}</div>
            </div>
          )}
          {showSemantic && showComponent && (
            <span className="text-muted-foreground/40">→</span>
          )}
          {showComponent && (
            <div className="flex-1 rounded-lg border-2 border-emerald-500/40 bg-emerald-500/5 p-3 text-center">
              <div className="text-[10px] text-muted-foreground uppercase">Component</div>
              <div className="text-xs font-mono mt-1">{chains[selectedChain]?.component}</div>
            </div>
          )}
        </div>

        {/* Resolution chain */}
        {showResolution && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-t border-border/30 pt-3">
            <div className="text-xs text-muted-foreground mb-2">Resolution chain ({theme})</div>
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-emerald-400">{chains[selectedChain]?.component}</span>
              <span className="text-muted-foreground">→</span>
              <span className="text-purple-400">{chains[selectedChain]?.semantic}</span>
              <span className="text-muted-foreground">→</span>
              <span className="text-blue-400">{chains[selectedChain]?.global}</span>
              <span className="text-muted-foreground">→</span>
              <span className="font-bold" style={{ color: chains[selectedChain]?.value[theme] || chains[selectedChain]?.value.light }}>
                {chains[selectedChain]?.value[theme] || chains[selectedChain]?.value.light}
              </span>
              <div className="h-4 w-4 rounded" style={{ backgroundColor: chains[selectedChain]?.value[theme] || chains[selectedChain]?.value.light }} />
            </div>
          </motion.div>
        )}

        {showOutput && (
          <div className="border-t border-border/30 pt-3">
            <div className="text-xs text-muted-foreground mb-1">Compiled CSS output</div>
            <div className="rounded bg-background/50 p-2 font-mono text-[10px] text-foreground/70">
              --{chains[selectedChain]?.component}: var(--{chains[selectedChain]?.semantic});<br/>
              --{chains[selectedChain]?.semantic}: {chains[selectedChain]?.value[theme] || chains[selectedChain]?.value.light};
            </div>
          </div>
        )}

        {/* Chain selector */}
        <div className="flex gap-2">
          {chains.map((_, i) => (
            <button key={i} onClick={() => setSelectedChain(i)} className={`text-xs px-2 py-1 rounded ${selectedChain === i ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:bg-muted/20'}`}>
              Chain {i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Design Token Architecture</h4>
        <p className="text-sm text-foreground/80">
          Tokens create an abstraction hierarchy: global primitives (raw values) are referenced by semantic tokens (purpose-based names) which are consumed by component tokens. Theming swaps the mapping at the semantic level, changing all components at once.
        </p>
      </div>
    </div>
  )
}
