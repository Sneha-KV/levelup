import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getUseCase, allUseCases } from '@/content/use-cases'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ClipboardList,
  Calculator,
  Network,
  Search,
  Scale,
  TrendingUp,
  ExternalLink,
  Clock,
  Building2,
  ArrowLeft,
} from 'lucide-react'

export function generateStaticParams() {
  return allUseCases.map((uc) => ({ slug: uc.slug }))
}

export default async function UseCaseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const useCase = getUseCase(slug)

  if (!useCase) {
    notFound()
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-6">
        <Link
          href="/use-cases"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Use Cases
        </Link>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h1 className="text-3xl font-bold tracking-tight">{useCase.name}</h1>
          <Badge variant={useCase.difficulty === 'advanced' ? 'destructive' : 'secondary'}>
            {useCase.difficulty}
          </Badge>
        </div>
        <p className="text-muted-foreground mb-4">{useCase.description}</p>
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {useCase.estimatedMinutes} minutes
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-4 w-4" />
            {useCase.company.join(', ')}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {useCase.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      {/* Step 1: Requirements */}
      <section className="mb-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10">
                <ClipboardList className="h-4 w-4 text-blue-500" />
              </div>
              <div>
                <CardTitle>Step 1: Requirements Gathering</CardTitle>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Clarify scope, define functional and non-functional requirements
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold mb-2 text-blue-400">Clarifying Questions</h4>
              <ul className="space-y-2">
                {useCase.flow.requirements.clarifyingQuestions.map((q, i) => (
                  <li key={i} className="text-sm text-muted-foreground pl-4 border-l-2 border-blue-500/30">
                    {q}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-2 text-green-400">Functional Requirements</h4>
              <ul className="space-y-1.5">
                {useCase.flow.requirements.functional.map((r, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-green-500 mt-0.5 shrink-0">&#10003;</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-2 text-amber-400">Non-Functional Requirements</h4>
              <ul className="space-y-1.5">
                {useCase.flow.requirements.nonFunctional.map((r, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-amber-500 mt-0.5 shrink-0">&#9679;</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Step 2: Estimation */}
      <section className="mb-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10">
                <Calculator className="h-4 w-4 text-purple-500" />
              </div>
              <div>
                <CardTitle>Step 2: Back-of-Envelope Estimation</CardTitle>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Quantify scale to drive design decisions
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold mb-2 text-purple-400">Assumptions</h4>
              <ul className="space-y-1.5">
                {useCase.flow.estimation.assumptions.map((a, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-purple-500 mt-0.5 shrink-0">&#8226;</span>
                    {a}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-3 text-purple-400">Calculations</h4>
              <div className="grid gap-2">
                {useCase.flow.estimation.calculations.map((calc, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2 text-sm"
                  >
                    <span className="text-muted-foreground">{calc.label}</span>
                    <span className="font-mono text-xs font-medium">{calc.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Step 3: High-Level Design */}
      <section className="mb-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10">
                <Network className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <CardTitle>Step 3: High-Level Design</CardTitle>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Define system components and their interactions
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold mb-2 text-emerald-400">Components</h4>
              <div className="flex flex-wrap gap-2">
                {useCase.flow.highLevel.components.map((comp, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">
                    {comp}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-2 text-emerald-400">Description</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {useCase.flow.highLevel.description}
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-2 text-emerald-400">Architecture</h4>
              <pre className="text-xs font-mono text-muted-foreground bg-muted/50 rounded-md p-4 overflow-x-auto whitespace-pre-wrap">
                {useCase.flow.highLevel.diagram}
              </pre>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Step 4: Deep Dive */}
      <section className="mb-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/10">
                <Search className="h-4 w-4 text-orange-500" />
              </div>
              <div>
                <CardTitle>Step 4: Deep Dive</CardTitle>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Detailed exploration of key design decisions
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {useCase.flow.deepDive.sections.map((section, i) => (
              <details key={i} className="group">
                <summary className="flex cursor-pointer items-center gap-2 rounded-md bg-muted/50 px-4 py-3 text-sm font-medium hover:bg-muted transition-colors">
                  <span className="text-orange-500 font-mono text-xs">{i + 1}.</span>
                  {section.title}
                </summary>
                <div className="mt-3 pl-4 border-l-2 border-orange-500/20">
                  <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {section.content}
                  </div>
                </div>
              </details>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* Step 5: Trade-offs */}
      <section className="mb-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10">
                <Scale className="h-4 w-4 text-rose-500" />
              </div>
              <div>
                <CardTitle>Step 5: Trade-offs</CardTitle>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Key design decisions and their justifications
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {useCase.flow.tradeoffs.decisions.map((d, i) => (
                <div key={i} className="rounded-md border border-border/50 p-4">
                  <h4 className="text-sm font-semibold mb-3">{d.decision}</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                    <div className="rounded bg-muted/30 p-2.5">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Option A</p>
                      <p className="text-xs">{d.option1}</p>
                    </div>
                    <div className="rounded bg-muted/30 p-2.5">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Option B</p>
                      <p className="text-xs">{d.option2}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Badge variant="default" className="shrink-0 text-[10px]">Chosen</Badge>
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{d.chosen}</span>
                      {' — '}{d.why}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Step 6: Scalability */}
      <section className="mb-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10">
                <TrendingUp className="h-4 w-4 text-cyan-500" />
              </div>
              <div>
                <CardTitle>Step 6: Scalability</CardTitle>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Identifying bottlenecks and scaling strategies
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold mb-2 text-red-400">Bottlenecks</h4>
              <ul className="space-y-1.5">
                {useCase.flow.scalability.bottlenecks.map((b, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-red-500 mt-0.5 shrink-0">&#9888;</span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-2 text-cyan-400">Solutions</h4>
              <ul className="space-y-1.5">
                {useCase.flow.scalability.solutions.map((s, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-cyan-500 mt-0.5 shrink-0">&#10148;</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Related Topics */}
      {useCase.relatedTopics.length > 0 && (
        <section className="mb-8">
          <h3 className="text-lg font-semibold mb-3">Related Topics</h3>
          <div className="flex flex-wrap gap-2">
            {useCase.relatedTopics.map((topic) => (
              <Link key={topic} href={`/domains/system-design/${topic}`}>
                <Badge variant="outline" className="hover:bg-accent transition-colors cursor-pointer">
                  {topic.replace(/-/g, ' ')}
                </Badge>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* External Links */}
      {useCase.externalLinks && useCase.externalLinks.length > 0 && (
        <section className="mb-8">
          <h3 className="text-lg font-semibold mb-3">Resources</h3>
          <div className="grid gap-2">
            {useCase.externalLinks.map((link, i) => (
              <a
                key={i}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-md border border-border/50 px-4 py-3 text-sm hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="text-[10px]">
                    {link.type}
                  </Badge>
                  <span>{link.title}</span>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
