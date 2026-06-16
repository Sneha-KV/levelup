'use client'

import { Handle, Position } from '@xyflow/react'

export function SystemNode({ data, selected }: { data: Record<string, unknown>; selected?: boolean }) {
  const label = data.label as string
  const icon = data.icon as string
  const color = data.color as string

  return (
    <div
      className={`flex flex-col items-center gap-1 rounded-xl border-2 bg-card px-4 py-3 shadow-sm ${
        selected ? 'shadow-md border-primary' : 'border-border'
      }`}
      style={{ borderColor: selected ? color : undefined }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-background !bg-muted-foreground"
      />
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-background !bg-muted-foreground"
      />
      <span className="text-xl">{icon}</span>
      <span className="text-[11px] font-medium text-foreground whitespace-nowrap">{label}</span>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-background !bg-primary"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-background !bg-primary"
      />
    </div>
  )
}
