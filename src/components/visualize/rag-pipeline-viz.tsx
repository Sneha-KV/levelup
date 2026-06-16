'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface RagPipelineVizProps {
  chunkingStrategy: string
  retrievalMethod: string
  topK: number
}

interface PipelineStage {
  id: string
  label: string
  icon: string
  color: string
}

const STAGES: PipelineStage[] = [
  { id: 'document', label: 'Document', icon: '📄', color: 'border-blue-500/40 bg-blue-500/10' },
  { id: 'chunks', label: 'Chunks', icon: '🧩', color: 'border-purple-500/40 bg-purple-500/10' },
  { id: 'embeddings', label: 'Embeddings', icon: '🔢', color: 'border-indigo-500/40 bg-indigo-500/10' },
  { id: 'vectordb', label: 'Vector DB', icon: '🗄️', color: 'border-cyan-500/40 bg-cyan-500/10' },
  { id: 'query', label: 'Query', icon: '❓', color: 'border-yellow-500/40 bg-yellow-500/10' },
  { id: 'retrieval', label: 'Retrieval', icon: '🔍', color: 'border-orange-500/40 bg-orange-500/10' },
  { id: 'reranking', label: 'Reranking', icon: '⚖️', color: 'border-pink-500/40 bg-pink-500/10' },
  { id: 'context', label: 'Context Assembly', icon: '📋', color: 'border-emerald-500/40 bg-emerald-500/10' },
  { id: 'llm', label: 'LLM', icon: '🧠', color: 'border-violet-500/40 bg-violet-500/10' },
  { id: 'answer', label: 'Answer', icon: '✅', color: 'border-green-500/40 bg-green-500/10' },
]

function getChunkVisual(strategy: string) {
  switch (strategy) {
    case 'fixed-size':
      return { blocks: [1, 1, 1, 1], desc: 'Uniform 512-token blocks' }
    case 'semantic':
      return { blocks: [0.6, 1.4, 0.8, 1.2], desc: 'Variable semantic boundaries' }
    case 'recursive':
      return { blocks: [1.5, 0.5, 0.3, 1.7], desc: 'Nested recursive splits' }
    case 'structure-aware':
      return { blocks: [2, 0.4, 0.4, 1.2, 0.4], desc: 'Section → paragraph → sentence hierarchy' }
    default:
      return { blocks: [1, 1, 1, 1], desc: 'Uniform blocks' }
  }
}

function getRetrievalQuality(method: string, topK: number, strategy: string): { precision: number; recall: number; latency: string } {
  let basePrecision = 0.7
  let baseRecall = 0.6
  let latency = '~50ms'

  if (method === 'bm25-only') {
    basePrecision = 0.65
    baseRecall = 0.7
    latency = '~20ms'
  } else if (method === 'vector-only') {
    basePrecision = 0.8
    baseRecall = 0.65
    latency = '~50ms'
  } else if (method === 'hybrid') {
    basePrecision = 0.85
    baseRecall = 0.8
    latency = '~80ms'
  }

  // topK affects recall vs precision trade-off
  const kFactor = Math.min(topK / 5, 1.5)
  const precision = Math.min(basePrecision * (1 - (kFactor - 1) * 0.15), 0.95)
  const recall = Math.min(baseRecall * kFactor, 0.95)

  // Chunking affects quality
  if (strategy === 'semantic') {
    basePrecision += 0.05
  } else if (strategy === 'recursive') {
    baseRecall += 0.05
  }

  return { precision: Math.round(Math.min(precision + 0.05, 0.95) * 100), recall: Math.round(Math.min(recall, 0.95) * 100), latency }
}

