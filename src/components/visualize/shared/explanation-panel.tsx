'use client'

interface ExplanationPanelProps {
  title: string
  color?: string
  sections: {
    label: string
    content: string
  }[]
  insights?: {
    label: string
    items: { text: string; color?: string }[]
  }
}

export function ExplanationPanel({ title, color = 'bg-primary', sections, insights }: ExplanationPanelProps) {
  return (
    <div className="space-y-3 rounded-xl border bg-card/50 p-5">
      <div className="flex items-center gap-2">
        <div className={`h-2.5 w-2.5 rounded-full ${color}`} />
        <h4 className="font-semibold">{title}</h4>
      </div>

      <div className="space-y-3 text-sm">
        {sections.map((section, i) => (
          <div key={i}>
            <p className="font-medium text-muted-foreground">{section.label}</p>
            <p className="mt-1 text-foreground/80">{section.content}</p>
          </div>
        ))}
      </div>

      {insights && insights.items.length > 0 && (
        <div className="mt-4 space-y-2 border-t border-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">{insights.label}</p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            {insights.items.map((item, i) => (
              <p key={i} className={item.color || ''}>{item.text}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
