import { Topic } from '@/types/domain'

export const hashMaps: Topic = {
  slug: 'hash-maps',
  name: 'Hash Maps',
  description: 'Master hash map internals, collision handling, and common patterns like frequency counting, two-sum, and grouping',
  domainSlug: 'dsa',
  category: 'hash-maps',
  difficulty: 'beginner',
  estimatedMinutes: 40,
  prerequisites: [],
  relatedTopics: ['two-pointers', 'sliding-window'],
  tags: ['hash-map', 'hash-table', 'frequency', 'two-sum', 'grouping', 'O(1)-lookup'],
  learn: {
    sections: [
      {
        id: 'hashmap-fundamentals',
        title: 'Hash Map Fundamentals',
        type: 'text',
        content: {
          body: 'A hash map (hash table) stores key-value pairs and provides average O(1) lookup, insertion, and deletion. It works by computing a hash of the key to determine which "bucket" (array index) to store the value in. The hash function maps keys to integers, and modulo reduces that integer to a valid array index.',
          keyPoints: [
            'Core operations: get(key), put(key, value), delete(key) — all average O(1)',
            'Hash function: maps key → integer. Good hash functions distribute keys uniformly across buckets',
            'Bucket index = hash(key) % array_size. This determines where the key-value pair is stored',
            'Load factor = n/capacity. When load factor exceeds threshold (~0.75), resize the array (rehash all entries)',
            'Worst case is O(n) when all keys hash to the same bucket — but extremely rare with good hash functions',
          ],
          realWorld: 'Hash maps are the most frequently used data structure in coding interviews. Python dict, JavaScript Map/Object, and Java HashMap are all hash tables.',
        },
      },
      {
        id: 'collision-handling',
        title: 'Collision Handling Strategies',
        type: 'interactive-comparison',
        content: {
          body: 'A collision occurs when two different keys hash to the same bucket index. Since the array has finite size, collisions are inevitable (pigeonhole principle). Two main strategies handle collisions:',
          comparisons: [
            {
              name: 'Chaining (Separate Chaining)',
              description: 'Each bucket holds a linked list (or other collection) of all entries that hash to that index. On collision, append to the list. On lookup, traverse the list comparing keys.',
              pros: ['Simple to implement', 'Performance degrades gracefully', 'Load factor can exceed 1.0', 'Deletion is straightforward'],
              cons: ['Extra memory for linked list nodes/pointers', 'Cache-unfriendly (pointer chasing)', 'Worst case: O(n) if all keys in one bucket'],
            },
            {
              name: 'Open Addressing (Linear/Quadratic Probing)',
              description: 'All entries stored directly in the array. On collision, probe subsequent slots (linear: +1, +2, +3... or quadratic: +1, +4, +9...) until an empty slot is found.',
              pros: ['Better cache performance (contiguous memory)', 'No extra pointers needed', 'Often faster in practice for low load factors'],
              cons: ['Clustering degrades performance', 'Load factor must stay below ~0.7', 'Deletion requires tombstones (lazy deletion)', 'More complex resizing'],
            },
          ],
          keyPoints: [
            'Python dict uses open addressing (modified). Java HashMap uses chaining (with treeification at 8 entries per bucket)',
            'Both strategies give O(1) average time with a good hash function and low load factor',
            'Resizing (typically doubling) keeps load factor bounded — amortized O(1) for insertions',
          ],
          realWorld: 'Design HashMap (LC 706) — implement from scratch using either chaining or open addressing.',
        },
      },
      {
        id: 'frequency-counting',
        title: 'Frequency Counting Pattern',
        type: 'text',
        content: {
          body: 'The frequency counting pattern uses a hash map to count occurrences of each element. This transforms questions about "how many" or "most/least common" into a single O(n) pass to build the frequency map, then a second pass to query it.',
          keyPoints: [
            'Build frequency map: for each element, map[element] = map.get(element, 0) + 1',
            'Find majority element: count frequencies, return element with count > n/2 (LC 169)',
            'Top k frequent elements: build frequency map, then use heap or bucket sort to get top k (LC 347)',
            'Valid anagram: two strings are anagrams if and only if they have identical character frequency maps (LC 242)',
            'First unique character: build frequency map, then scan string for first char with count 1 (LC 387)',
          ],
          realWorld: 'Top K Frequent Elements (LC 347), Valid Anagram (LC 242), Majority Element (LC 169), First Unique Character (LC 387).',
        },
      },
      {
        id: 'two-sum-pattern',
        title: 'The Two-Sum Pattern',
        type: 'text',
        content: {
          body: 'The Two-Sum pattern uses a hash map to store complements: for each element x, check if (target - x) has been seen. If yes, we found a pair. If no, store x for future lookups. This converts O(n^2) brute force into O(n) with O(n) space.',
          keyPoints: [
            'Classic Two Sum: map stores {value: index}. For each num, check if (target - num) is in map (LC 1)',
            'One-pass: check complement BEFORE inserting current element — avoids using same element twice',
            'Subarray Sum Equals K: map stores {prefix_sum: count}. Check if (current_prefix - k) exists in map (LC 560)',
            'This pattern generalizes: whenever you need to find a complement/partner for each element, think hash map',
            'Compared to sorting + two pointers: hash map preserves original indices and works on unsorted input',
          ],
          realWorld: 'Two Sum (LC 1), Subarray Sum Equals K (LC 560), 4Sum II (LC 454), Continuous Subarray Sum (LC 523).',
        },
      },
      {
        id: 'grouping-pattern',
        title: 'Grouping Problems',
        type: 'text',
        content: {
          body: 'Grouping problems ask you to partition elements by some shared property. The pattern: define a canonical key for each group, use it as the hash map key, and collect elements with the same key into a list.',
          keyPoints: [
            'Group Anagrams: key = sorted characters (or character frequency tuple). All anagrams share the same key (LC 49)',
            'Group by frequency: key = count, value = list of elements with that count. Useful for bucket sort approach',
            'Isomorphic Strings: key = transformation pattern. Map each char to its first occurrence index (LC 205)',
            'Key design is critical: the key must be the same for all elements you want grouped together, and different for elements in different groups',
            'Time: O(n * k) where k = cost of computing the key for each element',
          ],
          realWorld: 'Group Anagrams (LC 49), Isomorphic Strings (LC 205), Find All Anagrams in a String (LC 438), Encode and Decode TinyURL (LC 535).',
        },
      },
    ],
  },
  visualize: {
    type: 'hashmap-viz',
    description: 'Watch hash map operations — see how keys are hashed, collisions resolved, and entries stored in buckets',
    controls: [
      {
        id: 'pattern',
        type: 'select',
        label: 'Pattern',
        options: ['collision-chaining', 'two-sum-lookup', 'frequency-counting'],
        defaultValue: 'two-sum-lookup',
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
        id: 'bucketCount',
        type: 'slider',
        label: 'Bucket Count',
        min: 4,
        max: 16,
        defaultValue: 8,
      },
    ],
    scenarios: [
      {
        name: 'Collision Handling (Chaining)',
        description: 'Watch collisions occur and see entries chain together in the same bucket',
        config: { pattern: 'collision-chaining', speed: 2, bucketCount: 4 },
      },
      {
        name: 'Two Sum Lookup',
        description: 'See how each element checks for its complement in the map before inserting itself',
        config: { pattern: 'two-sum-lookup', speed: 2, bucketCount: 8 },
      },
      {
        name: 'Frequency Counting',
        description: 'Watch a frequency map build up as elements are processed one by one',
        config: { pattern: 'frequency-counting', speed: 2, bucketCount: 8 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'group-anagrams',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Given an array of strings strs, group the anagrams together. You can return the answer in any order. An anagram is a word formed by rearranging the letters of another word, using all the original letters exactly once. (LeetCode 49: Group Anagrams)',
        requirements: [
          'Use a hash map where the key uniquely identifies an anagram group',
          'Discuss two key strategies: sorted string as key vs character count tuple as key',
          'Analyze time complexity for both approaches — which is better for long strings?',
          'Handle edge cases: empty strings (they are anagrams of each other), single character strings, all identical strings',
          'Return all groups as a list of lists',
        ],
        hints: [
          'Two strings are anagrams if and only if their sorted versions are identical. Use sorted(s) as the hash map key, and append each string to map[sorted_key].',
          'Alternative: use a tuple of 26 character counts as the key — count[i] = number of occurrences of the i-th letter. This is O(k) per string vs O(k log k) for sorting.',
          'In Python, use defaultdict(list) to avoid checking if key exists. The key must be hashable — use tuple(sorted(s)) or tuple(count_array).',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'hashmap-lfu-cache',
        difficulty: 'advanced',
        question: 'Design and implement an LFU (Least Frequently Used) Cache that supports get(key) and put(key, value) operations, both in O(1) average time. When the cache reaches capacity, it should invalidate the least frequently used item. If there is a tie in frequency, evict the least recently used item among those with the lowest frequency. Explain your data structure design, walk through operations, and analyze complexity. (LeetCode 460: LFU Cache)',
        rubric: [
          { dimension: 'Data structure design', criteria: 'Uses three structures: (1) key→node map for O(1) lookup, (2) frequency→doubly-linked-list map where each DLL holds all keys with that frequency in recency order, (3) a min_freq tracker. Explains why all three are necessary.' },
          { dimension: 'Get operation', criteria: 'Lookup key in map, remove node from freq_map[current_freq] DLL, increment freq, add to freq_map[new_freq] DLL. Update min_freq if old freq list becomes empty and old freq was min_freq.' },
          { dimension: 'Put operation', criteria: 'If exists: update value + same as get (increment freq). If new: check capacity (evict from freq_map[min_freq] tail), insert with freq=1, set min_freq=1.' },
          { dimension: 'Walk-through', criteria: 'Traces through a concrete example showing the state of all three data structures (e.g., cap=2, put(1,1), put(2,2), get(1), put(3,3) — evicts key 2).' },
          { dimension: 'Complexity', criteria: 'Time: O(1) for both get and put. Space: O(capacity). Explains that each DLL operation is O(1) and the freq map lookup is O(1).' },
        ],
        referenceSolution: `**Data Structures:**
1. \`key_map\`: HashMap<key, Node> — O(1) lookup by key
2. \`freq_map\`: HashMap<freq, DoublyLinkedList> — each frequency has its own DLL (most recent at head, least recent at tail)
3. \`min_freq\`: integer — tracks current minimum frequency for O(1) eviction

**Node:** { key, value, freq }

**get(key):**
1. If key not in key_map → return -1
2. node = key_map[key]
3. Remove node from freq_map[node.freq]
4. If freq_map[node.freq] is empty AND node.freq == min_freq → min_freq++
5. node.freq++
6. Add node to HEAD of freq_map[node.freq]
7. Return node.value

**put(key, value):**
1. If capacity == 0 → return
2. If key exists → update value, do same frequency increment as get()
3. If key is new:
   a. If at capacity → evict TAIL of freq_map[min_freq], remove from key_map
   b. Create new node(key, value, freq=1)
   c. Add to key_map[key]
   d. Add to HEAD of freq_map[1]
   e. min_freq = 1

**Example (capacity=2):**
- put(1,1): key_map={1:node1}, freq_map={1:[node1]}, min_freq=1
- put(2,2): key_map={1:node1, 2:node2}, freq_map={1:[node2, node1]}, min_freq=1
- get(1): move node1 from freq_map[1] to freq_map[2]. freq_map={1:[node2], 2:[node1]}, min_freq=1
- put(3,3): capacity full → evict tail of freq_map[min_freq=1] → evict node2 (key=2)
  key_map={1:node1, 3:node3}, freq_map={1:[node3], 2:[node1]}, min_freq=1
- get(2): not in key_map → return -1

\`\`\`python
class Node:
    def __init__(self, key=0, val=0):
        self.key, self.val, self.freq = key, val, 1
        self.prev = self.next = None

class DLL:
    def __init__(self):
        self.head, self.tail = Node(), Node()
        self.head.next, self.tail.prev = self.tail, self.head
        self.size = 0

    def add_front(self, node):
        node.next, node.prev = self.head.next, self.head
        self.head.next.prev = node
        self.head.next = node
        self.size += 1

    def remove(self, node):
        node.prev.next, node.next.prev = node.next, node.prev
        self.size -= 1

    def pop_tail(self):
        node = self.tail.prev
        self.remove(node)
        return node

class LFUCache:
    def __init__(self, capacity: int):
        self.cap = capacity
        self.key_map = {}
        self.freq_map = defaultdict(DLL)
        self.min_freq = 0

    def _update_freq(self, node):
        old_freq = node.freq
        self.freq_map[old_freq].remove(node)
        if self.freq_map[old_freq].size == 0:
            del self.freq_map[old_freq]
            if self.min_freq == old_freq:
                self.min_freq += 1
        node.freq += 1
        self.freq_map[node.freq].add_front(node)

    def get(self, key: int) -> int:
        if key not in self.key_map: return -1
        node = self.key_map[key]
        self._update_freq(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if self.cap == 0: return
        if key in self.key_map:
            node = self.key_map[key]
            node.val = value
            self._update_freq(node)
        else:
            if len(self.key_map) >= self.cap:
                evict = self.freq_map[self.min_freq].pop_tail()
                del self.key_map[evict.key]
            node = Node(key, value)
            self.key_map[key] = node
            self.freq_map[1].add_front(node)
            self.min_freq = 1
\`\`\`

**Complexity:**
- Time: O(1) for both get and put — all operations are hash map lookups + DLL pointer manipulations
- Space: O(capacity) — each key stored once in key_map and once in a DLL node`,
        keyPoints: [
          'Three data structures work together: key_map for O(1) lookup, freq_map for O(1) access to each frequency group, min_freq for O(1) eviction',
          'Each frequency bucket is a DLL ordered by recency — this breaks ties (same freq → evict least recently used)',
          'min_freq only increments by 1 at a time during get operations; put always resets it to 1 for new entries',
          'This is significantly harder than LRU Cache — the frequency tracking adds a whole dimension of complexity',
          'LFU has known issues in practice (frequency pollution) — real caches often use LRU or adaptive algorithms instead',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Two Sum', url: 'https://leetcode.com/problems/two-sum/', type: 'leetcode' },
    { title: 'Group Anagrams', url: 'https://leetcode.com/problems/group-anagrams/', type: 'leetcode' },
    { title: 'Top K Frequent Elements', url: 'https://leetcode.com/problems/top-k-frequent-elements/', type: 'leetcode' },
    { title: 'LFU Cache', url: 'https://leetcode.com/problems/lfu-cache/', type: 'leetcode' },
    { title: 'Hash Table - LeetCode Explore', url: 'https://leetcode.com/explore/learn/card/hash-table/', type: 'article' },
  ],
}
