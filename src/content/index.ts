import { Topic } from '@/types/domain'

// System Design
import { loadBalancing } from './system-design/load-balancing'
import { caching } from './system-design/caching'
import { consistentHashing } from './system-design/consistent-hashing'
import { rateLimiting } from './system-design/rate-limiting'
import { messageQueues } from './system-design/message-queues'
import { databaseSharding } from './system-design/database-sharding'
import { apiDesign } from './system-design/api-design'
import { capTheorem } from './system-design/cap-theorem'
import { urlShortener } from './system-design/url-shortener'
import { chatSystem } from './system-design/chat-system'
import { newsFeed } from './system-design/news-feed'
import { videoStreaming } from './system-design/video-streaming'
import { notificationSystem } from './system-design/notification-system'
import { microservices } from './system-design/microservices'
import { distributedConsensus } from './system-design/distributed-consensus'
import { monitoring } from './system-design/monitoring'
import { paymentSystem } from './system-design/payment-system'
import { distributedCache } from './system-design/distributed-cache'
import { keyValueStore } from './system-design/key-value-store'
import { databaseReplication } from './system-design/database-replication'
import { serviceDiscovery } from './system-design/service-discovery'
import { googleDocs } from './system-design/google-docs'
import { distributedTransactions } from './system-design/distributed-transactions'
import { designUberSystem } from './system-design/design-uber-system'

// DSA
import { twoPointers } from './dsa/two-pointers'
import { slidingWindow } from './dsa/sliding-window'
import { binarySearch } from './dsa/binary-search'
import { stacks } from './dsa/stacks'
import { linkedLists } from './dsa/linked-lists'
import { trees } from './dsa/trees'
import { hashMaps } from './dsa/hash-maps'
import { dynamicProgramming } from './dsa/dynamic-programming'
import { graphsBfs } from './dsa/graphs-bfs'
import { graphsDfs } from './dsa/graphs-dfs'
import { heaps } from './dsa/heaps'
import { tries } from './dsa/tries'
import { backtracking } from './dsa/backtracking'
import { greedy } from './dsa/greedy'
import { unionFind } from './dsa/union-find'
import { intervals } from './dsa/intervals'
import { sorting } from './dsa/sorting'
import { prefixSums } from './dsa/prefix-sums'

// Frontend System Design
import { renderingStrategies } from './frontend/rendering-strategies'
import { stateManagement } from './frontend/state-management'
import { performance } from './frontend/performance'
import { componentArchitecture } from './frontend/component-architecture'
import { microFrontends } from './frontend/micro-frontends'
import { offlineFirst } from './frontend/offline-first'
import { realTime } from './frontend/real-time'
import { testingStrategies } from './frontend/testing-strategies'
import { frontendSecurity } from './frontend/frontend-security'
import { accessibility } from './frontend/accessibility'
import { designSystems } from './frontend/design-systems'
import { buildSystems } from './frontend/build-systems'
import { internationalization } from './frontend/internationalization'
import { dataFetching } from './frontend/data-fetching'
import { virtualization } from './frontend/virtualization'
import { webWorkers } from './frontend/web-workers'
import { pwa } from './frontend/pwa'
import { authFlows } from './frontend/auth-flows'
import { errorHandling } from './frontend/error-handling'

// AI Proficiency
import { ragArchitecture } from './ai-proficiency/rag-architecture'
import { promptEngineering } from './ai-proficiency/prompt-engineering'
import { agentArchitecture } from './ai-proficiency/agent-architecture'
import { modelSelection } from './ai-proficiency/model-selection'
import { llmEvaluation } from './ai-proficiency/llm-evaluation'
import { fineTuningDecision } from './ai-proficiency/fine-tuning-decision'
import { recommendationSystems } from './ai-proficiency/recommendation-systems'
import { searchRanking } from './ai-proficiency/search-ranking'
import { aiObservability } from './ai-proficiency/ai-observability'
import { aiStreamingUx } from './ai-proficiency/ai-streaming-ux'
import { knowledgeGraphs } from './ai-proficiency/knowledge-graphs'
import { agentMemory } from './ai-proficiency/agent-memory'
import { mlPipeline } from './ai-proficiency/ml-pipeline'
import { modelServing } from './ai-proficiency/model-serving'
import { vectorDatabases } from './ai-proficiency/vector-databases'
import { aiSafety } from './ai-proficiency/ai-safety'
import { aiCostOptimization } from './ai-proficiency/ai-cost-optimization'
import { multiModal } from './ai-proficiency/multi-modal'
import { ragFailureModes } from './ai-proficiency/rag-failure-modes'
import { scalingInference } from './ai-proficiency/scaling-inference'
import { designSupportBot } from './ai-proficiency/design-support-bot'
import { designCodeReviewAgent } from './ai-proficiency/design-code-review-agent'
import { syntheticData } from './ai-proficiency/synthetic-data'

