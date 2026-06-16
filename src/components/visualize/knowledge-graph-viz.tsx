'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface KnowledgeGraphVizProps {
  constructionMethod: string
  queryType: string
  traversalDepth: number
  showCommunities: boolean
}

const NODES = [
  { id: 'A', label: 'Claude', x: 50, y: 30, community: 0 },
  { id: 'B', label: 'Anthropic', x: 25, y: 50, community: 0 },
  { id: 'C', label: 'LLM', x: 75, y: 50, community: 0 },
  { id: 'D', label: 'GPT-4', x: 85, y: 30, community: 1 },
  { id: 'E', label: 'OpenAI', x: 95, y: 50, community: 1 },
  { id: 'F', label: 'RAG', x: 50, y: 70, community: 2 },
  { id: 'G', label: 'Vector DB', x: 30, y: 80, community: 2 },
  { id: 'H', label: 'Embeddings', x: 70, y: 80, community: 2 },
]

const EDGES = [
  { from: 'A', to: 'B', label: 'made_by' },
  { from: 'A', to: 'C', label: 'is_a' },
  { from: 'D', to: 'C', label: 'is_a' },
  { from: 'D', to: 'E', label: 'made_by' },
  { from: 'C', to: 'F', label: 'used_in' },
  { from: 'F', to: 'G', label: 'requires' },
  { from: 'F', to: 'H', label: 'uses' },
  { from: 'H', to: 'G', label: 'stored_in' },
]

const COMMUNITY_COLORS = ['border-blue-500/40 bg-blue-500/5', 'border-purple-500/40 bg-purple-500/5', 'border-emerald-500/40 bg-emerald-500/5']

export function KnowledgeGraphViz({ constructionMethod, queryType, traversalDepth, showCommunities }: KnowledgeGraphVizProps) {
  const [activeNode, setActiveNode] = useState<string | null>(null)
  const [queried, setQueried] = useState(false)

  const getReachable = (startId: string, depth: number): Set<string> => {
    const visited = new Set<string>([startId])
    let frontier = [startId]
    for (let d = 0; d < depth; d++) {
      const next: string[] = []
      for (const node of frontier) {
        EDGES.forEach(e => {
          if (e.from === node && !visited.has(e.to)) { visited.add(e.to); next.push(e.to) }
          if (e.to === node && !visited.has(e.from)) { visited.add(e.from); next.push(e.from) }
        })
      }
      frontier = next
    }
    return visited
  }

  const handleQuery = () => { setQueried(true); setActiveNode('A') }
  const reachable = activeNode ? getReachable(activeNode, traversalDepth) : new Set<string>()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={handleQuery} className="rounded-lg px-4 py-2 text-sm font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20">
          {queried ? 'Re-Query' : 'Run Query'}
        </button>
        <span className="text-xs text-muted-foreground">{queryType} | depth {traversalDepth}</span>
      </div>

      <div className="rounded-xl border bg-card/50 p-6">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Knowledge Graph</div>
        <div className="relative h-56">
          {/* Edges */}
          <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
            {EDGES.map((edge) => {
              const from = NODES.find(n => n.id === edge.from)!
              const to = NODES.find(n => n.id === edge.to)!
              const highlighted = queried && reachable.has(edge.from) && reachable.has(edge.to)
              return (
                <line key={`${edge.from}-${edge.to}`} x1={`${from.x}%`} y1={`${from.y}%`} x2={`${to.x}%`} y2={`${to.y}%`}
                  stroke={highlighted ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground) / 0.2)'}
                  strokeWidth={highlighted ? 2 : 1} />
              )
            })}
          </svg>
          {/* Nodes */}
          {NODES.map((node) => {
            const isActive = queried && reachable.has(node.id)
            const communityClass = showCommunities ? COMMUNITY_COLORS[node.community] : 'border-border bg-background/80'
            return (
              <motion.div
                key={node.id}
                className={`absolute rounded-lg border-2 px-2 py-1 text-xs font-medium cursor-pointer ${communityClass} ${isActive ? 'ring-2 ring-primary/50' : queried ? 'opacity-30' : ''}`}
                style={{ left: `${node.x}%`, top: `${node.y}%`, transform: 'translate(-50%, -50%)', zIndex: 1 }}
                onClick={() => { setActiveNode(node.id); setQueried(true) }}
                animate={{ scale: node.id === activeNode ? 1.15 : 1 }}
              >
                {node.label}
              </motion.div>
            )
          })}
        </div>
      </div>

      <div className="rounded-xl border bg-card/50 p-5 space-y-2">
        <h4 className="font-semibold text-sm">Knowledge Graph Traversal</h4>
        <p className="text-sm text-foreground/80">
          {queryType === 'entity-lookup' && 'Entity lookup retrieves direct facts about a single node and its immediate neighbors.'}
          {queryType === 'multi-hop' && `Multi-hop queries traverse ${traversalDepth} edges from the start node, discovering indirect relationships.`}
          {queryType === 'global-theme' && 'Global queries use community summaries to answer thematic questions that span the entire graph.'}
          {queryType === 'path-finding' && 'Path finding discovers the shortest connection between two entities through intermediate nodes.'}
          {constructionMethod === 'llm-extracted' && ' Entities and relationships are extracted from text by an LLM.'}
        </p>
      </div>
    </div>
  )
}
