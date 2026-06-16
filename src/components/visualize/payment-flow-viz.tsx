'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface PaymentFlowVizProps {
  paymentType: string
  scenario: string
  showLedger: boolean
}

interface LedgerEntry {
  debit: string
  credit: string
  amount: string
  step: string
}

export function PaymentFlowViz({ paymentType, scenario, showLedger }: PaymentFlowVizProps) {
  const [step, setStep] = useState(0)
  const [isRunning, setIsRunning] = useState(false)

  useEffect(() => { setStep(0) }, [paymentType, scenario])

  const stages = scenario === 'success'
    ? ['Initiate', 'Authorize', 'Capture', 'Settle', 'Complete']
    : scenario === 'timeout-retry'
    ? ['Initiate', 'Timeout!', 'Retry (same key)', 'Dedup Detected', 'Return Original']
    : scenario === 'decline'
    ? ['Initiate', 'Authorize', 'Declined', 'Notify User']
    : ['Initiate', 'Authorize', 'Capture', 'Dispute Filed', 'Reversal']

  const ledgerEntries: LedgerEntry[] = scenario === 'success'
    ? [
        { debit: 'Buyer Account', credit: 'PSP Hold', amount: '$99.00', step: 'Authorize' },
        { debit: 'PSP Hold', credit: 'Merchant', amount: '$99.00', step: 'Capture' },
        { debit: 'Merchant', credit: 'Platform Fee', amount: '$2.97', step: 'Settle' },
      ]
    : scenario === 'dispute'
    ? [
        { debit: 'Merchant', credit: 'Dispute Reserve', amount: '$99.00', step: 'Dispute' },
        { debit: 'Dispute Reserve', credit: 'Buyer Account', amount: '$99.00', step: 'Reversal' },
      ]
    : []

  useEffect(() => {
    if (!isRunning) return
    const iv = setInterval(() => {
      setStep((s) => {
        if (s >= stages.length) { setIsRunning(false); return stages.length }
        return s + 1
      })
    }, 800)
    return () => clearInterval(iv)
  }, [isRunning, stages.length])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => { setStep(0); setIsRunning(true) }}
          className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all"
        >
          {isRunning ? 'Processing...' : 'Process Payment'}
        </button>
        <span className="text-xs text-muted-foreground capitalize">{paymentType.replace(/-/g, ' ')} - {scenario}</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between gap-1">
          {stages.map((stage, i) => {
            const isError = stage.includes('!') || stage === 'Declined' || stage === 'Dispute Filed'
            return (
              <motion.div
                key={i}
                className={`flex-1 text-center rounded-lg border p-2 text-[10px] font-medium ${
                  step > i ? (isError ? 'border-red-500/50 bg-red-500/10 text-red-400' : 'border-green-500/50 bg-green-500/10 text-green-400')
                    : step === i ? 'border-primary/50 bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground'
                }`}
                animate={step === i ? { scale: [1, 1.05, 1] } : {}}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                {stage}
              </motion.div>
            )
          })}
        </div>

        {showLedger && ledgerEntries.length > 0 && (
          <div className="mt-4 border-t border-border/30 pt-3">
            <div className="text-xs font-medium text-muted-foreground mb-2">Double-Entry Ledger</div>
            <div className="space-y-1">
              {ledgerEntries.map((entry, i) => (
                <motion.div
                  key={i}
                  className="flex items-center justify-between text-[10px] rounded border border-border/30 p-1.5"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: step >= i + 2 ? 1 : 0.3 }}
                >
                  <span className="text-red-400">DR: {entry.debit}</span>
                  <span className="font-mono">{entry.amount}</span>
                  <span className="text-green-400">CR: {entry.credit}</span>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Payment System Flow</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Idempotency: </span>
            Every payment operation uses an idempotency key. Retries with the same key return the original result, preventing double-charges.
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Double-entry: </span>
            Every money movement has equal debits and credits. The ledger always balances to zero, ensuring no money is lost or created.
          </p>
        </div>
      </div>
    </div>
  )
}
