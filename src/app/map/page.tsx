import { Card, CardContent } from '@/components/ui/card'
import { Map } from 'lucide-react'

export default function MapPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight">Knowledge Map</h1>
      <p className="mt-1 text-muted-foreground">
        Visual graph of concepts and their connections across domains
      </p>
      <Card className="mt-8 border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Map className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <h3 className="text-lg font-semibold">Coming Soon</h3>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            An interactive knowledge graph showing how concepts connect across domains will be available in Phase 3.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
