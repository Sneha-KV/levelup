# LevelUp — Application Design

---

## 1. Information Architecture

### Site Map

```
LevelUp/
├── Landing Page (/)
├── Dashboard (/dashboard)
│   ├── Progress Overview
│   ├── Daily Recommended Session
│   ├── Streak & Activity
│   └── Readiness Score
│
├── Domains (/domains)
│   ├── System Design (/domains/system-design)
│   ├── DSA (/domains/dsa)
│   ├── Design Patterns (/domains/design-patterns)
│   ├── FE System Design (/domains/frontend)
│   └── AI Proficiency (/domains/ai)
│
├── Topic Page (/domains/:domain/:topic)
│   ├── Learn Tab
│   ├── Visualize Tab
│   ├── Practice Tab
│   └── Assess Tab
│
├── Practice Arena (/practice)
│   ├── Mock Interview (/practice/mock)
│   ├── Timed Challenge (/practice/challenge)
│   ├── Design Canvas (/practice/canvas)
│   └── Code Sandbox (/practice/code)
│
├── Knowledge Map (/map)
│   └── Interactive concept graph (cross-domain connections)
│
├── Playbook (/playbook)
│   ├── My Frameworks
│   ├── Cheat Sheets (auto-generated)
│   └── War Stories Bank
│
├── Settings (/settings)
│   ├── Profile & Target Role
│   ├── Interview Date
│   └── Preferences
│
└── Auth
    ├── Login (/login)
    └── Register (/register)
```

### Navigation Structure

```
┌─────────────────────────────────────────────────────────────────┐
│  Logo    Dashboard  |  Domains  |  Practice  |  Map  |  Playbook │
│                                                    [Avatar] [⚙️]  │
└─────────────────────────────────────────────────────────────────┘
```

**Primary Nav (Top Bar):**
- Dashboard — home, progress, daily session
- Domains — browse all 5 domains and topics
- Practice — active exercises, mock interviews
- Map — knowledge graph visualization
- Playbook — personal reference material

**Secondary Nav (Within Domain):**
- Topic list (sidebar or grid)
- Filters: by level (L3/L5/L6+), by status (not started/in progress/mastered), by type (concept/problem)

**Contextual Nav (Within Topic):**
- Tabs: Learn → Visualize → Practice → Assess
- Breadcrumb: Domain > Category > Topic

---

## 2. User Flows

### Flow 1: First-Time Setup

```
Register
    │
    ▼
Onboarding Survey
    ├── Target role? (Senior FEE / Senior SDE / Staff)
    ├── Target company type? (FAANG / Startup / General)
    ├── Interview timeline? (date picker)
    ├── Strongest domain? (pick 1)
    └── Weakest domain? (pick 1)
    │
    ▼
Generate Personalized Plan
    │
    ▼
Dashboard (with recommended first session)
```

### Flow 2: Daily Learning Session

```
Dashboard
    │
    ├── "Today's Session" card shows:
    │   ├── Recommended topic (based on weak areas + spaced repetition)
    │   ├── Estimated time (15-45 min)
    │   └── Why this topic (e.g., "You haven't reviewed caching in 5 days")
    │
    ▼
Topic Page → Learn Tab
    │
    ├── Interactive visual explainer (animated, click-through)
    ├── Key concepts highlighted
    ├── "Got it" / "Review again" after each section
    │
    ▼
Topic Page → Visualize Tab
    │
    ├── Interactive sandbox/playground
    ├── Manipulate parameters, see effects live
    ├── Optional: guided tour or free exploration
    │
    ▼
Topic Page → Practice Tab
    │
    ├── Guided exercise with hints available
    ├── Step-by-step validation
    ├── Hints: static (Phase 0) or AI-generated (Phase 1+)
    ├── Phase 0: self-rate confidence (1-5) after completing
    │
    ▼
Topic Page → Assess Tab [Phase 1+ only, locked in Phase 0]
    │
    ├── Open-ended prompt (simulates interview question)
    ├── User responds (text, canvas drawing, or code)
    ├── AI scores with structured rubric (Claude API)
    ├── Shows: score, strengths, gaps, reference solution
    │
    ▼
Completion
    ├── Mastery score updated (self-rated in Phase 0, AI-scored in Phase 1+)
    ├── XP awarded
    ├── Next recommendation shown
    └── Return to Dashboard
```

### Flow 3: Mock Interview

```
Practice → Mock Interview
    │
    ▼
Configuration
    ├── Domain (System Design / DSA / FE / AI / Mixed)
    ├── Difficulty (L4-L5 / L6+)
    ├── Duration (30 min / 45 min / 60 min)
    ├── Interviewer Persona (optional)
    │   ├── The Scaler ("now 10x, now 100x")
    │   ├── The Skeptic ("why not just X?")
    │   ├── The Deep Diver (picks one area, goes 5 levels deep)
    │   ├── The Pragmatist ("2 engineers, 4 weeks, what do you cut?")
    │   └── The Staff Bar ("how would you teach this?")
    │
    ▼
Interview Session
    │
    ├── Timer visible (configurable)
    ├── AI asks opening question
    ├── User responds via:
    │   ├── Text (for explanations)
    │   ├── Canvas (for system design diagrams)
    │   ├── Code editor (for DSA)
    │   └── Whiteboard (for any visual)
    ├── AI asks follow-ups based on response
    ├── Real-time anti-pattern warnings (optional, can disable)
    │
    ▼
Debrief
    ├── Overall score (1-5 hire scale)
    ├── Dimension scores:
    │   ├── Requirements Gathering
    │   ├── High-Level Design
    │   ├── Deep Dive / Trade-offs
    │   ├── Communication & Structure
    │   └── Domain-Specific (scalability, code quality, etc.)
    ├── Transcript with annotations
    ├── "What you did well"
    ├── "What to improve"
    ├── Reference solution comparison
    └── Save to history
```

### Flow 4: DSA Practice

```
Domains → DSA → Topic (e.g., "Sliding Window")
    │
    ▼
Learn Tab
    ├── Visual explanation of the pattern
    ├── Animated example (window expanding/shrinking)
    ├── When to recognize this pattern (trigger signals)
    ├── Template/pseudocode
    │
    ▼
Visualize Tab
    ├── Interactive array visualizer
    ├── Step through a sliding window problem
    ├── Control: step forward, step back, play, speed
    ├── Variables panel shows: left, right, window state
    │
    ▼
Practice Tab
    ├── Problem statement (LeetCode-style)
    ├── Code editor (Monaco) with language selection
    ├── Test cases (visible + hidden)
    ├── Run button → executes against test cases
    ├── Hints available (tiered: 1. approach, 2. pseudocode, 3. key insight)
    ├── After solving:
    │   ├── Complexity analysis prompt
    │   ├── "Can you optimize?" challenge
    │   └── Related problems suggested
    │
    ▼
Assess Tab
    ├── Timed problem (new, unseen)
    ├── 20 min countdown
    ├── No hints
    ├── AI evaluates: correctness, efficiency, code quality, edge cases
    └── Score + comparison to optimal
```

