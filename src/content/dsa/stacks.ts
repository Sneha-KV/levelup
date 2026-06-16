import { Topic } from '@/types/domain'

export const stacks: Topic = {
  slug: 'stacks',
  name: 'Stacks',
  description: 'LIFO data structure for expression evaluation, monotonic patterns, and bracket matching',
  domainSlug: 'dsa',
  category: 'stacks-queues',
  difficulty: 'beginner',
  estimatedMinutes: 30,
  prerequisites: [],
  relatedTopics: ['two-pointers', 'trees'],
  tags: ['stack', 'monotonic', 'patterns', 'LIFO'],
  learn: {
    sections: [
      {
        id: 'stack-basics',
        title: 'Stack Fundamentals',
        type: 'text',
        content: {
          body: 'A stack is a Last-In-First-Out (LIFO) data structure. Think of a stack of plates — you can only add or remove from the top. Operations: push (add to top), pop (remove from top), peek (look at top without removing).',
          keyPoints: [
            'push(x): O(1) — add element to the top',
            'pop(): O(1) — remove and return the top element',
            'peek()/top(): O(1) — view the top element without removing',
            'isEmpty(): O(1) — check if stack has no elements',
            'Implementation: array (most common) or linked list',
          ],
          realWorld: 'Call stack in programming languages, browser back button history, undo/redo in editors, parentheses matching in compilers.',
        },
      },
      {
        id: 'parentheses',
        title: 'Bracket Matching',
        type: 'text',
        content: {
          body: 'The classic stack problem: validate that brackets are properly nested and matched. For every opening bracket, push it. For every closing bracket, pop and check it matches.',
          keyPoints: [
            'Opening bracket → push onto stack',
            'Closing bracket → pop from stack, verify it matches the corresponding opener',
            'At the end: stack must be empty (no unmatched openers)',
            'Edge cases: empty string (valid), only closers (invalid), only openers (invalid)',
          ],
          realWorld: 'LC 20: Valid Parentheses. Used in syntax validation for code editors, JSON parsers, and HTML tag matching.',
        },
      },
      {
        id: 'monotonic-stack',
        title: 'Monotonic Stack',
        type: 'text',
        content: {
          body: 'A monotonic stack maintains elements in sorted order (either increasing or decreasing from bottom to top). When a new element violates the monotonic property, pop elements until the property is restored. This efficiently solves "next greater/smaller element" problems.',
          keyPoints: [
            'Monotonic decreasing stack: elements decrease from bottom to top. Used for "next greater element"',
            'When new element > stack top: pop (the popped element found its next greater = new element)',
            'Each element is pushed and popped at most once → O(n) total despite inner while loop',
            'Builds the answer for ALL elements in a single pass',
          ],
          realWorld: 'LC 739: Daily Temperatures ("how many days until warmer"). LC 84: Largest Rectangle in Histogram. LC 496: Next Greater Element I.',
        },
      },
      {
        id: 'expression-eval',
        title: 'Expression Evaluation',
        type: 'text',
        content: {
          body: 'Stacks are used to evaluate mathematical expressions respecting operator precedence. Use two stacks (one for numbers, one for operators) or convert infix to postfix (RPN) first.',
          keyPoints: [
            'Postfix (Reverse Polish): no parentheses needed — evaluate left to right with a stack',
            'Infix evaluation: use operator precedence — higher precedence ops evaluate first',
            'When you see a number: push to value stack',
            'When you see an operator: if it has lower/equal precedence than stack top, evaluate stack top first',
            'Parentheses: opening = push marker, closing = evaluate until marker',
          ],
          realWorld: 'LC 150: Evaluate Reverse Polish Notation. LC 224: Basic Calculator. LC 227: Basic Calculator II.',
        },
      },
      {
        id: 'stack-patterns',
        title: 'When to Use a Stack',
        type: 'text',
        content: {
          body: 'Recognition signals for stack problems:',
          keyPoints: [
            '"Matching pairs" (brackets, tags, nested structures) → stack for matching',
            '"Next greater/smaller element" → monotonic stack',
            '"Most recent" or "last seen" → stack (LIFO = most recent first)',
            '"Undo" or "backtrack to previous state" → stack stores history',
            '"Nested evaluation" (expressions, nested calls) → stack handles depth',
            'If you need FIFO (first-in-first-out) → use a Queue instead',
          ],
        },
      },
    ],
  },
  visualize: {
    type: 'stack-viz',
    description: 'Watch stack operations solve problems with animated push/pop',
    controls: [
      {
        id: 'problem',
        type: 'select',
        label: 'Problem',
        options: ['valid-parentheses', 'daily-temperatures', 'evaluate-rpn'],
        defaultValue: 'valid-parentheses',
      },
      {
        id: 'speed',
        type: 'slider',
        label: 'Speed',
        min: 1,
        max: 5,
        defaultValue: 2,
      },
    ],
    scenarios: [
      {
        name: 'Valid Parentheses',
        description: 'Push openers, pop and match closers — classic bracket validation',
        config: { problem: 'valid-parentheses', speed: 2 },
      },
      {
        name: 'Daily Temperatures',
        description: 'Monotonic decreasing stack — find next warmer day for each element',
        config: { problem: 'daily-temperatures', speed: 2 },
      },
      {
        name: 'Evaluate RPN',
        description: 'Evaluate postfix expression using a stack of values',
        config: { problem: 'evaluate-rpn', speed: 2 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'largest-rectangle',
        type: 'code',
        difficulty: 'advanced',
        prompt: 'Given an array of integers heights representing the histogram bar heights where each bar has width 1, find the area of the largest rectangle in the histogram. (LeetCode 84)',
        requirements: [
          'Use a monotonic stack — O(n) time, O(n) space',
          'Explain what the stack stores (indices, not values) and why',
          'Handle the edge case when the stack is empty (rectangle extends to index 0)',
          'Walk through an example showing stack operations at each step',
        ],
        hints: [
          'Maintain a monotonic increasing stack of INDICES. When heights[i] < stack top\'s height, the popped bar\'s rectangle ends at i.',
          'When you pop index j: width = i - stack.peek() - 1 (or i if stack is empty). Height = heights[j]. Area = height × width.',
          'After processing all bars, pop remaining indices — their rectangles extend to the end of the array.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'stack-open-ended',
        difficulty: 'intermediate',
        question: 'Implement a stack that supports push, pop, top, and retrieving the minimum element in constant time O(1) for all operations. (LeetCode 155: Min Stack). Then extend: how would you also support O(1) getMax? What if you need O(1) getMedian?',
        rubric: [
          { dimension: 'Min Stack solution', criteria: 'Two stacks (main + min tracking) OR store (value, current_min) pairs. All ops O(1).' },
          { dimension: 'Correctness', criteria: 'Min updates correctly on push AND pop — current min may change when we pop' },
          { dimension: 'Max extension', criteria: 'Add a third stack tracking max, same pattern as min. Still O(1) per op.' },
          { dimension: 'Median discussion', criteria: 'O(1) median is not possible with just stacks. Discuss two-heap approach (but that\'s O(log n) push). Acknowledge the limitation.' },
          { dimension: 'Space analysis', criteria: 'O(n) extra space for min stack. Optimization: only push to min stack when new min found.' },
        ],
        referenceSolution: `**Min Stack (O(1) all operations):**

Approach: maintain a parallel "min stack" that tracks the current minimum at each level.

\`\`\`
class MinStack:
    def __init__(self):
        self.stack = []
        self.min_stack = []  # min_stack[i] = min of stack[0..i]

    def push(self, val):
        self.stack.append(val)
        current_min = min(val, self.min_stack[-1] if self.min_stack else val)
        self.min_stack.append(current_min)

    def pop(self):
        self.stack.pop()
        self.min_stack.pop()

    def top(self):
        return self.stack[-1]

    def getMin(self):
        return self.min_stack[-1]
\`\`\`

**Why it works:** min_stack[i] stores the minimum of all elements from bottom to position i. When we pop, the minimum of the remaining elements is simply min_stack[-1] (already computed).

**Max extension:** Add max_stack same pattern:
\`\`\`
self.max_stack.append(max(val, self.max_stack[-1] if self.max_stack else val))
\`\`\`

**Median discussion:**
O(1) getMedian is NOT achievable with stack-based approaches because:
- Median requires knowing the middle element, which requires ordering information
- The closest practical approach: two heaps (max-heap for lower half, min-heap for upper half)
- But heap operations are O(log n), so push becomes O(log n)
- With a sorted linked list + pointer: O(1) getMedian but O(n) insert
- No known data structure gives O(1) for all of push, pop, AND getMedian

**Space optimization:** Instead of storing min on every push, only push to min_stack when the new value <= current min. Pop from min_stack only when the popped value == current min. This saves space when values are mostly increasing.`,
        keyPoints: [
          'Core insight: store the "state of the minimum" at each stack level — O(1) retrieval',
          'When you pop, the previous minimum is already stored in min_stack',
          'Same pattern extends trivially to getMax (add a max_stack)',
          'Median is fundamentally different — no stack trick works, need heaps or balanced BST',
          'Space optimization: only update min_stack on new minimums (saves space but same worst case)',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Valid Parentheses', url: 'https://leetcode.com/problems/valid-parentheses/', type: 'leetcode' },
    { title: 'Largest Rectangle in Histogram', url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/', type: 'leetcode' },
    { title: 'Daily Temperatures', url: 'https://leetcode.com/problems/daily-temperatures/', type: 'leetcode' },
    { title: 'Min Stack', url: 'https://leetcode.com/problems/min-stack/', type: 'leetcode' },
    { title: 'Monotonic Stack - LeetCode Discuss', url: 'https://leetcode.com/discuss/study-guide/2347639/A-comprehensive-guide-and-template-for-monotonic-stack', type: 'article' },
  ],
}
