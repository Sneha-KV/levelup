'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface TrieVizProps {
  problem: string
  speed: number
}

interface Step {
  nodes: { char: string; depth: number; isEnd: boolean; active: boolean }[]
  description: string
  done?: boolean
  searchResult?: string
}

function generateInsertSearchSteps(): Step[] {
  return [
    { nodes: [{ char: 'root', depth: 0, isEnd: false, active: true }], description: 'Empty trie with root node. Insert words: "cat", "car", "card".' },
    { nodes: [{ char: 'root', depth: 0, isEnd: false, active: false }, { char: 'c', depth: 1, isEnd: false, active: true }], description: 'Insert "cat": create node c.' },
    { nodes: [{ char: 'root', depth: 0, isEnd: false, active: false }, { char: 'c', depth: 1, isEnd: false, active: false }, { char: 'a', depth: 2, isEnd: false, active: true }], description: 'Insert "cat": create node a under c.' },
    { nodes: [{ char: 'root', depth: 0, isEnd: false, active: false }, { char: 'c', depth: 1, isEnd: false, active: false }, { char: 'a', depth: 2, isEnd: false, active: false }, { char: 't', depth: 3, isEnd: true, active: true }], description: 'Insert "cat": create node t, mark isEnd=true. "cat" inserted!' },
    { nodes: [{ char: 'root', depth: 0, isEnd: false, active: false }, { char: 'c', depth: 1, isEnd: false, active: false }, { char: 'a', depth: 2, isEnd: false, active: false }, { char: 't', depth: 3, isEnd: true, active: false }, { char: 'r', depth: 3, isEnd: true, active: true }], description: 'Insert "car": c->a exists! Create new branch r. Mark isEnd. Shared prefix "ca"!' },
    { nodes: [{ char: 'root', depth: 0, isEnd: false, active: false }, { char: 'c', depth: 1, isEnd: false, active: false }, { char: 'a', depth: 2, isEnd: false, active: false }, { char: 't', depth: 3, isEnd: true, active: false }, { char: 'r', depth: 3, isEnd: true, active: false }, { char: 'd', depth: 4, isEnd: true, active: true }], description: 'Insert "card": c->a->r exists! Add d under r. Mark isEnd. "card" done!' },
    { nodes: [{ char: 'root', depth: 0, isEnd: false, active: false }, { char: 'c', depth: 1, isEnd: false, active: true }, { char: 'a', depth: 2, isEnd: false, active: true }, { char: 't', depth: 3, isEnd: true, active: true }, { char: 'r', depth: 3, isEnd: true, active: false }, { char: 'd', depth: 4, isEnd: true, active: false }], description: 'Search "cat": traverse c->a->t. Node t has isEnd=true. Found!', searchResult: 'found' },
    { nodes: [{ char: 'root', depth: 0, isEnd: false, active: false }, { char: 'c', depth: 1, isEnd: false, active: true }, { char: 'a', depth: 2, isEnd: false, active: true }, { char: 't', depth: 3, isEnd: true, active: false }, { char: 'r', depth: 3, isEnd: true, active: false }, { char: 'd', depth: 4, isEnd: true, active: false }], description: 'Search "ca": traverse c->a. Node a has isEnd=false. Not a word! But startsWith("ca")=true.', searchResult: 'prefix only', done: true },
  ]
}

function generateAutocompleteSteps(): Step[] {
  return [
    { nodes: [{ char: 'root', depth: 0, isEnd: false, active: false }], description: 'Trie contains: "apple", "app", "apt", "bat", "bar". Type prefix to search.' },
    { nodes: [{ char: 'a', depth: 1, isEnd: false, active: true }, { char: 'p', depth: 2, isEnd: false, active: false }], description: 'Prefix "a": navigate to node a. DFS below finds: apple, app, apt.' },
    { nodes: [{ char: 'a', depth: 1, isEnd: false, active: false }, { char: 'p', depth: 2, isEnd: false, active: true }], description: 'Prefix "ap": navigate a->p. DFS finds: apple, app, apt.' },
    { nodes: [{ char: 'a', depth: 1, isEnd: false, active: false }, { char: 'p', depth: 2, isEnd: false, active: false }, { char: 'p', depth: 3, isEnd: true, active: true }], description: 'Prefix "app": navigate a->p->p. isEnd=true (word "app"). DFS also finds: apple.' },
    { nodes: [{ char: 'a', depth: 1, isEnd: false, active: false }, { char: 'p', depth: 2, isEnd: false, active: false }, { char: 'p', depth: 3, isEnd: true, active: false }, { char: 'l', depth: 4, isEnd: false, active: true }, { char: 'e', depth: 5, isEnd: true, active: true }], description: 'Prefix "apple": exact match found. Autocomplete narrows: only "apple" matches.', done: true },
  ]
}