### Flow 5: System Design on Canvas

```
Practice → Design Canvas (or from Topic → Practice/Assess)
    │
    ▼
Problem Statement
    ├── "Design a URL shortener that handles 100M URLs/day"
    ├── Functional requirements listed
    ├── Non-functional requirements listed
    │
    ▼
Canvas Workspace
    │
    ├── LEFT: Component Palette
    │   ├── Clients (Web, Mobile, API)
    │   ├── Load Balancers
    │   ├── Application Servers
    │   ├── Databases (SQL, NoSQL, Cache)
    │   ├── Message Queues
    │   ├── CDN
    │   ├── Storage (Object, File)
    │   ├── Monitoring
    │   └── Custom (create your own)
    │
    ├── CENTER: Canvas (React Flow)
    │   ├── Drag & drop components
    │   ├── Draw connections (arrows with labels)
    │   ├── Annotate with text
    │   ├── Group into subsystems
    │   └── Zoom/pan/minimap
    │
    ├── RIGHT: Context Panel
    │   ├── Selected component properties
    │   ├── Notes/reasoning (user-written)
    │   ├── Anti-pattern warnings (real-time)
    │   └── Estimation calculator
    │
    └── BOTTOM: Timeline / Phases
        ├── Phase 1: High-level design
        ├── Phase 2: Deep dive (click to zoom into subsystem)
        └── Phase 3: Scale & optimize
    │
    ▼
Submit for Review
    ├── AI analyzes diagram + notes
    ├── Scores on: completeness, scalability, trade-off awareness, communication
    ├── Highlights: missing components, single points of failure, bottlenecks
    └── Shows reference architecture for comparison
```

### Flow 6: Spaced Repetition & Review

```
Dashboard → "Review Due" section
    │
    ├── Shows topics due for review (SM-2 algorithm)
    ├── Quick review mode:
    │   ├── Flash card style: concept → can you explain?
    │   ├── Rate yourself: Again / Hard / Good / Easy
    │   ├── If "Again" → full re-learn suggested
    │   └── Updates next review date
    │
    └── Deep review mode:
        ├── Shortened version of Practice/Assess
        ├── One exercise per topic
        └── Updates mastery score
```

### Flow 7: Knowledge Map Exploration

```
Map (/map)
    │
    ▼
Interactive Graph Visualization
    │
    ├── Nodes = concepts (sized by mastery level)
    ├── Edges = relationships (colored by type: prerequisite, related, cross-domain)
    ├── Colors = domains (5 distinct colors)
    ├── Clusters = categories within domains
    │
    ├── Interactions:
    │   ├── Click node → see concept details + quick actions (learn, practice)
    │   ├── Hover edge → see relationship description
    │   ├── Filter by domain, level, mastery status
    │   ├── "Show my gaps" → highlights weak/unvisited nodes
    │   └── "Show path to X" → highlights prerequisite chain
    │
    └── Zoom levels:
        ├── Zoomed out: domain clusters
        ├── Mid: categories within domain
        └── Zoomed in: individual concepts with connections
```

---

## 3. Technical Architecture

### System Architecture Overview

**Phase 0 (No AI, no database, no API routes — pure static frontend):**
```
┌─────────────────────────────────────────────────────────────┐
│                   CLIENT (Next.js Static Export)              │
├─────────────────────────────────────────────────────────────┤
│  Pages/Routes │ Components │ State (Zustand) │ Canvas (RF)  │
│  Framer Motion │ React Flow │ Content (JSON imports)         │
│  Progress: localStorage (Zustand persist)                    │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼ (deployed as static files)
               ┌──────────────────┐
               │  Vercel CDN      │
               │  (Free tier)     │
               └──────────────────┘
```

**Phase 1+ (AI scoring, hints, full stack):**
```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (Next.js)                       │
├─────────────────────────────────────────────────────────────┤
│  Pages/Routes │ Components │ State (Zustand) │ Canvas (RF)  │
│  Monaco Editor │ Framer Motion │ React Flow │ D3 (graph)    │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTPS
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                     API LAYER (Next.js API Routes)            │
├──────────┬──────────┬──────────┬──────────┬─────────────────┤
│  Auth    │  Topics  │  Progress│  AI      │  Practice       │
│  Routes  │  Routes  │  Routes  │  Routes  │  Routes         │
└──────────┴──────────┴──────────┴────┬─────┴─────────────────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    ▼                 ▼                  ▼
           ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
           │  PostgreSQL   │  │  Claude API   │  │  Redis       │
           │  (Prisma ORM) │  │  (AI Scoring) │  │  (Cache +    │
           │               │  │               │  │  Rate Limit) │
           └──────────────┘  └──────────────┘  └──────────────┘
```

### Tech Stack Detail

| Layer | Technology | Why |
|-------|-----------|-----|
| Framework | Next.js 14+ (App Router) | SSR for SEO, API routes, streaming, RSC |
| Language | TypeScript | Type safety, better DX, refactoring confidence |
| Styling | Tailwind CSS + shadcn/ui | Rapid development, consistent design, accessible components |
| State Management | Zustand | Lightweight, no boilerplate, good for canvas state |
| Server State | TanStack Query | Caching, revalidation, optimistic updates |
| Diagrams/Canvas | React Flow | Mature, extensible, built for node-based UIs |
| Code Editor | Monaco Editor (@monaco-editor/react) | VS Code quality, syntax highlighting, IntelliSense |
| Animations | Framer Motion | Declarative, performant, layout animations |
| Knowledge Graph | D3.js (force-directed) or Cytoscape.js | Flexible graph visualization |
| AI Integration | Anthropic Claude API (via Vercel AI SDK) | Streaming, tool use, structured output |
| Database | PostgreSQL (via Prisma) | Relational data, JSON columns for flexible content |
| Cache | Redis (Upstash) | Session state, rate limiting, leaderboard sorted sets |
| Auth | NextAuth.js (Auth.js v5) | OAuth providers + credentials, session management |
| File Storage | Vercel Blob or S3 | User-uploaded diagrams, assets |
| Deployment | Vercel | Edge functions, preview deploys, integrated analytics |
| Testing | Vitest + Playwright | Unit/integration + E2E |
| Monitoring | Vercel Analytics + Sentry | Performance + error tracking |

### Database Schema (Core Models)

