import { Topic } from '@/types/domain'

export const factoryPattern: Topic = {
  slug: 'factory-pattern',
  name: 'Factory Pattern',
  description: 'Centralize object creation logic to decouple client code from concrete implementations',
  domainSlug: 'design-patterns',
  category: 'creational',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: [],
  relatedTopics: ['strategy-pattern', 'singleton-pattern', 'decorator-pattern'],
  tags: ['creational', 'abstraction', 'decoupling', 'object-creation'],
  learn: {
    sections: [
      {
        id: 'factory-variants',
        title: 'Factory Method, Abstract Factory & Simple Factory',
        type: 'text',
        content: {
          body: 'The Factory family of patterns centralizes object creation, hiding the concrete class from the client. There are three main variants, each solving a different scope of the creation problem.',
          keyPoints: [
            'Simple Factory: a plain function or class with a create() method that returns instances based on a type parameter. Not a formal GoF pattern but extremely common.',
            'Factory Method: defines an interface for creating an object, but lets subclasses decide which class to instantiate. The creation is deferred to subclasses via an overridden method.',
            'Abstract Factory: provides an interface for creating families of related objects without specifying their concrete classes. Used when objects must be created in coordinated sets (e.g., UI toolkit per platform).',
            'Key insight: Factories move the "new" keyword out of business logic into a dedicated place — making it easier to change, extend, and test.',
          ],
          realWorld: 'React.createElement is a factory — you pass a type and props, it returns the right element instance. document.createElement("div") is a DOM factory. Database drivers (pg, mysql2, sqlite3) often use a factory to return the right connection type based on a connection string.',
        },
      },
      {
        id: 'factory-vs-alternatives',
        title: 'Factory vs Constructor vs Builder',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Factory',
              description: 'A separate function/class responsible for deciding which class to instantiate and how to configure it.',
              pros: ['Decouples creation from usage — client does not know concrete types', 'Centralized creation logic — single place to add new types', 'Enables returning cached/pooled instances', 'Can return subtypes based on runtime conditions'],
              cons: ['Extra indirection layer', 'Can become a god class if not split properly', 'Client must understand factory API'],
              bestFor: 'When creation logic involves decisions (which type? which config?), or when you want to hide concrete classes behind an interface',
            },
            {
              name: 'Direct Constructor (new)',
              description: 'Client directly instantiates the class: new MyClass(args)',
              pros: ['Simplest — no indirection', 'IDE auto-complete shows constructor params', 'No extra abstraction to learn'],
              cons: ['Client is tightly coupled to the concrete class', 'Cannot return subtypes or cached instances', 'Hard to swap implementations in tests without DI'],
              bestFor: 'Simple value objects, DTOs, or when there is genuinely only one implementation and no creation logic',
            },
            {
              name: 'Builder',
              description: 'Step-by-step construction with method chaining, finalizing with .build(). Separates construction from representation.',
              pros: ['Handles complex construction with many optional parameters', 'Makes construction readable (named methods vs positional args)', 'Can validate invariants before build()'],
              cons: ['Verbose for simple objects', 'Builder itself needs construction', 'Harder to enforce required fields at compile time'],
              bestFor: 'Objects with many optional fields, complex validation, or when construction order matters (e.g., SQL query builders, HTTP request builders)',
            },
          ],
        },
      },
      {
        id: 'factory-implementation',
        title: 'Implementation Patterns',
        type: 'text',
        content: {
          body: 'Modern factories in TypeScript/JavaScript leverage maps, generics, and closures rather than classical inheritance hierarchies.',
          keyPoints: [
            'Registry-based factory: Map<string, Constructor> enables open/closed extension — plugins register themselves',
            'Generic factory: createFactory<T>(registry: Registry<T>) returns type-safe factory with autocomplete',
            'Async factory: when construction requires I/O (DB connection, API call), return Promise<T> from create()',
            'Factory with DI: inject dependencies into the factory so created objects receive their collaborators automatically',
          ],
          realWorld: 'Knex.js uses a factory to create database connections: knex({ client: "pg", connection: "..." }) returns a PostgreSQL-specific query builder. Vite plugin system uses factories: plugins are functions that return plugin objects.',
        },
      },
      {
        id: 'when-not-to-use',
        title: 'When NOT to Use Factory',
        type: 'text',
        content: {
          body: 'Factories add indirection. That indirection must pay for itself by simplifying something else.',
          keyPoints: [
            'Do not use when there is only one concrete type and no foreseeable variants — direct construction is simpler',
            'Avoid "speculative factories" — creating abstraction for future types that may never come (YAGNI)',
            'If creation is trivial (new Foo(a, b)), a factory adds ceremony without value',
            'Factory methods that just call new with the same args are noise: createFoo(a, b) { return new Foo(a, b) } — no benefit',
            'When construction parameters are fully known at compile time and types are stable, TypeScript generics + direct construction are clearer',
          ],
          realWorld: 'Over-engineered Java codebases famously have AbstractSingletonProxyFactoryBean — a real Spring class name that became a meme. JavaScript/TypeScript communities favor simple factory functions over inheritance-heavy patterns.',
        },
      },
      {
        id: 'advanced-factories',
        title: 'Advanced: Registration, Auto-Discovery & Parameterized Factories',
        type: 'text',
        content: {
          body: 'At scale, factories become plugin infrastructure. They need extensibility, type safety, and lifecycle management.',
          keyPoints: [
            'Self-registering factories: each concrete class registers itself on import (decorator/side-effect) — enables code-splitting and lazy loading',
            'Parameterized factories: factory accepts a config object rather than type string — more flexible, type-safe with discriminated unions',
            'Lifecycle-aware factories: track created instances for cleanup (connection pools, event listeners). Factory becomes a combined factory + registry.',
            'Testing with factories: override the factory in test context to return mocks/stubs — no need for complex DI frameworks',
          ],
          realWorld: 'VS Code extension system: extensions register commands, views, and providers via factory functions. The editor discovers and instantiates them lazily. Terraform providers use a factory pattern — each cloud provider registers resource factories.',
        },
      },
    ],
  },
  visualize: {
    type: 'factory-viz',
    description: 'Watch object creation flow through a factory, seeing how type selection and dependency injection work',
    controls: [
      {
        id: 'factory-type',
        type: 'select',
        label: 'Factory Variant',
        options: ['simple-factory', 'factory-method', 'abstract-factory'],
        defaultValue: 'simple-factory',
      },
      {
        id: 'product-count',
        type: 'slider',
        label: 'Product Types',
        min: 2,
        max: 6,
        defaultValue: 3,
      },
      {
        id: 'show-dependencies',
        type: 'toggle',
        label: 'Show dependency injection',
        defaultValue: false,
      },
    ],
    scenarios: [
      {
        name: 'Simple Factory',
        description: 'Single factory function creates different notification types based on channel parameter',
        config: { factoryType: 'simple-factory', productCount: 3, showDependencies: false },
      },
      {
        name: 'Abstract Factory',
        description: 'Platform-specific UI factories create coordinated component families (Button + Input + Modal per platform)',
        config: { factoryType: 'abstract-factory', productCount: 4, showDependencies: true },
      },
      {
        name: 'Registry-Based Factory',
        description: 'Plugins self-register with the factory — watch new types become available dynamically',
        config: { factoryType: 'simple-factory', productCount: 6, showDependencies: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'notification-factory',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Design a notification factory system that creates notification senders for different channels: Email, SMS, Push, and Slack. Each channel has different configuration requirements (SMTP settings for email, API keys for SMS, device tokens for push, webhook URLs for Slack). The factory should support registration of new channels at runtime (plugin-style) and handle async initialization (e.g., establishing SMTP connection).',
        requirements: [
          'Define a NotificationSender interface with send(recipient, message): Promise<DeliveryReceipt> and a static metadata descriptor (channel name, required config fields)',
          'Implement a NotificationFactory with register(channelId, factory) and create(channelId, config): Promise<NotificationSender>',
          'Support async initialization in create() — some senders need to establish connections before they are ready',
          'Include validation: factory rejects unknown channelIds and invalid configs (missing required fields) with descriptive errors',
          'Implement a dispose pattern — factory tracks created senders and can shut them all down gracefully',
        ],
        hints: [
          'Use a Map<string, { configSchema: Schema, factory: (config) => Promise<NotificationSender> }> as the registry. The schema validates config before calling the factory function.',
          'For async init, the factory function itself is async: async (config) => { const conn = await connect(config.smtp); return new EmailSender(conn); }. This means create() returns a Promise.',
          'For disposal, maintain a Set<NotificationSender> of active instances. Each sender implements a dispose() method. The factory\'s disposeAll() iterates and awaits each.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'cross-platform-ui-factory',
        difficulty: 'advanced',
        question: 'Design a cross-platform UI component factory for a design system that must render native components on iOS, Android, and Web. Components include Button, TextInput, Modal, DatePicker, and FileUpload. Each platform has different underlying implementations, styling systems (CSS vs StyleSheet vs UIKit), and behavioral differences (e.g., DatePicker is radically different on each platform). Address: How do you ensure visual consistency while respecting platform idioms? How do you handle components that exist on one platform but not another? How do you test across platforms? How would you version and evolve the factory interface without breaking existing consumers?',
        rubric: [
          { dimension: 'Abstract Factory application', criteria: 'Clear AbstractUIFactory with createButton(), createTextInput(), etc. PlatformFactory implementations: WebFactory, iOSFactory, AndroidFactory.' },
          { dimension: 'Platform abstraction', criteria: 'Common component interface (props, events, lifecycle) that each platform maps to its native equivalent. Style tokens bridge visual consistency across platforms.' },
          { dimension: 'Missing component handling', criteria: 'Graceful degradation: fallback components, polyfills, or composite components built from available primitives. Explicit capability checking API.' },
          { dimension: 'Testing strategy', criteria: 'Snapshot tests per platform, visual regression testing, component contract tests that verify behavior regardless of platform, mock factory for unit tests.' },
          { dimension: 'Versioning & evolution', criteria: 'Additive changes to factory interface (new optional methods). Adapter pattern for backward compatibility. Feature flags for gradual rollout of new components.' },
        ],
        referenceSolution: `**Architecture:**

\`\`\`typescript
// Abstract component interfaces
interface UIButton {
  render(props: ButtonProps): PlatformElement;
  setDisabled(disabled: boolean): void;
  onClick(handler: () => void): Unsubscribe;
}

interface UITextInput {
  render(props: TextInputProps): PlatformElement;
  getValue(): string;
  setValue(value: string): void;
  onBlur(handler: () => void): Unsubscribe;
}

// Abstract Factory
interface UIFactory {
  createButton(config?: ButtonConfig): UIButton;
  createTextInput(config?: TextInputConfig): UITextInput;
  createModal(config?: ModalConfig): UIModal;
  createDatePicker(config?: DatePickerConfig): UIDatePicker;
  // Optional — may not exist on all platforms
  createFileUpload?(config?: FileUploadConfig): UIFileUpload;
}

// Platform implementations
class WebFactory implements UIFactory {
  constructor(private theme: DesignTokens) {}
  createButton(config?: ButtonConfig): UIButton {
    return new WebButton(this.theme, config);
  }
  createDatePicker(config?: DatePickerConfig): UIDatePicker {
    return new WebDatePicker(this.theme, config); // uses <input type="date"> + custom overlay
  }
  createFileUpload(config?: FileUploadConfig): UIFileUpload {
    return new WebFileUpload(this.theme, config); // drag & drop + input[type=file]
  }
}

class IOSFactory implements UIFactory {
  constructor(private theme: DesignTokens) {}
  createButton(config?: ButtonConfig): UIButton {
    return new IOSButton(this.theme, config); // wraps UIButton/SwiftUI Button
  }
  createDatePicker(config?: DatePickerConfig): UIDatePicker {
    return new IOSDatePicker(this.theme, config); // wraps UIDatePicker wheel
  }
  // No file upload on iOS — return undefined or polyfill
  createFileUpload = undefined;
}
\`\`\`

**Design Token Bridge (Visual Consistency):**
\`\`\`typescript
interface DesignTokens {
  colors: { primary: string; secondary: string; error: string };
  spacing: { xs: number; sm: number; md: number; lg: number };
  typography: { body: FontSpec; heading: FontSpec };
  borderRadius: { sm: number; md: number; lg: number };
}
// Each platform maps tokens to its styling system
// Web: CSS custom properties
// iOS: UIColor/UIFont from token values
// Android: XML themes from token values
\`\`\`

**Missing Component Handling:**
\`\`\`typescript
function getFileUpload(factory: UIFactory): UIFileUpload {
  if (factory.createFileUpload) {
    return factory.createFileUpload();
  }
  // Fallback: composite from available components
  return new CompositeFileUpload(
    factory.createButton({ label: 'Choose File' }),
    factory.createModal({ title: 'File Browser' })
  );
}

// Capability checking
interface UIFactory {
  supports(component: ComponentType): boolean;
  getSupportedComponents(): ComponentType[];
}
\`\`\`

**Testing:**
- Contract tests: every platform factory is tested against the same test suite
  \`\`\`typescript
  function runButtonContractTests(factory: UIFactory) {
    test('button renders with label', () => { ... });
    test('button fires onClick', () => { ... });
    test('disabled button ignores clicks', () => { ... });
  }
  runButtonContractTests(new WebFactory(tokens));
  runButtonContractTests(new IOSFactory(tokens));
  \`\`\`
- Visual regression: Storybook (Web), snapshot tests (iOS/Android)
- Mock factory for consumer unit tests: MockFactory returns simple objects

**Versioning:**
\`\`\`typescript
// v2 adds createToast() — optional method, non-breaking
interface UIFactoryV2 extends UIFactory {
  createToast?(config?: ToastConfig): UIToast;
}

// Adapter for v1 factories
class V1Adapter implements UIFactoryV2 {
  constructor(private v1: UIFactory) {}
  createButton = this.v1.createButton.bind(this.v1);
  // ... forward all v1 methods
  createToast() { return new FallbackToast(); } // polyfill
}
\`\`\``,
        keyPoints: [
          'Abstract Factory shines for coordinated families — all components for a platform must work together with shared styling/behavior',
          'Design tokens bridge visual consistency without forcing identical implementations across platforms',
          'Optional factory methods + capability checking handle platform differences gracefully (not all components exist everywhere)',
          'Contract testing ensures behavioral consistency — same test suite runs against all platform factories',
          'Versioning uses extension (new optional methods) + adapters for backward compatibility — never break existing consumers',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Factory Method Pattern - Refactoring Guru', url: 'https://refactoring.guru/design-patterns/factory-method', type: 'article' },
    { title: 'Abstract Factory Pattern - Refactoring Guru', url: 'https://refactoring.guru/design-patterns/abstract-factory', type: 'article' },
    { title: 'Factory Functions in JavaScript - patterns.dev', url: 'https://www.patterns.dev/posts/factory-pattern', type: 'article' },
    { title: 'When to Use Factory Pattern - Stack Overflow', url: 'https://stackoverflow.com/questions/69849/factory-pattern-when-to-use-factory-methods', type: 'documentation' },
  ],
}
