'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ChatMessageFlowVizProps {
  chatType: string
  recipientStatus: string
  encryption: boolean
  showReceipts: boolean
}

interface Message {
  id: number
  phase: 'send' | 'gateway' | 'queue' | 'deliver' | 'ack'
}

export function ChatMessageFlowViz({ chatType, recipientStatus, encryption, showReceipts }: ChatMessageFlowVizProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [msgId, setMsgId] = useState(0)

  const sendMessage = () => {
    const id = msgId
    setMsgId((p) => p + 1)
    setMessages((prev) => [...prev.slice(-6), { id, phase: 'send' }])

    setTimeout(() => setMessages((p) => p.map((m) => m.id === id ? { ...m, phase: 'gateway' } : m)), 400)
    if (recipientStatus === 'offline') {
      setTimeout(() => setMessages((p) => p.map((m) => m.id === id ? { ...m, phase: 'queue' } : m)), 800)
    } else {
      setTimeout(() => setMessages((p) => p.map((m) => m.id === id ? { ...m, phase: 'deliver' } : m)), 800)
      if (showReceipts) {
        setTimeout(() => setMessages((p) => p.map((m) => m.id === id ? { ...m, phase: 'ack' } : m)), 1200)
      }
    }
    setTimeout(() => setMessages((p) => p.filter((m) => m.id !== id)), 2000)
  }

  useEffect(() => {
    if (!isRunning) return
    const iv = setInterval(sendMessage, 1500)
    return () => clearInterval(iv)
  }, [isRunning, recipientStatus, showReceipts, msgId])

  const stages = [
    { label: 'Sender', color: 'blue' },
    { label: encryption ? 'Encrypt + WS Gateway' : 'WS Gateway', color: 'purple' },
    ...(recipientStatus === 'offline' ? [{ label: 'Offline Queue', color: 'orange' }] : []),
    { label: chatType === 'one-to-one' ? 'Recipient' : `Group (${chatType === 'group-large' ? '50' : '5'} members)`, color: 'green' },
    ...(showReceipts ? [{ label: 'Receipt', color: 'cyan' }] : []),
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${isRunning ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'}`}
        >
          {isRunning ? 'Stop' : 'Start Simulation'}
        </button>
        <div className="flex gap-2 text-xs">
          {encryption && <span className="rounded-full bg-purple-500/10 px-2 py-1 text-purple-400">E2E Encrypted</span>}
          <span className="rounded-full bg-blue-500/10 px-2 py-1 text-blue-400">{recipientStatus}</span>
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex items-center justify-between gap-2">
          {stages.map((stage, i) => (
            <div key={i} className="flex flex-col items-center gap-2 flex-1">
              <motion.div
                className={`h-14 w-14 rounded-lg border-2 border-${stage.color}-500/40 bg-${stage.color}-500/10 flex items-center justify-center`}
                animate={isRunning ? { scale: [1, 1.05, 1] } : {}}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
              >
                <span className="text-xs font-medium text-center">{stage.label.split(' ')[0]}</span>
              </motion.div>
              <span className="text-[10px] text-muted-foreground text-center">{stage.label}</span>
              {i < stages.length - 1 && (
                <div className="absolute" />
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 relative h-8">
          <AnimatePresence>
            {messages.map((msg) => {
              const phaseIndex = msg.phase === 'send' ? 0 : msg.phase === 'gateway' ? 1 : msg.phase === 'queue' ? 2 : msg.phase === 'deliver' ? stages.length - (showReceipts ? 2 : 1) : stages.length - 1
              const percent = (phaseIndex / (stages.length - 1)) * 100
              return (
                <motion.div
                  key={msg.id}
                  className="absolute h-3 w-3 rounded-full bg-primary"
                  initial={{ left: '0%', opacity: 0 }}
                  animate={{ left: `${percent}%`, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                />
              )
            })}
          </AnimatePresence>
          <div className="w-full border-t border-dashed border-muted-foreground/30 absolute top-1/2" />
        </div>
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Chat Message Flow</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">How it works: </span>
            Messages travel from sender through WebSocket gateways to recipients. {encryption ? 'E2E encryption ensures only endpoints can read content.' : ''} {recipientStatus === 'offline' ? 'Offline messages are queued and delivered on reconnect.' : 'Online delivery is near-instantaneous via persistent WebSocket.'}
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Fan-out: </span>
            {chatType === 'one-to-one' ? 'Direct delivery to single recipient gateway.' : chatType === 'group-large' ? 'Fan-out to 50 members — each gets a separate delivery through their connected gateway.' : 'Small group fan-out to 5 members.'}
          </p>
        </div>
      </div>
    </div>
  )
}