```prisma
// User & Auth
model User {
  id            String   @id @default(cuid())
  email         String   @unique
  name          String?
  image         String?
  targetRole    TargetRole @default(SENIOR_SDE)
  targetDate    DateTime?
  createdAt     DateTime @default(now())

  progress      TopicProgress[]
  sessions      PracticeSession[]
  playbook      PlaybookEntry[]
  streaks       Streak[]
}

enum TargetRole {
  SENIOR_FEE
  SENIOR_SDE
  STAFF_ENGINEER
}

// Content Structure
model Domain {
  id          String   @id @default(cuid())
  slug        String   @unique   // "system-design", "dsa", etc.
  name        String
  description String
  icon        String
  color       String              // Theme color for UI
  order       Int

  categories  Category[]
}

model Category {
  id          String   @id @default(cuid())
  slug        String
  name        String
  domainId    String
  order       Int

  domain      Domain   @relation(fields: [domainId], references: [id])
  topics      Topic[]

  @@unique([domainId, slug])
}

model Topic {
  id            String   @id @default(cuid())
  slug          String
  name          String
  description   String
  categoryId    String
  order         Int
  difficulty    Difficulty @default(INTERMEDIATE)

  // Content for each phase (JSON for flexibility)
  learnContent     Json?    // Structured lesson content
  visualizeConfig  Json?    // Sandbox/playground configuration
  practiceConfig   Json?    // Exercise definitions
  assessConfig     Json?    // Assessment rubric + prompts

  // Metadata
  estimatedMinutes Int      @default(30)
  prerequisites    String[] // Topic IDs
  relatedTopics    String[] // Cross-domain connections
  externalLinks    Json?    // LeetCode links, docs, etc.
  tags             String[]

  category    Category  @relation(fields: [categoryId], references: [id])
  progress    TopicProgress[]

  @@unique([categoryId, slug])
}

enum Difficulty {
  BEGINNER      // L1-L3
  INTERMEDIATE  // L4-L5
  ADVANCED      // L6+
}

// User Progress
model TopicProgress {
  id          String   @id @default(cuid())
  userId      String
  topicId     String
  status      ProgressStatus @default(NOT_STARTED)
  masteryScore Float   @default(0)  // 0-100

  // Phase completion
  learnCompleted     Boolean @default(false)
  visualizeCompleted Boolean @default(false)
  practiceCompleted  Boolean @default(false)
  assessCompleted    Boolean @default(false)

  // Spaced repetition
  easeFactor    Float    @default(2.5)  // SM-2 algorithm
  interval      Int      @default(0)    // Days until next review
  nextReviewAt  DateTime?
  reviewCount   Int      @default(0)

  // Scores history
  assessScores  Json?    // Array of { date, score, feedback }

  lastAccessedAt DateTime @default(now())
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  user    User   @relation(fields: [userId], references: [id])
  topic   Topic  @relation(fields: [topicId], references: [id])

  @@unique([userId, topicId])
}

enum ProgressStatus {
  NOT_STARTED
  LEARNING
  PRACTICING
  REVIEWING
  MASTERED
}

// Practice Sessions
model PracticeSession {
  id          String   @id @default(cuid())
  userId      String
  type        SessionType
  domain      String?
  topicId     String?
  config      Json       // Persona, difficulty, duration, etc.

  // Session data
  startedAt   DateTime @default(now())
  completedAt DateTime?
  duration    Int?       // Seconds
  transcript  Json?      // Conversation history
  canvasData  Json?      // Saved diagram state
  codeData    Json?      // Saved code + test results

  // Scoring
  overallScore Float?
  dimensionScores Json?  // { communication: 4, depth: 3, ... }
  feedback    Json?      // Structured feedback from AI
  strengths   String[]
  improvements String[]

  user    User   @relation(fields: [userId], references: [id])
}

enum SessionType {
  MOCK_INTERVIEW
  TIMED_CHALLENGE
  FREE_PRACTICE
  ASSESSMENT
}

// Playbook
model PlaybookEntry {
  id          String   @id @default(cuid())
  userId      String
  type        PlaybookType
  title       String
  content     Json       // Structured content
  domainId    String?
  topicIds    String[]   // Related topics
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user    User   @relation(fields: [userId], references: [id])
}

enum PlaybookType {
  FRAMEWORK       // Personal approach templates
  CHEAT_SHEET     // Auto-generated summaries
  WAR_STORY       // Real experience mappings
  NOTE            // Free-form notes
}

// Streaks & Gamification
model Streak {
  id          String   @id @default(cuid())
  userId      String
  date        DateTime @db.Date
  minutesSpent Int     @default(0)
  topicsStudied Int    @default(0)
  xpEarned    Int     @default(0)

  user    User   @relation(fields: [userId], references: [id])

  @@unique([userId, date])
}
```

