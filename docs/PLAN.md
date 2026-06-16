# LevelUp — Interview Prep Platform

## Vision

An interactive, visual, gamified platform for Senior FEE / Senior SDE / Staff Engineer interview preparation. Covers System Design, DSA, Design Patterns, Front End System Design, and AI Proficiency. Teaches concepts first, then builds mastery through progressive practice.

## Core Philosophy

- **Teach first, assess second** — every concept follows Learn → Visualize → Practice → Assess
- **Visual manipulation > reading** — concepts stick when you interact with them
- **Cross-domain synthesis** — Staff-level thinking connects ideas across domains
- **Adaptive intelligence** — the platform learns YOUR gaps and targets them
- **Real-world grounding** — theory backed by actual production implementations

---

## Domains

| Domain | Focus Areas |
|--------|-------------|
| System Design | Distributed systems, scaling, infrastructure patterns |
| DSA | Data structures, algorithms, complexity analysis |
| Design Patterns | GoF patterns, modern variants, refactoring |
| FE System Design | Component architecture, rendering, state, performance |
| AI Proficiency | ML system design, RAG, agents, prompt engineering, evaluation |

---

## Learning Model

Each concept within a domain follows this progression:

```
LEARN → VISUALIZE → PRACTICE → ASSESS
```

- **Learn**: Interactive visual explainers (animated, 3Blue1Brown-style micro-lessons)
- **Visualize**: Sandboxed playground — manipulate the concept, see effects live
- **Practice**: Guided exercises with hints, partial solutions, step validation
- **Assess**: AI-scored open-ended prompts simulating real interview conditions

---

## Leveling System

| Level | Target Role | Style |
|-------|-------------|-------|
| L1-L3 | Mid-level | Guided walkthroughs, fill-in-the-blank, pattern recognition |
| L4-L5 | Senior | Open-ended design with constraint toggles, trade-off justification |
| L6+ | Staff | Multi-system integration, cross-cutting concerns, mentorship-style review |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14+ (App Router) |
| Styling | Tailwind CSS |
| Diagrams/Canvas | React Flow |
| Animations | Framer Motion |
| Code Editor | Monaco Editor |
| Code Execution | WASM sandbox |
| AI Backend | Claude API (scoring, mocks, hints, feedback) |
| Database | PostgreSQL (Prisma ORM) |
| Auth | NextAuth.js |
| Deployment | Vercel |

---

## Phased Roadmap

### Phase 0 — Foundation (Weeks 1-3)

**Goal:** Scaffolding, core infrastructure, Learn + Visualize + Practice working (no AI)

- [ ] Project setup (Next.js, Tailwind, Framer Motion, React Flow, Monaco)
- [ ] Auth & user profiles (NextAuth, target role, target interview date)
- [ ] Domain/topic data model (Domains → Modules → Concepts → Levels)
- [ ] Canvas engine v1 (drag-and-drop architecture builder via React Flow)
- [ ] One concept through Learn → Visualize → Practice: System Design → "Load Balancing"
- [ ] Basic progress tracking (not started / in progress / mastered)
- [ ] No AI integration — practice exercises use self-evaluation (rate yourself)

**Exit criteria:** One user can learn load balancing, interact with the visualizer, and complete a practice exercise with progress saved. No AI calls yet.

---

### Phase 1 — Core Learning Engine + AI Scoring (Weeks 4-7)

**Goal:** Teach-first experience works across 2 domains, AI scoring unlocks Assess phase

- [ ] Learn Module — interactive visual explainers per concept
- [ ] Visualize Module — per-concept interactive playgrounds
- [ ] Practice Module — guided exercises with hints and step validation
- [ ] Assess Module — AI-scored open-ended prompts with structured feedback
- [ ] AI scoring backend — Claude API integration with structured rubrics per concept
- [ ] AI hint generation — tiered hints (approach → pseudocode → key insight)
- [ ] AI feedback pipeline — structured output (scores, strengths, improvements, reference solution)
- [ ] System Design content (8 concepts): Load balancing, caching, sharding, consistent hashing, message queues, CDNs, rate limiting, DB replication
- [ ] AI Proficiency content (6 concepts): RAG architecture, embeddings & vector DBs, prompt engineering, agent design, model selection, evaluation
- [ ] Leveling engine v1 — L1-L3 / L4-L5 / L6+ difficulty tiers per concept

**Exit criteria:** 14 concepts across 2 domains fully playable at all levels. AI scores assessments and provides actionable feedback.

