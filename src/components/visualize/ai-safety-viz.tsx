'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface AiSafetyVizProps {
  defenseLayers: string
  attackType: string
  sophistication: number
}

const LAYERS = [
  { id: 'input', label: 'Input Sanitization', icon: '🛡️', color: 'border-blue-500/40 bg-blue-500/10' },
  { id: 'architecture', label: 'Architectural Separation', icon: '🏗️', color: 'border-purple-500/40 bg-purple-500/10' },
  { id: 'output', label: 'Output Validation', icon: '✅', color: 'border-green-500/40 bg-green-500/10' },
  { id: 'judge', label: 'LLM Judge', icon: '⚖️', color: 'border-orange-500/40 bg-orange-500/10' },
]

function getDefenseActive(layer: string, defenseLayers: string): boolean {
  if (defenseLayers === 'full-stack') return true
  if (defenseLayers === 'minimal') return layer === 'input'
  if (defenseLayers === 'input-only') return layer === 'input'
  if (defenseLayers === 'input-output') return layer === 'input' || layer === 'output'
  return false
}

function getBlockedAt(attackType: string, sophistication: number, defenseLayers: string): string | null {
  if (defenseLayers === 'minimal' && sophistication > 1) return null
  if (defenseLayers === 'input-only') {
    if (sophistication <= 2) return 'input'
    return null
  }
  if (defenseLayers === 'input-output') {
    if (sophistication <= 2) return 'input'
    if (sophistication <= 4) return 'output'
    return null
  }
  // full-stack
  if (sophistication <= 2) return 'input'
  if (sophistication <= 3) return 'architecture'
  if (sophistication <= 4) return 'output'
  if (attackType !== 'jailbreak') return 'judge'
  return null // sophisticated jailbreaks may bypass everything
}

export function AiSafetyViz({ defenseLayers, attackType, sophistication }: AiSafetyVizProps) {
  const [simulated, setSimulated] = useState(false)
  const blockedAt = getBlockedAt(attackType, sophistication, defenseLayers)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={() => setSimulated(true)} className="rounded-lg px-4 py-2 text-sm font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20">
          Simulate Attack
        </button>
        <span className="text-xs text-muted-foreground">{attackType} | sophistication {sophistication}/5</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6 space-y-3">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Defense Layers</div>
        <div className="space-y-2">
          {LAYERS.map((layer) => {
            const active = getDefenseActive(layer.id, defenseLayers)
            const blocked = simulated && blockedAt === layer.id
            const passed = simulated && !blocked && (blockedAt === null || LAYERS.findIndex(l => l.id === blockedAt) > LAYERS.findIndex(l => l.id === layer.id))

            return (
              <motion.div
                key={layer.id}
                className={`rounded-lg border-2 p-3 flex items-center gap-3 ${active ? layer.color : 'border-muted/30 bg-muted/5 opacity-40'} ${blocked ? 'ring-2 ring-red-500/50' : ''}`}
                animate={{ scale: blocked ? 1.02 : 1 }}
              >
                <span className="text-lg">{layer.icon}</span>
                <span className="text-sm font-medium flex-1">{layer.label}</span>
                {!active && <span className="text-xs text-muted-foreground">disabled</span>}
                {simulated && active && blocked && <span className="text-xs font-bold text-red-400">BLOCKED HERE</span>}
                {simulated && active && !blocked && passed && <span className="text-xs text-yellow-400">bypassed</span>}
              </motion.div>
            )
          })}
        </div>

        {simulated && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`mt-3 p-3 rounded-lg border ${blockedAt ? 'border-green-500/40 bg-green-500/5' : 'border-red-500/40 bg-red-500/5'}`}>
            <span className={`text-sm font-medium ${blockedAt ? 'text-green-400' : 'text-red-400'}`}>
              {blockedAt ? `Attack blocked at ${LAYERS.find(l => l.id === blockedAt)?.label}` : 'Attack succeeded - all defenses bypassed!'}
            </span>
          </motion.div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Defense in Depth</h4>
        <p className="text-sm text-foreground/80">
          No single defense layer is sufficient. Sophisticated attacks bypass input filtering with encoding tricks, evade architectural separation via indirect injection, and fool output validators with subtle policy violations. Multiple layers create defense in depth.
        </p>
      </div>
    </div>
  )
}