function generateWordSearchSteps(): Step[] {
  return [
    { nodes: [{ char: 'o', depth: 1, isEnd: false, active: true }], description: 'Grid: [[o,a,t],[e,a,n]]. Dict trie has: "oat","eat","tan". DFS from (0,0)=o.' },
    { nodes: [{ char: 'o', depth: 1, isEnd: false, active: false }, { char: 'a', depth: 2, isEnd: false, active: true }], description: 'DFS (0,0)->o, (0,1)->a. Trie has o->a path. Continue!' },
    { nodes: [{ char: 'o', depth: 1, isEnd: false, active: false }, { char: 'a', depth: 2, isEnd: false, active: false }, { char: 't', depth: 3, isEnd: true, active: true }], description: 'DFS (0,2)->t. Trie o->a->t isEnd=true! Found "oat"!', searchResult: 'oat' },
    { nodes: [{ char: 'e', depth: 1, isEnd: false, active: true }, { char: 'a', depth: 2, isEnd: false, active: true }, { char: 't', depth: 3, isEnd: true, active: true }], description: 'New DFS from (1,0)=e. Path e->a->t. Found "eat"!', searchResult: 'eat' },
    { nodes: [{ char: 't', depth: 1, isEnd: false, active: true }, { char: 'a', depth: 2, isEnd: false, active: true }, { char: 'n', depth: 3, isEnd: true, active: true }], description: 'DFS from (0,2)=t. Path t->a->n. Found "tan"! All words found via trie-guided DFS.', searchResult: 'tan', done: true },
  ]
}

export function TrieViz({ problem, speed }: TrieVizProps) {
  const [currentStep, setCurrentStep] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const steps = problem === 'insert-search' ? generateInsertSearchSteps()
    : problem === 'autocomplete' ? generateAutocompleteSteps()
    : generateWordSearchSteps()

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
        <div className="flex flex-wrap justify-center gap-2">
          {step ? step.nodes.map((node, i) => (
            <motion.div key={i} className={`flex flex-col items-center`} style={{ marginLeft: node.depth * 4 }}>
              <motion.div className={`h-10 w-10 flex items-center justify-center rounded-full border-2 text-sm font-bold ${node.active ? 'border-yellow-500 bg-yellow-500/20 text-yellow-400' : node.isEnd ? 'border-green-500 bg-green-500/15 text-green-400' : 'border-border bg-muted/30 text-foreground'}`} animate={{ scale: node.active ? 1.2 : 1 }}>
                {node.char}
              </motion.div>
              <span className="text-[9px] text-muted-foreground mt-0.5">{node.isEnd ? 'END' : `d${node.depth}`}</span>
            </motion.div>
          )) : <span className="text-muted-foreground text-sm">Click Play to begin</span>}
        </div>
        {step?.searchResult && (
          <div className={`mt-3 text-center text-sm font-medium ${step.searchResult === 'found' || step.searchResult.length <= 4 ? 'text-green-400' : 'text-yellow-400'}`}>
            {step.searchResult === 'found' ? 'Word found!' : step.searchResult === 'prefix only' ? 'Prefix exists (not a complete word)' : `Found: "${step.searchResult}"`}
          </div>
        )}
      </div>

      <div className={`rounded-lg border p-4 text-sm ${step?.done ? 'border-green-500/40 bg-green-500/5' : 'bg-card/50'}`}>
        {step ? <p>{step.description}</p> : <p className="text-muted-foreground">Click Play or Step to begin.</p>}
      </div>

      <div className="space-y-3 rounded-xl border bg-card/50 p-5">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-violet-500" />
          <h4 className="font-semibold">{problem === 'insert-search' ? 'Insert & Search O(L)' : problem === 'autocomplete' ? 'Prefix-Based Autocomplete' : 'Word Search II (Trie+DFS)'}</h4>
        </div>
        <p className="text-sm text-foreground/80">
          {problem === 'insert-search' && 'Each path root-to-node is a prefix. Shared prefixes share nodes. Search/insert both O(L) where L = word length.'}
          {problem === 'autocomplete' && 'Navigate to prefix node, then DFS to collect all words below. Trie naturally groups words by prefix.'}
          {problem === 'word-search' && 'Build trie from dictionary. DFS on grid guided by trie - only explore paths matching a trie prefix. Prunes aggressively.'}
        </p>
      </div>
    </div>
  )
}
