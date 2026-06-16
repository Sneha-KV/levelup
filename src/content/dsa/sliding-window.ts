import { Topic } from '@/types/domain'

export const slidingWindow: Topic = {
  slug: 'sliding-window',
  name: 'Sliding Window',
  description: 'Maintain a window over a contiguous subarray to solve problems in O(n)',
  domainSlug: 'dsa',
  category: 'arrays-strings',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['two-pointers'],
  relatedTopics: ['hash-maps', 'prefix-sums'],
  tags: ['arrays', 'strings', 'patterns', 'O(n)'],
  learn: {
    sections: [
      {
        id: 'what-is-sliding-window',
        title: 'What is Sliding Window?',
        type: 'text',
        content: {
          body: 'Sliding Window maintains a contiguous "window" (subarray or substring) that expands or shrinks as you scan left-to-right. Instead of recalculating from scratch for every position, you update incrementally — add the new element entering the window, remove the element leaving.',
          keyPoints: [
            'Fixed-size window: window is always K elements wide, slides one step at a time',
            'Variable-size window: window grows/shrinks based on a condition (e.g., sum ≤ target)',
            'Key insight: instead of O(K) recalculation at each position → O(1) incremental update',
            'Reduces O(n×K) brute force to O(n) by reusing previous computation',
          ],
          realWorld: 'Used in network throughput monitoring (packets/sec over last N seconds), streaming data analytics, and text processing (find patterns in DNA sequences).',
        },
      },
      {
        id: 'fixed-size',
        title: 'Fixed-Size Window',
        type: 'text',
        content: {
          body: 'The window is exactly K elements wide. As it slides right by one position, one element enters (right side) and one leaves (left side). You maintain a running calculation (sum, max, count, etc.) that updates in O(1).',
          keyPoints: [
            'Initialize: compute result for first window [0..K-1]',
            'Slide: for i from K to n-1: add nums[i], remove nums[i-K], update result',
            'Example: "Maximum average subarray of size K" — maintain running sum, divide by K',
            'Example: "Max of all subarrays of size K" — use a deque to track max efficiently',
          ],
          realWorld: 'LC 643: Maximum Average Subarray I. LC 239: Sliding Window Maximum (with monotonic deque). LC 1456: Maximum Vowels in Substring of Given Length.',
        },
      },
      {
        id: 'variable-size',
        title: 'Variable-Size Window',
        type: 'text',
        content: {
          body: 'The window expands (right pointer moves right) until a condition is violated, then shrinks (left pointer moves right) until valid again. This finds the longest/shortest subarray satisfying a constraint.',
          keyPoints: [
            'Template: left=0; for right in 0..n-1: expand window, while(invalid) shrink from left',
            'Longest valid: expand right, shrink left only when invalid, track max(right-left+1)',
            'Shortest valid: expand right until valid, then shrink left while still valid, track min(right-left+1)',
            'Key: both left and right only move forward → total operations = O(n), not O(n²)',
          ],
          realWorld: 'LC 3: Longest Substring Without Repeating Characters. LC 76: Minimum Window Substring. LC 209: Minimum Size Subarray Sum.',
        },
      },
      {
        id: 'with-hashmap',
        title: 'Sliding Window + Hash Map',
        type: 'text',
        content: {
          body: 'Many sliding window problems track frequency of elements inside the window using a hash map. The map is updated incrementally as elements enter/leave the window.',
          keyPoints: [
            'Track character/element counts inside the window',
            'Expand: increment count of new element entering window',
            'Shrink: decrement count of element leaving window (remove from map if 0)',
            'Condition check: use the map to determine if window is valid (e.g., at most K distinct characters)',
          ],
          realWorld: 'LC 340: Longest Substring with At Most K Distinct Characters. LC 438: Find All Anagrams in a String. LC 567: Permutation in String.',
        },
      },
      {
        id: 'recognition',
        title: 'When to Use Sliding Window',
        type: 'text',
        content: {
          body: 'Pattern recognition signals:',
          keyPoints: [
            '"Contiguous subarray/substring" — must be contiguous, not subsequence',
            '"Longest/shortest subarray with property X" — variable-size window',
            '"Subarray of size K" or "window of size K" — fixed-size window',
            '"At most K distinct elements" — variable window + hash map',
            'NOT sliding window: if elements can be non-contiguous, or if you need the actual subarray (not just length/sum)',
            'Difference from Two Pointers: sliding window always maintains a contiguous range; two pointers may not',
          ],
        },
      },
    ],
  },
  visualize: {
    type: 'sliding-window-viz',
    description: 'Watch a sliding window solve problems step by step',
    controls: [
      {
        id: 'problem',
        type: 'select',
        label: 'Problem',
        options: ['max-sum-k', 'longest-unique-substring', 'min-subarray-sum'],
        defaultValue: 'max-sum-k',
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
        name: 'Max Sum (Fixed K=3)',
        description: 'Find the maximum sum subarray of fixed size 3',
        config: { problem: 'max-sum-k', speed: 2 },
      },
      {
        name: 'Longest Unique Substring',
        description: 'Variable window — longest substring without repeating characters',
        config: { problem: 'longest-unique-substring', speed: 2 },
      },
      {
        name: 'Min Subarray Sum ≥ Target',
        description: 'Variable window — shortest subarray with sum ≥ 7',
        config: { problem: 'min-subarray-sum', speed: 2 },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'longest-k-distinct',
        type: 'code',
        difficulty: 'intermediate',
        prompt: 'Given a string s and an integer k, find the length of the longest substring that contains at most k distinct characters. (LeetCode 340)',
        requirements: [
          'Use sliding window with a hash map — O(n) time, O(k) space',
          'Explain when to expand vs shrink the window',
          'Handle edge cases: k=0, k >= unique chars in s, empty string',
          'Walk through an example step by step',
        ],
        hints: [
          'Use a hash map to count character frequencies inside the window. The number of keys = distinct characters.',
          'Expand right. When map.size > k, shrink from left until map.size <= k. Track max window size.',
          'When removing a character from left, decrement its count. If count becomes 0, delete the key from the map.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'sw-open-ended',
        difficulty: 'intermediate',
        question: 'Given a string s and a string t, find the minimum window substring of s that contains all characters of t (including duplicates). If no such window exists, return "". (LeetCode 76: Minimum Window Substring). Explain your approach, walk through an example, and analyze complexity.',
        rubric: [
          { dimension: 'Approach', criteria: 'Sliding window with two hash maps (or one map + counter): expand right to find valid, shrink left to minimize' },
          { dimension: 'Correctness', criteria: 'Handles duplicates correctly (need count matching, not just presence)' },
          { dimension: 'Example walkthrough', criteria: 'Traces through a concrete example showing window expansion and contraction' },
          { dimension: 'Complexity', criteria: 'O(n + m) time where n=|s|, m=|t|. O(m) space for frequency map.' },
          { dimension: 'Edge cases', criteria: 'Empty strings, t longer than s, t has characters not in s, all same character' },
        ],
        referenceSolution: `**Approach:**
1. Build frequency map of t: need[char] = count
2. Use a counter "formed" = number of characters satisfied (count in window >= count in need)
3. Expand right pointer to include characters
4. When all characters satisfied (formed == required): shrink left to find minimum
5. Track minimum window seen

**Algorithm:**
\`\`\`
need = Counter(t)
required = len(need)  # unique chars needed
formed = 0
window_counts = {}
left = 0
min_len = infinity, min_start = 0

for right in range(len(s)):
    char = s[right]
    window_counts[char] = window_counts.get(char, 0) + 1

    if char in need and window_counts[char] == need[char]:
        formed += 1

    while formed == required:
        # Update minimum
        if right - left + 1 < min_len:
            min_len = right - left + 1
            min_start = left

        # Shrink from left
        left_char = s[left]
        window_counts[left_char] -= 1
        if left_char in need and window_counts[left_char] < need[left_char]:
            formed -= 1
        left += 1

return s[min_start:min_start + min_len] if min_len != infinity else ""
\`\`\`

**Example: s = "ADOBECODEBANC", t = "ABC"**
- need = {A:1, B:1, C:1}, required = 3
- right moves: A→D→O→B→E→C (formed=3 at index 5 → window "ADOBEC", len=6)
- shrink: remove A (formed=2), stop. Min so far = "ADOBEC" (6)
- Continue expanding... eventually find "BANC" (4) → this is the answer

**Complexity:** O(n + m) time — left and right each traverse s once. O(m) space for maps.

**Edge cases:**
- t longer than s: return ""
- t has char not in s: return ""
- s == t: return s
- Multiple valid windows: we track minimum correctly`,
        keyPoints: [
          'Two maps: "need" (what t requires) and "window_counts" (what current window has)',
          '"formed" counter avoids re-scanning the entire map each step — O(1) check',
          'Expand right until valid, then shrink left while still valid — classic variable window',
          'Key insight: both pointers only move right → O(n) total despite the while loop',
          'Handle duplicates: compare counts, not just presence (e.g., t="AAB" needs 2 A\'s)',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Longest Substring Without Repeating Characters', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', type: 'leetcode' },
    { title: 'Minimum Window Substring', url: 'https://leetcode.com/problems/minimum-window-substring/', type: 'leetcode' },
    { title: 'Sliding Window Maximum', url: 'https://leetcode.com/problems/sliding-window-maximum/', type: 'leetcode' },
    { title: 'Find All Anagrams in a String', url: 'https://leetcode.com/problems/find-all-anagrams-in-a-string/', type: 'leetcode' },
    { title: 'Sliding Window Technique - GeeksforGeeks', url: 'https://www.geeksforgeeks.org/window-sliding-technique/', type: 'article' },
  ],
}
