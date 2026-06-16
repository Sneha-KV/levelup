'use client'

import { useCallback, useMemo, useState } from 'react'
import {
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  BackgroundVariant,
  type Connection,
  type Node,
  type Edge,
  Panel,
  MarkerType,
} from '@xyflow/react'
import { SystemNode } from './system-node'
import { Trash2 } from 'lucide-react'

const COMPONENT_PALETTE = [
  { type: 'client', label: 'Client', icon: '💻', color: '#3B82F6' },
  { type: 'load-balancer', label: 'Load Balancer', icon: '⚖️', color: '#8B5CF6' },
  { type: 'server', label: 'API Server', icon: '🖥️', color: '#10B981' },
  { type: 'database', label: 'Database', icon: '🗄️', color: '#F59E0B' },
  { type: 'cache', label: 'Cache', icon: '⚡', color: '#EF4444' },
  { type: 'queue', label: 'Message Queue', icon: '📬', color: '#EC4899' },
  { type: 'cdn', label: 'CDN', icon: '🌐', color: '#06B6D4' },
  { type: 'storage', label: 'Object Storage', icon: '📦', color: '#F97316' },
  { type: 'worker', label: 'Worker', icon: '⚙️', color: '#6366F1' },
  { type: 'gateway', label: 'API Gateway', icon: '🚪', color: '#14B8A6' },
]

function DesignCanvasInner() {
  const nodeTypes = useMemo(() => ({ system: SystemNode }), [])
  const [nodes, setNodes, onNodesChange] = useNodesState([] as Node[])
  const [edges, setEdges, onEdgesChange] = useEdgesState([] as Edge[])
  const [nodeCount, setNodeCount] = useState(0)

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            type: 'smoothstep',
            animated: true,
            markerEnd: { type: MarkerType.ArrowClosed, width: 15, height: 15 },
            style: { strokeWidth: 2 },
          },
          eds
        )
      )
    },
    [setEdges]
  )

  const addNode = useCallback(
    (component: (typeof COMPONENT_PALETTE)[0]) => {
      const newNode: Node = {
        id: `node-${nodeCount}`,
        type: 'system',
        position: { x: 150 + (nodeCount % 4) * 200, y: 80 + Math.floor(nodeCount / 4) * 150 },
        draggable: true,
        data: {
          label: component.label,
          icon: component.icon,
          color: component.color,
          componentType: component.type,
        },
      }
      setNodes((nds) => [...nds, newNode])
      setNodeCount((c) => c + 1)
    },
    [nodeCount, setNodes]
  )

  const clearCanvas = useCallback(() => {
    setNodes([])
    setEdges([])
    setNodeCount(0)
  }, [setNodes, setEdges])

  return (
    <div className="flex flex-col gap-3">
      {/* Palette */}
      <div className="flex flex-wrap gap-2 rounded-lg border bg-card/50 p-3">
        <span className="mr-2 flex items-center text-xs font-medium text-muted-foreground">Components:</span>
        {COMPONENT_PALETTE.map((component) => (
          <button
            key={component.type}
            onClick={() => addNode(component)}
            className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium transition-all hover:border-primary/50 hover:bg-accent active:scale-95"
          >
            <span>{component.icon}</span>
            <span>{component.label}</span>
          </button>
        ))}
        <div className="ml-auto flex gap-2">
          <button
            onClick={clearCanvas}
            className="flex items-center gap-1.5 rounded-md border border-red-500/30 bg-red-500/5 px-2.5 py-1.5 text-xs font-medium text-red-400 transition-all hover:bg-red-500/10"
          >
            <Trash2 className="h-3 w-3" />
            Clear
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="h-[500px] rounded-lg border bg-background overflow-hidden">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          deleteKeyCode="Backspace"
          className="bg-background"
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
          nodesDraggable={true}
          nodesConnectable={true}
          elementsSelectable={true}
        >
          <Controls className="!bg-card !border-border !rounded-lg !shadow-none" />
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} className="!bg-background" color="hsl(var(--muted-foreground) / 0.15)" />
          <Panel position="bottom-center" className="!mb-2">
            <div className="rounded-md bg-card/90 border border-border px-3 py-1.5 text-[11px] text-muted-foreground backdrop-blur">
              Click components above to add • Drag nodes to position • Drag from handles to connect • Backspace to delete
            </div>
          </Panel>
        </ReactFlow>
      </div>
    </div>
  )
}

export function DesignCanvas() {
  return (
    <ReactFlowProvider>
      <DesignCanvasInner />
    </ReactFlowProvider>
  )
}
