# Topic Status — Built vs Remaining

## Summary

| Domain | Built | Planned | Remaining |
|--------|-------|---------|-----------|
| System Design | 18 | 100 | 82 |
| DSA | 18 | 136 | 118 |
| Design Patterns | 16 | 74 | 58 |
| FE System Design | 14 | 95 | 81 |
| AI Proficiency | 18 | 110 | 92 |
| **Total** | **84** | **515** | **431** |

---

## System Design — Built (18)

1. Load Balancing
2. Caching
3. Consistent Hashing
4. Rate Limiting
5. Message Queues
6. Database Sharding
7. API Design
8. CAP Theorem
9. URL Shortener
10. Chat System
11. News Feed
12. Video Streaming
13. Notification System
14. Microservices
15. Distributed Consensus
16. Monitoring & Observability
17. Payment System
18. Distributed Cache

### System Design — Remaining (82)

**Core Concepts:**
- Back-of-the-Envelope Estimation
- Vertical vs Horizontal Scaling
- CDNs (Content Delivery Networks)
- DNS & Networking
- Proxies (Forward, Reverse, API Gateway)
- Stateless vs Stateful Architecture
- Database Replication
- Unique ID Generation
- Heartbeat & Health Checks
- Bloom Filters
- Quorum & Consensus (deeper)
- Long Polling, WebSockets, SSE
- Data Encoding & Serialization
- SQL Databases Deep Dive
- NoSQL Databases
- Key-Value Store Design
- Distributed Storage
- Object Storage
- Time-Series Databases
- Search Systems (Elasticsearch)
- Graph Databases
- Data Lakes & Warehouses
- LSM Trees vs B-Trees
- Event-Driven Architecture
- Streaming Systems (Kafka deep dive)
- RPC Frameworks (gRPC, Thrift)
- Service Discovery
- Distributed Coordination (ZooKeeper, etcd)
- Fault Tolerance Patterns
- Retry Strategies
- Distributed Transactions (2PC, Saga deeper)
- Data Integrity & Checksums
- Disaster Recovery
- Distributed Tracing
- Logging at Scale
- Incident Management
- Containers & Orchestration (K8s)
- Serverless Architecture
- Monolith to Microservices
- Multi-Region Architecture
- Edge Computing
- Authentication & Authorization
- Encryption & Data Protection
- DDoS Mitigation
- Zero Trust Architecture

**Interview Problems:**
- Design a Web Crawler
- Design Google Drive / Dropbox
- Design Search Autocomplete / Typeahead
- Design a Proximity Service / Yelp
- Design Nearby Friends
- Design Google Maps
- Design Ad Click Event Aggregation
- Design a Hotel Reservation System
- Design a Distributed Email Service
- Design S3-like Object Storage
- Design a Real-Time Gaming Leaderboard
- Design a Digital Wallet
- Design a Stock Exchange
- Design Uber / Lyft
- Design a Ticket Booking System
- Design a Collaborative Editor (Google Docs)
- Design Instagram
- Design a Food Delivery System
- Design an E-Commerce Platform
- Design a Social Graph
- Design a File Sharing System
- Design a Logging/Analytics System
- Design a Distributed Task Scheduler
- Design a Content Moderation System
- Design a Multi-Tenant SaaS Platform

---

## DSA — Built (18)

1. Two Pointers
2. Sliding Window
3. Binary Search
4. Stacks
5. Linked Lists
6. Trees
7. Hash Maps
8. Dynamic Programming
9. Graphs - BFS
10. Graphs - DFS
11. Heaps / Priority Queues
12. Tries
13. Backtracking
14. Greedy Algorithms
15. Union-Find
16. Intervals
17. Sorting Algorithms
18. Prefix Sums

### DSA — Remaining (118)

**Data Structures:**
- Queues & Deques (Monotonic Deque)
- Segment Trees (Range Query + Lazy Propagation)
- Binary Indexed Trees (Fenwick)
- Skip Lists
- Balanced BSTs (AVL, Red-Black conceptual)
- Suffix Arrays & Suffix Trees
- Persistent Data Structures

**Algorithm Paradigms:**
- Divide and Conquer (deeper)
- DP — 2D Grid problems
- DP — Interval DP
- DP — Bitmask DP
- DP — Digit DP
- DP — State Machine DP
- DP — Tree DP
- DP — Optimization (Knuth, D&C DP)
- Game Theory DP

