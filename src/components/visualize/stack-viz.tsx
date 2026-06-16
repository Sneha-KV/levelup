'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface StackVizProps {
  problem: string
  speed: number
}

interface Step {
  stack: string[]
  input: string[]
  action: 'push' | 'pop' | 'match' | 'check'
  description: string
  done?: boolean
  valid?: boolean
  output?: number[]
}

function generateValidParenthesesSteps(): Step[] {
  // Input: "({[]})"
  return [
    { stack: [], input: ['(', '{', '[', ']', '}', ')'], action: 'check', description: 'Validate "({[]})". Push openers, pop and match on closers.' },
    { stack: ['('], input: ['{', '[', ']', '}', ')'], action: 'push', description: 'Char "(": opener. Push to stack. Stack: ["("].' },
    { stack: ['(', '{'], input: ['[', ']', '}', ')'], action: 'push', description: 'Char "{": opener. Push to stack. Stack: ["(","{"].' },
    { stack: ['(', '{', '['], input: [']', '}', ')'], action: 'push', description: 'Char "[": opener. Push to stack. Stack: ["(","{","["].' },
    { stack: ['(', '{'], input: ['}', ')'], action: 'match', description: 'Char "]": closer. Pop "[". Match! Stack: ["(","{"].' },
    { stack: ['('], input: [')'], action: 'match', description: 'Char "}": closer. Pop "{". Match! Stack: ["("].' },
    { stack: [], input: [], action: 'match', description: 'Char ")": closer. Pop "(". Match! Stack empty. Valid!', valid: true, done: true },
  ]
}

function generateDailyTemperaturesSteps(): Step[] {
  // temps = [73, 74, 75, 71, 69, 72, 76, 73]
  return [
    { stack: [], input: ['73','74','75','71','69','72','76','73'], action: 'check', description: 'Temps: [73,74,75,71,69,72,76,73]. Monotonic decreasing stack of indices.', output: [0,0,0,0,0,0,0,0] },
    { stack: ['73'], input: ['74','75','71','69','72','76','73'], action: 'push', description: 'Push 73 (idx 0). Stack: [73].', output: [0,0,0,0,0,0,0,0] },
    { stack: ['74'], input: ['75','71','69','72','76','73'], action: 'pop', description: '74 > 73: pop 73. answer[0]=1 day. Push 74. Stack: [74].', output: [1,0,0,0,0,0,0,0] },
    { stack: ['75'], input: ['71','69','72','76','73'], action: 'pop', description: '75 > 74: pop 74. answer[1]=1. Push 75. Stack: [75].', output: [1,1,0,0,0,0,0,0] },
    { stack: ['75', '71', '69'], input: ['72','76','73'], action: 'push', description: '71<75: push. 69<71: push. Stack: [75,71,69]. Monotonic decreasing.', output: [1,1,0,0,0,0,0,0] },
    { stack: ['75', '72'], input: ['76','73'], action: 'pop', description: '72>69: pop(ans[4]=1). 72>71: pop(ans[3]=2). Push 72. Stack: [75,72].', output: [1,1,0,2,1,0,0,0] },
    { stack: ['76'], input: ['73'], action: 'pop', description: '76>72: pop(ans[5]=1). 76>75: pop(ans[2]=4). Push 76. Stack: [76].', output: [1,1,4,2,1,1,0,0] },
    { stack: ['76', '73'], input: [], action: 'push', description: '73<76: push. Done! Remaining in stack get 0 (no warmer day). Answer: [1,1,4,2,1,1,0,0].', output: [1,1,4,2,1,1,0,0], done: true },
  ]
}

function generateEvaluateRpnSteps(): Step[] {
  // Expression: 2 1 + 3 * = (2+1)*3 = 9
  return [
    { stack: [], input: ['2', '1', '+', '3', '*'], action: 'check', description: 'Evaluate RPN: "2 1 + 3 *" = (2+1)*3. Push numbers, apply ops.' },
    { stack: ['2'], input: ['1', '+', '3', '*'], action: 'push', description: 'Token "2": number. Push. Stack: [2].' },
    { stack: ['2', '1'], input: ['+', '3', '*'], action: 'push', description: 'Token "1": number. Push. Stack: [2, 1].' },
    { stack: ['3'], input: ['3', '*'], action: 'pop', description: 'Token "+": pop 1 and 2. Compute 2+1=3. Push 3. Stack: [3].' },
    { stack: ['3', '3'], input: ['*'], action: 'push', description: 'Token "3": number. Push. Stack: [3, 3].' },
    { stack: ['9'], input: [], action: 'pop', description: 'Token "*": pop 3 and 3. Compute 3*3=9. Push 9. Stack: [9]. Result: 9!', done: true },
  ]
}

