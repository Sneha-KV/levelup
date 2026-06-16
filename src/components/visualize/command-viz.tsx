'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface CommandVizProps {
  commandVariant: string
  queueSize: number
  executionMode: string
}

interface Command {
  id: number
  name: string
  status: 'queued' | 'executed' | 'undone'
}

export function CommandViz({ commandVariant, queueSize, executionMode }: CommandVizProps) {
  const [commands, setCommands] = useState<Command[]>([])
  const [undoStack, setUndoStack] = useState<Command[]>([])
  const [nextId, setNextId] = useState(0)

  const COMMAND_NAMES = ['Insert "Hello"', 'Bold', 'Delete word', 'Indent', 'Paste', 'Format', 'Move cursor', 'Italic']

  const execute = () => {
    if (commands.length >= queueSize) return
    const cmd: Command = { id: nextId, name: COMMAND_NAMES[nextId % COMMAND_NAMES.length], status: executionMode === 'queued' ? 'queued' : 'executed' }
    setCommands((prev) => [...prev, cmd])
    setNextId((n) => n + 1)
    if (executionMode === 'queued') {
      setTimeout(() => setCommands((prev) => prev.map((c) => c.id === cmd.id ? { ...c, status: 'executed' } : c)), 500)
    }
  }

  const undo = () => {
    if (commandVariant !== 'undoable' || commands.length === 0) return
    const last = commands[commands.length - 1]
    setCommands((prev) => prev.slice(0, -1))
    setUndoStack((prev) => [...prev, { ...last, status: 'undone' }])
  }

  const redo = () => {
    if (undoStack.length === 0) return
    const last = undoStack[undoStack.length - 1]
    setUndoStack((prev) => prev.slice(0, -1))
    setCommands((prev) => [...prev, { ...last, status: 'executed' }])
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button onClick={execute} className="rounded-lg px-3 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all">
            Execute Command
          </button>
          {commandVariant === 'undoable' && (
            <>
              <button onClick={undo} disabled={commands.length === 0} className="rounded-lg px-3 py-2 text-sm font-medium bg-orange-500/10 text-orange-400 hover:bg-orange-500/20 transition-all disabled:opacity-30">
                Undo
              </button>
              <button onClick={redo} disabled={undoStack.length === 0} className="rounded-lg px-3 py-2 text-sm font-medium bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-all disabled:opacity-30">
                Redo
              </button>
            </>
          )}
        </div>
        <span className="text-xs text-muted-foreground">{commands.length}/{queueSize} capacity</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex gap-6">
          {/* Command Queue */}
          <div className="flex-1">
            <div className="text-xs font-medium text-muted-foreground mb-2">Command {executionMode === 'queued' ? 'Queue' : 'History'}</div>
            <div className="space-y-1 min-h-[80px]">
              <AnimatePresence>
                {commands.map((cmd) => (
                  <motion.div
                    key={cmd.id}
                    className={`text-[10px] font-mono rounded border p-1.5 ${cmd.status === 'executed' ? 'border-green-500/40 bg-green-500/5 text-green-400' : 'border-yellow-500/40 bg-yellow-500/5 text-yellow-400'}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                  >
                    {cmd.status === 'queued' ? 'Q' : 'V'} {cmd.name}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Undo Stack */}
          {commandVariant === 'undoable' && (
            <div className="flex-1">
              <div className="text-xs font-medium text-muted-foreground mb-2">Undo Stack</div>
              <div className="space-y-1 min-h-[80px]">
                <AnimatePresence>
                  {undoStack.map((cmd) => (
                    <motion.div
                      key={`undo-${cmd.id}`}
                      className="text-[10px] font-mono rounded border border-orange-500/40 bg-orange-500/5 text-orange-400 p-1.5"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      {cmd.name} (undone)
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <h4 className="font-semibold">Command Pattern</h4>
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Purpose: </span>
            Encapsulate a request as an object. Enables undo/redo, queuing, logging, and macro recording.
          </p>
          <p className="text-foreground/80">
            <span className="font-medium text-muted-foreground">Variant: </span>
            {commandVariant === 'undoable' && 'Undoable commands store state needed to reverse the operation.'}
            {commandVariant === 'simple' && 'Simple fire-and-forget commands. Good for task queues and job processing.'}
            {commandVariant === 'macro-command' && 'Macro: composite command that records and replays a sequence as one unit.'}
          </p>
        </div>
      </div>
    </div>
  )
}
