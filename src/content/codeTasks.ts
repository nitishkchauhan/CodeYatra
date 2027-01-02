// A "write the code" task at the end of each Module Challenge in the DSA and SQL tracks (the other placement tracks
// have one already). They are added here, in one place, so the lesson files stay about their own screens. Each one is
// a question that placement tests ask often. Solutions and starters are run in tests (editor.test.ts).
import type { EditorStep, Lesson } from './types';

type Task = Omit<EditorStep, 'type' | 'kicker' | 'lang' | 'file'>;
const KICKER = 'CODING TASK · INTERVIEW STYLE';
const py = (o: Task): EditorStep => ({ type: 'editor', kicker: KICKER, lang: 'python', file: 'main.py', ...o });
const sql = (o: Task): EditorStep => ({ type: 'editor', kicker: KICKER, lang: 'sql', file: 'query.sql', ...o });

const NODE = 'class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\n';
const TREE = 'class Node:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n';
// A linked list for the tests: the last node points back to position `loop` (or to nothing).
const MAKE = 'def make(values, loop=None):\n    nodes = [Node(v) for v in values]\n    for a, b in zip(nodes, nodes[1:]):\n        a.next = b\n    if loop is not None:\n        nodes[-1].next = nodes[loop]\n    return nodes[0] if nodes else None\n\n';