### Component Architecture

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (main)/                   # Authenticated layout
│   │   ├── dashboard/page.tsx
│   │   ├── domains/
│   │   │   ├── page.tsx          # Domain grid
│   │   │   └── [domain]/
│   │   │       ├── page.tsx      # Topic list
│   │   │       └── [topic]/
│   │   │           └── page.tsx  # Topic detail (tabbed)
│   │   ├── practice/
│   │   │   ├── page.tsx          # Practice hub
│   │   │   ├── mock/page.tsx     # Mock interview
│   │   │   ├── canvas/page.tsx   # Design canvas
│   │   │   └── code/page.tsx     # Code sandbox
│   │   ├── map/page.tsx          # Knowledge graph
│   │   └── playbook/page.tsx     # Personal playbook
│   ├── api/                      # API routes
│   │   ├── ai/
│   │   │   ├── score/route.ts    # AI scoring endpoint
│   │   │   ├── mock/route.ts     # Mock interview (streaming)
│   │   │   └── hint/route.ts     # Hint generation
│   │   ├── progress/route.ts
│   │   ├── sessions/route.ts
│   │   └── playbook/route.ts
│   ├── layout.tsx
│   └── page.tsx                  # Landing page
│
├── components/
│   ├── ui/                       # shadcn/ui base components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── tabs.tsx
│   │   └── ...
│   ├── layout/
│   │   ├── navbar.tsx
│   │   ├── sidebar.tsx
│   │   └── breadcrumb.tsx
│   ├── domain/
│   │   ├── domain-card.tsx
│   │   ├── topic-card.tsx
│   │   └── topic-list.tsx
│   ├── learn/
│   │   ├── lesson-viewer.tsx     # Renders learn content
│   │   ├── animated-diagram.tsx  # SVG/canvas animations
│   │   ├── concept-card.tsx
│   │   └── progress-indicator.tsx
│   ├── visualize/
│   │   ├── sandbox.tsx           # Generic sandbox wrapper
│   │   ├── array-visualizer.tsx  # DSA: array animations
│   │   ├── tree-visualizer.tsx   # DSA: tree animations
│   │   ├── graph-visualizer.tsx  # DSA: graph animations
│   │   ├── pipeline-builder.tsx  # AI: drag-drop pipeline
│   │   └── architecture-sandbox.tsx # SD: live arch diagram
│   ├── practice/
│   │   ├── code-editor.tsx       # Monaco wrapper
│   │   ├── test-runner.tsx       # Run tests UI
│   │   ├── hint-panel.tsx
│   │   └── exercise-prompt.tsx
│   ├── canvas/
│   │   ├── design-canvas.tsx     # React Flow wrapper
│   │   ├── component-palette.tsx # Drag source
│   │   ├── node-types/           # Custom React Flow nodes
│   │   │   ├── server-node.tsx
│   │   │   ├── database-node.tsx
│   │   │   ├── cache-node.tsx
│   │   │   ├── queue-node.tsx
│   │   │   ├── lb-node.tsx
│   │   │   └── custom-node.tsx
│   │   ├── edge-types/
│   │   │   └── labeled-edge.tsx
│   │   ├── context-panel.tsx     # Right side panel
│   │   └── anti-pattern-overlay.tsx
│   ├── assess/
│   │   ├── assessment-prompt.tsx
│   │   ├── ai-feedback.tsx
│   │   ├── score-card.tsx
│   │   ├── rubric-display.tsx
│   │   └── reference-solution.tsx
│   ├── mock-interview/
│   │   ├── interview-chat.tsx    # Chat interface
│   │   ├── interview-timer.tsx
│   │   ├── persona-selector.tsx
│   │   └── debrief-view.tsx
│   ├── dashboard/
│   │   ├── progress-overview.tsx
│   │   ├── daily-session-card.tsx
│   │   ├── streak-calendar.tsx
│   │   ├── readiness-gauge.tsx
│   │   └── domain-progress-bar.tsx
│   ├── map/
│   │   ├── knowledge-graph.tsx   # D3/Cytoscape wrapper
│   │   ├── node-tooltip.tsx
│   │   └── graph-filters.tsx
│   └── shared/
│       ├── timer.tsx
│       ├── markdown-renderer.tsx
│       ├── loading-skeleton.tsx
│       └── empty-state.tsx
│
├── lib/
│   ├── ai/
│   │   ├── client.ts             # Claude API client
│   │   ├── prompts/
│   │   │   ├── scoring.ts        # Assessment rubrics
│   │   │   ├── mock-interview.ts # Interview personas
│   │   │   ├── hints.ts          # Hint generation
│   │   │   └── feedback.ts       # Feedback templates
│   │   └── schemas/
│   │       ├── score-output.ts   # Structured output schemas
│   │       └── feedback-output.ts
│   ├── db/
│   │   ├── prisma.ts             # Prisma client singleton
│   │   └── queries/
│   │       ├── progress.ts
│   │       ├── topics.ts
│   │       └── sessions.ts
│   ├── spaced-repetition/
│   │   └── sm2.ts                # SM-2 algorithm implementation
│   ├── scoring/
│   │   ├── rubrics.ts            # Scoring rubric definitions
│   │   └── calculate.ts          # Score aggregation
│   └── utils/
│       ├── time.ts
│       └── formatting.ts
│
├── content/                      # Static content (topic definitions)
│   ├── system-design/
│   │   ├── _meta.json            # Domain metadata
│   │   ├── load-balancing.json   # Topic content
│   │   ├── caching.json
│   │   └── ...
│   ├── dsa/
│   ├── design-patterns/
│   ├── frontend/
│   └── ai/
│
├── stores/
│   ├── canvas-store.ts           # React Flow state
│   ├── editor-store.ts           # Monaco state
│   ├── session-store.ts          # Active session state
│   └── preferences-store.ts     # User preferences
│
├── hooks/
│   ├── use-progress.ts
│   ├── use-spaced-repetition.ts
│   ├── use-timer.ts
│   ├── use-ai-scoring.ts
│   └── use-canvas.ts
│
└── types/
    ├── domain.ts
    ├── topic.ts
    ├── progress.ts
    ├── session.ts
    └── ai.ts
```

### State Management Strategy

| State Type | Solution | Why |
|-----------|----------|-----|
| Server state (topics, progress) | TanStack Query | Caching, background refetch, optimistic updates |
| Canvas state (nodes, edges) | Zustand (canvas-store) | Complex, frequently updated, needs undo/redo |
| Code editor state | Zustand (editor-store) | Tab management, execution results |
| Active session (mock interview) | Zustand (session-store) | Complex flow state, timer, transcript |
| UI preferences (theme, layout) | Zustand (preferences-store) + localStorage | Persist across sessions |
| Form state | React Hook Form | Validation, performance, uncontrolled |
| URL state (filters, current tab) | nuqs (URL search params) | Shareable, back-button friendly |

### AI Integration Architecture

**Phase 0: No AI layer. All evaluation is self-reported.**

**Phase 1: AI Scoring + Hints (added in Week 4)**
```
┌──────────────────────────────────────────────────┐
│         AI Integration Layer (Phase 1)            │
├──────────────────────────────────────────────────┤
│                                                    │
│  ┌─────────────┐              ┌──────────────┐   │
│  │  Scoring    │              │  Hints       │   │
│  │  Engine     │              │  Engine      │   │
│  └──────┬──────┘              └──────┬───────┘   │
│         │                            │            │
│         ▼                            ▼            │
│  ┌────────────────────────────────────────────┐  │
│  │           Claude API Client                 │  │
│  │  • Tool use (for structured scoring)        │  │
│  │  • Rate limiting (Upstash Redis)            │  │
│  │  • Cost tracking per user                   │  │
│  └────────────────────────────────────────────┘  │
│                                                    │
└──────────────────────────────────────────────────┘
```

**Phase 2: Adds Mock Interview (streaming)**
```
┌──────────────────────────────────────────────────┐
│         AI Integration Layer (Phase 2)            │
├──────────────────────────────────────────────────┤
│                                                    │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────┐ │
│  │  Scoring    │  │  Mock       │  │  Hints   │ │
│  │  Engine     │  │  Interview  │  │  Engine  │ │
│  └──────┬──────┘  └──────┬──────┘  └────┬─────┘ │
│         │                │                │       │
│         ▼                ▼                ▼       │
│  ┌────────────────────────────────────────────┐  │
│  │           Claude API Client                 │  │
│  │  • Tool use (for structured scoring)        │  │
│  │  • Streaming (for mock interview)           │  │
│  │  • System prompts per persona               │  │
│  │  • Rate limiting & error handling           │  │
│  └────────────────────────────────────────────┘  │
│                                                    │
└──────────────────────────────────────────────────┘
```

**AI Scoring Pipeline:**
```
User submits answer
    │
    ▼
Build prompt:
    ├── System: Role + rubric definition
    ├── Context: Topic, difficulty level, requirements
    ├── User's answer (text / canvas JSON / code)
    └── Instruction: Score on rubric, return structured output
    │
    ▼
Claude API (with tool_use for structured output)
    │
    ▼
