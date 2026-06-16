import { Topic } from '@/types/domain'

export const compositePattern: Topic = {
  slug: 'composite-pattern',
  name: 'Composite Pattern',
  description: 'Compose objects into tree structures to represent part-whole hierarchies, allowing clients to treat individual objects and compositions uniformly',
  domainSlug: 'design-patterns',
  category: 'structural',
  difficulty: 'intermediate',
  estimatedMinutes: 30,
  prerequisites: ['decorator-pattern'],
  relatedTopics: ['decorator-pattern', 'strategy-pattern', 'observer-pattern'],
  tags: ['structural', 'tree-structure', 'recursion', 'hierarchy', 'uniform-interface'],
  learn: {
    sections: [
      {
        id: 'composite-concept',
        title: 'The Composite Pattern & Part-Whole Hierarchies',
        type: 'text',
        content: {
          body: 'The Composite pattern lets you build tree structures where both individual objects (leaves) and groups of objects (containers/composites) implement the same interface. Clients interact with the tree through this uniform interface without needing to know whether they are working with a single element or an entire subtree. This simplifies client code dramatically — operations on a single item and operations on a group use the same method call.',
          keyPoints: [
            'Component: the shared interface (or abstract class) that both leaves and composites implement',
            'Leaf: a terminal node with no children — performs the actual work',
            'Composite: a node that contains children (leaves or other composites) — delegates operations recursively to its children',
            'Clients call operations on the root component without knowing or caring about the tree depth or structure',
          ],
          realWorld: 'React component trees are the Composite pattern — a <div> can contain text nodes (leaves) or other components (composites). File systems use it: files are leaves, directories are composites that contain files and other directories. The DOM is a composite tree where every Node has a uniform API.',
        },
      },
      {
        id: 'design-transparency-vs-safety',
        title: 'Transparency vs Safety Trade-off',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Transparent Design',
              description: 'Both Leaf and Composite share the FULL interface including add(), remove(), getChildren(). Leaf methods throw or no-op.',
              pros: ['Client code is maximally simple — treats all nodes identically', 'No type-checking or casting needed', 'Uniform interface throughout the tree'],
              cons: ['Leaves expose meaningless operations (add/remove children)', 'Runtime errors if client accidentally adds children to a leaf', 'Violates Interface Segregation Principle'],
              bestFor: 'UI frameworks where simplicity matters most and the tree structure is managed internally (React, DOM)',
            },
            {
              name: 'Safe Design',
              description: 'Only Composite has add(), remove(), getChildren(). Leaf has a minimal interface. Client must check type before calling composite-specific methods.',
              pros: ['Type-safe — impossible to call add() on a leaf at compile time', 'Cleaner interfaces — each class only has methods it can fulfill', 'Follows Interface Segregation Principle'],
              cons: ['Client must instanceof-check or use type narrowing', 'More complex client code', 'Loses the "uniform interface" benefit'],
              bestFor: 'Strongly-typed systems where compile-time safety is critical (TypeScript with discriminated unions, Rust enums)',
            },
            {
              name: 'Hybrid (TypeScript Discriminated Union)',
              description: 'Use a discriminated union: type Node = Leaf | Composite. Pattern match on a "type" field. Type narrowing gives safe access to composite-specific properties.',
              pros: ['Compile-time safety with ergonomic pattern matching', 'No runtime instanceof checks needed', 'Exhaustive switch/case ensures all node types are handled'],
              cons: ['Adding new node types requires updating all switch statements', 'Less polymorphic — harder to extend without modifying existing code', 'Functional style may not fit OOP codebases'],
              bestFor: 'TypeScript/functional codebases where algebraic data types are idiomatic (AST parsers, state machines)',
            },
          ],
        },
      },
      {
        id: 'recursive-operations',
        title: 'Recursive Operations on Composite Trees',
        type: 'text',
        content: {
          body: 'The power of Composite lies in recursive operations that propagate through the tree. Each composite delegates the operation to its children, which may themselves be composites, creating natural recursion.',
          keyPoints: [
            'Size/count: composite.size() = sum of children.size(). Leaf returns 1. Gives total node count for any subtree.',
            'Render: composite.render() concatenates children.render(). React\'s reconciler does this — rendering a component renders its entire subtree.',
            'Find/filter: composite.find(predicate) searches the subtree recursively. DOM querySelector traverses the composite tree.',
            'Aggregate: composite.totalPrice() sums children.totalPrice(). Used in shopping carts, org chart salary rollups, permission inheritance.',
          ],
          realWorld: 'The du (disk usage) command recursively computes directory sizes by summing file sizes (leaves) and subdirectory sizes (composites). Webpack\'s module graph is a composite — bundling resolves the entire dependency tree recursively.',
        },
      },
      {
        id: 'real-world-applications',
        title: 'Real-World Applications',
        type: 'text',
        content: {
          body: 'The Composite pattern appears in nearly every UI framework, file system, and hierarchical data structure. Recognizing it helps you design extensible tree-based systems.',
          keyPoints: [
            'React/Vue component trees: components render children uniformly. A custom <Button> and a <Form> container both implement the same component interface.',
            'Menu systems: MenuItem (leaf) and SubMenu (composite) both implement Renderable. Nested menus of arbitrary depth work naturally.',
            'Org charts: Employee (leaf) and Manager (composite with reports). Operations like totalSalary() or headcount() propagate recursively.',
            'Permission systems: Permission (leaf) and PermissionGroup (composite). hasPermission() checks the entire group tree.',
            'AST (Abstract Syntax Tree): Literal nodes are leaves, BinaryExpression/FunctionDeclaration are composites. Tree traversal (visitors) operates uniformly.',
          ],
          realWorld: 'GraphQL query resolution follows the Composite pattern — a query field may resolve to a scalar (leaf) or an object type with sub-fields (composite). The resolver recursively resolves the entire query tree.',
        },
      },
      {
        id: 'pitfalls-and-advanced',
        title: 'Pitfalls, Performance & Advanced Patterns',
        type: 'text',
        content: {
          body: 'While Composite simplifies client code, deep or wide trees introduce performance and design challenges that require careful handling.',
          keyPoints: [
            'Deep recursion: very deep trees (10K+ levels) can blow the call stack. Use iterative traversal with an explicit stack for production systems.',
            'Caching: memoize aggregate results (e.g., subtree size) and invalidate on structural changes. React.memo is this concept applied to the render tree.',
            'Parent references: adding a parent pointer creates bidirectional links — enables upward traversal but complicates lifecycle (remove child must null parent).',
            'Shared children (DAG): if a node appears in multiple composites, it is no longer a tree but a DAG. Beware of double-counting in aggregation and cycles.',
            'Visitor pattern: for operations that vary independently from the tree structure, combine Composite with Visitor — add new operations without modifying node classes.',
          ],
          realWorld: 'Virtual DOM diffing (React) caches subtree hashes to skip unchanged composites. File system hardlinks create shared leaves (DAG). ESLint visitors traverse the AST composite tree to apply rule checks without modifying node classes.',
        },
      },
    ],
  },
  visualize: {
    type: 'composite-viz',
    description: 'Explore a tree structure where operations propagate recursively from composites to leaves, showing uniform interface behavior',
    controls: [
      {
        id: 'tree-depth',
        type: 'slider',
        label: 'Tree Depth',
        min: 2,
        max: 5,
        defaultValue: 3,
      },
      {
        id: 'branching-factor',
        type: 'slider',
        label: 'Children per Node',
        min: 2,
        max: 5,
        defaultValue: 3,
      },
      {
        id: 'operation',
        type: 'select',
        label: 'Operation',
        options: ['count', 'render', 'find', 'aggregate-sum'],
        defaultValue: 'count',
      },
    ],
    scenarios: [
      {
        name: 'Recursive Count',
        description: 'Watch size() propagate through the tree — each composite sums its children\'s counts',
        config: { treeDepth: 3, branchingFactor: 3, operation: 'count' },
      },
      {
        name: 'File System du',
        description: 'Compute total size of a directory tree by recursively summing file sizes',
        config: { treeDepth: 4, branchingFactor: 2, operation: 'aggregate-sum' },
      },
      {
        name: 'Find in Tree',
        description: 'Search for a node by predicate — observe depth-first traversal through composites',
        config: { treeDepth: 3, branchingFactor: 4, operation: 'find' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'file-system-composite',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Implement a file system model using the Composite pattern. Support File (leaf) and Directory (composite). Implement: size() that recursively computes total bytes, find(name) that searches the tree, and display(indent) that prints the tree structure with proper indentation.',
        requirements: [
          'File has name: string and size: number. File.size() returns its size directly.',
          'Directory has name: string and children: (File | Directory)[]. Directory.size() returns the sum of all children sizes recursively.',
          'find(name) returns the first matching node (File or Directory) using depth-first search, or null if not found.',
          'display(indent = 0) prints the tree with 2-space indentation per level. Directories show "/" suffix. Files show size in parentheses.',
          'add(child) and remove(child) methods on Directory for managing children.',
        ],
        hints: [
          'Define a shared interface FileSystemNode with size(), find(), and display() methods. Both File and Directory implement it.',
          'For find(), Directory should first check its own name, then recursively search children.',
          'display() passes indent + 1 to children calls. Use " ".repeat(indent * 2) for spacing.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'permission-system-design',
        difficulty: 'advanced',
        question: 'Design a permission system for a SaaS application using the Composite pattern. Requirements: permissions can be individual (read:users, write:orders) or grouped (admin = all permissions, editor = read + write groups). Groups can contain other groups (nested). Support: checking if a user has a permission, listing all effective permissions (flattened), and handling permission inheritance where child resources inherit parent permissions unless explicitly overridden. How do you handle conflicts (explicit deny vs inherited allow)?',
        rubric: [
          { dimension: 'Composite structure', criteria: 'Clear leaf (individual permission) and composite (permission group) with uniform hasPermission() interface. Groups contain leaves and other groups.' },
          { dimension: 'Recursive resolution', criteria: 'Flattening resolves the full tree. Caching of flattened results for performance. Handles circular group references (detects cycles).' },
          { dimension: 'Inheritance & override', criteria: 'Resource hierarchy inherits parent permissions. Explicit deny at child level overrides inherited allow. Priority system: explicit > inherited, deny > allow.' },
          { dimension: 'Performance', criteria: 'Memoization of resolved permissions. Invalidation strategy when groups change. Considers pre-computation vs on-demand resolution trade-off.' },
          { dimension: 'Edge cases', criteria: 'Addresses circular group membership, wildcard permissions, time-based permissions (temporary access), and audit trail requirements.' },
        ],
        referenceSolution: `**Data Model:**
\`\`\`typescript
interface PermissionNode {
  type: 'leaf' | 'group';
  slug: string;
  hasPermission(action: string): boolean;
  flatten(): Set<string>;
}

class Permission implements PermissionNode {
  type = 'leaf' as const;
  constructor(public slug: string) {}
  hasPermission(action: string) { return this.slug === action || this.matchesWildcard(action); }
  flatten() { return new Set([this.slug]); }
  private matchesWildcard(action: string) {
    // "write:*" matches "write:users", "write:orders"
    if (this.slug.endsWith(':*')) return action.startsWith(this.slug.slice(0, -1));
    return false;
  }
}

class PermissionGroup implements PermissionNode {
  type = 'group' as const;
  private children: PermissionNode[] = [];
  private cachedFlat: Set<string> | null = null;

  constructor(public slug: string) {}

  add(node: PermissionNode) { this.children.push(node); this.invalidateCache(); }

  hasPermission(action: string): boolean {
    return this.flatten().has(action);
  }

  flatten(visited = new Set<string>()): Set<string> {
    if (this.cachedFlat) return this.cachedFlat;
    if (visited.has(this.slug)) return new Set(); // cycle detection
    visited.add(this.slug);
    const result = new Set<string>();
    for (const child of this.children) {
      if (child.type === 'group') {
        (child as PermissionGroup).flatten(visited).forEach(p => result.add(p));
      } else {
        result.add(child.slug);
      }
    }
    this.cachedFlat = result;
    return result;
  }

  private invalidateCache() { this.cachedFlat = null; }
}
\`\`\`

**Inheritance with Override:**
\`\`\`typescript
interface ResourcePermission {
  resource: string;
  permission: string;
  effect: 'allow' | 'deny';
  explicit: boolean; // vs inherited
}

function resolvePermission(user: User, resource: string, action: string): boolean {
  const chain = getResourceAncestors(resource); // [resource, parent, grandparent, ...]
  for (const res of chain) {
    const explicit = findExplicitRule(user, res, action);
    if (explicit) {
      if (explicit.effect === 'deny') return false; // explicit deny always wins
      if (res === resource) return true; // explicit allow on target resource
    }
  }
  // Check inherited: walk up, first allow wins
  for (const res of chain) {
    const rule = findRule(user, res, action);
    if (rule?.effect === 'allow') return true;
  }
  return false; // default deny
}
\`\`\`

**Conflict Resolution Priority:**
1. Explicit deny on target resource (highest priority)
2. Explicit allow on target resource
3. Inherited deny from nearest ancestor
4. Inherited allow from nearest ancestor
5. Default: deny

**Performance:**
- Pre-compute flattened permission sets on role/group change (write-time cost)
- Cache per-user effective permissions in Redis with TTL
- Invalidate on: group membership change, role assignment, permission addition/removal
- For hot paths, use a bitmap representation of permissions for O(1) lookup`,
        keyPoints: [
          'The Composite pattern naturally models nested permission groups — groups contain permissions and other groups',
          'Flattening (resolving all effective permissions) is a recursive tree traversal that must handle cycles',
          'Caching flattened results is essential for performance — invalidate on structural changes only',
          'Inheritance follows the resource hierarchy (separate from permission grouping) — explicit rules override inherited ones',
          'Default-deny with explicit-deny-wins ensures security — never accidentally grant access through group composition',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Composite Pattern - Refactoring Guru', url: 'https://refactoring.guru/design-patterns/composite', type: 'article' },
    { title: 'React Component Composition', url: 'https://react.dev/learn/thinking-in-react', type: 'documentation' },
    { title: 'Composite Pattern in TypeScript - patterns.dev', url: 'https://www.patterns.dev/posts/composite-pattern', type: 'article' },
    { title: 'DOM Tree Structure - MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction', type: 'documentation' },
  ],
}