export const CODE_TASKS: Record<string, EditorStep> = {
  // ── DSA ───────────────────────────────────────────────────────────────────
  'dsa-b-1-ch': py({
    title: 'Count the halvings',
    instructions: 'Return how many times you can halve n (with //) until it is 1. This is why binary search needs only about log₂ n steps.',
    starter: 'def halvings(n):\n    steps = 0\n    return steps\n',
    tests: [
      { call: 'halvings(8)', expect: '3' },
      { call: 'halvings(1000)', expect: '9' },
      { call: 'halvings(1)', expect: '0' },
    ],
    hint: 'While n is more than 1, halve it and add 1 to steps.',
    solution: 'def halvings(n):\n    steps = 0\n    while n > 1:\n        n = n // 2\n        steps += 1\n    return steps\n',
  }),
  'dsa-b-2-ch': py({
    title: 'Best run of days (Kadane)',
    instructions: 'Each number is the profit or loss of one day. Return the biggest total that days in a row can give. This well-known question is called “maximum subarray”. One loop is enough.',
    starter: 'def best_run(days):\n    best = current = days[0]\n    return best\n',
    tests: [
      { call: 'best_run([-2, 1, -3, 4, -1, 2, 1, -5, 4])', expect: '6' },
      { call: 'best_run([5, 4, -1, 7, 8])', expect: '23' },
      { call: 'best_run([-3, -1, -2])', expect: '-1' },
    ],
    hint: 'For each day, choose: go on with the run (current + day), or start a new run at this day. Keep the best total that you have seen.',
    solution: 'def best_run(days):\n    best = current = days[0]\n    for day in days[1:]:\n        current = max(day, current + day)\n        best = max(best, current)\n    return best\n',
  }),
  'dsa-b-3-ch': py({
    title: 'Is it a palindrome?',
    instructions: 'Return True if the word reads the same from both ends. Use recursion: compare the two ends, then ask the same question about the middle.',
    starter: 'def is_palindrome(word):\n    return False\n',
    tests: [
      { call: 'is_palindrome("level")', expect: 'True' },
      { call: 'is_palindrome("noon")', expect: 'True' },
      { call: 'is_palindrome("train")', expect: 'False' },
      { call: 'is_palindrome("a")', expect: 'True' },
    ],
    hint: 'Base case: a word of 0 or 1 letters is a palindrome. The middle of the word is word[1:-1].',
    solution: 'def is_palindrome(word):\n    if len(word) < 2:\n        return True\n    if word[0] != word[-1]:\n        return False\n    return is_palindrome(word[1:-1])\n',
  }),
  'dsa-b-5-ch': py({
    title: 'First place in a sorted list',
    instructions: 'nums is sorted and can have repeats. Return the index of the first target, or -1 if it is not there. Use binary search.',
    starter: 'def first_index(nums, target):\n    lo, hi = 0, len(nums) - 1\n    found = -1\n    return found\n',
    tests: [
      { call: 'first_index([1, 2, 2, 2, 5], 2)', expect: '1' },
      { call: 'first_index([3, 3, 3], 3)', expect: '0' },
      { call: 'first_index([1, 4, 9], 5)', expect: '-1' },
      { call: 'first_index([], 1)', expect: '-1' },
    ],
    hint: 'When nums[mid] is the target, save mid, but keep looking on the left: hi = mid - 1.',
    solution: 'def first_index(nums, target):\n    lo, hi = 0, len(nums) - 1\n    found = -1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target:\n            found = mid\n        if nums[mid] >= target:\n            hi = mid - 1\n        else:\n            lo = mid + 1\n    return found\n',
  }),
  'dsa-b-6-ch': py({
    title: 'Merge two sorted lists',
    instructions: 'a and b are sorted. Return one sorted list with all their numbers, in O(n). Do not use sort(). This is the heart of merge sort.',
    starter: 'def merge(a, b):\n    out = []\n    i = j = 0\n    return out\n',
    tests: [
      { call: 'merge([1, 4, 9], [2, 3, 10])', expect: '[1, 2, 3, 4, 9, 10]' },
      { call: 'merge([], [5, 6])', expect: '[5, 6]' },
      { call: 'merge([2, 2], [2])', expect: '[2, 2, 2]' },
    ],
    hint: 'Compare a[i] and b[j], add the smaller one, and move only that index. At the end, add what is left of both lists.',
    solution: 'def merge(a, b):\n    out = []\n    i = j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            out.append(a[i])\n            i += 1\n        else:\n            out.append(b[j])\n            j += 1\n    return out + a[i:] + b[j:]\n',
  }),
  'dsa-b-7-ch': py({
    title: 'Two Sum',
    instructions: 'Return the indexes of the two numbers that add up to target, smaller index first, or None. Use a dict, so that one loop is enough.',
    starter: 'def two_sum(nums, target):\n    seen = {}\n    return None\n',
    tests: [
      { call: 'two_sum([2, 7, 11, 15], 9)', expect: '[0, 1]' },
      { call: 'two_sum([3, 2, 4], 6)', expect: '[1, 2]' },
      { call: 'two_sum([3, 3], 6)', expect: '[0, 1]' },
      { call: 'two_sum([1, 2], 10)', expect: 'None' },
    ],
    hint: 'For each number, look up target - number in seen. If it is not there, save this number with its index.',
    solution: 'def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n    return None\n',
  }),
  'dsa-b-9-ch': py({
    title: 'Longest part without repeats',
    instructions: 'Return the length of the longest part of s in which no letter repeats. Slide a window over s, and do not start again from the beginning each time.',
    starter: 'def longest_unique(s):\n    last = {}\n    start = best = 0\n    return best\n',
    tests: [
      { call: 'longest_unique("abcabcbb")', expect: '3' },
      { call: 'longest_unique("bbbb")', expect: '1' },
      { call: 'longest_unique("abba")', expect: '2' },
      { call: 'longest_unique("")', expect: '0' },
    ],
    hint: 'last keeps where you saw each letter. If that place is inside the window, move start to one after it.',
    solution: 'def longest_unique(s):\n    last = {}\n    start = best = 0\n    for i, ch in enumerate(s):\n        if ch in last and last[ch] >= start:\n            start = last[ch] + 1\n        last[ch] = i\n        best = max(best, i - start + 1)\n    return best\n',
  }),
  'dsa-b-11-ch': py({
    title: 'Next greater element',
    instructions: 'For each number, find the first bigger number on its right, or -1 if there is none. A stack does it in O(n).',
    starter: 'def next_greater(nums):\n    out = [-1] * len(nums)\n    stack = []\n    return out\n',
    tests: [
      { call: 'next_greater([2, 1, 5, 3])', expect: '[5, 5, -1, -1]' },
      { call: 'next_greater([1, 2, 3])', expect: '[2, 3, -1]' },
      { call: 'next_greater([3, 2, 1])', expect: '[-1, -1, -1]' },
    ],
    hint: 'Keep on the stack the indexes that still wait for a bigger number. A new number answers every smaller one on the top.',
    solution: 'def next_greater(nums):\n    out = [-1] * len(nums)\n    stack = []\n    for i, n in enumerate(nums):\n        while stack and nums[stack[-1]] < n:\n            out[stack.pop()] = n\n        stack.append(i)\n    return out\n',
  }),
  'dsa-b-12-ch': py({
    title: 'Does the list go in a circle?',
    instructions: 'Return True if the linked list has a cycle, so that next never becomes None. Use two pointers: slow moves one step, and fast moves two. make() only builds the lists for the tests.',
    starter: `${NODE}${MAKE}def has_cycle(head):\n    slow = fast = head\n    return False\n`,
    tests: [
      { call: 'has_cycle(make([1, 2, 3, 4], 1))', expect: 'True' },
      { call: 'has_cycle(make([1, 2, 3]))', expect: 'False' },
      { call: 'has_cycle(make([1], 0))', expect: 'True' },
      { call: 'has_cycle(None)', expect: 'False' },
    ],
    hint: 'In a circle, the fast pointer catches the slow one, so at some moment slow is fast. Without a circle, fast reaches None.',
    solution: `${NODE}${MAKE}def has_cycle(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow = slow.next\n        fast = fast.next.next\n        if slow is fast:\n            return True\n    return False\n`,
  }),

  // ── DSA Advanced ──────────────────────────────────────────────────────────
  'dsa2-b-1-ch': py({
    title: 'Tree, level by level',
    instructions: 'Return the values of each level as its own list, from top to bottom. This is called level-order traversal.',
    starter: `from collections import deque\n\n${TREE}def levels(root):\n    out = []\n    queue = deque([root] if root else [])\n    return out\n`,
    tests: [
      { call: 'levels(Node(1, Node(2, Node(4)), Node(3)))', expect: '[[1], [2, 3], [4]]' },
      { call: 'levels(Node(7))', expect: '[[7]]' },
      { call: 'levels(None)', expect: '[]' },
    ],
    hint: 'At the start of each round, the queue holds exactly one level. Take out len(queue) nodes, and add their children.',
    solution: `from collections import deque\n\n${TREE}def levels(root):\n    out = []\n    queue = deque([root] if root else [])\n    while queue:\n        level = []\n        for _ in range(len(queue)):\n            node = queue.popleft()\n            level.append(node.value)\n            if node.left:\n                queue.append(node.left)\n            if node.right:\n                queue.append(node.right)\n        out.append(level)\n    return out\n`,
  }),
  'dsa2-b-2-ch': py({
    title: 'Is this tree a BST?',
    instructions: 'Return True if every node obeys the BST rule: everything on its left is smaller, and everything on its right is bigger. It is not enough to check only the children.',
    starter: `${TREE}def is_bst(node, low=None, high=None):\n    return True\n`,
    tests: [
      { call: 'is_bst(Node(5, Node(2), Node(8)))', expect: 'True' },
      { call: 'is_bst(Node(5, Node(6), Node(8)))', expect: 'False' },
      { call: 'is_bst(Node(5, Node(2, None, Node(7)), Node(8)))', expect: 'False' },
      { call: 'is_bst(None)', expect: 'True' },
    ],
    hint: 'Send two limits down. On the left, the value of this node becomes the new high. On the right, it becomes the new low.',
    solution: `${TREE}def is_bst(node, low=None, high=None):\n    if node is None:\n        return True\n    if low is not None and node.value <= low:\n        return False\n    if high is not None and node.value >= high:\n        return False\n    left = is_bst(node.left, low, node.value)\n    right = is_bst(node.right, node.value, high)\n    return left and right\n`,
  }),
  'dsa2-b-3-ch': py({
    title: 'The k-th largest number',
    instructions: 'Return the k-th largest number. Keep a heap with only k numbers, so that you never sort the whole list.',
    starter: 'import heapq\n\ndef kth_largest(nums, k):\n    heap = []\n    return None\n',
    tests: [
      { call: 'kth_largest([3, 2, 1, 5, 6, 4], 2)', expect: '5' },
      { call: 'kth_largest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4)', expect: '4' },
      { call: 'kth_largest([9], 1)', expect: '9' },
    ],
    hint: 'Push every number. When the heap has more than k numbers, pop the smallest. At the end, the smallest one left is the answer.',
    solution: 'import heapq\n\ndef kth_largest(nums, k):\n    heap = []\n    for n in nums:\n        heapq.heappush(heap, n)\n        if len(heap) > k:\n            heapq.heappop(heap)\n    return heap[0]\n',
  }),
  'dsa2-b-4-ch': py({
    title: 'Fewest stops',
    instructions: 'graph maps each station to its neighbours. Return the smallest number of rides from start to goal, or -1 if there is no way.',
    starter: 'from collections import deque\n\ndef fewest_stops(graph, start, goal):\n    dist = {start: 0}\n    queue = deque([start])\n    return -1\n',
    tests: [
      { call: 'fewest_stops({"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": ["E"], "E": []}, "A", "E")', expect: '3' },
      { call: 'fewest_stops({"A": ["B"], "B": ["A"], "C": []}, "A", "C")', expect: '-1' },
      { call: 'fewest_stops({"A": []}, "A", "A")', expect: '0' },
    ],
    hint: 'BFS visits near stations first. A new neighbour is one ride further than the station you came from.',
    solution: 'from collections import deque\n\ndef fewest_stops(graph, start, goal):\n    dist = {start: 0}\n    queue = deque([start])\n    while queue:\n        here = queue.popleft()\n        if here == goal:\n            return dist[here]\n        for near in graph[here]:\n            if near not in dist:\n                dist[near] = dist[here] + 1\n                queue.append(near)\n    return -1\n',
  }),
  'dsa2-b-5-ch': py({
    title: 'Dijkstra in code',
    instructions: 'graph maps each place to a dict of {neighbour: minutes}. Return a dict with the fewest minutes from start to every place that can be reached.',
    starter: 'import heapq\n\ndef dijkstra(graph, start):\n    dist = {start: 0}\n    heap = [(0, start)]\n    return dist\n',
    tests: [
      { call: 'dijkstra({"A": {"B": 4, "C": 1}, "B": {"D": 1}, "C": {"B": 2, "D": 5}, "D": {}}, "A") == {"A": 0, "C": 1, "B": 3, "D": 4}', expect: 'True' },
      { call: 'dijkstra({"A": {}, "B": {"A": 2}}, "A")', expect: "{'A': 0}" },
    ],
    hint: 'Take the place with the fewest minutes from the heap. For each neighbour, if the way through here is shorter, save it and push it.',
    solution: 'import heapq\n\ndef dijkstra(graph, start):\n    dist = {start: 0}\n    heap = [(0, start)]\n    while heap:\n        d, here = heapq.heappop(heap)\n        if d > dist[here]:\n            continue\n        for near, minutes in graph[here].items():\n            new = d + minutes\n            if near not in dist or new < dist[near]:\n                dist[near] = new\n                heapq.heappush(heap, (new, near))\n    return dist\n',
  }),
  'dsa2-b-6-ch': py({
    title: 'Every subset',
    instructions: 'Return all subsets of nums, and the empty one too. For each number there are two choices: leave it out, or take it. Leave it out first.',
    starter: 'def subsets(nums):\n    out = []\n    path = []\n    return out\n',
    tests: [
      { call: 'subsets([1, 2])', expect: '[[], [2], [1], [1, 2]]' },
      { call: 'len(subsets([1, 2, 3, 4]))', expect: '16' },
      { call: 'subsets([])', expect: '[[]]' },
    ],
    hint: 'Write go(i) inside. At the end of nums, save a copy of path. Otherwise call go(i + 1), append nums[i], call go(i + 1) again, and pop.',
    solution: 'def subsets(nums):\n    out = []\n    path = []\n    def go(i):\n        if i == len(nums):\n            out.append(path[:])\n            return\n        go(i + 1)\n        path.append(nums[i])\n        go(i + 1)\n        path.pop()\n    go(0)\n    return out\n',
  }),
  'dsa2-b-7-ch': py({
    title: 'Longest common subsequence',
    instructions: 'Return the length of the longest text whose letters are in both a and b in the same order. There may be other letters between them. Fill a table.',
    starter: 'def lcs(a, b):\n    t = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]\n    return t[-1][-1]\n',
    tests: [
      { call: 'lcs("abcde", "ace")', expect: '3' },
      { call: 'lcs("table", "cable")', expect: '4' },
      { call: 'lcs("abc", "xyz")', expect: '0' },
    ],
    hint: 'If the two letters are the same, take the cell up and left, plus 1. If not, take the bigger of the cell above and the cell on the left.',
    solution: 'def lcs(a, b):\n    t = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]\n    for i in range(1, len(a) + 1):\n        for j in range(1, len(b) + 1):\n            if a[i - 1] == b[j - 1]:\n                t[i][j] = t[i - 1][j - 1] + 1\n            else:\n                t[i][j] = max(t[i - 1][j], t[i][j - 1])\n    return t[-1][-1]\n',
  }),
  'dsa2-b-8-ch': py({
    title: 'Most meetings in one room',
    instructions: 'Each meeting is (start, end). Return how many you can hold in one room. One may start at the moment when another ends.',
    starter: 'def most_meetings(meetings):\n    count = 0\n    free = 0\n    return count\n',
    tests: [
      { call: 'most_meetings([(1, 2), (3, 4), (0, 6), (5, 7), (8, 9), (5, 9)])', expect: '4' },
      { call: 'most_meetings([(9, 10), (10, 11)])', expect: '2' },
      { call: 'most_meetings([])', expect: '0' },
    ],
    hint: 'Sort by the end time. Take a meeting if it starts when the room is free, and then move free to its end.',
    solution: 'def most_meetings(meetings):\n    count = 0\n    free = 0\n    for start, end in sorted(meetings, key=lambda m: m[1]):\n        if start >= free:\n            count += 1\n            free = end\n    return count\n',
  }),

  // ── SQL (the sample tables are trains, bookings and passengers) ───────────
  'sql-b-1-ch': sql({
    title: 'Every city once',
    instructions: 'From trains, show each from_city only once.',
    starter: 'SELECT from_city FROM trains;\n',
    tests: [{ stdout: 'Madrid\nDublin\nBarcelona\nKyoto', unordered: true }],
    hint: 'One word after SELECT takes out the repeats.',
    solution: 'SELECT DISTINCT from_city\nFROM trains;\n',
  }),
  'sql-b-2-ch': sql({
    title: 'Trains you can book',
    instructions: 'Show the name and fare of the trains to Dublin that still have more than 10 seats.',
    starter: 'SELECT name, fare FROM trains;\n',
    tests: [{ stdout: 'Royal | 2900\nHarbour Royal | 3100', unordered: true }],
    hint: 'You need two conditions, and both must be true. Text goes in single quotes.',
    solution: "SELECT name, fare\nFROM trains\nWHERE to_city = 'Dublin'\n  AND seats > 10;\n",
  }),
  'sql-b-3-ch': sql({
    title: 'Missing phone numbers',
    instructions: 'From passengers, show the name and age of everyone who has no phone number.',
    starter: 'SELECT name, age FROM passengers\nWHERE phone = NULL;\n',
    tests: [{ stdout: 'Reed | 34\nMegan | 61', unordered: true }],
    hint: 'Nothing is equal to NULL, not even NULL. There are two special words for this check.',
    solution: 'SELECT name, age\nFROM passengers\nWHERE phone IS NULL;\n',
  }),
  'sql-b-4-ch': sql({
    title: 'The three cheapest trains',
    instructions: 'Show the name and fare of the three cheapest trains, cheapest first.',
    starter: 'SELECT name, fare FROM trains\nLIMIT 3;\n',
    tests: [{ stdout: 'Coastal Express | 850\nSilver Arrow | 1200\nValley Express | 1750' }],
    hint: 'Sort first, and then keep only three rows.',
    solution: 'SELECT name, fare\nFROM trains\nORDER BY fare\nLIMIT 3;\n',
  }),
  'sql-b-5-ch': sql({
    title: 'Trains to Dublin in one row',
    instructions: 'In one row, show how many trains go to Dublin, the cheapest fare, and all their seats added up.',
    starter: 'SELECT COUNT(*) FROM trains;\n',
    tests: [{ stdout: '3 | 2100 | 39' }],
    hint: 'Use COUNT(*), MIN(…) and SUM(…) with commas between them, and one WHERE.',
    solution: "SELECT COUNT(*), MIN(fare), SUM(seats)\nFROM trains\nWHERE to_city = 'Dublin';\n",
  }),
  'sql-b-6-ch': sql({
    title: 'Repeat customers',
    instructions: 'From bookings, show each passenger with more than one booking, and how many they made.',
    starter: 'SELECT passenger, COUNT(*) FROM bookings;\n',
    tests: [{ stdout: 'Ava | 2' }],
    hint: 'Make a group for each passenger. A condition on a group goes in HAVING, not in WHERE.',
    solution: 'SELECT passenger, COUNT(*)\nFROM bookings\nGROUP BY passenger\nHAVING COUNT(*) > 1;\n',
  }),
  'sql-b-7-ch': sql({
    title: 'Who pays what?',
    instructions: 'For each booking, show the passenger, the name of the train, and the cost (fare times the seats in the booking), in order of the booking id.',
    starter: 'SELECT passenger, train_id, seats\nFROM bookings;\n',
    tests: [{ stdout: 'Ava | Royal | 5800\nReed | Valley Express | 1750\nKaden | Royal | 8700\nMegan | Keystone Express | 2100\nAva | Valley Express | 3500' }],
    hint: 'Join trains where its id is the train_id of the booking. Both tables have a column seats, so write b.seats.',
    solution: 'SELECT b.passenger, t.name, t.fare * b.seats\nFROM bookings b\nJOIN trains t ON b.train_id = t.id\nORDER BY b.id;\n',
  }),
  'sql-b-8-ch': sql({
    title: 'Trains that nobody booked',
    instructions: 'Show the names of the trains that have no booking at all.',
    starter: 'SELECT t.name\nFROM trains t\nJOIN bookings b ON b.train_id = t.id;\n',
    tests: [{ stdout: 'Silver Arrow\nHarbour Royal\nCoastal Express', unordered: true }],
    hint: 'Keep all trains with a LEFT JOIN. A train with no booking has NULL in the columns of bookings.',
    solution: 'SELECT t.name\nFROM trains t\nLEFT JOIN bookings b ON b.train_id = t.id\nWHERE b.id IS NULL;\n',
  }),
  'sql-b-9-ch': sql({
    title: 'Second highest fare',
    instructions: 'Show only the second highest fare. Use a subquery with MAX, not LIMIT. Many interviews ask exactly this.',
    starter: 'SELECT MAX(fare) FROM trains;\n',
    tests: [{ stdout: '2900' }],
    hint: 'It is the highest fare of all those that are below the highest fare.',
    solution: 'SELECT MAX(fare)\nFROM trains\nWHERE fare < (SELECT MAX(fare) FROM trains);\n',
  }),
  'sql-b-10-ch': sql({
    title: 'Label every train',
    instructions: "Show the name of each train and a label: 'Full' for 0 seats, 'Few left' for fewer than 15, and otherwise 'Open'. Sort by id.",
    starter: "SELECT name, 'Open'\nFROM trains\nORDER BY id;\n",
    tests: [{ stdout: 'Coastal Express | Open\nSilver Arrow | Full\nHarbour Royal | Open\nKeystone Express | Few left\nRoyal | Few left\nValley Express | Open' }],
    hint: 'CASE takes the first WHEN that is true, so the order of the two checks matters. Do not forget END.',
    solution: "SELECT name,\n  CASE\n    WHEN seats = 0 THEN 'Full'\n    WHEN seats < 15 THEN 'Few left'\n    ELSE 'Open'\n  END\nFROM trains\nORDER BY id;\n",
  }),
  'sql-b-11-ch': sql({
    title: 'Cheapest train to each city',
    instructions: 'For each to_city, show the city, the name of its cheapest train, and the fare. Use ROW_NUMBER().',
    starter: 'SELECT to_city, name, fare\nFROM trains;\n',
    tests: [{ stdout: 'Dublin | Keystone Express | 2100\nBoston | Silver Arrow | 1200\nVienna | Valley Express | 1750\nCopenhagen | Coastal Express | 850', unordered: true }],
    hint: 'In a CTE, number the trains inside each city, cheapest first. Outside it, keep only the rows with number 1.',
    solution: 'WITH r AS (\n  SELECT to_city, name, fare,\n    ROW_NUMBER() OVER (PARTITION BY to_city ORDER BY fare) AS n\n  FROM trains\n)\nSELECT to_city, name, fare\nFROM r\nWHERE n = 1;\n',
  }),
  'sql-b-12-ch': sql({
    title: 'A fare cut for one train',
    instructions: 'Make train 12301 cheaper by 500, and change no other train. Then show the name and fare of every train above 2000, highest fare first.',
    starter: 'SELECT name, fare FROM trains\nWHERE fare > 2000\nORDER BY fare DESC;\n',
    tests: [{ stdout: 'Royal | 2900\nHarbour Royal | 2600\nKeystone Express | 2100' }],
    hint: 'Before the SELECT, write an UPDATE that sets fare = fare - 500. Without WHERE, it would change all trains.',
    solution: 'UPDATE trains\nSET fare = fare - 500\nWHERE id = 12301;\n\nSELECT name, fare\nFROM trains\nWHERE fare > 2000\nORDER BY fare DESC;\n',
  }),
  'sql-b-13-ch': sql({
    title: 'Your own table',
    instructions: "Create a table meals with id (the primary key) and name (text that must not be missing). Add (1, 'Soup') and (2, 'Salad'), and then show all rows.",
    starter: 'SELECT * FROM meals;\n',
    tests: [{ stdout: '1 | Soup\n2 | Salad' }],
    hint: 'You need three statements, each with a semicolon at the end: CREATE TABLE, INSERT INTO and SELECT.',
    solution: "CREATE TABLE meals (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL\n);\n\nINSERT INTO meals VALUES (1, 'Soup'), (2, 'Salad');\n\nSELECT * FROM meals;\n",
  }),
};

/** Adds a Challenge's "write the code" task as its last step. */
export function withCodeTask(l: Lesson): Lesson {
  const task = CODE_TASKS[l.id];
  return task ? { ...l, steps: [...l.steps, task] } : l;
}