Parse structured response:
    {
      overallScore: 4,
      dimensions: {
        completeness: { score: 4, feedback: "..." },
        scalability: { score: 3, feedback: "..." },
        tradeoffs: { score: 5, feedback: "..." },
        communication: { score: 4, feedback: "..." }
      },
      strengths: ["...", "..."],
      improvements: ["...", "..."],
      referenceSolution: "..."
    }
    │
    ▼
Display to user + update progress
```

**Mock Interview Pipeline:**
```
User starts mock
    │
    ▼
Initialize:
    ├── System prompt (persona + topic + difficulty)
    ├── Opening question
    └── Start timer
    │
    ▼
Conversation loop (streaming):
    ├── User responds
    ├── Stream AI follow-up
    ├── AI decides: probe deeper / move on / challenge
    ├── Check time budget
    └── Loop until time or natural conclusion
    │
    ▼
Generate debrief (separate API call):
    ├── Full transcript as input
    ├── Structured scoring (same rubric as assessment)
    └── Specific actionable feedback
```

### Content Model (JSON Structure for Topics)

```typescript
// Example: content/system-design/caching.json
{
  "slug": "caching",
  "name": "Caching",
  "description": "Cache-aside, write-through, invalidation strategies",
  "category": "core-fundamentals",
  "difficulty": "INTERMEDIATE",
  "estimatedMinutes": 35,
  "prerequisites": ["scaling-fundamentals"],
  "relatedTopics": ["cdn", "database-replication", "client-caching"],
  "externalLinks": {
    "documentation": ["https://redis.io/docs/"],
    "realWorld": ["Facebook TAO paper", "Netflix EVCache"]
  },
  "tags": ["performance", "infrastructure", "distributed-systems"],

  "learn": {
    "sections": [
      {
        "id": "what-is-caching",
        "title": "What is Caching?",
        "type": "animated-diagram",
        "content": {
          "animation": "cache-hit-miss",
          "narration": "A cache stores frequently accessed data closer to the consumer...",
          "keyPoints": [
            "Reduces latency by avoiding repeated expensive operations",
            "Trade-off: freshness vs speed",
            "Cache hit vs cache miss"
          ]
        }
      },
      {
        "id": "caching-strategies",
        "title": "Caching Strategies",
        "type": "interactive-comparison",
        "content": {
          "strategies": [
            {
              "name": "Cache-Aside (Lazy Loading)",
              "diagram": "cache-aside-flow",
              "steps": ["App checks cache", "Cache miss → query DB", "Store in cache", "Return data"],
              "pros": ["Only requested data is cached", "Cache failures are non-fatal"],
              "cons": ["Cache miss penalty (3 trips)", "Data can become stale"]
            },
            {
              "name": "Write-Through",
              "diagram": "write-through-flow",
              "steps": ["App writes to cache", "Cache writes to DB", "Confirm to app"],
              "pros": ["Cache always consistent with DB", "No stale reads"],
              "cons": ["Write latency (2 writes)", "Unused data may fill cache"]
            }
          ]
        }
      }
    ]
  },

  "visualize": {
    "type": "cache-simulator",
    "config": {
      "components": ["client", "cache", "database"],
      "controls": [
        { "id": "strategy", "type": "select", "options": ["cache-aside", "write-through", "write-behind"] },
        { "id": "ttl", "type": "slider", "min": 1, "max": 3600, "unit": "seconds" },
        { "id": "cache-size", "type": "slider", "min": 10, "max": 1000, "unit": "entries" },
        { "id": "request-rate", "type": "slider", "min": 1, "max": 100, "unit": "req/sec" }
      ],
      "metrics": ["hit-rate", "latency-p50", "latency-p99", "db-load"],
      "scenarios": [
        { "name": "Thundering Herd", "description": "Cache expires, 1000 requests hit simultaneously" },
        { "name": "Hot Key", "description": "One key gets 90% of traffic" },
        { "name": "Cold Start", "description": "Empty cache, gradual warm-up" }
      ]
    }
  },

  "practice": {
    "exercises": [
      {
        "id": "design-cache-layer",
        "type": "canvas",
        "difficulty": "INTERMEDIATE",
        "prompt": "Design a caching layer for a social media feed that handles 100K reads/sec",
        "requirements": [
          "Choose appropriate caching strategy",
          "Handle cache invalidation on new posts",
          "Address the thundering herd problem",
          "Consider memory constraints (32GB cache)"
        ],
        "hints": [
          "Consider: who writes? How often? How stale can data be?",
          "For feeds, fan-out-on-write pre-computes the cache entry",
          "TTL + event-based invalidation is a common hybrid"
        ],
        "evaluationCriteria": ["strategy-choice", "invalidation", "failure-handling", "scalability"]
      }
    ]
  },

  "assess": {
    "prompts": [
      {
        "id": "cache-design-open",
        "difficulty": "ADVANCED",
        "question": "You're building a real-time leaderboard for a game with 10M daily active users. Design the caching strategy. Consider: what data structure in cache, invalidation, consistency, cold start, and what happens when cache nodes fail.",
        "rubric": {
          "dataStructure": { "weight": 0.2, "criteria": "Chose sorted set or similar; justified choice" },
          "invalidation": { "weight": 0.2, "criteria": "Clear strategy for when scores update" },
          "consistency": { "weight": 0.2, "criteria": "Acceptable staleness defined; eventual vs strong" },
          "failureHandling": { "weight": 0.2, "criteria": "What happens when cache node dies" },
          "scalability": { "weight": 0.2, "criteria": "Sharding strategy for 10M users" }
        },
        "referenceSolution": "Redis Sorted Set (ZADD/ZRANK) sharded by game/region. Write-through on score update. Replica for reads. Cold start: background job hydrates from DB. Node failure: replica promotes; temporary read from DB with local LRU. Staleness: 1-2 sec acceptable for leaderboard position."
      }
    ]
  }
}
```

### API Design

```typescript
// ═══════════════════════════════════════════════
// PHASE 0 — NO API ROUTES
// ═══════════════════════════════════════════════
// Content: imported from JSON files at build time (static)
// Progress: Zustand store persisted to localStorage (client-side)
// No server-side logic needed

// ═══════════════════════════════════════════════

// ═══════════════════════════════════════════════
// PHASE 1 ROUTES (adds AI scoring + hints)
// ═══════════════════════════════════════════════

// AI Endpoints
POST   /api/ai/score                   // Score an answer (returns structured feedback)
POST   /api/ai/hint                    // Generate contextual hint for exercise
POST   /api/ai/feedback                // Generate feedback on canvas/code

// Enhanced Progress (mastery from AI scores)
POST   /api/sessions                   // Start an assessed session
PATCH  /api/sessions/:id               // Update session (save progress mid-session)
POST   /api/sessions/:id/complete      // Complete session (trigger AI scoring)
GET    /api/sessions/history           // Past sessions with scores