**Graph Algorithms:**
- Shortest Path — Dijkstra (deeper)
- Shortest Path — Bellman-Ford
- Shortest Path — Floyd-Warshall
- Minimum Spanning Tree (Kruskal, Prim)
- Strongly Connected Components (Tarjan's)
- Eulerian & Hamiltonian Paths
- Network Flow (Ford-Fulkerson)
- Bipartite Graphs
- A* Search
- Graph Coloring
- Multi-Source BFS

**String Algorithms:**
- KMP (Knuth-Morris-Pratt)
- Rabin-Karp / Rolling Hash
- Manacher's Algorithm (Palindromes)

**Math & Bit Manipulation:**
- Bit Manipulation Fundamentals
- XOR Tricks
- Bit Masks for State
- Number Theory (GCD, primes, modular arithmetic)
- Combinatorics
- Geometry

**Matrix Problems:**
- Matrix Traversal (Spiral, Diagonal)
- Matrix Rotation & Transformation
- Matrix Search

**Advanced:**
- Reservoir Sampling
- Fisher-Yates Shuffle
- Mo's Algorithm
- Heavy-Light Decomposition
- External Sort
- Quick Select & Median of Medians

**Concurrency:**
- Producer-Consumer
- Readers-Writers
- Dining Philosophers
- Thread-Safe Data Structures
- Rate Limiter (Algorithmic)

**Complexity Analysis:**
- Time Complexity deep dive
- Space Complexity
- Amortized Analysis
- NP-Completeness (Conceptual)

---

## Design Patterns — Built (16)

1. Observer / Pub-Sub
2. Strategy
3. Factory (Method + Abstract)
4. Decorator
5. Singleton
6. CQRS & Event Sourcing
7. Builder
8. Adapter
9. Command
10. State Machine
11. Chain of Responsibility
12. Composite
13. Proxy
14. Circuit Breaker
15. Saga
16. Dependency Injection

### Design Patterns — Remaining (58)

**Creational:**
- Prototype
- Object Pool

**Structural:**
- Bridge
- Facade
- Flyweight

**Behavioral:**
- Template Method
- Iterator
- Mediator
- Visitor
- Memento
- Interpreter
- Null Object
- Specification

**Architectural:**
- MVC / MVP / MVVM
- Clean Architecture
- Hexagonal Architecture (Ports & Adapters)
- Repository Pattern
- Service Locator
- Microkernel / Plugin Architecture
- Layered Architecture
- Domain-Driven Design (Tactical)
- Event-Driven Architecture
- Backend for Frontend (BFF)

**Resilience & Distributed:**
- Retry with Backoff (deeper)
- Bulkhead
- Strangler Fig
- Sidecar
- Ambassador
- Anti-Corruption Layer
- Outbox Pattern
- Inbox Pattern

**Concurrency:**
- Producer-Consumer Pattern
- Read-Write Lock
- Thread Pool
- Future/Promise
- Actor Model
- Monitor
- Active Object
- Half-Sync/Half-Async

**Functional & Modern:**
- Monad / Railway-Oriented
- Lens
- Higher-Order Function
- Currying & Partial Application
- Memoization Pattern
- Immutable Object

**Anti-Patterns:**
- God Object
- Singleton Abuse
- Circular Dependencies
- Premature Optimization
- Golden Hammer
- Leaky Abstraction
- Spaghetti Code
- Lava Flow

---

## FE System Design — Built (14)

1. Rendering Strategies (CSR/SSR/SSG/ISR)
2. State Management
3. Performance & Web Vitals
4. Component Architecture
5. Micro-Frontends
6. Offline-First Architecture
7. Real-Time Communication
8. Testing Strategies
9. Frontend Security
10. Accessibility Architecture
11. Design System Architecture
12. Build Systems & Bundling
13. Internationalization
14. Data Fetching Patterns

### FE System Design — Remaining (81)

**Rendering & Performance:**
- Virtual DOM & Reconciliation (deeper)
- Image & Media Optimization
- JavaScript Performance (long tasks, workers)
- Memory Management (leak detection)
- Animation Performance (FLIP, GPU compositing)
- Font Optimization
- Resource Loading Strategies (preload, prefetch)
- Third-Party Script Management

**State:**
- URL as State (deeper)
- Form State & Validation
- Undo/Redo Architecture
- State Machines in UI (XState deeper)

**Architecture:**
- Monorepo Strategies (Nx, Turborepo)
- Plugin / Extension Systems
- Islands Architecture
- Module System Design
- Event-Driven Frontend Architecture

**Data & Communication:**
- REST API Client Design
- GraphQL Client Architecture
- Pagination & Virtualization
- File Upload Architecture
- Web Storage (localStorage, IndexedDB)

**Security:**
- CSRF Protection (deeper)
- Iframe Security
- Supply Chain Security
- Secure Headers

**Testing & Quality:**
- Component Testing (deeper)
- Integration Testing (MSW)
- E2E Testing (Playwright)
- Performance Testing
- Error Handling & Boundaries

**Infrastructure:**
- CI/CD for Frontend
- Feature Flags
- Edge Deployment
- Asset Pipeline

**Advanced:**
- Web Workers & Multi-Threading
- WebAssembly in Frontend
- Canvas & WebGL
- PWA Architecture
- Streaming & Partial Rendering (RSC)
- Signals & Fine-Grained Reactivity
- Compiler-Based Frameworks (Svelte, Qwik)

**Classic FE Design Problems:**
- Design Google Search Frontend
- Design Facebook News Feed (FE)
- Design Google Docs (Collaborative Editor FE)
- Design Gmail
- Design Instagram Stories
- Design Figma (Design Tool)
- Design E-Commerce Product Page
- Design Chat Application (Frontend)
- Design Dashboard with Real-Time Charts
- Design Spreadsheet (Excel Online)
- Design Video Player (YouTube Frontend)
- Design Calendar Application
- Design Kanban Board (Trello)
- Design Image Editor (Canva)
- Design Autocomplete / Typeahead
- Design Infinite Scroll Feed
- Design Form Builder
- Design Notification System (Frontend)
- Design File Manager (Google Drive Frontend)
- Design Map Application (Frontend)

---

## AI Proficiency — Built (18)

1. RAG Architecture
2. Prompt Engineering
3. Agent Architecture
4. Model Selection & Trade-offs
5. LLM Evaluation
6. Fine-tuning vs RAG vs Prompting
7. ML Pipeline Architecture
8. Model Serving & Inference
9. Vector Databases Deep Dive
10. AI Safety & Guardrails
11. Cost Optimization for AI
12. Multi-Modal AI Systems
13. Recommendation Systems with LLMs
14. Search & Ranking
15. AI Observability
16. Streaming & AI UX
17. Knowledge Graphs & Structured AI
18. AI Agent Memory Systems

### AI Proficiency — Remaining (92)

**Foundations:**
- Transformer Architecture (deeper)
- LLM Training Pipeline
- Tokenization (BPE, SentencePiece)
- Context Windows (ALiBi, RoPE, sliding window)
- Model Sizes & Trade-offs (deeper)
- Small Language Models (Phi, Gemma)
- Open Source vs Proprietary

**Prompt Engineering (deeper):**
- Tree of Thought (deeper)
- Meta-Prompting (DSPy, APE)
- Prompt Injection Defense (deeper)

**RAG (deeper):**
- Document Processing & Chunking (deeper)
- Advanced RAG (Self-RAG, CRAG, RAPTOR)
- Conversational RAG
- RAG Failure Modes

**Agents (deeper):**
- Multi-Agent Systems (deeper)
- Code Generation Agents
- Browser/Computer Use Agents
- Agent Error Recovery
- Autonomous vs Assistive Agents

**Fine-Tuning (deeper):**
- Training Data Preparation (deeper)
- RLHF & Alignment (DPO, Constitutional AI)
- Distillation
- Continued Pre-Training
- Synthetic Data Generation

**ML Systems:**
- Feature Stores (online vs offline)
- Model Training Infrastructure
- A/B Testing for ML
- Model Monitoring & Drift
- MLOps & CI/CD for ML
- Computer Vision Pipelines
- Classification & NLP Pipelines
- Fraud Detection Systems

**Evaluation & Safety (deeper):**
- Human Evaluation (annotation, agreement)
- Red Teaming (deeper)
- Bias & Fairness
- Responsible AI Practices

**Production (deeper):**
- Scaling LLM Inference (deeper)
- Multi-Model Architecture (deeper)
- AI Gateway & Load Balancing
- Compliance & Privacy (PII, GDPR)
- Batch Processing for AI
- AI Feature Flags & Rollouts

**Emerging:**
- MCP (Model Context Protocol)
- Structured Generation (Outlines, Guidance)
- Long-Context Strategies
- AI Coding Assistants Architecture
- Voice & Conversational AI
- AI in Edge/Mobile
- AI Orchestration Frameworks (LangChain, LlamaIndex)

**Classic AI System Design Problems:**
- Design a Customer Support Bot
- Design a Code Review Agent
- Design a Document Q&A System
- Design a Content Moderation Pipeline
- Design an AI Search Engine (Perplexity)
- Design a Multi-Agent Workflow Orchestrator
- Design an AI Analytics Dashboard
- Design a Real-Time Translation System
- Design an AI Writing Assistant
- Design a Medical Diagnosis Support System
- Design a Personalized Learning Platform
- Design an Autonomous Testing Agent
- Design a Data Extraction Pipeline

---

## How to Add Remaining Topics

Each topic is a TypeScript file in `src/content/<domain>/`. To add one:

1. Create the file following the `Topic` type structure
2. Add a visualization component in `src/components/visualize/`
3. Import and register in `src/content/index.ts`
4. Update `src/components/visualize/visualize-view.tsx` with the renderer case

See existing files as templates. Run `npm run build` to verify.
