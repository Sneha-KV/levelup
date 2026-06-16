import { Topic } from '@/types/domain'

export const linkedLists: Topic = {
  slug: 'linked-lists',
  name: 'Linked Lists',
  description: 'Master singly linked lists with fast/slow pointers, reversal, merge, and cycle detection techniques',
  domainSlug: 'dsa',
  category: 'linked-lists',
  difficulty: 'intermediate',
  estimatedMinutes: 45,
  prerequisites: ['two-pointers'],
  relatedTopics: ['stacks', 'trees'],
  tags: ['linked-list', 'pointers', 'fast-slow', 'reversal', 'cycle-detection'],
  learn: {
    sections: [
      {
        id: 'singly-linked-list-basics',
        title: 'Singly Linked List Fundamentals',
        type: 'text',
        content: {
          body: 'A singly linked list is a linear data structure where each node contains a value and a pointer to the next node. Unlike arrays, linked lists do not have contiguous memory allocation, which means O(1) insertion/deletion at known positions but O(n) random access.',
          keyPoints: [
            'Each node has two fields: val (data) and next (pointer to next node)',
            'Head pointer references the first node; the last node points to null',
            'Insertion/deletion at head is O(1) — no shifting needed unlike arrays',
            'Random access is O(n) — must traverse from head to reach index i',
            'Use a dummy/sentinel node to simplify edge cases (empty list, insert at head)',
          ],
          realWorld: 'Linked lists are the foundation for stacks, queues, hash map chaining, and LRU caches. They appear in ~15% of interview problems.',
        },
      },
      {
        id: 'fast-slow-pointers',
        title: 'Fast/Slow Pointer Technique (Floyd\'s Algorithm)',
        type: 'text',
        content: {
          body: 'The fast/slow pointer technique uses two pointers moving at different speeds through the list. The slow pointer moves one step at a time while the fast pointer moves two steps. This technique detects cycles and finds middle elements in a single pass.',
          keyPoints: [
            'Cycle detection: if fast and slow meet, a cycle exists (Floyd\'s Tortoise and Hare)',
            'Finding cycle start: after meeting, reset one pointer to head — they meet at cycle start',
            'Finding middle: when fast reaches end, slow is at the middle node',
            'Proof: fast covers 2x distance of slow, so slow is always at the midpoint of what fast has traversed',
          ],
          realWorld: 'Linked List Cycle (LC 141), Linked List Cycle II (LC 142), Middle of the Linked List (LC 876), Happy Number (LC 202).',
        },
      },
      {
        id: 'reversal-technique',
        title: 'Linked List Reversal',
        type: 'interactive-comparison',
        content: {
          body: 'Reversing a linked list is one of the most fundamental operations. The iterative approach uses three pointers (prev, curr, next) and reverses links one by one. The recursive approach reverses from the tail back to the head.',
          comparisons: [
            {
              name: 'Iterative Reversal',
              description: 'Use prev=null, curr=head. For each node: save next, point curr.next to prev, advance prev and curr. Return prev.',
              pros: ['O(1) space', 'Easy to debug', 'No stack overflow risk'],
              cons: ['Slightly more code', 'Must track three pointers'],
            },
            {
              name: 'Recursive Reversal',
              description: 'Base case: node is null or node.next is null → return node. Recurse on node.next, then set node.next.next = node and node.next = null.',
              pros: ['Elegant and concise', 'Natural for partial reversal problems'],
              cons: ['O(n) call stack space', 'Stack overflow on very long lists', 'Harder to trace'],
            },
          ],
          keyPoints: [
            'Iterative: prev = null, curr = head → while curr: next = curr.next, curr.next = prev, prev = curr, curr = next → return prev',
            'Partial reversal (reverse between positions m and n): isolate sublist, reverse, reconnect',
            'Reverse in k-groups: reverse every k nodes, connect groups — combines reversal + counting',
          ],
          realWorld: 'Reverse Linked List (LC 206), Reverse Linked List II (LC 92), Reverse Nodes in k-Group (LC 25).',
        },
      },
      {
        id: 'merge-technique',
        title: 'Merging Linked Lists',
        type: 'text',
        content: {
          body: 'Merging two sorted linked lists is a foundational operation used in merge sort and many interview problems. Use a dummy node to simplify the merge logic, then compare heads of both lists and append the smaller node.',
          keyPoints: [
            'Merge two sorted lists: compare current nodes, append smaller to result, advance that pointer',
            'Dummy node eliminates the need to handle "first node" as a special case',
            'Merge k sorted lists: use a min-heap (priority queue) of size k for O(n log k) total time',
            'Alternative for k lists: divide and conquer — merge pairs recursively like merge sort, also O(n log k)',
          ],
          realWorld: 'Merge Two Sorted Lists (LC 21), Merge k Sorted Lists (LC 23), Sort List (LC 148).',
        },
      },
      {
        id: 'common-patterns',
        title: 'Common Interview Patterns & Tricks',
        type: 'text',
        content: {
          body: 'Several recurring tricks simplify linked list problems significantly:',
          keyPoints: [
            'Dummy/sentinel node: avoids null checks for head insertion — always start with dummy = ListNode(0), dummy.next = head',
            'Two-pass vs one-pass: remove nth node from end — use two pointers with n-gap (one pass) instead of counting length first (two pass)',
            'In-place operations: many problems require O(1) space — think pointer manipulation, not creating new nodes',
            'Draw it out: linked list problems are visual — draw boxes and arrows, trace pointer changes step by step',
            'Copy list with random pointer: use a hash map (node → clone) or interleave clones between originals',
          ],
          realWorld: 'Remove Nth Node From End (LC 19), Copy List with Random Pointer (LC 138), Reorder List (LC 143), LRU Cache (LC 146).',
        },
      },
    ],
  },
  visualize: {
    type: 'linked-list-viz',
    description: 'Watch linked list operations animate step by step — see pointers move, nodes reverse, and cycles form',
    controls: [
      {
        id: 'operation',
        type: 'select',
        label: 'Operation',
        options: ['reversal', 'cycle-detection', 'merge-sorted'],
        defaultValue: 'reversal',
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
        id: 'listSize',
        type: 'slider',
        label: 'List Size',
        min: 3,
        max: 10,
        defaultValue: 5,
      },
    ],
    scenarios: [
      {
        name: 'Reverse Linked List',
        description: 'Watch prev/curr/next pointers reverse a list iteratively — node by node',
        config: { operation: 'reversal', speed: 2, listSize: 5 },
      },
      {
        name: 'Cycle Detection (Floyd\'s)',
        description: 'Slow pointer moves 1 step, fast moves 2 — watch them meet inside the cycle',
        config: { operation: 'cycle-detection', speed: 2, listSize: 7 },
      },
      {
        name: 'Merge Two Sorted Lists',
        description: 'Two sorted lists merged into one — compare and append the smaller head each step',
        config: { operation: 'merge-sorted', speed: 2, listSize: 5 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'reverse-k-group',
        type: 'code',
        difficulty: 'advanced',
        prompt: 'Given the head of a linked list, reverse the nodes of the list k at a time, and return the modified list. k is a positive integer and is less than or equal to the length of the linked list. If the number of nodes is not a multiple of k then left-out nodes at the end should remain as-is. You may not alter the values in the nodes, only the nodes themselves may be changed. (LeetCode 25: Reverse Nodes in k-Group)',
        requirements: [
          'Reverse nodes in groups of k — remaining nodes (less than k) stay in original order',
          'Achieve O(n) time and O(1) extra space (iterative approach preferred)',
          'Do not modify node values — only change next pointers',
          'Handle edge cases: k=1 (no change), k=length (full reversal), single node list',
          'Explain how you connect reversed groups to each other',
        ],
        hints: [
          'First, count k nodes ahead to check if a full group exists. If not, return head as-is for this segment.',
          'Reverse k nodes using the standard iterative reversal (prev/curr/next). After reversal, the original first node of the group is now the tail — connect it to the result of recursing/iterating on the remaining list.',
          'Use a dummy node before head to simplify connecting the first reversed group. Track the tail of the previous group to link groups together.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'll-lru-cache',
        difficulty: 'advanced',
        question: 'Design and implement an LRU (Least Recently Used) Cache that supports get(key) and put(key, value) operations, both in O(1) average time. The cache has a fixed capacity — when inserting a new key would exceed capacity, evict the least recently used key. Explain your data structure choices, walk through operations on a concrete example, and analyze the time/space complexity. (LeetCode 146: LRU Cache)',
        rubric: [
          { dimension: 'Data structure choice', criteria: 'Hash map (key → node pointer) + doubly linked list. Explains why both are needed: map for O(1) lookup, DLL for O(1) insertion/removal at arbitrary positions.' },
          { dimension: 'Operations correctness', criteria: 'get: lookup in map, move node to front (most recent), return value. put: if exists → update value + move to front. If new → insert at front, evict tail if over capacity.' },
          { dimension: 'Implementation detail', criteria: 'Uses dummy head and dummy tail sentinels to avoid null checks. Shows the helper methods: addToFront, removeNode, moveToFront, evictLRU.' },
          { dimension: 'Walk-through', criteria: 'Traces through a concrete example (e.g., capacity=2, put(1,1), put(2,2), get(1), put(3,3)) showing the state of both the map and the DLL at each step.' },
          { dimension: 'Complexity analysis', criteria: 'Time: O(1) for both get and put (hash map lookup + constant pointer operations). Space: O(capacity) for map entries and DLL nodes.' },
        ],
        referenceSolution: `**Data Structures:**
- Hash Map: key → pointer to doubly-linked list node
- Doubly Linked List: maintains access order (most recent at head, least recent at tail)
- Dummy head & tail sentinels simplify edge cases

**Node structure:** { key, value, prev, next }

**Operations:**

get(key):
1. If key not in map → return -1
2. node = map[key]
3. moveToFront(node) — mark as most recently used
4. Return node.value

put(key, value):
1. If key in map → update node.value, moveToFront(node)
2. If key not in map:
   a. Create new node(key, value)
   b. Add to map: map[key] = node
   c. addToFront(node)
   d. If size > capacity: remove tail.prev (LRU node), delete from map

**Helper methods:**
- removeNode(node): node.prev.next = node.next; node.next.prev = node.prev
- addToFront(node): node.next = head.next; node.prev = head; head.next.prev = node; head.next = node
- moveToFront(node): removeNode(node); addToFront(node)

**Example (capacity=2):**
- put(1,1): DLL=[1], map={1:node1}
- put(2,2): DLL=[2,1], map={1:node1, 2:node2}
- get(1): move node1 to front → DLL=[1,2], return 1
- put(3,3): capacity exceeded → evict tail (node2/key=2), DLL=[3,1], map={1:node1, 3:node3}
- get(2): not in map → return -1

\`\`\`python
class Node:
    def __init__(self, key=0, val=0):
        self.key, self.val = key, val
        self.prev = self.next = None

class LRUCache:
    def __init__(self, capacity: int):
        self.cap = capacity
        self.map = {}
        self.head, self.tail = Node(), Node()
        self.head.next, self.tail.prev = self.tail, self.head

    def _remove(self, node):
        node.prev.next, node.next.prev = node.next, node.prev

    def _add_front(self, node):
        node.next, node.prev = self.head.next, self.head
        self.head.next.prev = node
        self.head.next = node

    def get(self, key: int) -> int:
        if key not in self.map: return -1
        node = self.map[key]
        self._remove(node)
        self._add_front(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if key in self.map:
            self._remove(self.map[key])
            del self.map[key]
        node = Node(key, value)
        self.map[key] = node
        self._add_front(node)
        if len(self.map) > self.cap:
            lru = self.tail.prev
            self._remove(lru)
            del self.map[lru.key]
\`\`\`

**Complexity:**
- Time: O(1) for both get and put
- Space: O(capacity) — each entry stored once in map and once in DLL`,
        keyPoints: [
          'Hash map + doubly linked list is the classic O(1) LRU design',
          'Dummy head/tail sentinels eliminate all null pointer edge cases',
          'The DLL node must store the key so we can delete from the map during eviction',
          'moveToFront = remove + addToFront — two O(1) pointer operations',
          'OrderedDict (Python) or LinkedHashMap (Java) implement this pattern natively but interviewers expect you to build it from scratch',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Reverse Linked List', url: 'https://leetcode.com/problems/reverse-linked-list/', type: 'leetcode' },
    { title: 'Linked List Cycle', url: 'https://leetcode.com/problems/linked-list-cycle/', type: 'leetcode' },
    { title: 'Merge Two Sorted Lists', url: 'https://leetcode.com/problems/merge-two-sorted-lists/', type: 'leetcode' },
    { title: 'LRU Cache', url: 'https://leetcode.com/problems/lru-cache/', type: 'leetcode' },
    { title: 'Reverse Nodes in k-Group', url: 'https://leetcode.com/problems/reverse-nodes-in-k-group/', type: 'leetcode' },
  ],
}
