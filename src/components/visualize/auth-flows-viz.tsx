'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface AuthFlowsVizProps {
  authFlow: string
  storageStrategy: string
  attackScenario: string
  showRefresh: boolean
}

export function AuthFlowsViz({ authFlow, storageStrategy, attackScenario, showRefresh }: AuthFlowsVizProps) {
  const [step, setStep] = useState(0)
  const isAttacking = attackScenario !== 'none'
  const isBFF = authFlow === 'bff-pattern'

  const steps: string[] = authFlow === 'oauth2-pkce'
    ? ['Generate PKCE', 'Redirect to IdP', 'Auth Code', 'Exchange + Verifier', 'Access Token']
    : authFlow === 'session-cookie'
    ? ['Credentials', 'Validate', 'Set Cookie', 'Session Active']
    : authFlow === 'bff-pattern'
    ? ['Login Request', 'BFF → IdP', 'Token in BFF', 'Session Cookie', 'API via BFF']
    : ['Redirect Social', 'User Consent', 'Callback', 'Token Exchange', 'Profile']

  useEffect(() => {
    const max = showRefresh ? steps.length + 2 : steps.length
    const interval = setInterval(() => setStep((s) => (s + 1) % max), 1000)
    return () => clearInterval(interval)
  }, [steps.length, showRefresh])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card/50 p-6" style={{ minHeight: 220 }}>
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4 text-center">
          {authFlow.replace(/-/g, ' ')} | Storage: {storageStrategy}
          {isAttacking && <span className="ml-2 text-red-400">ATTACK: {attackScenario}</span>}
        </div>

        {/* Actors */}
        <div className="flex items-center justify-between max-w-md mx-auto">
          <div className="flex flex-col items-center gap-1">
            <div className="h-10 w-10 rounded-full border-2 border-blue-500/50 bg-blue-500/10 flex items-center justify-center text-xs">App</div>
          </div>
          {isBFF && (
            <div className="flex flex-col items-center gap-1">
              <div className="h-10 w-10 rounded-full border-2 border-yellow-500/50 bg-yellow-500/10 flex items-center justify-center text-xs">BFF</div>
            </div>
          )}
          <div className="flex flex-col items-center gap-1">
            <div className="h-10 w-10 rounded-full border-2 border-primary/50 bg-primary/10 flex items-center justify-center text-xs">IdP</div>
          </div>
        </div>

        {/* Flow steps */}
        <div className="flex justify-center gap-1.5 mt-4 flex-wrap">
          {steps.map((s, i) => (
            <motion.div
              key={s}
              className={`text-[10px] px-2 py-1 rounded ${
                step >= i ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
              }`}
              animate={step === i ? { scale: [1, 1.1, 1] } : {}}
            >
              {s}
            </motion.div>
          ))}
          {showRefresh && step >= steps.length && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-[10px] px-2 py-1 rounded bg-green-500/20 text-green-400"
            >
              Token Refresh
            </motion.div>
          )}
        </div>

        {/* Attack visualization */}
        {isAttacking && step >= 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center mt-3">
            <div className={`text-[10px] px-3 py-1.5 rounded border ${
              (attackScenario === 'xss' && storageStrategy === 'localstorage')
                ? 'border-red-500/50 bg-red-500/10 text-red-400'
                : 'border-green-500/50 bg-green-500/10 text-green-400'
            }`}>
              {attackScenario === 'xss' && storageStrategy === 'localstorage' ? 'Token STOLEN via XSS' : 'Attack BLOCKED'}
            </div>
          </motion.div>
        )}
      </div>

      {/* Explanation */}
      <div className="space-y-2 rounded-xl border bg-card/50 p-5">
        <h4 className="font-semibold text-sm">{authFlow.replace(/-/g, ' ')}</h4>
        <p className="text-sm text-muted-foreground">
          {authFlow === 'oauth2-pkce' && 'PKCE prevents authorization code interception. Verifier proves the same client that started the flow is exchanging the code.'}
          {authFlow === 'session-cookie' && 'Server-side sessions with httpOnly cookies. Simple but requires sticky sessions or shared session store.'}
          {authFlow === 'bff-pattern' && 'Backend-for-Frontend keeps all tokens server-side. Browser only gets a session cookie. Most secure for SPAs.'}
          {authFlow === 'social-login' && 'Delegates authentication to a social provider (Google, GitHub). Your app receives a profile and token via callback.'}
        </p>
        <p className="text-xs text-muted-foreground">Storage: {storageStrategy} — {
          storageStrategy === 'memory' ? 'safest but lost on refresh' :
          storageStrategy === 'httponly-cookie' ? 'safe from XSS, vulnerable to CSRF without tokens' :
          storageStrategy === 'localstorage' ? 'persists but accessible to XSS' : 'cleared on tab close'
        }</p>
      </div>
    </div>
  )
}