// Enhanced Dashboard
GET    /api/dashboard/recommended      // AI-informed today's session recommendation
GET    /api/dashboard/readiness        // Readiness score (based on AI scores)

// ═══════════════════════════════════════════════
// PHASE 2 ROUTES (adds mock interviews)
// ═══════════════════════════════════════════════

POST   /api/ai/mock                    // Mock interview turn (streaming)
POST   /api/ai/mock/debrief            // Generate debrief after mock session

// ═══════════════════════════════════════════════
// PHASE 5+ ROUTES (playbook, social)
// ═══════════════════════════════════════════════

// Playbook
GET    /api/playbook                   // All playbook entries
POST   /api/playbook                   // Create entry
PATCH  /api/playbook/:id              // Update entry
DELETE /api/playbook/:id              // Delete entry
```

### Key Technical Decisions

**Phase 0 (no AI, no database, no auth):**

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Rendering | Static export (SSG) + CSR for interactive components | No server needed, deploy anywhere, Vercel free tier |
| Content storage | JSON files in repo (imported at build time) | Version-controlled, no CMS, no API routes needed |
| Progress storage | localStorage via Zustand persist middleware | No database, no auth, works offline, zero cost |
| Canvas state | Zustand (canvas-store) + save to localStorage | Local-first, instant, no network dependency |
| Code execution | Client-side WASM (Pyodide/QuickJS) for security | No server sandbox needed, instant feedback |
| Animations | Framer Motion for UI + custom SVG for visualizers | FM for layout/transitions, SVG for educational animations |
| Spaced repetition | SM-2 algorithm (calculated client-side in localStorage) | Proven algorithm, works without backend |
| Canvas serialization | React Flow's built-in toObject/fromObject | Serialize to JSON, store in localStorage |
| API routes | None in Phase 0 | Content is static JSON, progress is localStorage |

**Phase 1+ additions:**

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Database | Supabase PostgreSQL (Prisma ORM) | Real persistence, sync across devices |
| Auth | NextAuth.js | Needed to tie progress to a user |
| AI streaming | Vercel AI SDK (useChat, useCompletion) | Built-in streaming, React hooks |
| API routes | Next.js serverless functions | AI scoring, progress sync, session management |
| Progress migration | localStorage → DB (one-time sync on first login) | Don't lose Phase 0 progress |

### Performance Strategy

| Concern | Solution |
|---------|----------|
| Initial load | Code split by route, lazy load Monaco/React Flow |
| Topic content | ISR (revalidate on deploy), prefetch next topic |
| Canvas | Virtualize nodes (React Flow built-in), debounce state saves |
| Code editor | Lazy load Monaco, only load language grammars needed |
| AI responses | Stream tokens (progressive rendering), show typing indicator |
| Animations | CSS transforms only (GPU composited), reduce motion media query |
| Images | Next.js Image (automatic WebP/AVIF, lazy loading) |
| Knowledge graph | Virtualize off-screen nodes, LOD (level of detail on zoom) |

---

## 4. UI Design Principles

### Visual Language

| Element | Specification |
|---------|--------------|
| Colors | 5 domain accent colors + neutral scale (dark/light mode) |
| Typography | Inter (UI), JetBrains Mono (code), clean hierarchy |
| Spacing | 4px grid, consistent padding/margins via Tailwind |
| Corners | Rounded (8px cards, 6px buttons, 4px inputs) |
| Shadows | Subtle elevation (sm for cards, md for modals) |
| Motion | Framer Motion spring physics, 200-300ms transitions |
| Icons | Lucide (consistent, clean, extensible) |
| Dark mode | Default dark (developer preference), light option |

### Domain Color Scheme

| Domain | Color | Rationale |
|--------|-------|-----------|
| System Design | Blue (#3B82F6) | Architecture, infrastructure (traditional) |
| DSA | Green (#10B981) | Algorithms, logic, growth |
| Design Patterns | Purple (#8B5CF6) | Abstract, structural, elegant |
| FE System Design | Orange (#F59E0B) | Creative, visual, warm |
| AI Proficiency | Cyan (#06B6D4) | Technology, futuristic, neural |

### Responsive Breakpoints

| Breakpoint | Layout |
|-----------|--------|
| Mobile (<768px) | Single column, bottom nav, simplified canvas |
| Tablet (768-1024px) | Two columns, collapsible sidebar |
| Desktop (1024-1440px) | Full layout, sidebar + main + context panel |
| Wide (>1440px) | Max-width container, extra breathing room |

### Key UI Components (Wireframe Descriptions)

**Dashboard:**
```
┌─────────────────────────────────────────────────────────┐
│  Welcome back, [Name]         Streak: 🔥 12 days        │
├───────────────┬─────────────────────────────────────────┤
│               │                                          │
│  READINESS    │  TODAY'S SESSION                         │
│  ┌────────┐  │  ┌────────────────────────────────────┐ │
│  │  72%   │  │  │ 📘 System Design: Caching          │ │
│  │  ████  │  │  │ "You last practiced 5 days ago"    │ │
│  │  ████  │  │  │ Estimated: 25 min                  │ │
│  │  ░░░░  │  │  │ [Start Session →]                  │ │
│  └────────┘  │  └────────────────────────────────────┘ │
│               │                                          │
│  BY DOMAIN:   │  RECENT ACTIVITY                        │
│  SD  ████ 80% │  • Completed: Sliding Window (DSA)     │
│  DSA ██░░ 55% │  • Mock Interview: System Design (4/5) │
│  DP  ███░ 70% │  • Started: Agent Architecture (AI)    │
│  FE  ██░░ 50% │                                         │
│  AI  █░░░ 35% │  REVIEW DUE (3 topics)                 │
│               │  • Load Balancing (overdue 2 days)      │
│               │  • Binary Search                        │
│               │  • Observer Pattern                     │
└───────────────┴─────────────────────────────────────────┘
```

**Topic Page (Tabbed):**
```
┌─────────────────────────────────────────────────────────┐
│  ← System Design > Core Fundamentals > Caching          │
├─────────────────────────────────────────────────────────┤
│  [Learn ✓] [Visualize ✓] [Practice ●] [Assess ○]       │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Practice: Design a caching layer                        │
│  ┌─────────────────────────────────────────────────┐   │
│  │                                                   │   │
│  │         [DESIGN CANVAS]                          │   │
│  │     (React Flow drag-and-drop area)              │   │
│  │                                                   │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  Requirements:                    Hints (2/3 used):     │
│  ☑ Choose caching strategy       [Show next hint]      │
│  ☐ Handle invalidation                                 │
│  ☐ Address thundering herd       Notes:                │
│  ☐ Consider memory limits        [User's notes area]   │
│                                                          │
│  [Submit for Review →]                                  │
└─────────────────────────────────────────────────────────┘
```

**Mock Interview:**
```
┌─────────────────────────────────────────────────────────┐
│  Mock Interview: System Design    ⏱ 32:15 remaining     │
├───────────────────────────────┬─────────────────────────┤
│                               │                          │
│  CONVERSATION                 │  YOUR CANVAS             │
│                               │  ┌───────────────────┐  │
│  🤖 Interviewer (The Scaler): │  │                   │  │
│  "Let's design a URL          │  │  [React Flow      │  │
│   shortener. Start with       │  │   Canvas Area]    │  │
│   requirements."              │  │                   │  │
│                               │  │                   │  │
│  👤 You:                       │  └───────────────────┘  │
│  "First, let me clarify       │                          │
│   the scale. Are we talking   │  Component Palette:      │
│   about..."                   │  [🖥][⚖️][🗄][📦][📬]   │
│                               │                          │
│  🤖 Interviewer:               │  Anti-Pattern Alerts:   │
│  "Good. Let's say 100M new   │  ⚠️ No cache layer yet  │
│   URLs per day, 10:1          │                          │
│   read:write ratio."          │                          │
│                               │                          │
│  [Your response here...]     │                          │
│  [Send ↵]                    │                          │
│                               │                          │
└───────────────────────────────┴─────────────────────────┘
```

---

## 5. Content Pipeline

### How Content Gets Created

```
Phase 0 (No AI — Learn + Visualize + Practice only):
    Topic JSON files hand-authored
    ├── Learn: Written markdown + animation configs
    ├── Visualize: Sandbox config (parameters, scenarios)
    ├── Practice: Exercise definitions + static hints + requirements checklist
    └── Assess: NOT needed yet (tab locked)