---

### Phase 2 — Practice Depth (Weeks 8-11)

**Goal:** Serious practice tools that simulate real interview pressure

- [ ] Mock Interview Mode — timed 45-min sessions with AI follow-up questions
- [ ] Interviewer Personas — The Scaler, The Skeptic, The Deep Diver, The Pragmatist, The Staff Bar
- [ ] Anti-Pattern Detector — real-time canvas warnings (SPOF, unbounded queue, etc.)
- [ ] "Roast My Design" — submit any design, AI plays devil's advocate
- [ ] Design Smell Quiz — timed, spot-the-problem challenges
- [ ] DSA content (10 concepts): Arrays, trees, graphs, heaps, DP, sliding window, trie, union-find, topological sort, segment trees
- [ ] DSA Visualizer Engine — step-through animations with pointer/node highlighting
- [ ] Code execution sandbox — Monaco + WASM runtime with visual overlay

**Exit criteria:** Users can run a realistic mock interview. DSA visualizer makes algorithm behavior tangible.

---

### Phase 3 — Remaining Domains & Cross-Domain (Weeks 12-16)

**Goal:** Full domain coverage + Staff-level cross-domain synthesis

- [ ] Design Patterns content (10 concepts): Strategy, Observer, Factory, Builder, Decorator, Adapter, Command, State, Mediator, CQRS
- [ ] Pattern Playground — interactive before/after refactors with coupling metrics
- [ ] FE System Design content (8 concepts): Rendering strategies, state management, micro-frontends, performance budgets, caching layers, auth flows, real-time sync, accessibility architecture
- [ ] FE Playground — live component sandbox + Lighthouse-style performance scoring
- [ ] Cross-Domain Connection Map — visual knowledge graph showing concept relationships
- [ ] Synthesis Challenges — problems requiring 2-3 domains simultaneously
- [ ] Failure Museum v1 — 10 real-world postmortems with cascading failure animations

**Exit criteria:** All 5 domains populated. Cross-domain exercises exist. Knowledge graph navigable.

---

### Phase 4 — Adaptive Intelligence (Weeks 17-20)

**Goal:** The platform gets smarter about each user

- [ ] Learner Model — per-user concept mastery scores, response time tracking, blind spot detection
- [ ] Adaptive Sessions — daily session generated from weakest areas + spaced repetition
- [ ] Trade-off Blind Spot Detection — surface cases that challenge your default preferences
- [ ] Communication Scorer — grade structure, clarity, assumption-stating in mocks
- [ ] Readiness Dashboard — overall % readiness, per-domain breakdown, daily focus recommendations
- [ ] Interview Countdown Planner — "Interview in X weeks → optimal study plan"
- [ ] Spaced Repetition Engine — SM-2 algorithm adapted for visual concepts

**Exit criteria:** Different skill profiles get meaningfully different sessions. Dashboard predicts readiness accurately.

---

### Phase 5 — Real-World Grounding (Weeks 21-24)

**Goal:** Bridge theory to implementation — the Staff-level differentiator

- [ ] "Build a Mini Version" — sandboxed coding challenges (tiny LRU cache, basic load balancer, mini reconciler)
- [ ] Open Source Walkthroughs — annotated real code (Redis, React, Kafka) with visual overlays
- [ ] Architecture Archeology — git-history-based visualizations of real system evolution
- [ ] Personal Playbook Builder — auto-generated cheat sheets from your practice history
- [ ] War Stories Bank — guided prompts to map real project experiences to concepts
- [ ] Solution Template Editor — customize and drill your approach framework until automatic

**Exit criteria:** Users can explain "how it's actually implemented in production" — the depth that gets Staff offers.

---

### Phase 6 — Social & Multiplayer (Weeks 25-30)

**Goal:** Peer learning and realistic collaboration rounds

- [ ] Pair Design — shared canvas, two users solve together in real-time
- [ ] 1v1 Challenge — same prompt, time-boxed, compare solutions with AI commentary
- [ ] Review Mode — critique anonymous peer solutions
- [ ] Study Groups — async rooms for posting solutions, discussing trade-offs
- [ ] Leaderboards — per-domain, per-level, opt-in, consistency-focused
- [ ] Accountability Pairs — matched partners with shared streak tracking

**Exit criteria:** Active multiplayer sessions. Users report peer learning as valuable as solo practice.

---

### Phase 7 — Interview Day & Polish (Weeks 31-35)