// Design Patterns
import { observerPattern } from './design-patterns/observer'
import { strategyPattern } from './design-patterns/strategy'
import { factoryPattern } from './design-patterns/factory'
import { decoratorPattern } from './design-patterns/decorator'
import { singletonPattern } from './design-patterns/singleton'
import { cqrsEventSourcing } from './design-patterns/cqrs-event-sourcing'
import { builderPattern } from './design-patterns/builder'
import { adapterPattern } from './design-patterns/adapter'
import { commandPattern } from './design-patterns/command'
import { stateMachinePattern } from './design-patterns/state-machine'
import { chainOfResponsibility } from './design-patterns/chain-of-responsibility'
import { compositePattern } from './design-patterns/composite'
import { proxyPattern } from './design-patterns/proxy'
import { circuitBreakerPattern } from './design-patterns/circuit-breaker'
import { sagaPattern } from './design-patterns/saga'
import { dependencyInjection } from './design-patterns/dependency-injection'

const allTopics: Topic[] = [
  // System Design (24)
  loadBalancing,
  caching,
  consistentHashing,
  rateLimiting,
  messageQueues,
  databaseSharding,
  apiDesign,
  capTheorem,
  urlShortener,
  chatSystem,
  newsFeed,
  videoStreaming,
  notificationSystem,
  microservices,
  distributedConsensus,
  monitoring,
  paymentSystem,
  distributedCache,
  keyValueStore,
  databaseReplication,
  serviceDiscovery,
  googleDocs,
  distributedTransactions,
  designUberSystem,

  // DSA (18)
  twoPointers,
  slidingWindow,
  binarySearch,
  stacks,
  linkedLists,
  trees,
  hashMaps,
  dynamicProgramming,
  graphsBfs,
  graphsDfs,
  heaps,
  tries,
  backtracking,
  greedy,
  unionFind,
  intervals,
  sorting,
  prefixSums,

  // Frontend (19)
  renderingStrategies,
  stateManagement,
  performance,
  componentArchitecture,
  microFrontends,
  offlineFirst,
  realTime,
  testingStrategies,
  frontendSecurity,
  accessibility,
  designSystems,
  buildSystems,
  internationalization,
  dataFetching,
  virtualization,
  webWorkers,
  pwa,
  authFlows,
  errorHandling,

  // AI Proficiency (23)
  ragArchitecture,
  promptEngineering,
  agentArchitecture,
  modelSelection,
  llmEvaluation,
  fineTuningDecision,
  recommendationSystems,
  searchRanking,
  aiObservability,
  aiStreamingUx,
  knowledgeGraphs,
  agentMemory,
  mlPipeline,
  modelServing,
  vectorDatabases,
  aiSafety,
  aiCostOptimization,
  multiModal,
  ragFailureModes,
  scalingInference,
  designSupportBot,
  designCodeReviewAgent,
  syntheticData,

  // Design Patterns (16)
  observerPattern,
  strategyPattern,
  factoryPattern,
  decoratorPattern,
  singletonPattern,
  cqrsEventSourcing,
  builderPattern,
  adapterPattern,
  commandPattern,
  stateMachinePattern,
  chainOfResponsibility,
  compositePattern,
  proxyPattern,
  circuitBreakerPattern,
  sagaPattern,
  dependencyInjection,
]

export function getTopicsByDomain(domainSlug: string): Topic[] {
  return allTopics.filter((t) => t.domainSlug === domainSlug)
}

export function getTopic(domainSlug: string, topicSlug: string): Topic | undefined {
  return allTopics.find((t) => t.domainSlug === domainSlug && t.slug === topicSlug)
}

export function getAllTopics(): Topic[] {
  return allTopics
}