Phase 1 (AI Scoring — full loop):
    Extend topic JSON files with assess content
    ├── Assess: Open-ended prompts + scoring rubrics + reference solutions
    ├── Hints: Tiered hint definitions (AI generates contextual hints from these)
    ├── Rubrics: Per-dimension scoring criteria (fed to Claude as structured output schema)
    └── Validation: test rubrics against reference solutions to ensure scoring works

Phase 2+ (AI-Assisted content creation):
    Claude generates draft content
    ├── Human reviews and edits
    ├── Rubrics validated against test answers
    └── Animations implemented by developer

Phase 8 (Scaled):
    Full content pipeline:
    ├── AI generates initial draft from topic outline
    ├── Subject matter expert reviews (could be self)
    ├── Automated testing (rubric scores reference solutions correctly)
    └── A/B test content variants
```

### Animation/Visualization Types (Reusable)

| Type | Used For | Implementation |
|------|---------|----------------|
| flow-diagram | System design concepts, data flow | SVG + Framer Motion (animate paths, nodes) |
| step-through | DSA algorithms, state changes | Canvas + state machine (step/play/pause) |
| comparison-table | Strategy vs strategy, trade-offs | Animated table with highlight transitions |
| slider-simulator | Parameter tuning, what-if scenarios | React state + real-time chart updates |
| timeline | Event sequences, message passing | Horizontal scrolling SVG timeline |
| tree-graph | Component trees, AST, file systems | D3 tree layout with expand/collapse |
| sequence-diagram | API calls, distributed interactions | Custom SVG with animated message arrows |
| code-transform | Refactoring, pattern application | Monaco diff view with animated transition |

---

## 6. Deployment & Infrastructure

```
┌──────────────────────────────────────┐
│           Vercel (Production)         │
├──────────────────────────────────────┤
│  Next.js App (Edge + Serverless)     │
│  • Static pages (ISR)                │
│  • API routes (serverless)           │
│  • Edge middleware (auth, rate limit)│
└───────────────┬──────────────────────┘
                │
    ┌───────────┼───────────────┐
    ▼           ▼               ▼
┌────────┐ ┌────────┐  ┌─────────────┐
│Supabase│ │Upstash │  │ Anthropic   │
│(Postgres│ │(Redis) │  │ Claude API  │
│+ Auth) │ │        │  │             │
└────────┘ └────────┘  └─────────────┘

Alternative: Neon (Postgres) + Clerk (Auth)
```

**Phase 0 costs (no AI, no database):**

| Service | Purpose | Tier | Cost |
|---------|---------|------|------|
| Vercel | Hosting, CDN (static) | Free (Hobby) | $0 |
| GitHub | Code repository | Free | $0 |
| **Total** | | | **$0/mo** |

**Phase 1+ costs (with AI):**

| Service | Purpose | Tier | Cost |
|---------|---------|------|------|
| Vercel | Hosting, CDN, Edge | Pro | $20/mo |
| Supabase | PostgreSQL + Auth + Storage | Pro | $25/mo |
| Upstash | Redis (rate limiting, cache) | Pay-per-use | ~$5/mo |
| Anthropic | Claude API (scoring, hints) | Pay-per-token | ~$20-50/mo |
| **Total** | | | **~$70-100/mo** |

**Phase 2+ costs (with mocks):**

| Service | Purpose | Tier | Cost |
|---------|---------|------|------|
| All above | + mock interviews (heavy streaming) | | +$30-100/mo |
| **Total** | | | **~$100-200/mo** |

---

## 7. MVP Scope — Phase 0 and Phase 1 (Separated)

### Phase 0 — Foundation, No AI (Weeks 1-3)

**Infrastructure:** Next.js (static export) + Vercel (free). No database, no auth, no API keys.

```
Week 1: Scaffold + Content Structure
├── Next.js project scaffold (App Router, TypeScript, Tailwind, shadcn/ui)
├── Zustand store with localStorage persist (progress state)
├── Base UI (layout, navbar, sidebar, breadcrumbs, dark mode)
├── Domain listing page + topic listing page
├── Content JSON structure: author 2 topics (Load Balancing, Caching)
├── GitHub repo + Vercel deploy (push-to-deploy working)
└── Zero external dependencies — no env vars, no API keys, no accounts

Week 2: Learn + Visualize Modules
├── Lesson viewer component (renders structured learn content)
├── 2 animated diagrams (cache-aside flow, load balancer distribution)
├── 1 interactive sandbox (cache simulator with TTL/strategy/size controls)
├── Progress tracking (phase completion saved to localStorage)
├── Tab navigation (Learn → Visualize → Practice) — Assess tab locked/grayed
└── Content: author 2 more topics (Consistent Hashing, Rate Limiting)