**Goal:** Full dress rehearsal + production readiness

- [ ] Full Loop Simulation — 4-5 back-to-back rounds with realistic timing and fatigue modeling
- [ ] Energy/Fatigue Coaching — tips based on when performance drops in long sessions
- [ ] Ambiguity Handling Coach — intentionally vague prompts scored on clarification questions
- [ ] Post-Interview Debrief — structured self-reflection after mocks
- [ ] Content Freshness Engine — trend radar for new interview topics
- [ ] Post-Interview Feedback Loop — user-reported questions feed content priority
- [ ] Mobile responsive — core learning + review works on mobile
- [ ] Performance & polish — 60fps animations, offline support, accessibility audit

**Exit criteria:** Full interview day sim with realistic readiness signal.

---

### Phase 8 — Scale & Monetization (Weeks 36+)

- [ ] AI-assisted content pipeline with human curation (100+ concepts per domain)
- [ ] Company-specific tracks ("Preparing for Meta Staff" / "Amazon SDE3")
- [ ] Expert-recorded walkthroughs (video/audio of senior engineers thinking through problems)
- [ ] API / embeddable widgets for bootcamps and companies
- [ ] Premium tier (full mocks, multiplayer, adaptive plans, playbook export)
- [ ] Free tier (Learn + Visualize for all concepts, limited practice)

---

## Phase Dependency Graph

```
Phase 0 ─► Phase 1 ─► Phase 2 ─┐
                                 ├─► Phase 4 ─► Phase 7
                       Phase 3 ─┘         │
                                          ▼
                                    Phase 5
                                          │
                                          ▼
                       Phase 6 ──────► Phase 8
```

- Phases 0-2: strictly sequential
- Phase 3: can overlap with Phase 2 (content parallelizes)
- Phase 4: needs Phases 2+3 (requires enough content to adapt across)
- Phase 5: needs Phase 4 (grounding is most useful with adaptive intelligence)
- Phase 6: independent after Phase 2 (multiplayer only needs practice working)
- Phase 7: needs Phase 4+ (dress rehearsal needs adaptive intelligence)
- Phase 8: ongoing after Phase 7

---

## Key Differentiators

1. **Trade-off Explorer** — visual sliders (consistency ↔ availability) for every design decision
2. **Cross-Domain Connections** — concepts linked across domains (consistent hashing ↔ circular buffers ↔ content-hash code splitting)
3. **Failure Museum** — learn from real postmortems with animated cascading failures
4. **Interviewer Personas** — train adaptability, not just knowledge recall
5. **Build a Mini Version** — implement simplified working versions after learning theory
6. **Adaptive Blind Spot Targeting** — "you always pick X over Y" → surface Y-dominant cases
7. **Personal Playbook Builder** — your frameworks, your language, drilled until automatic
8. **Full Interview Day Sim** — 4-5 rounds back-to-back with fatigue modeling

---

## Domain Detail: Visual Interaction Styles

| Domain | Primary Interaction |
|--------|-------------------|
| System Design | Drag-and-drop architecture canvas (boxes, arrows, scaling knobs) |
| DSA | Step-through animations with data structure visualizers |
| Design Patterns | Before/after refactors with animated class diagrams |
| FE System Design | Component tree builders, state flow visualizers, perf budget sims |
| AI Proficiency | Pipeline builders, prompt diff labs, cost/quality/latency simulators |

---

## Domain Detail: AI Proficiency

| Sub-topic | Visual Interaction |
|-----------|-------------------|
| ML System Design | Drag-and-drop ML pipelines (data → features → model → serving → monitoring) |
| RAG Architecture | Retrieval chain builder — chunking, embeddings, vector DBs, reranking |
| Prompt Engineering | Side-by-side prompt lab — tweak prompts, see output diffs |
| Agent Design | Flow-chart builder for multi-agent orchestration |
| Model Selection | Interactive decision tree — latency/cost/quality trade-offs |
| Evaluation & Guardrails | Visual eval pipeline builder — metrics, HITL, A/B test design |
| Fine-tuning vs RAG vs Prompting | Scenario quizzes with cost/quality/latency comparisons |

---

## MVP Slice (Phases 0+1 combined — ~6 weeks)

> 2 domains × 4-7 concepts × 4 phases (Learn/Visualize/Practice/Assess) = ~32-56 interactive modules

Enough to validate the learning model works before investing in social/multiplayer layers.
