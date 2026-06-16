import Link from 'next/link'
import { allUseCases } from '@/content/use-cases'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, Building2, BookOpen } from 'lucide-react'

export default function UseCasesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Use Cases</h1>
        <p className="mt-1 text-muted-foreground">
          Full end-to-end system design interview walkthroughs. Each use case simulates a complete 45-minute interview flow.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {allUseCases.map((useCase) => (
          <Link key={useCase.slug} href={`/use-cases/${useCase.slug}`}>
            <Card className="h-full transition-all hover:border-primary/50 hover:shadow-md">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg leading-snug">{useCase.name}</CardTitle>
                  <Badge
                    variant={useCase.difficulty === 'advanced' ? 'destructive' : 'secondary'}
                  >
                    {useCase.difficulty}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">{useCase.description}</p>

                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{useCase.estimatedMinutes} min</span>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                  <Building2 className="h-3.5 w-3.5" />
                  <div className="flex flex-wrap gap-1">
                    {useCase.company.map((c) => (
                      <Badge key={c} variant="outline" className="text-[10px] px-1.5 py-0">
                        {c}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{useCase.relatedTopics.length} related topics</span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
