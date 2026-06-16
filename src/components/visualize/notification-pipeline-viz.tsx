'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface NotificationPipelineVizProps {
  priority: string
  channel: string
  rateLimited: boolean
}

export function NotificationPipelineViz({ priority, channel, rateLimited }: NotificationPipelineVizProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [step, setStep] = useState(0)
  const [notifications, setNotifications] = useState(0)

  useEffect(() => { setStep(0) }, [priority, channel, rateLimited])

  useEffect(() => {
    if (!isRunning) return
    const iv = setInterval(() => {
      setStep((s) => {
        if (s >= 5) { setIsRunning(false); return 5 }
        return s + 1
      })
      setNotifications((n) => n + 1)
    }, 600)
    return () => clearInterval(iv)
  }, [isRunning])

  const isBlocked = rateLimited && priority !== 'critical'
  const stages = [
    { label: 'Event Trigger', active: step >= 1, color: 'blue' },
    { label: 'Priority Router', active: step >= 2, color: 'purple' },
    { label: rateLimited ? 'Rate Limited!' : 'Rate Check OK', active: step >= 3, color: isBlocked ? 'red' : 'green' },
    { label: isBlocked ? 'Batched/Digest' : `${channel.toUpperCase()} Delivery`, active: step >= 4, color: isBlocked ? 'orange' : 'cyan' },
    { label: isBlocked ? 'Queued' : 'Delivered', active: step >= 5, color: isBlocked ? 'orange' : 'green' },
  ]

  const priorityColor = priority === 'critical' ? 'text-red-400' : priority === 'high' ? 'text-orange-400' : priority === 'medium' ? 'text-yellow-400' : 'text-muted-foreground'

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => { setStep(0); setIsRunning(true) }}
          className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all"
        >
          {isRunning ? 'Sending...' : 'Send Notification'}
        </button>
        <div className="flex gap-2 text-xs">
          <span className={`rounded-full bg-card px-2 py-1 font-medium ${priorityColor}`}>{priority}</span>
          <span className="rounded-full bg-cyan-500/10 px-2 py-1 text-cyan-400">{channel}</span>
          <span className="text-muted-foreground">Sent: {notifications}</span>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between gap-1">
          {stages.map((stage, i) => (
            <div key={i} className="flex flex-col items-center gap-2 flex-1">
              <motion.div
                className={`h-12 w-12 rounded-lg border-2 flex items-center justify-center text-[9px] font-medium text-center px-0.5 ${stage.active ? `border-${stage.color}-500/60 bg-${stage.color}-500/10` : 'border-border bg-card'}`}
                animate={stage.active && step === i + 1 ? { scale: [1, 1.15, 1] } : {}}
                transition={{ duration: 0.3 }}
              >
                {stage.label.split(' ')[0]}
              </motion.div>
              <span className="text-[9px] text-muted-foreground text-center leading-tight">{stage.label}</span>
            </div>
          ))}
        </div>

        {isBlocked && step >= 3 && (
          <motion.div
            className="mt-4 text-center text-xs text-orange-400 border border-orange-500/30 rounded-lg p-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            User at rate limit. Notification batched into next digest (priority: {priority}).
          </motion.div>
        )}
        {!isBlocked && priority === 'critical' && step >= 3 && (
          <motion.div
            className="mt-4 text-center text-xs text-green-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            Critical notification bypasses rate limits - immediate delivery.
          </motion.div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Notification Pipeline</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Priority routing: </span>
            Critical (security alerts, 2FA) bypasses all limits. High/medium/low are subject to per-user rate limiting and channel preferences.
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Delivery: </span>
            {channel === 'push' && 'Push via APNs/FCM. Retry with backoff on failure, fall back to email after 3 attempts.'}
            {channel === 'email' && 'Email via SES/SendGrid. Track open rates, handle bounces and complaints.'}
            {channel === 'sms' && 'SMS via Twilio/SNS. Most expensive, reserved for critical (2FA, security).'}
            {channel === 'in-app' && 'In-app via WebSocket/polling. Lowest cost, highest engagement for active users.'}
          </p>
        </div>
      </div>
    </div>
  )
}
