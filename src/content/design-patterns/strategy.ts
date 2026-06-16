import { Topic } from '@/types/domain'

export const strategyPattern: Topic = {
  slug: 'strategy-pattern',
  name: 'Strategy Pattern',
  description: 'Define a family of interchangeable algorithms and select one at runtime without changing client code',
  domainSlug: 'design-patterns',
  category: 'behavioral',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: [],
  relatedTopics: ['observer-pattern', 'factory-pattern'],
  tags: ['behavioral', 'composition', 'open-closed', 'algorithms'],
  learn: {
    sections: [
      {
        id: 'strategy-concept',
        title: 'Interchangeable Algorithms at Runtime',
        type: 'text',
        content: {
          body: 'The Strategy pattern encapsulates algorithms into separate classes (or functions) that conform to a common interface, allowing the client to swap them at runtime. This embodies the Open/Closed Principle: the context is open for extension (new strategies) but closed for modification.',
          keyPoints: [
            'Context delegates behavior to a strategy object rather than implementing it directly',
            'Strategies are interchangeable — they share a common interface but have different implementations',
            'Eliminates conditional logic (if/else, switch) by replacing branches with polymorphic objects',
            'Composition over inheritance: behavior changes by swapping a collaborator, not by subclassing',
          ],
          realWorld: 'Array.prototype.sort(compareFn) is the Strategy pattern — the sorting algorithm is fixed but the comparison strategy is injected. Payment processing (Stripe, PayPal, BankTransfer) uses strategy to select the payment method at checkout.',
        },
      },
      {
        id: 'strategy-vs-alternatives',
        title: 'Strategy vs If/Else Chains vs Polymorphism',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Strategy Pattern',
              description: 'Encapsulate each algorithm in a class/function. Context holds a reference to the current strategy and delegates to it.',
              pros: ['Open/Closed — add strategies without modifying context', 'Each strategy is independently testable', 'Runtime swapping without conditionals', 'Strategies are reusable across contexts'],
              cons: ['More classes/files for simple cases', 'Client must know which strategy to inject', 'Overhead when there are only 2-3 fixed options'],
              bestFor: 'When algorithms change independently of clients, or when you have 4+ variants that grow over time',
            },
            {
              name: 'If/Else or Switch Chains',
              description: 'A single function with conditional branches for each algorithm variant.',
              pros: ['Simple for 2-3 cases', 'All logic in one place — easy to read initially', 'No extra abstractions'],
              cons: ['Violates Open/Closed — must modify the function to add cases', 'Grows into unmaintainable monsters (100+ line switches)', 'Cannot swap at runtime without passing type flags'],
              bestFor: 'Truly simple cases with 2-3 stable variants that will never grow',
            },
            {
              name: 'Inheritance/Polymorphism',
              description: 'Base class defines abstract method; subclasses override with specific algorithms.',
              pros: ['Natural OOP approach', 'Enforced interface via abstract class', 'No explicit strategy injection needed'],
              cons: ['Tight coupling to class hierarchy', 'Cannot change algorithm at runtime (object type is fixed)', 'Combinatorial explosion with multiple varying behaviors'],
              bestFor: 'When the algorithm is intrinsic to the object identity and will never change after construction',
            },
          ],
        },
      },
      {
        id: 'functional-strategy',
        title: 'Strategy in Functional Style',
        type: 'text',
        content: {
          body: 'In languages with first-class functions, the Strategy pattern often simplifies to passing a function — no class hierarchy needed. This is idiomatic in JavaScript/TypeScript.',
          keyPoints: [
            'A strategy is just a function signature: (input: T) => output: R',
            'Higher-order functions are natural strategy acceptors: array.sort(compareFn), array.filter(predicateFn)',
            'Closures can carry configuration: const discountStrategy = (percent) => (price) => price * (1 - percent/100)',
            'TypeScript type aliases define the strategy contract: type PricingStrategy = (items: Item[]) => number',
          ],
          realWorld: 'Express middleware is a strategy for request handling: (req, res, next) => void. Webpack loaders are strategies for file transformation. ESLint rules are strategies for code validation.',
        },
      },
      {
        id: 'when-not-to-use',
        title: 'When NOT to Use Strategy',
        type: 'text',
        content: {
          body: 'Like all patterns, Strategy has costs. Recognize when simpler approaches are better:',
          keyPoints: [
            'If you have exactly 2 options and they are stable — a simple if/else is clearer and easier to maintain',
            'If strategies need deep access to context internals — they break encapsulation (consider State pattern instead)',
            'If the "algorithm" is really data configuration, not logic — use a data-driven approach (lookup tables, config objects)',
            'Over-engineering: creating 15 strategy files for trivial string formatting differences adds complexity without value',
            'When strategies proliferate with only minor differences — consider parameterized strategies or Template Method instead',
          ],
          realWorld: 'Many codebases have a "strategies" folder with dozens of nearly-identical classes that differ by one constant. A single parameterized function with a config object would be far simpler.',
        },
      },
      {
        id: 'advanced-patterns',
        title: 'Advanced: Strategy Selection, Composition & Registration',
        type: 'text',
        content: {
          body: 'In production systems, strategies often need discovery, selection logic, and composition.',
          keyPoints: [
            'Strategy Registry: a map of key → strategy, enabling lookup by name/type at runtime (useful for plugin systems)',
            'Strategy chain/pipeline: apply multiple strategies in sequence (e.g., pricing = base → discount → tax → rounding)',
            'Strategy factory: combine Factory + Strategy when selection logic is complex (e.g., choose payment strategy based on user region + amount + risk score)',
            'A/B testing with strategies: swap the strategy at runtime per user segment to test different algorithms in production',
          ],
          realWorld: 'Stripe uses a strategy chain for payment processing: validate → authorize → capture → settle. Each step can have multiple implementations swapped per payment method and region.',
        },
      },
    ],
  },
  visualize: {
    type: 'strategy-viz',
    description: 'See how different strategies process the same input with different algorithms, and swap them at runtime',
    controls: [
      {
        id: 'strategy-type',
        type: 'select',
        label: 'Active Strategy',
        options: ['flat-rate', 'percentage-discount', 'tiered-pricing', 'dynamic-pricing'],
        defaultValue: 'flat-rate',
      },
      {
        id: 'item-count',
        type: 'slider',
        label: 'Cart Items',
        min: 1,
        max: 20,
        defaultValue: 5,
      },
      {
        id: 'show-comparison',
        type: 'toggle',
        label: 'Compare all strategies',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Simple Pricing',
        description: 'Single strategy processes a cart — observe the algorithm in action',
        config: { strategyType: 'flat-rate', itemCount: 5, showComparison: false },
      },
      {
        name: 'Strategy Comparison',
        description: 'Same cart processed by all strategies side-by-side — see how results differ',
        config: { strategyType: 'flat-rate', itemCount: 10, showComparison: true },
      },
      {
        name: 'Runtime Swap',
        description: 'Strategy changes mid-stream based on a trigger (e.g., user becomes premium)',
        config: { strategyType: 'dynamic-pricing', itemCount: 8, showComparison: false },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'pricing-calculator',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Design a pricing calculator for an e-commerce platform that supports multiple pricing strategies. The system should calculate final prices for a shopping cart using interchangeable strategies: flat discount, percentage discount, tiered pricing (spend more = bigger discount), and a loyalty strategy (discount based on customer lifetime value). Strategies must be composable (stack a loyalty discount on top of a seasonal percentage).',
        requirements: [
          'Define a PricingStrategy interface/type with a calculate(cart: Cart, customer: Customer) => PriceResult method',
          'Implement at least 4 concrete strategies (flat, percentage, tiered, loyalty)',
          'Support strategy composition — apply multiple strategies in a defined order with a CompositeStrategy',
          'Include a StrategySelector that picks the optimal strategy (or composition) based on customer segment and cart value',
          'Handle edge cases: negative prices (floor at 0), currency rounding, conflict between strategies (e.g., max one coupon)',
        ],
        hints: [
          'For composition, think of strategies as a pipeline: each takes the running total and modifies it. Use reduce: strategies.reduce((result, strategy) => strategy.calculate(result, customer), initialResult)',
          'The StrategySelector can use rules: if customer.tier === "gold" && cart.total > 100, use [loyaltyStrategy, percentageStrategy]. This is itself a strategy (meta-strategy).',
          'For conflict resolution, add a priority field to each strategy and a maxStackable limit. Or use a validation pass that rejects incompatible combinations before applying.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'refactor-to-strategy',
        difficulty: 'advanced',
        question: 'You inherit a legacy Order processing service with a 500-line processOrder() function containing a massive switch statement over 12 shipping methods, each with different rate calculations, delivery time estimates, tracking integrations, and insurance options. The team adds 2-3 new shipping methods per quarter. Refactor this to use the Strategy pattern. Address: How do you migrate incrementally without breaking production? How do you handle strategies that need different dependencies (e.g., FedEx needs an API client, local delivery needs a zone database)? How do you test it? How do you handle the strategy selection logic itself becoming complex?',
        rubric: [
          { dimension: 'Pattern application', criteria: 'Defines ShippingStrategy interface with calculateRate(), estimateDelivery(), getTracking(). Each shipping method becomes a class/module implementing the interface.' },
          { dimension: 'Incremental migration', criteria: 'Strangler fig approach — wrap existing switch in a ShippingStrategyLegacy adapter, extract one method at a time, feature-flag new strategies, keep both paths running in parallel with result comparison.' },
          { dimension: 'Dependency management', criteria: 'Strategies receive dependencies via constructor injection (not global state). A StrategyFactory or DI container assembles strategies with their specific dependencies.' },
          { dimension: 'Strategy selection', criteria: 'Addresses complex selection logic — rule engine, configuration-driven registry, or chain of responsibility for eligibility. Not just another switch statement.' },
          { dimension: 'Testing strategy', criteria: 'Each strategy unit-tested in isolation. Integration test for strategy selection. Property-based testing for rate calculations. Contract testing for external API strategies.' },
        ],
        referenceSolution: `**Step 1: Define the Strategy Interface**
\`\`\`typescript
interface ShippingStrategy {
  readonly methodId: string;
  isEligible(order: Order, destination: Address): boolean;
  calculateRate(order: Order, destination: Address): Money;
  estimateDelivery(origin: Address, destination: Address): DateRange;
  getTrackingUrl(trackingId: string): string;
}
\`\`\`

**Step 2: Incremental Migration (Strangler Fig)**
\`\`\`typescript
class ShippingService {
  private strategies: Map<string, ShippingStrategy> = new Map();
  private legacySwitch: LegacySwitchHandler; // wraps old code

  calculateRate(order: Order): Money {
    const strategy = this.strategies.get(order.shippingMethod);
    if (strategy) {
      // New path — strategy pattern
      const result = strategy.calculateRate(order, order.destination);
      // Shadow mode: compare with legacy
      if (this.featureFlags.get('shipping.shadow-compare')) {
        const legacyResult = this.legacySwitch.calculateRate(order);
        this.metrics.compareResults(result, legacyResult);
      }
      return result;
    }
    // Fallback to legacy for un-migrated methods
    return this.legacySwitch.calculateRate(order);
  }
}
\`\`\`

**Step 3: Dependency Injection for Strategies**
\`\`\`typescript
class FedExStrategy implements ShippingStrategy {
  constructor(
    private fedexClient: FedExApiClient,
    private rateCache: Cache<RateQuote>
  ) {}
  // ... implementation uses fedexClient
}

class LocalDeliveryStrategy implements ShippingStrategy {
  constructor(
    private zoneDatabase: ZoneDatabase,
    private driverScheduler: DriverScheduler
  ) {}
  // ... implementation uses zoneDatabase
}

// Factory assembles strategies with correct dependencies
class ShippingStrategyFactory {
  constructor(private container: DependencyContainer) {}

  create(methodId: string): ShippingStrategy {
    return this.container.resolve(\`shipping.\${methodId}\`);
  }
}
\`\`\`

**Step 4: Strategy Selection (Rule-Based Registry)**
\`\`\`typescript
interface EligibilityRule {
  priority: number;
  matches(order: Order, context: ShippingContext): boolean;
  strategyId: string;
}

class ShippingStrategySelector {
  private rules: EligibilityRule[];

  getAvailableStrategies(order: Order): ShippingStrategy[] {
    return this.rules
      .filter(rule => rule.matches(order, this.context))
      .sort((a, b) => a.priority - b.priority)
      .map(rule => this.factory.create(rule.strategyId));
  }
}
\`\`\`

**Step 5: Testing**
- Unit: each strategy in isolation with mocked dependencies
  \`\`\`typescript
  test('FedEx overnight rate for 5kg package', () => {
    const strategy = new FedExStrategy(mockClient, mockCache);
    const rate = strategy.calculateRate(orderFixture, addressFixture);
    expect(rate.amount).toBe(45.99);
  });
  \`\`\`
- Integration: strategy selector returns correct strategies for order profiles
- Contract: FedEx API client mock matches real API schema (Pact/OpenAPI)
- Property-based: for any valid order, rate is always > 0 and < maxRate
- Migration safety: shadow-mode comparison logs divergence between legacy and new`,
        keyPoints: [
          'Strangler fig migration — extract one shipping method at a time, run shadow comparisons, never big-bang rewrite',
          'Strategies need dependency injection — a Factory or DI container assembles each strategy with its specific collaborators',
          'Strategy selection must not become another switch statement — use a rule-based registry or chain of responsibility',
          'Each strategy is independently testable with its own unit tests, mocked dependencies, and contract tests for external APIs',
          'The interface should be narrow and cohesive — if strategies diverge significantly, consider separate interfaces (Interface Segregation)',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Strategy Pattern - Refactoring Guru', url: 'https://refactoring.guru/design-patterns/strategy', type: 'article' },
    { title: 'Replace Conditional with Polymorphism - Refactoring', url: 'https://refactoring.com/catalog/replaceConditionalWithPolymorphism.html', type: 'article' },
    { title: 'Strategy Pattern in TypeScript - patterns.dev', url: 'https://www.patterns.dev/posts/strategy-pattern', type: 'article' },
    { title: 'Head First Design Patterns - Strategy Chapter', url: 'https://www.oreilly.com/library/view/head-first-design/9781492077992/', type: 'documentation' },
  ],
}