Week 3: Practice Module (Self-Evaluated)
├── Design canvas v1 (React Flow with basic component palette)
├── Practice exercise prompt + requirements checklist
├── Static hints (pre-authored, revealed progressively)
├── Self-evaluation: user rates themselves (1-5) after completing
├── Dashboard v1 (progress bars per domain, streak tracking)
├── Basic spaced repetition scheduling (SM-2 based on self-ratings)
└── Deploy Phase 0 to production (Vercel free tier)
```

**Phase 0 Architecture (no AI, no database, no API routes):**
```
┌─────────────────────────────────────────────────────┐
│         CLIENT (Next.js Static Export on Vercel)      │
├─────────────────────────────────────────────────────┤
│  Pages │ Components │ React Flow │ Framer Motion     │
│  Content: imported JSON │ State: Zustand + persist   │
├─────────────────────────────────────────────────────┤
│  Progress Storage: localStorage                      │
│  Content Storage: JSON files bundled at build time   │
│  No API routes │ No database │ No auth               │
└─────────────────────────────────────────────────────┘
          │
          ▼ (deployed to)
┌─────────────────────────────────────────────────────┐
│              Vercel (Free Tier)                       │
│  Static files served via CDN                         │
│  No serverless functions needed                      │
└─────────────────────────────────────────────────────┘
```

**Phase 0 Topic Flow (no Assess tab):**
```
[Learn ✓] → [Visualize ✓] → [Practice ●] → [Assess 🔒]
                                    │
                                    ▼
                          Self-Evaluation:
                          "How confident are you?"
                          [1] [2] [3] [4] [5]
                                    │
                                    ▼
                          Progress updated
                          Next review scheduled (SM-2)
```

**Phase 0 Exit Criteria:**
- 4 topics with Learn + Visualize + Practice working
- Canvas drag-and-drop functional
- Progress persists in localStorage across browser sessions
- Zero cost — no database, no API keys, no accounts beyond GitHub + Vercel
- Deployed and usable at a public URL

---

### Phase 1 — AI Scoring + Assess Module (Weeks 4-7)

**New infrastructure added:** Claude API (Anthropic), Upstash Redis (rate limiting + caching)

```
Week 4: AI Integration Foundation
├── Claude API client setup (Vercel AI SDK)
├── Structured output schemas (score, feedback, hints)
├── AI scoring endpoint (/api/ai/score)
├── AI hint endpoint (/api/ai/hint)
├── Rate limiting (Upstash Redis — prevent abuse / cost overrun)
├── Assess tab unlocked — submit answer → AI scores → feedback displayed
└── Integrate scoring into progress (mastery score = AI score, not self-rating)

Week 5: Assess Module Full Build
├── Assessment prompt UI (shows question, requirements, rubric preview)
├── Submission flow: text answer / canvas diagram / code
├── AI feedback display (score card, dimension breakdown, strengths, improvements)
├── Reference solution reveal (after submission)
├── Score history per topic (track improvement over time)
└── Content: author assess prompts + rubrics for all 4 existing topics

Week 6: Expand Content + Hints
├── AI-powered hints (tiered: approach → pseudocode → key insight)
├── Hint affects mastery score (using hints = lower ceiling on score)
├── Content: author 6 more topics (Sharding, Message Queues, CDNs, DB Replication, RAG, Embeddings)
├── Full Learn → Visualize → Practice → Assess for 10 topics total
├── Code editor (Monaco) for DSA-style topics + basic test runner
└── Leveling engine v1 (content adapts to L3/L5/L6+ difficulty)

Week 7: Dashboard + Polish
├── Dashboard v2 (readiness score, AI-powered "today's session" recommendation)
├── Review due section (spaced repetition now uses AI scores, not self-rating)
├── Score trends visualization (per topic, per domain)
├── Content: complete remaining 4 topics (14 total across 2 domains)
├── Mobile responsive polish
└── Deploy Phase 1
```

**Phase 1 Architecture (adds AI + Redis):**
```
┌─────────────────────────────────────────────────────┐
│              CLIENT (Next.js on Vercel)               │
├─────────────────────────────────────────────────────┤
│  Pages │ Components │ React Flow │ Monaco │ FM      │
└────────────────────────────┬────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────┐
│            API Routes (Next.js Serverless)            │
├──────────┬──────────┬──────────┬────────────────────┤
│  Auth    │  Topics  │  Progress│  AI Routes          │
│  Routes  │  Routes  │  Routes  │  /ai/score          │
│          │          │          │  /ai/hint           │
│          │          │          │  /ai/feedback       │
└──────────┴──────────┴──────────┴─────────┬──────────┘
                                            │
                    ┌───────────────────────┼──────────────┐
                    ▼                       ▼              ▼
           ┌──────────────┐       ┌──────────────┐ ┌──────────┐
           │  Supabase    │       │  Anthropic   │ │  Upstash │
           │  (PostgreSQL │       │  Claude API  │ │  (Redis) │
           │   + Auth)    │       │              │ │          │
           └──────────────┘       └──────────────┘ └──────────┘
```

**Phase 1 Topic Flow (Assess tab unlocked):**
```
[Learn ✓] → [Visualize ✓] → [Practice ✓] → [Assess ●]
                                                  │
                                                  ▼
                                        Open-ended prompt
                                        User submits answer
                                                  │
                                                  ▼
                                        ┌─────────────────┐
                                        │  Claude API      │
                                        │  Scores answer   │
                                        │  via rubric      │
                                        └────────┬────────┘
                                                  │
                                                  ▼
                                        Feedback displayed:
                                        • Score (1-5 per dimension)
                                        • Strengths
                                        • Improvements
                                        • Reference solution
                                                  │
                                                  ▼
                                        Mastery score updated
                                        Next review scheduled
```

**Phase 1 Exit Criteria:**
- 14 topics across 2 domains fully playable (Learn → Visualize → Practice → Assess)
- AI scores assessments with structured rubrics
- AI generates tiered hints
- Spaced repetition uses AI scores (not self-rating)
- Dashboard shows readiness + recommendations
- Cost: ~$5-20/mo in Claude API usage

---

### Phase 2 Onwards — What Gets Added Per Phase

| Phase | New AI Features | New Infrastructure |
|-------|----------------|-------------------|
| **2** | Mock interview (streaming chat), interviewer personas, "Roast My Design" | None new (same stack) |
| **3** | Scoring for Design Patterns + FE domains | None new |
| **4** | Communication scorer, adaptive session AI | None new |
| **5** | Playbook auto-generation | None new |
| **6** | Peer comparison AI commentary | WebSocket server (for multiplayer) |
| **7** | Full day sim, ambiguity coach | None new |

---

### Success Metrics

**Phase 0:**

| Metric | Target |
|--------|--------|
| Topics with Learn→Practice flow | 4+ |
| Canvas functional (drag/drop/connect) | Yes |
| Page load time (LCP) | <2s |
| Works without any API key | Yes |
| Deploy cost | $0 (free tiers) |

**Phase 1:**

| Metric | Target |
|--------|--------|
| Topics with full Learn→Assess flow | 14 |
| Average session duration | >15 min |
| Return rate (come back next day) | >50% |
| Assessment completion rate | >70% |
| AI scoring satisfaction (self-rated) | >4/5 |
| AI cost per session | <$0.05 |
| Page load time (LCP) | <2s |
