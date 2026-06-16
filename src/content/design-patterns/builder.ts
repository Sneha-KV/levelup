import { Topic } from '@/types/domain'

export const builderPattern: Topic = {
  slug: 'builder-pattern',
  name: 'Builder Pattern',
  description: 'Construct complex objects step-by-step, separating construction logic from representation to avoid telescoping constructors',
  domainSlug: 'design-patterns',
  category: 'creational',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: ['factory-pattern'],
  relatedTopics: ['factory-pattern', 'strategy-pattern'],
  tags: ['creational', 'fluent-api', 'object-construction', 'immutability'],
  learn: {
    sections: [
      {
        id: 'builder-concept',
        title: 'The Builder Pattern & Telescoping Constructor Problem',
        type: 'text',
        content: {
          body: 'The Builder pattern separates the construction of a complex object from its representation, allowing the same construction process to create different representations. It solves the "telescoping constructor" problem where constructors accumulate optional parameters, making call sites unreadable and error-prone.',
          keyPoints: [
            'Encapsulates construction logic in a separate Builder object, distinct from the product itself',
            'Enables step-by-step construction — each step returns the builder for method chaining (fluent API)',
            'Makes object creation readable: builder.setX().setY().build() clearly communicates intent',
            'Enforces invariants at build-time — the build() method validates the final state before returning the product',
          ],
          realWorld: 'Knex.js query builder: knex("users").where("age", ">", 18).orderBy("name").limit(10). Axios request config builds complex HTTP requests step-by-step. URLSearchParams accumulates query parameters. StringBuilder in Java/C# constructs strings efficiently.',
        },
      },
      {
        id: 'builder-vs-alternatives',
        title: 'Builder vs Factory vs Constructor',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Builder Pattern',
              description: 'Constructs objects step-by-step with a fluent API. The builder accumulates configuration, then produces the final product via build().',
              pros: ['Handles many optional parameters cleanly', 'Self-documenting call sites via named methods', 'Can enforce complex invariants at build-time', 'Supports immutable products — only the builder is mutable'],
              cons: ['More code (builder class + product class)', 'Overkill for simple objects with few parameters', 'Can lead to partially-configured builders if build() is never called'],
              bestFor: 'Objects with 4+ parameters, many optional fields, or complex validation rules (e.g., HTTP requests, SQL queries, configuration objects)',
            },
            {
              name: 'Factory Pattern',
              description: 'Encapsulates object creation behind a method that decides which concrete class to instantiate based on input parameters.',
              pros: ['Decouples client from concrete classes', 'Single point of creation logic', 'Works well with polymorphism'],
              cons: ['Does not help with complex construction sequences', 'Adding new types requires modifying the factory or using registration', 'Not suitable for objects with many configuration options'],
              bestFor: 'When you need to choose between different implementations at runtime (e.g., shape factory, payment processor factory)',
            },
            {
              name: 'Constructor / Options Object',
              description: 'Pass all parameters directly to the constructor, optionally using a single options/config object to group them.',
              pros: ['Simplest approach — no extra classes', 'TypeScript interfaces provide compile-time checking', 'Familiar to all developers'],
              cons: ['Telescoping problem with many optional params', 'No step-by-step validation', 'Options objects can become dumping grounds for unrelated config'],
              bestFor: 'Simple objects with 1-3 required parameters, or when TypeScript interfaces provide sufficient documentation',
            },
          ],
        },
      },
      {
        id: 'fluent-api-and-director',
        title: 'Fluent API Design & the Director Class',
        type: 'text',
        content: {
          body: 'A fluent API returns "this" from each method, enabling method chaining. The Director pattern encapsulates common build sequences so clients do not repeat complex construction steps.',
          keyPoints: [
            'Fluent interface: each setter returns the builder instance — enables db.select("*").from("users").where("active", true)',
            'Director class encapsulates reusable construction recipes: director.buildSportsCar(builder) vs director.buildSUV(builder)',
            'Type-safe builders in TypeScript: use generics and conditional types to enforce required steps before build() is callable',
            'Step builders (phantom types) guarantee at compile time that mandatory steps have been called — prevents runtime errors from incomplete configuration',
          ],
          realWorld: 'Knex.js uses fluent chaining extensively. The Director pattern appears in test fixture builders (e.g., factory_bot in Ruby, or test data builders in Java). Angular FormBuilder is a director that produces FormGroup instances with common validation patterns.',
        },
      },
      {
        id: 'when-not-to-use',
        title: 'When NOT to Use Builder',
        type: 'text',
        content: {
          body: 'The Builder pattern adds complexity that is not always warranted. Recognize when simpler alternatives suffice:',
          keyPoints: [
            'Simple objects: if your object has 1-3 parameters and no complex invariants, a plain constructor or options object is clearer',
            'Immutable value objects: in functional codebases, spread syntax ({ ...defaults, ...overrides }) often replaces builders entirely',
            'Over-engineering: builders for every class lead to bloat — apply only where construction logic is genuinely complex',
            'Dynamic languages: JavaScript/Python object literals and default parameters already solve the telescoping problem without a dedicated builder class',
            'Performance-sensitive paths: the extra allocations (builder + product) may matter in hot loops — measure before assuming it is fine',
          ],
          realWorld: 'React component props with default values (destructuring with defaults) eliminate the need for builders in UI code. TypeScript Partial<T> with a merge function often replaces builders for config objects.',
        },
      },
      {
        id: 'advanced-builder-patterns',
        title: 'Advanced: Type-Safe Builders & Compile-Time Guarantees',
        type: 'text',
        content: {
          body: 'Senior/Staff engineers should know how to make builders that catch misconfiguration at compile time rather than runtime.',
          keyPoints: [
            'Phantom types: use generic type parameters to track which steps have been called — build() is only available when all required steps are satisfied',
            'Branded types: TypeScript branded types (type Email = string & { __brand: "email" }) ensure validated inputs without runtime overhead',
            'Builder inference: use method return types to narrow the builder type after each step, preventing duplicate or out-of-order calls',
            'Recursive builders: for tree-like structures (e.g., SQL AST, HTML builders), builders can nest — parentBuilder.child().set().end() returns the parent',
          ],
          realWorld: 'Kysely (type-safe SQL builder for TypeScript) uses phantom types to ensure you cannot .where() on a column that does not exist in the selected table. Zod schema builder validates at both build-time and runtime. Effect-TS Layer system uses type-safe dependency construction.',
        },
      },
    ],
  },
  visualize: {
    type: 'builder-viz',
    description: 'Watch step-by-step object construction with a fluent API, showing how each method call adds to the final product',
    controls: [
      {
        id: 'builder-steps',
        type: 'slider',
        label: 'Construction Steps',
        min: 2,
        max: 8,
        defaultValue: 5,
      },
      {
        id: 'builder-variant',
        type: 'select',
        label: 'Builder Type',
        options: ['fluent-builder', 'step-builder', 'director-pattern'],
        defaultValue: 'fluent-builder',
      },
      {
        id: 'validation-mode',
        type: 'select',
        label: 'Validation',
        options: ['build-time', 'compile-time', 'none'],
        defaultValue: 'build-time',
      },
    ],
    scenarios: [
      {
        name: 'HTTP Request Builder',
        description: 'Build a complex HTTP request step-by-step: method, URL, headers, body, timeout, retry config',
        config: { steps: 6, variant: 'fluent-builder', validation: 'build-time' },
      },
      {
        name: 'Step Builder (Required Order)',
        description: 'Each step unlocks the next — compile-time guarantee that required fields are set before build()',
        config: { steps: 4, variant: 'step-builder', validation: 'compile-time' },
      },
      {
        name: 'Director Reuse',
        description: 'Director encapsulates common recipes, reusing the same builder for different product configurations',
        config: { steps: 5, variant: 'director-pattern', validation: 'build-time' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'query-builder',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Implement a type-safe SQL query builder that supports SELECT, FROM, WHERE, ORDER BY, and LIMIT clauses. The builder should use method chaining (fluent API) and produce a valid SQL string via build(). Add validation: build() should throw if FROM is not specified. Support multiple WHERE conditions joined by AND.',
        requirements: [
          'select(...columns: string[]) sets the columns — defaults to "*" if not called',
          'from(table: string) sets the table name — required before build() can succeed',
          'where(column: string, operator: string, value: string | number) adds a WHERE condition — multiple calls are ANDed',
          'orderBy(column: string, direction?: "ASC" | "DESC") adds ORDER BY clause — defaults to ASC',
          'build() returns the SQL string and throws Error if from() was never called',
        ],
        hints: [
          'Store state in private fields (table, columns, conditions, orderClauses, limitValue) — each method mutates state and returns this',
          'For parameterized queries, store values separately and use placeholders ($1, $2) — this prevents SQL injection in real implementations',
          'Consider a reset() method or making the builder single-use (build() freezes it) to prevent accidental reuse with stale state',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'config-builder-design',
        difficulty: 'advanced',
        question: 'Design a configuration builder for a cloud infrastructure-as-code tool (like a simplified Pulumi/CDK). The builder must support: defining resources (EC2, S3, Lambda) with typed properties, expressing dependencies between resources, validating the dependency graph is acyclic before build(), generating a deployment plan with correct ordering, and providing compile-time safety so you cannot reference a resource that has not been defined. How would you handle circular dependency detection? How do you make the API extensible for new resource types without modifying the core builder?',
        rubric: [
          { dimension: 'Builder design', criteria: 'Clear fluent API for resource definition. Each resource type has typed properties. Method chaining is intuitive and discoverable.' },
          { dimension: 'Dependency management', criteria: 'Explicit dependency declaration between resources. Builder constructs a DAG internally. Topological sort produces deployment order.' },
          { dimension: 'Validation & safety', criteria: 'Cycle detection (DFS with coloring or Kahn\'s algorithm). Required properties enforced at build-time. Type-safe resource references prevent dangling pointers.' },
          { dimension: 'Extensibility', criteria: 'Plugin/registry pattern for new resource types. Open/Closed principle — add new resources without modifying core builder. Possibly uses generics or discriminated unions.' },
          { dimension: 'Production readiness', criteria: 'Handles partial failures (rollback plan). Diff detection (what changed since last build). Idempotent operations. Clear error messages with resource context.' },
        ],
        referenceSolution: `**Architecture:**
- InfraBuilder: top-level builder that accumulates resource definitions
- ResourceBuilder<T>: typed builder per resource type (EC2Builder, S3Builder, etc.)
- DependencyGraph: internal DAG tracking resource relationships
- DeploymentPlan: output of build() — ordered list of operations with rollback steps

**Code Structure:**
\`\`\`typescript
interface ResourceDefinition<T extends string = string> {
  type: T;
  id: string;
  properties: Record<string, unknown>;
  dependsOn: string[];
}

class InfraBuilder {
  private resources = new Map<string, ResourceDefinition>();
  private graph = new DependencyGraph();

  ec2(id: string): EC2Builder {
    return new EC2Builder(id, this);
  }

  s3(id: string): S3Builder {
    return new S3Builder(id, this);
  }

  lambda(id: string): LambdaBuilder {
    return new LambdaBuilder(id, this);
  }

  // Called by child builders to register themselves
  register(resource: ResourceDefinition): this {
    if (this.resources.has(resource.id)) {
      throw new Error(\`Duplicate resource ID: \${resource.id}\`);
    }
    this.resources.set(resource.id, resource);
    for (const dep of resource.dependsOn) {
      this.graph.addEdge(resource.id, dep);
    }
    return this;
  }

  build(): DeploymentPlan {
    // Validate all dependencies reference existing resources
    for (const [id, resource] of this.resources) {
      for (const dep of resource.dependsOn) {
        if (!this.resources.has(dep)) {
          throw new Error(\`Resource "\${id}" depends on undefined resource "\${dep}"\`);
        }
      }
    }
    // Detect cycles using DFS with 3-coloring
    const order = this.graph.topologicalSort(); // throws on cycle
    return new DeploymentPlan(order.map(id => this.resources.get(id)!));
  }
}

class EC2Builder {
  private props: Partial<EC2Props> = {};
  private deps: string[] = [];

  constructor(private id: string, private parent: InfraBuilder) {}

  instanceType(type: string): this { this.props.instanceType = type; return this; }
  ami(amiId: string): this { this.props.ami = amiId; return this; }
  subnet(subnetRef: string): this { this.props.subnet = subnetRef; this.deps.push(subnetRef); return this; }

  done(): InfraBuilder {
    if (!this.props.instanceType || !this.props.ami) {
      throw new Error(\`EC2 "\${this.id}" requires instanceType and ami\`);
    }
    this.parent.register({ type: 'ec2', id: this.id, properties: this.props, dependsOn: this.deps });
    return this.parent;
  }
}
\`\`\`

**Cycle Detection:**
- 3-color DFS: WHITE (unvisited), GRAY (in-progress), BLACK (complete)
- If we visit a GRAY node, we have found a back edge → cycle
- Report the full cycle path in the error message for debugging

**Extensibility:**
- ResourceRegistry: Map<string, ResourceBuilderFactory>
- Plugin authors implement ResourceBuilderFactory and register with infra.registerResourceType("custom", CustomBuilder)
- Core builder is closed for modification, open for extension

**Production Concerns:**
- Deployment plan includes rollback steps (compensating transactions)
- Diff mode: compare current plan with last-deployed state, only execute changes
- Dry-run mode: validate and show plan without executing
- Parallel execution: resources at the same topological level can deploy concurrently`,
        keyPoints: [
          'The Builder pattern shines for infrastructure-as-code where construction order and validation are critical',
          'Internal DAG construction with cycle detection ensures deployments cannot deadlock on circular dependencies',
          'Type-safe resource references (using the builder\'s register method) prevent referencing undefined resources at build-time',
          'The done()/end() pattern for nested builders returns control to the parent — essential for maintaining fluent API ergonomics',
          'Extensibility via registry/plugin pattern keeps the core builder stable while allowing new resource types to be added externally',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Builder Pattern - Refactoring Guru', url: 'https://refactoring.guru/design-patterns/builder', type: 'article' },
    { title: 'Knex.js Query Builder Documentation', url: 'https://knexjs.org/guide/query-builder.html', type: 'documentation' },
    { title: 'Effective Java - Builder Pattern (Item 2)', url: 'https://www.oreilly.com/library/view/effective-java/9780134686097/', type: 'article' },
    { title: 'TypeScript Builder Pattern with Phantom Types', url: 'https://www.typescriptlang.org/docs/handbook/2/generics.html', type: 'documentation' },
  ],
}
