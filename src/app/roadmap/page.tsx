import { RoadmapView } from '@/components/roadmap/roadmap-view'

export default function RoadmapPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Learning Roadmaps</h1>
        <p className="mt-1 text-muted-foreground">
          Structured paths from beginner to advanced — follow the order for each domain
        </p>
      </div>
      <RoadmapView />
    </div>
  )
}