export function StackViz({ problem, speed }: StackVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = problem === 'valid-parentheses' ? generateValidParenthesesSteps()
    : problem === 'daily-temperatures' ? generateDailyTemperaturesSteps()
    : generateEvaluateRpnSteps()

  const step = currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null

  useEffect(() => { setCurrentStep(-1); setIsPlaying(false); if (intervalRef.current) clearInterval(intervalRef.current) }, [problem])

  useEffect(() => {
    if (!isPlaying) { if (intervalRef.current) clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => { if (prev >= steps.length - 1) { setIsPlaying(false); return prev } return prev + 1 })
    }, 2500 / speed)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isPlaying, speed, steps.length])

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button onClick={() => { setIsPlaying(false); setCurrentStep(-1) }} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">Reset</button>
        <button onClick={() => { setIsPlaying(false); setCurrentStep((p) => Math.max(p - 1, -1)) }} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">&larr; Step</button>
        <button onClick={() => { if (currentStep >= steps.length - 1) setCurrentStep(-1); setIsPlaying(!isPlaying) }} className={`rounded-md px-4 py-1.5 text-xs font-medium ${isPlaying ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>{isPlaying ? 'Pause' : 'Play'}</button>
        <button onClick={() => { setIsPlaying(false); setCurrentStep((p) => Math.min(p + 1, steps.length - 1)) }} className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-accent">Step &rarr;</button>
        <span className="ml-auto text-xs text-muted-foreground">Step {Math.max(0, currentStep + 1)} / {steps.length}</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="flex justify-center gap-8">
          <div className="flex flex-col items-center gap-1">
            <div className="text-xs text-muted-foreground font-medium mb-1">Stack (top right)</div>
            <div className="flex gap-0.5">
              {step && step.stack.length > 0 ? step.stack.map((item, i) => (
                <motion.div key={i} className={`h-10 w-10 flex items-center justify-center rounded-lg border-2 text-xs font-bold ${i === step.stack.length - 1 ? 'border-primary bg-primary/15 text-primary' : 'border-border bg-muted/30'}`} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                  {item}
                </motion.div>
              )) : <span className="text-muted-foreground text-xs h-10 flex items-center">[ empty ]</span>}
            </div>
          </div>
          {step?.output && (
            <div className="flex flex-col items-center gap-1">
              <div className="text-xs text-muted-foreground font-medium mb-1">Answer</div>
              <div className="flex gap-0.5">
                {step.output.map((v, i) => (
                  <span key={i} className={`h-10 w-7 flex items-center justify-center rounded text-[10px] font-mono ${v > 0 ? 'bg-green-500/10 text-green-400' : 'bg-muted/20 text-muted-foreground/50'}`}>{v}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={`rounded-lg border p-4 text-sm ${step?.done ? (step.valid === false ? 'border-red-500/40 bg-red-500/5' : 'border-green-500/40 bg-green-500/5') : 'bg-card/50'}`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step to begin.</p>}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-rose-500" />
          <h4 className="font-semibold">{problem === 'valid-parentheses' ? 'Bracket Matching (LIFO)' : problem === 'daily-temperatures' ? 'Monotonic Stack' : 'Postfix Evaluation'}</h4>
        </div>
        <p className="text-sm text-foreground/80">
          {problem === 'valid-parentheses' && 'Push openers, pop on closers and verify match. Stack empty at end = valid. LIFO matches innermost brackets first.'}
          {problem === 'daily-temperatures' && 'Monotonic decreasing stack: when new temp > top, pop and record wait days. Each element pushed/popped once = O(n).'}
          {problem === 'evaluate-rpn' && 'Numbers push to stack. Operators pop two operands, compute, push result. Stack naturally handles precedence in postfix.'}
        </p>
      </div>
    </div>
  )
}
