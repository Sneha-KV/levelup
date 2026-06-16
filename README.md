# LevelUp — Interview Prep Platform

An interactive, visual, gamified platform for **Senior FEE / Senior SDE / Staff Engineer** interview preparation. Covers System Design, DSA, Design Patterns, Front End System Design, and AI Proficiency.

## What is this?

LevelUp teaches system design and algorithms through interactive visualizations, not just text. Every concept follows a four-phase learning loop:

1. **Learn** — Interactive visual explainers (animated, click-through sections)
2. **Visualize** — Sandbox playgrounds where you manipulate parameters and observe behavior
3. **Practice** — Guided exercises with a drag-and-drop architecture canvas, hints, and self-evaluation
4. **Assess** — Open-ended interview questions with rubrics and reference solutions

## Features (Phase 0 — Current)

- 5 topics across 2 domains (System Design + DSA)
- Interactive visualizations:
  - Load Balancer simulator (animated request flow, algorithm comparison)
  - Cache simulator (hit/miss tracking, strategy comparison)
  - Consistent Hashing ring (visual hash ring, node removal, key redistribution)
  - Rate Limiter (token bucket, leaky bucket, traffic patterns)
  - Two Pointers step-through (animated array traversal)
- Drag-and-drop system design canvas (React Flow) with 10 architecture components
- Progress tracking with spaced repetition (SM-2 algorithm)
- Streak tracking and readiness dashboard
- Dark mode, responsive design
- Zero backend — all state in localStorage, deploys as static site

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| State | Zustand (persisted to localStorage) |
| Diagrams | React Flow (@xyflow/react) |
| Animations | Framer Motion |
| Font | Lato (Google Fonts) |
| Deploy | Vercel (free tier) |

## Getting Started

### Prerequisites

- Node.js 20+ (use `nvm use 20` if you have nvm)
- npm 10+

### Install and Run

```bash
# Clone the repo
git clone <your-repo-url>
cd levelup

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm run start
```

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub
3. Click "New Project" → Import your repository
4. Vercel auto-detects Next.js — no configuration needed
5. Click "Deploy"

Your app will be live at `https://your-project.vercel.app` within ~60 seconds.

**Vercel free tier includes:**
- Unlimited deployments
- Auto-deploy on every push
- Preview deployments per PR
- 100 GB bandwidth/month
- Custom domains

### Deploy to Other Platforms

Since Phase 0 is a static site, you can export and deploy anywhere:

```bash
# Add to next.config.ts: output: 'export'
npm run build
# Static files will be in the 'out' directory
# Upload to any static hosting (Netlify, GitHub Pages, S3, etc.)
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Dashboard
│   ├── domains/           # Domain listing + topic pages
│   ├── map/               # Knowledge map (coming soon)
│   └── playbook/          # Personal playbook (coming soon)
├── components/
│   ├── ui/                # shadcn/ui base components
│   ├── layout/            # Navbar
│   ├── domain/            # Domain/topic listing components
│   ├── learn/             # Learn phase (lesson viewer)
│   ├── visualize/         # All interactive visualizations
│   ├── practice/          # Practice phase + self-evaluation
│   ├── assess/            # Assess phase (rubric + reference solution)
│   ├── canvas/            # React Flow design canvas
│   └── dashboard/         # Dashboard components
├── content/               # Topic content (TypeScript files)
│   ├── domains.ts         # Domain definitions
│   ├── index.ts           # Content registry
│   ├── system-design/     # System Design topics
│   └── dsa/               # DSA topics
├── stores/                # Zustand stores (progress, localStorage)
└── types/                 # TypeScript type definitions
```

## Documentation

Detailed planning and design documents are in the `/docs` folder:

- [PLAN.md](docs/PLAN.md) — Phased roadmap (Phase 0-8), goals, exit criteria
- [DESIGN.md](docs/DESIGN.md) — Information architecture, user flows, technical architecture, UI design, API design
- [TOPICS.md](docs/TOPICS.md) — Complete topic list (515 topics) with examples, LeetCode links, and real-world references

## How It Works

### Content Model

Each topic is a TypeScript file in `src/content/` that defines:
- Learn sections (text, comparisons, diagrams)
- Visualizer configuration (type, controls, scenarios)
- Practice exercises (prompt, requirements, hints)
- Assessment prompts (question, rubric, reference solution)

### Progress Tracking

Progress is stored in localStorage via Zustand persist middleware:
- Phase completion (learn/visualize/practice per topic)
- Self-ratings (1-5 scale)
- Spaced repetition scheduling (SM-2 algorithm)
- Streak tracking (days active)

### Adding New Topics

1. Create a new file in `src/content/<domain>/your-topic.ts`
2. Export a `Topic` object following the type definition in `src/types/domain.ts`
3. Import and add to the `allTopics` array in `src/content/index.ts`
4. If the topic needs a custom visualization, create a component in `src/components/visualize/` and register it in `visualize-view.tsx`

## Roadmap

| Phase | Status | Description |
|-------|--------|-------------|
| 0 | Done | Foundation — Learn/Visualize/Practice, 5 topics, localStorage |
| 1 | Next | AI Scoring — Claude API integration, Assess tab, hints |
| 2 | Planned | Mock Interviews — streaming chat, interviewer personas |
| 3 | Planned | Full domain coverage + cross-domain connections |
| 4 | Planned | Adaptive intelligence — personalized sessions |
| 5 | Planned | Real-world grounding — open source walkthroughs |
| 6 | Planned | Multiplayer — pair design, 1v1 challenges |
| 7 | Planned | Interview day simulation |
| 8 | Planned | Scale + monetization |

See [docs/PLAN.md](docs/PLAN.md) for full details on each phase.

## Contributing

To add content or features:

1. Topics go in `src/content/` — follow existing topic files as templates
2. Visualizations go in `src/components/visualize/` — register in `visualize-view.tsx`
3. Run `npm run build` to verify TypeScript types pass
4. Test locally with `npm run dev`

## License

Private project — not open source.
