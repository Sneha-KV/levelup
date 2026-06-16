'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface AttackFlowVizProps {
  attackType: string
  defenseLayer: string
  showMitigation: boolean
  showCode: boolean
}

const ATTACKS: Record<string, { steps: string[]; blocked: Record<string, number>; code: string }> = {
  'xss-stored': {
    steps: ['Attacker submits payload', 'Server stores input', 'Victim loads page', 'Script executes in browser', 'Data exfiltrated'],
    blocked: { none: -1, csp: 3, 'trusted-types': 2, 'all-layers': 1 },
    code: "Content-Security-Policy: script-src 'self'",
  },
  'xss-dom': {
    steps: ['Crafted URL with payload', 'JS reads location.hash', 'innerHTML renders payload', 'Script executes', 'Session stolen'],
    blocked: { none: -1, csp: 3, 'trusted-types': 2, 'all-layers': 2 },
    code: "element.textContent = input; // safe\n// NOT: element.innerHTML = input;",
  },
  csrf: {
    steps: ['Victim visits attacker site', 'Hidden form auto-submits', 'Browser attaches cookies', 'Server processes request', 'Unauthorized action'],
    blocked: { none: -1, 'samesite-cookies': 2, 'all-layers': 2 },
    code: "Set-Cookie: session=abc; SameSite=Strict",
  },
  'supply-chain': {
    steps: ['Attacker compromises npm pkg', 'Build installs trojan', 'Code runs in production', 'Exfiltrates env vars', 'Credentials leaked'],
    blocked: { none: -1, csp: 3, 'all-layers': 2 },
    code: "<script src=\"lib.js\"\n  integrity=\"sha384-abc...\"\n  crossorigin=\"anonymous\">",
  },
  'oauth-misconfiguration': {
    steps: ['Open redirect in callback', 'Attacker crafts auth URL', 'User authenticates', 'Token sent to attacker', 'Account takeover'],
    blocked: { none: -1, 'all-layers': 1 },
    code: "// Validate redirect_uri against allowlist\nif (!ALLOWED_URIS.includes(uri)) reject();",
  },
}

export function AttackFlowViz({ attackType, defenseLayer, showMitigation, showCode }: AttackFlowVizProps) {
  const [simulated, setSimulated] = useState(false)
  const attack = ATTACKS[attackType] || ATTACKS['xss-stored']
  const blockedIndex = attack.blocked[defenseLayer] ?? attack.blocked['none']

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={() => setSimulated(true)} className="rounded-lg px-4 py-2 text-sm font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20">
          Simulate Attack
        </button>
        <span className="text-xs text-muted-foreground">{attackType} | defense: {defenseLayer}</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6 space-y-3">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Attack Flow</div>
        <div className="space-y-2">
          {attack.steps.map((step, i) => {
            const isBlocked = simulated && blockedIndex >= 0 && i === blockedIndex
            const isPassed = simulated && (blockedIndex < 0 || i < blockedIndex)
            const isFailed = simulated && blockedIndex >= 0 && i > blockedIndex

            return (
              <motion.div
                key={i}
                className={`flex items-center gap-2 rounded-lg border p-2 ${isBlocked ? 'border-red-500/40 bg-red-500/5' : isPassed ? 'border-yellow-500/30 bg-yellow-500/5' : isFailed ? 'border-green-500/30 bg-green-500/5 opacity-40' : 'border-border'}`}
                animate={{ opacity: simulated ? (isFailed ? 0.4 : 1) : 0.7 }}
              >
                <span className="text-xs w-5 text-center font-mono text-muted-foreground">{i + 1}</span>
                <span className="text-xs flex-1">{step}</span>
                {isBlocked && <span className="text-xs font-bold text-red-400">BLOCKED</span>}
                {isPassed && <span className="text-xs text-yellow-400">passed</span>}
              </motion.div>
            )
          })}
        </div>

        {simulated && showMitigation && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`p-2 rounded-lg border ${blockedIndex >= 0 ? 'border-green-500/30 bg-green-500/5 text-green-400' : 'border-red-500/30 bg-red-500/5 text-red-400'} text-xs`}>
            {blockedIndex >= 0 ? `Defense "${defenseLayer}" blocked the attack at step ${blockedIndex + 1}` : 'No defense blocked this attack. All steps succeeded.'}
          </motion.div>
        )}

        {showCode && (
          <div className="border-t border-border/30 pt-3">
            <div className="text-xs text-muted-foreground mb-1">Mitigation code</div>
            <pre className="rounded bg-background/50 p-2 font-mono text-[10px] text-foreground/70 whitespace-pre-wrap">{attack.code}</pre>
          </div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Frontend Security</h4>
        <p className="text-sm text-foreground/80">
          Frontend attacks exploit trust boundaries: the browser trusts scripts on the page, the server trusts authenticated cookies, and build systems trust package dependencies. Each defense layer addresses a specific trust boundary.
        </p>
      </div>
    </div>
  )
}
