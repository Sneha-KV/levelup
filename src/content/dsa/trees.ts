import { Topic } from '@/types/domain'

export const trees: Topic = {
  slug: 'trees',
  name: 'Trees',
  description: 'Master binary tree traversals, BST properties, and DFS/BFS techniques for tree problems',
  domainSlug: 'dsa',
  category: 'trees',
  difficulty: 'intermediate',
  estimatedMinutes: 50,
  prerequisites: ['linked-lists', 'stacks'],
  relatedTopics: ['linked-lists', 'dynamic-programming'],
  tags: ['binary-tree', 'BST', 'DFS', 'BFS', 'traversal', 'recursion'],
  learn: {
    sections: [
      {
        id: 'binary-tree-fundamentals',
        title: 'Binary Tree Fundamentals',
        type: 'text',
        content: {
          body: 'A binary tree is a hierarchical data structure where each node has at most two children (left and right). Trees are recursive by nature — every subtree is itself a tree. This recursive structure makes DFS (depth-first search) the natural approach for most tree problems.',
          keyPoints: [
            'Each node has: val, left child, right child (either or both can be null)',
            'Height of a tree: longest path from root to any leaf (single node = height 0)',
            'Depth of a node: distance from root to that node (root has depth 0)',
            'Full binary tree: every node has 0 or 2 children. Complete binary tree: all levels full except possibly last, filled left to right',
            'A tree with n nodes has exactly n-1 edges',
          ],
          realWorld: 'Trees appear in ~25% of coding interviews. They test recursion, DFS/BFS fluency, and the ability to think about problems in terms of subproblems.',
        },
      },
      {
        id: 'tree-traversals',
        title: 'Tree Traversals (DFS & BFS)',
        type: 'interactive-comparison',
        content: {
          body: 'There are four standard ways to visit every node in a binary tree. Three are depth-first (using recursion or a stack) and one is breadth-first (using a queue).',
          comparisons: [
            {
              name: 'DFS Traversals',
              description: 'Inorder (Left-Root-Right): gives sorted order for BSTs. Preorder (Root-Left-Right): useful for serialization/copying trees. Postorder (Left-Right-Root): useful for deletion and computing heights.',
              pros: ['O(h) space with recursion (h = height)', 'Natural recursive implementations', 'Each order serves different use cases'],
              cons: ['Can cause stack overflow on very deep trees', 'Iterative versions need explicit stack management'],
            },
            {
              name: 'BFS (Level-Order) Traversal',
              description: 'Visit nodes level by level using a queue. Process all nodes at depth d before any node at depth d+1.',
              pros: ['Finds shortest path from root', 'Natural for level-by-level processing', 'No recursion needed'],
              cons: ['O(w) space where w = max width (can be n/2 for complete trees)', 'Not as natural for subtree problems'],
            },
          ],
          keyPoints: [
            'Inorder: left → root → right. For BST, produces sorted output. (LC 94)',
            'Preorder: root → left → right. First node visited is always root. Used to serialize/clone trees. (LC 144)',
            'Postorder: left → right → root. Root is last. Used for delete operations and computing subtree properties. (LC 145)',
            'Level-order: use a queue, process level by level. Track level boundaries with queue size. (LC 102)',
          ],
          realWorld: 'Binary Tree Inorder Traversal (LC 94), Binary Tree Level Order Traversal (LC 102), Binary Tree Preorder (LC 144), Binary Tree Postorder (LC 145).',
        },
      },
      {
        id: 'bst-properties',
        title: 'Binary Search Tree (BST) Properties',
        type: 'text',
        content: {
          body: 'A Binary Search Tree maintains the invariant: for every node, all values in its left subtree are strictly less, and all values in its right subtree are strictly greater. This enables O(log n) search, insert, and delete on balanced BSTs.',
          keyPoints: [
            'BST invariant: left subtree values < node.val < right subtree values (for all nodes, not just children)',
            'Inorder traversal of a BST yields values in sorted ascending order',
            'Search/insert/delete: O(h) where h = height. Balanced BST: h = O(log n). Skewed: h = O(n)',
            'Validating BST: pass (min, max) bounds recursively — node.val must be in (min, max)',
            'Common mistake: only checking node.val > left.val and node.val < right.val is WRONG — must check against subtree bounds',
          ],
          realWorld: 'Validate BST (LC 98), Kth Smallest in BST (LC 230), Lowest Common Ancestor of BST (LC 235), Convert Sorted Array to BST (LC 108).',
        },
      },
      {
        id: 'height-diameter-balance',
        title: 'Height, Diameter, and Balance',
        type: 'text',
        content: {
          body: 'Many tree problems reduce to computing properties of subtrees recursively. The pattern is: solve for left subtree, solve for right subtree, combine results at the current node.',
          keyPoints: [
            'Height: max(leftHeight, rightHeight) + 1. Base case: null node returns -1 (or 0, depending on convention)',
            'Diameter: longest path between any two nodes = max over all nodes of (leftHeight + rightHeight + 2). Pass as global variable or return tuple',
            'Balanced check: for every node, |leftHeight - rightHeight| <= 1. Return -1 to signal imbalance early',
            'Pattern: most tree problems follow "recurse on children, combine at current node" — think about what info you need from subtrees',
          ],
          realWorld: 'Maximum Depth (LC 104), Diameter of Binary Tree (LC 543), Balanced Binary Tree (LC 110), Maximum Path Sum (LC 124).',
        },
      },
      {
        id: 'tree-problem-patterns',
        title: 'Tree Problem Patterns & When to Use What',
        type: 'text',
        content: {
          body: 'Recognizing which technique to use is the key skill for tree interview problems:',
          keyPoints: [
            '"Find path/depth/height" → DFS recursion, return values up the tree',
            '"Level by level" or "minimum depth" → BFS with queue',
            '"Sorted order" or "kth smallest/largest" → Inorder traversal (BST)',
            '"Serialize/clone/compare structure" → Preorder (captures root-first structure)',
            '"Bottom-up computation" (height, delete, subtree sum) → Postorder',
            '"Validate BST" → Inorder (check sorted) OR recursive with bounds (min, max)',
          ],
          realWorld: 'Lowest Common Ancestor (LC 236), Path Sum (LC 112), Same Tree (LC 100), Symmetric Tree (LC 101), Subtree of Another Tree (LC 572).',
        },
      },
    ],
  },
  visualize: {
    type: 'tree-viz',
    description: 'Watch tree traversals and operations animate on a visual binary tree — see nodes highlight in traversal order',
    controls: [
      {
        id: 'traversal',
        type: 'select',
        label: 'Traversal/Operation',
        options: ['inorder', 'preorder', 'postorder', 'level-order', 'validate-bst'],
        defaultValue: 'inorder',
      },
      {
        id: 'speed',
        type: 'slider',
        label: 'Speed',
        min: 1,
        max: 5,
        defaultValue: 2,
      },
      {
        id: 'treeType',
        type: 'select',
        label: 'Tree Type',
        options: ['balanced-bst', 'skewed', 'complete', 'invalid-bst'],
        defaultValue: 'balanced-bst',
      },
    ],
    scenarios: [
      {
        name: 'Inorder Traversal (BST)',
        description: 'Watch inorder DFS visit nodes in sorted order — left, root, right at each subtree',
        config: { traversal: 'inorder', speed: 2, treeType: 'balanced-bst' },
      },
      {
        name: 'Level-Order (BFS)',
        description: 'BFS visits all nodes at depth d before depth d+1 — watch the queue process level by level',
        config: { traversal: 'level-order', speed: 2, treeType: 'complete' },
      },
      {
        name: 'Validate BST',
        description: 'Recursive validation with min/max bounds — see how an invalid BST is detected',
        config: { traversal: 'validate-bst', speed: 2, treeType: 'invalid-bst' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'validate-bst',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Given the root of a binary tree, determine if it is a valid binary search tree (BST). A valid BST is defined as: the left subtree of a node contains only nodes with keys strictly less than the node\'s key; the right subtree contains only nodes with keys strictly greater than the node\'s key; both left and right subtrees must also be valid BSTs. (LeetCode 98: Validate Binary Search Tree)',
        requirements: [
          'Implement a recursive solution that passes min/max bounds to each subtree',
          'Handle edge cases: empty tree (valid), single node (valid), duplicate values (invalid in strict BST)',
          'Achieve O(n) time (visit each node once) and O(h) space (recursion stack)',
          'Explain why only checking node > left child and node < right child is insufficient',
        ],
        hints: [
          'Pass a valid range (low, high) to each recursive call. Initially low = -infinity, high = +infinity. For left child: high becomes parent.val. For right child: low becomes parent.val.',
          'At each node check: low < node.val < high. If false, return false immediately. Otherwise recurse on both children.',
          'Alternative approach: do an inorder traversal and check if the output is strictly increasing — this works because inorder of a valid BST is sorted.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'trees-serialize-deserialize',
        difficulty: 'advanced',
        question: 'Design an algorithm to serialize and deserialize a binary tree. Serialization is the process of converting a tree to a string, and deserialization is reconstructing the tree from that string. There is no restriction on how your serialization/deserialization algorithm should work — you just need to ensure that a binary tree can be serialized to a string and this string can be deserialized back to the original tree structure. Walk through your approach, provide code, and analyze complexity. (LeetCode 297: Serialize and Deserialize Binary Tree)',
        rubric: [
          { dimension: 'Serialization strategy', criteria: 'Uses preorder (or level-order) traversal with null markers. Explains why preorder + nulls uniquely defines a tree (unlike inorder which is ambiguous).' },
          { dimension: 'Deserialization logic', criteria: 'Reconstructs tree by consuming tokens sequentially. Preorder: first token is root, recurse for left then right. Uses an index/iterator to track position.' },
          { dimension: 'Null representation', criteria: 'Represents null nodes explicitly (e.g., "null" or "#") so the deserializer knows when a subtree is empty. Uses a delimiter (comma) between values.' },
          { dimension: 'Walk-through', criteria: 'Traces serialization and deserialization on a concrete tree (e.g., [1,2,3,null,null,4,5]) showing the string produced and how it reconstructs.' },
          { dimension: 'Complexity', criteria: 'Time: O(n) for both serialize and deserialize. Space: O(n) for the string/array output. Explains why.' },
        ],
        referenceSolution: `**Approach: Preorder DFS with null markers**

Serialize: Do a preorder traversal. For each node, append its value. For each null child, append a sentinel (e.g., "#"). Separate tokens with commas.

Deserialize: Split string by commas into a list/queue. Consume tokens one by one:
- If token is "#" → return null
- Otherwise → create node with token value, recurse for left child, then right child

**Why preorder works:** The first token is always the root. Combined with null markers, the structure is unambiguous — we know exactly where left subtree ends and right subtree begins.

**Example:**
Tree:
\`\`\`
    1
   / \\
  2   3
     / \\
    4   5
\`\`\`

Serialize: "1,2,#,#,3,4,#,#,5,#,#"
- Visit 1 → "1"
- Visit 2 → "2", left=null → "#", right=null → "#"
- Visit 3 → "3"
- Visit 4 → "4", left=null → "#", right=null → "#"
- Visit 5 → "5", left=null → "#", right=null → "#"

Deserialize "1,2,#,#,3,4,#,#,5,#,#":
- Token "1" → create node(1), recurse left
- Token "2" → create node(2), recurse left
- Token "#" → return null (2's left)
- Token "#" → return null (2's right)
- Now back at node(1), recurse right
- Token "3" → create node(3), recurse left
- Token "4" → create node(4), left="#"→null, right="#"→null
- Token "5" → create node(5), left="#"→null, right="#"→null

\`\`\`python
class Codec:
    def serialize(self, root):
        result = []
        def dfs(node):
            if not node:
                result.append("#")
                return
            result.append(str(node.val))
            dfs(node.left)
            dfs(node.right)
        dfs(root)
        return ",".join(result)

    def deserialize(self, data):
        tokens = iter(data.split(","))
        def dfs():
            val = next(tokens)
            if val == "#":
                return None
            node = TreeNode(int(val))
            node.left = dfs()
            node.right = dfs()
            return node
        return dfs()
\`\`\`

**Complexity:**
- Serialize: O(n) time, O(n) space (output string has 2n+1 tokens: n values + n+1 nulls)
- Deserialize: O(n) time, O(n) space (recursion stack up to O(n) for skewed tree)
- The serialized string size is O(n) — proportional to number of nodes`,
        keyPoints: [
          'Preorder + null markers uniquely encodes any binary tree (not just BSTs)',
          'Key insight: null markers tell the deserializer exactly where each subtree ends',
          'Using an iterator/queue for deserialization avoids index management complexity',
          'Level-order (BFS) is an alternative that produces a more intuitive format but uses more space for sparse trees',
          'Without null markers, you need TWO traversals (e.g., preorder + inorder) to reconstruct uniquely',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Maximum Depth of Binary Tree', url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/', type: 'leetcode' },
    { title: 'Validate Binary Search Tree', url: 'https://leetcode.com/problems/validate-binary-search-tree/', type: 'leetcode' },
    { title: 'Binary Tree Level Order Traversal', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', type: 'leetcode' },
    { title: 'Serialize and Deserialize Binary Tree', url: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/', type: 'leetcode' },
    { title: 'Lowest Common Ancestor of a Binary Tree', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/', type: 'leetcode' },
  ],
}