export function RagPipelineViz({ chunkingStrategy, retrievalMethod, topK }: RagPipelineVizProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [activeStage, setActiveStage] = useState(-1)
  const [dataParticles, setDataParticles] = useState<{ id: number; fromStage: number; progress: number }[]>([])
  const animRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const stageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const chunkVisual = getChunkVisual(chunkingStrategy)
  const quality = getRetrievalQuality(retrievalMethod, topK, chunkingStrategy)

  useEffect(() => {
    setActiveStage(-1)
    setIsPlaying(false)
    setDataParticles([])
  }, [chunkingStrategy, retrievalMethod, topK])

  useEffect(() => {
    if (!isPlaying) {
      if (animRef.current) clearInterval(animRef.current)
      if (stageTimerRef.current) clearTimeout(stageTimerRef.current)
      return
    }

    let currentStage = 0
    setActiveStage(0)

    const advanceStage = () => {
      currentStage++
      if (currentStage >= STAGES.length) {
        setIsPlaying(false)
        setActiveStage(STAGES.length - 1)
        return
      }
      setActiveStage(currentStage)
      stageTimerRef.current = setTimeout(advanceStage, 600)
    }

    stageTimerRef.current = setTimeout(advanceStage, 600)

    // Particle animation
    let particleId = 0
    animRef.current = setInterval(() => {
      setDataParticles((prev) => {
        const updated = prev
          .map((p) => ({ ...p, progress: p.progress + 5 }))
          .filter((p) => p.progress <= 100)
        if (Math.random() < 0.4 && currentStage < STAGES.length - 1) {
          updated.push({ id: particleId++, fromStage: currentStage, progress: 0 })
        }
        return updated
      })
    }, 50)

    return () => {
      if (animRef.current) clearInterval(animRef.current)
      if (stageTimerRef.current) clearTimeout(stageTimerRef.current)
    }
  }, [isPlaying])

  const handlePlay = () => {
    setActiveStage(-1)
    setDataParticles([])
    setIsPlaying(true)
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={handlePlay}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            isPlaying
              ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
          }`}
        >
          {isPlaying ? 'Playing...' : activeStage >= STAGES.length - 1 ? 'Replay' : 'Start Pipeline'}
        </button>
        <div className="flex gap-3 text-xs">
          <span className="rounded-full bg-purple-500/10 px-2 py-1 text-purple-400">
            Chunks: {chunkingStrategy}
          </span>
          <span className="rounded-full bg-orange-500/10 px-2 py-1 text-orange-400">
            Retrieval: {retrievalMethod}
          </span>
          <span className="rounded-full bg-cyan-500/10 px-2 py-1 text-cyan-400">
            Top-K: {topK}
          </span>
        </div>
      </div>

      {/* Pipeline Flow */}
      <div className="rounded-xl border bg-card/50 p-6 overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            RAG Pipeline Flow
          </span>
          <span className="text-xs text-muted-foreground">
            Stage: {activeStage >= 0 ? STAGES[activeStage]?.label : 'Ready'}
          </span>
        </div>

        {/* Stage Nodes */}
        <div className="flex items-center gap-1 min-w-[800px]">
          {STAGES.map((stage, i) => {
            const isActive = i === activeStage
            const isCompleted = i < activeStage
            const isPending = activeStage >= 0 && i > activeStage
            const isIdle = activeStage === -1

            return (
              <div key={stage.id} className="flex items-center">
                <motion.div
                  className={`relative flex flex-col items-center justify-center rounded-lg border-2 px-2 py-2 min-w-[76px] ${stage.color} ${
                    isActive ? 'ring-2 ring-primary/50 scale-105' : ''
                  } ${isCompleted ? 'opacity-70' : isPending ? 'opacity-30' : ''}`}
                  animate={{
                    scale: isActive ? 1.05 : 1,
                    opacity: isIdle ? 0.7 : isCompleted ? 0.7 : isPending ? 0.35 : 1,
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <span className="text-lg">{stage.icon}</span>
                  <span className="text-[9px] font-medium text-center mt-0.5 leading-tight">{stage.label}</span>

                  {/* Chunking strategy detail */}
                  {stage.id === 'chunks' && isActive && (
                    <motion.div
                      className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex gap-0.5"
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {chunkVisual.blocks.map((size, idx) => (
                        <div
                          key={idx}
                          className="bg-purple-400/60 rounded-sm"
                          style={{ width: `${size * 10}px`, height: '6px' }}
                        />
                      ))}
                    </motion.div>
                  )}

                  {/* Retrieval method detail */}
                  {stage.id === 'retrieval' && isActive && (
                    <motion.div
                      className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-[8px] text-center whitespace-nowrap"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      {retrievalMethod === 'bm25-only' && <span className="text-orange-400">BM25 keyword matching</span>}
                      {retrievalMethod === 'vector-only' && <span className="text-blue-400">Cosine similarity search</span>}
                      {retrievalMethod === 'hybrid' && <span className="text-emerald-400">BM25 + Vector fusion</span>}
                    </motion.div>
                  )}

                  {/* Context assembly detail */}
                  {stage.id === 'context' && isActive && (
                    <motion.div
                      className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[8px] text-emerald-400 whitespace-nowrap"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      Assembling top {topK} chunks
                    </motion.div>
                  )}
                </motion.div>

                {/* Arrow connector */}
                {i < STAGES.length - 1 && (
                  <div className="relative mx-0.5 w-4 flex items-center">
                    <div className={`w-full h-0.5 ${isCompleted ? 'bg-primary/60' : 'bg-muted-foreground/20'}`} />
                    <div className={`absolute right-0 w-0 h-0 border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent border-l-[4px] ${isCompleted ? 'border-l-primary/60' : 'border-l-muted-foreground/20'}`} />

                    {/* Data particles */}
                    <AnimatePresence>
                      {dataParticles
                        .filter((p) => p.fromStage === i)
                        .map((particle) => (
                          <motion.div
                            key={particle.id}
                            className="absolute top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-primary"
                            style={{ left: `${particle.progress}%` }}
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0 }}
                          />
                        ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Retrieval Paths Visualization */}
        <div className="mt-10 pt-4 border-t border-border/30">
          <div className="text-xs font-medium text-muted-foreground mb-3">Retrieval Path</div>
          <div className="flex items-center gap-4">
            {(retrievalMethod === 'bm25-only' || retrievalMethod === 'hybrid') && (
              <motion.div
                className="flex items-center gap-2 rounded-lg border border-orange-500/30 bg-orange-500/5 px-3 py-2"
                animate={{ opacity: activeStage >= 5 ? 1 : 0.3 }}
              >
                <div className="h-2 w-2 rounded-full bg-orange-400" />
                <span className="text-xs text-orange-300">BM25 (keyword)</span>
                <span className="text-[10px] text-muted-foreground">TF-IDF scoring</span>
              </motion.div>
            )}
            {(retrievalMethod === 'vector-only' || retrievalMethod === 'hybrid') && (
              <motion.div
                className="flex items-center gap-2 rounded-lg border border-blue-500/30 bg-blue-500/5 px-3 py-2"
                animate={{ opacity: activeStage >= 5 ? 1 : 0.3 }}
              >
                <div className="h-2 w-2 rounded-full bg-blue-400" />
                <span className="text-xs text-blue-300">Vector (semantic)</span>
                <span className="text-[10px] text-muted-foreground">Cosine similarity</span>
              </motion.div>
            )}
            {retrievalMethod === 'hybrid' && (
              <motion.div
                className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3 py-2"
                animate={{ opacity: activeStage >= 6 ? 1 : 0.3 }}
              >
                <div className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-xs text-emerald-300">RRF Fusion</span>
                <span className="text-[10px] text-muted-foreground">Reciprocal rank fusion</span>
              </motion.div>
            )}
            <div className="flex items-center gap-1 ml-auto">
              <span className="text-[10px] text-muted-foreground">Retrieved:</span>
              {Array.from({ length: Math.min(topK, 8) }).map((_, i) => (
                <motion.div
                  key={i}
                  className="h-4 w-3 rounded-sm bg-primary/30 border border-primary/40"
                  animate={{ opacity: activeStage >= 6 ? 1 : 0.2 }}
                  transition={{ delay: i * 0.05 }}
                />
              ))}
              {topK > 8 && <span className="text-[9px] text-muted-foreground">+{topK - 8}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Explanation Panel */}
      <RagExplanation
        chunkingStrategy={chunkingStrategy}
        retrievalMethod={retrievalMethod}
        topK={topK}
        quality={quality}
        activeStage={activeStage}
        isPlaying={isPlaying}
      />
    </div>
  )
}

function RagExplanation({
  chunkingStrategy,
  retrievalMethod,
  topK,
  quality,
  activeStage,
  isPlaying,
}: {
  chunkingStrategy: string
  retrievalMethod: string
  topK: number
  quality: { precision: number; recall: number; latency: string }
  activeStage: number
  isPlaying: boolean
}) {
  const retrievalLabel = retrievalMethod === 'hybrid' ? 'Hybrid Retrieval' : retrievalMethod === 'bm25-only' ? 'BM25 Retrieval' : 'Vector Retrieval'

  const chunkingExplanations: Record<string, { title: string; how: string; observation: string; tradeoff: string; realWorld: string }> = {
    'fixed-size': {
      title: 'Fixed-Size Chunking + ' + retrievalLabel,
      how: 'Documents are split into uniform chunks of fixed token count (e.g., 512 tokens with 50-token overlap). Each chunk is independently embedded into a dense vector using models like text-embedding-3-small. At query time, the user question is embedded and compared against all chunk embeddings using cosine similarity (vector) or keyword matching (BM25).',
      observation: 'Fixed chunks produce uniform blocks regardless of semantic boundaries. Some chunks will split mid-sentence or mid-paragraph, potentially separating related context. This can hurt retrieval precision when the answer spans a chunk boundary.',
      tradeoff: 'Simple to implement and predictable memory usage. But semantic coherence is sacrificed — a chunk might contain the end of one topic and the start of another, confusing the embedding model and reducing retrieval accuracy.',
      realWorld: 'LangChain CharacterTextSplitter, LlamaIndex SentenceSplitter with fixed size. Common in production due to simplicity. OpenAI Assistants API uses fixed chunking internally.',
    },
    semantic: {
      title: 'Semantic Chunking + ' + retrievalLabel,
      how: 'Documents are split at natural semantic boundaries — paragraph breaks, topic shifts, or embedding similarity drops between adjacent sentences. Each chunk represents a coherent unit of meaning. Embedding distances between consecutive sentences determine where to split.',
      observation: 'Notice the variable-width chunks — each represents a complete thought or topic. This produces higher-quality embeddings because the vector captures a coherent concept rather than arbitrary text spans. Retrieval precision improves.',
      tradeoff: 'Better retrieval quality and more meaningful context windows. But: more expensive to compute (requires embedding sentences first to find boundaries), chunks vary in size (complicates batching), and may produce very large chunks for dense content.',
      realWorld: 'LangChain SemanticChunker, LlamaIndex SemanticSplitterNodeParser. Used when retrieval quality matters more than indexing speed — knowledge bases, legal documents, technical documentation.',
    },
    recursive: {
      title: 'Recursive Chunking + ' + retrievalLabel,
      how: 'Documents are split hierarchically — first by headers/sections, then by paragraphs, then by sentences, recursively until chunks fit within the target size. This preserves document structure while respecting size limits. Parent-child relationships between chunks are maintained.',
      observation: 'Chunks nest within each other — a section chunk contains paragraph sub-chunks. This enables multi-level retrieval: retrieve the specific paragraph, but also access its parent section for broader context. The recursive structure mirrors document hierarchy.',
      tradeoff: 'Best preservation of document structure and context hierarchy. Enables "small-to-big" retrieval (find specific chunk, expand to parent for more context). But: more complex indexing, storage overhead for hierarchy, and harder to tune chunk sizes across different document types.',
      realWorld: 'LangChain RecursiveCharacterTextSplitter (most popular), LlamaIndex hierarchical node parser. The default choice for most RAG systems due to good balance of structure preservation and simplicity.',
    },
    'structure-aware': {
      title: 'Structure-Aware Chunking + ' + retrievalLabel,
      how: 'Documents are chunked based on their inherent structure — markdown headers, HTML tags, code blocks, table boundaries, list items. Each structural element becomes a chunk with metadata about its position in the document hierarchy (section title, page number, parent heading).',
      observation: 'Notice how chunks follow the document\'s own organization — a heading + its content stays together, tables are never split across chunks, code blocks remain intact. The metadata enables filtered retrieval (e.g., "only search within the API Reference section").',
      tradeoff: 'Highest fidelity to source structure and best metadata for filtering. But: requires document format parsing (markdown, HTML, PDF), doesn\'t work on unstructured text (emails, transcripts), and chunk sizes are determined by document structure rather than optimal retrieval sizes.',
      realWorld: 'Unstructured.io, LlamaParse, Docling (IBM). Essential for technical documentation, API docs, legal contracts with sections/clauses, and any document with meaningful structure. Used by most production doc Q&A systems.',
    },
  }

  const info = chunkingExplanations[chunkingStrategy] || chunkingExplanations.fixed

  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full bg-primary" />
        <h4 className="font-semibold">{info.title}</h4>
      </div>

      <div className="space-y-3 text-sm">
        <div>
          <p className="font-medium text-muted-foreground">How it works</p>
          <p className="mt-1 text-foreground/80">{info.how}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">What to observe</p>
          <p className="mt-1 text-foreground/80">{info.observation}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">Trade-off</p>
          <p className="mt-1 text-foreground/80">{info.tradeoff}</p>
        </div>
        <div>
          <p className="font-medium text-muted-foreground">Real-world usage</p>
          <p className="mt-1 text-foreground/80">{info.realWorld}</p>
        </div>
      </div>

      {/* Live Insights */}
      <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">Live Insights</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p>
              Estimated precision: <span className={`font-semibold ${quality.precision > 80 ? 'text-green-400' : quality.precision > 60 ? 'text-yellow-400' : 'text-red-400'}`}>{quality.precision}%</span>
              {' '} | Recall: <span className={`font-semibold ${quality.recall > 80 ? 'text-green-400' : quality.recall > 60 ? 'text-yellow-400' : 'text-red-400'}`}>{quality.recall}%</span>
              {' '} | Latency: <span className="font-semibold text-foreground">{quality.latency}</span>
            </p>
            <p>
              Top-K = {topK}: {topK <= 3 ? 'Low K favors precision — fewer but more relevant chunks in context. Risk: missing relevant information.' : topK <= 7 ? 'Balanced K provides good coverage without overwhelming the LLM context window.' : 'High K favors recall — more chunks retrieved but context may include noise. Risk: diluting signal, increasing token cost.'}
            </p>
            {retrievalMethod === 'hybrid' && (
              <p className="text-emerald-400">
                Hybrid retrieval combines lexical matching (exact terms) with semantic understanding (meaning). RRF fusion merges both ranked lists, capturing queries where keywords matter AND where meaning matters.
              </p>
            )}
            {retrievalMethod === 'bm25-only' && (
              <p className="text-orange-400">
                BM25 excels at exact keyword matches but misses synonyms and paraphrases. If the query uses different words than the document, relevant chunks may be missed entirely.
              </p>
            )}
            {chunkingStrategy === 'semantic' && (
              <p className="text-purple-400">
                Semantic chunking produces coherent embeddings, improving vector retrieval quality. Each chunk is a self-contained concept — the embedding captures its full meaning without noise from unrelated adjacent text.
              </p>
            )}
            {chunkingStrategy === 'structure-aware' && (
              <p className="text-purple-400">
                Structure-aware chunking preserves document hierarchy — headers, code blocks, tables stay intact. Enables metadata-filtered retrieval: &quot;search only within Section 3&quot; or &quot;find relevant API endpoints.&quot;
              </p>
            )}
            <p>
              Context window usage: ~{topK * (chunkingStrategy === 'fixed-size' ? 512 : chunkingStrategy === 'semantic' ? 600 : chunkingStrategy === 'structure-aware' ? 700 : 450)} tokens for {topK} chunks
              {topK * 600 > 4000 && ' — approaching context limits for smaller models, consider reducing K or using summarization'}
            </p>
          </div>
        </div>
    </div>
  )
}
