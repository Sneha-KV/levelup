'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface SequenceDiagramVizProps {
  protocol: string
  scenario: string
  numClients: number
  showHeartbeats: boolean
}

interface Message {
  from: string
  to: string
  label: string
  type: 'data' | 'control' | 'heartbeat'
}

function getMessages(protocol: string, scenario: string, numClients: number, showHeartbeats: boolean): Message[] {
  const msgs: Message[] = []

  if (scenario === 'normal-flow') {
    msgs.push({ from: 'Client 1', to: 'Server', label: protocol === 'websocket' ? 'WS Upgrade' : protocol === 'sse' ? 'GET /events' : 'GET /poll', type: 'control' })
    msgs.push({ from: 'Server', to: 'Client 1', label: protocol === 'websocket' ? '101 Switching' : '200 OK (stream)', type: 'control' })
    msgs.push({ from: 'Client 1', to: 'Server', label: 'msg: "hello"', type: 'data' })
    if (numClients > 1) msgs.push({ from: 'Server', to: 'Client 2', label: 'broadcast: "hello"', type: 'data' })
    if (numClients > 2) msgs.push({ from: 'Server', to: 'Client 3', label: 'broadcast: "hello"', type: 'data' })
    if (showHeartbeats) msgs.push({ from: 'Server', to: 'Client 1', label: 'ping', type: 'heartbeat' })
  } else if (scenario === 'reconnection') {
    msgs.push({ from: 'Client 1', to: 'Server', label: 'Connection established', type: 'control' })
    msgs.push({ from: 'Server', to: 'Client 1', label: 'Connection dropped!', type: 'control' })
    msgs.push({ from: 'Client 1', to: 'Server', label: 'Retry (1s backoff)', type: 'control' })
    msgs.push({ from: 'Client 1', to: 'Server', label: 'Retry (2s backoff)', type: 'control' })
    msgs.push({ from: 'Server', to: 'Client 1', label: 'Reconnected + replay missed', type: 'control' })
  } else if (scenario === 'multiplexing') {
    msgs.push({ from: 'Client 1', to: 'Server', label: 'subscribe: chat', type: 'control' })
    msgs.push({ from: 'Client 1', to: 'Server', label: 'subscribe: notifications', type: 'control' })
    msgs.push({ from: 'Server', to: 'Client 1', label: 'chat: new message', type: 'data' })
    msgs.push({ from: 'Server', to: 'Client 1', label: 'notify: alert', type: 'data' })
  } else { // presence
    msgs.push({ from: 'Client 1', to: 'Server', label: 'join: room-1', type: 'control' })
    msgs.push({ from: 'Server', to: 'Client 1', label: 'members: [User2, User3]', type: 'data' })
    msgs.push({ from: 'Server', to: 'Client 2', label: 'user_joined: User1', type: 'data' })
    if (showHeartbeats) msgs.push({ from: 'Client 1', to: 'Server', label: 'presence: typing', type: 'heartbeat' })
  }

  return msgs
}

export function SequenceDiagramViz({ protocol, scenario, numClients, showHeartbeats }: SequenceDiagramVizProps) {
  const [playing, setPlaying] = useState(false)
  const [visibleCount, setVisibleCount] = useState(0)
  const messages = getMessages(protocol, scenario, numClients, showHeartbeats)

  const handleStart = () => {
    setVisibleCount(0)
    setPlaying(true)
    let count = 0
    const iv = setInterval(() => {
      count++
      if (count > messages.length) { clearInterval(iv); setPlaying(false); return }
      setVisibleCount(count)
    }, 500)
  }

  const msgColors: Record<string, string> = { data: 'border-blue-500/40 bg-blue-500/5', control: 'border-yellow-500/40 bg-yellow-500/5', heartbeat: 'border-muted-foreground/30 bg-muted/5' }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={handleStart} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          {visibleCount >= messages.length ? 'Replay' : 'Start Sequence'}
        </button>
        <span className="text-xs text-muted-foreground">{protocol} | {scenario}</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6 space-y-2">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Sequence Diagram</div>

        {messages.slice(0, visibleCount).map((msg, i) => (
          <motion.div
            key={i}
            className={`flex items-center gap-2 rounded-lg border p-2 ${msgColors[msg.type]}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <span className="text-[10px] font-medium w-16 text-right">{msg.from}</span>
            <span className="text-muted-foreground/40">→</span>
            <span className="text-[10px] font-medium w-16">{msg.to}</span>
            <span className="text-xs text-foreground/70 flex-1">{msg.label}</span>
          </motion.div>
        ))}

        {visibleCount === 0 && !playing && (
          <div className="text-xs text-muted-foreground text-center py-4">Press Start to see the message flow</div>
        )}
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Real-Time Communication</h4>
        <p className="text-sm text-foreground/80">
          {protocol === 'websocket' && 'WebSocket provides full-duplex communication over a single TCP connection. Lowest latency for bidirectional real-time messaging.'}
          {protocol === 'sse' && 'Server-Sent Events (SSE) provide server-to-client streaming over HTTP. Simpler than WebSocket but unidirectional. Auto-reconnects built-in.'}
          {protocol === 'long-polling' && 'Long-polling holds HTTP requests open until data is available. Works everywhere but adds latency and server overhead per connection.'}
          {protocol === 'websocket-with-fallback' && 'WebSocket with fallback tries WS first, falls back to SSE or long-polling in restrictive network environments.'}
        </p>
      </div>
    </div>
  )
}
