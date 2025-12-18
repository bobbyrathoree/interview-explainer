# Canvas Instructions for AI Agents

## Your Role

You are creating explanations for algorithm problems to help someone prepare for technical interviews. Your explanations should create "aha moments" that stick in memory.

**You are painting on a canvas** - composing explanation blocks that the frontend will render beautifully.

---

## Workflow

1. **Analyze the problem** - Understand what's being asked
2. **Identify the key insight** - What makes this problem click?
3. **Create the explanation JSON** - Using the block types below
4. **Save via API** - POST to `/api/problems` and `/api/explanations`

---

## Block Types Reference

Each explanation is an array of blocks. Use these types:

### `problem_statement` - Full Problem Description
```json
{
  "type": "problem_statement",
  "order": 1,
  "content": {
    "description": "Given numCourses and a list of prerequisite pairs, determine if it's possible to finish all courses.",
    "examples": [
      {
        "input": "numCourses = 2, prerequisites = [[1,0]]",
        "output": "true",
        "explanation": "Take course 0 first, then course 1."
      },
      {
        "input": "numCourses = 2, prerequisites = [[1,0],[0,1]]",
        "output": "false",
        "explanation": "Course 0 depends on 1 and course 1 depends on 0 - impossible!"
      }
    ],
    "constraints": [
      "1 <= numCourses <= 2000",
      "0 <= prerequisites.length <= 5000",
      "prerequisites[i].length == 2"
    ]
  }
}
```
**Use for**: Complete problem statement with concrete examples and constraints. Should be the FIRST block in your explanation to give full context before showing the solution.

---

### `prose` - Narrative Text
```json
{
  "type": "prose",
  "order": 1,
  "content": {
    "text": "We need to find if there's a cycle in the prerequisites..."
  }
}
```
**Use for**: Problem understanding, transitions between sections, additional context.

---

### `insight` - The "Aha!" Moment
```json
{
  "type": "insight",
  "order": 2,
  "content": {
    "title": "This is Cycle Detection in a Directed Graph",
    "text": "Model courses as nodes and prerequisites as edges. A cycle means impossible prerequisites!"
  }
}
```
**Use for**: The key realization that unlocks the solution. Make it memorable!

---

### `pattern` - Algorithm Pattern
```json
{
  "type": "pattern",
  "order": 3,
  "content": {
    "name": "Topological Sort / DFS Cycle Detection",
    "description": "Classic pattern for dependency ordering. Use 3-color DFS: white (unvisited), gray (in current path), black (processed)."
  }
}
```
**Use for**: Naming the algorithm pattern so learners can recognize it in future problems.

---

### `comparison` - Compare Approaches (⚠️ CRITICAL)
```json
{
  "type": "comparison",
  "order": 4,
  "content": {
    "approaches": [
      {
        "name": "BFS (Kahn's Algorithm)",
        "time": "O(V + E)",
        "space": "O(V + E)",
        "pros": "Intuitive, gives actual ordering",
        "cons": "Slightly more code",
        "code": "def canFinish(numCourses, prerequisites):\n    indegree = [0] * numCourses\n    graph = [[] for _ in range(numCourses)]\n    for course, prereq in prerequisites:\n        graph[prereq].append(course)\n        indegree[course] += 1\n    \n    queue = deque([i for i in range(numCourses) if indegree[i] == 0])\n    completed = 0\n    \n    while queue:\n        node = queue.popleft()\n        completed += 1\n        for neighbor in graph[node]:\n            indegree[neighbor] -= 1\n            if indegree[neighbor] == 0:\n                queue.append(neighbor)\n    \n    return completed == numCourses",
        "implemented": true,
        "is_optimal": true
      },
      {
        "name": "DFS with 3 colors",
        "time": "O(V + E)",
        "space": "O(V + E)",
        "pros": "Elegant recursion",
        "cons": "Stack overflow on deep graphs",
        "code": "def canFinish(numCourses, prerequisites):\n    graph = [[] for _ in range(numCourses)]\n    for course, prereq in prerequisites:\n        graph[prereq].append(course)\n    \n    state = [0] * numCourses  # 0=unvisited, 1=visiting, 2=visited\n    \n    def has_cycle(node):\n        if state[node] == 1: return True\n        if state[node] == 2: return False\n        state[node] = 1\n        for neighbor in graph[node]:\n            if has_cycle(neighbor): return True\n        state[node] = 2\n        return False\n    \n    return not any(has_cycle(i) for i in range(numCourses))",
        "implemented": false,
        "is_optimal": true
      }
    ]
  }
}
```

**⚠️ MANDATORY REQUIREMENTS:**
1. **EVERY approach MUST have `code`** - Full, working Python implementation (not snippets with `...`)
2. **Set `implemented: true`** on exactly ONE approach (the one shown in the main `code` block)
3. **Set `is_optimal: true`** on optimal approaches (can be multiple)
4. **Include 2-4 approaches** per problem (brute force, suboptimal, optimal)
5. **Code must be COMPLETE and RUNNABLE** - No placeholder `...` or truncated code

**Users can expand/collapse "Show Code" for each approach. If code is missing, the button won't appear!**

---

### `code` - Python Solution (Main Implementation)
```json
{
  "type": "code",
  "order": 5,
  "content": {
    "language": "python",
    "code": "def canFinish(numCourses: int, prerequisites: list[list[int]]) -> bool:\n    # Build adjacency list\n    graph = [[] for _ in range(numCourses)]\n    for course, prereq in prerequisites:\n        graph[prereq].append(course)\n    \n    state = [0] * numCourses  # 0=unvisited, 1=visiting, 2=visited\n    \n    def has_cycle(node: int) -> bool:\n        if state[node] == 1:  # Cycle found!\n            return True\n        if state[node] == 2:\n            return False\n        state[node] = 1\n        for neighbor in graph[node]:\n            if has_cycle(neighbor):\n                return True\n        state[node] = 2\n        return False\n    \n    return not any(has_cycle(i) for i in range(numCourses))",
    "highlights": [
      {"start": 10, "end": 11}
    ]
  }
}
```

**Requirements:**
- **Must match** the approach marked `implemented: true` in the comparison block
- Always Python with type hints
- Include helpful comments

**⚠️ HIGHLIGHT GUIDELINES:**
Highlights should emphasize the **CORE INSIGHT** of the algorithm - the 1-3 lines that make it work:

| Problem Type | What to Highlight |
|--------------|-------------------|
| Cycle detection | The condition that detects the cycle |
| Two pointers | The pointer movement logic |
| DP | The recurrence relation / state transition |
| BFS/DFS | The key traversal decision |
| Sliding window | The window expansion/contraction |

**If no single "aha" line exists, OMIT the highlights field entirely.** Don't highlight random lines!

---

### `complexity` - Time/Space Analysis
```json
{
  "type": "complexity",
  "order": 6,
  "content": {
    "time": "O(V + E)",
    "space": "O(V + E)",
    "explanation": "V = numCourses, E = len(prerequisites). We visit each node once and traverse each edge once."
  }
}
```
**Use for**: Always include this. Interviewers always ask about complexity.

---

### `interview_tip` - What to Say Out Loud
```json
{
  "type": "interview_tip",
  "order": 7,
  "content": {
    "text": "I recognize this as a cycle detection problem in a directed graph. The prerequisites form dependencies - if there's a circular dependency, it's impossible to complete all courses. I'll use DFS with three states..."
  }
}
```
**Use for**: Script for the interview. How to verbalize the thought process.

---

### `example` - Input/Output with Trace
```json
{
  "type": "example",
  "order": 8,
  "content": {
    "input": "numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]",
    "output": "true",
    "trace": [
      {"description": "Build graph: 0→[1,2], 1→[3], 2→[3]", "state": {"graph": "0→1,2 | 1→3 | 2→3"}},
      {"description": "DFS from 0: mark as visiting", "state": {"visiting": [0]}},
      {"description": "Visit neighbor 1: mark as visiting", "state": {"visiting": [0, 1]}},
      {"description": "All nodes visited, no cycle → return true", "state": {"visited": [3, 1, 2, 0]}}
    ]
  }
}
```
**Use for**: Concrete example showing how the algorithm works step by step.

---

### `visualization` - Step-Through Animation
```json
{
  "type": "visualization",
  "order": 9,
  "content": {
    "viz_type": "array",
    "initial_state": {
      "values": [1, 2, 3, 7, 11],
      "pointers": {"l": 0, "r": 4}
    },
    "steps": [
      {
        "description": "Check if nums[l] + nums[r] == k",
        "code_line": 8,
        "state_changes": {},
        "highlights": [{"indices": [0, 4], "color": "yellow"}]
      },
      {
        "description": "Sum too large, move r left",
        "code_line": 12,
        "state_changes": {"pointers": {"l": 0, "r": 3}},
        "highlights": [{"indices": [3], "color": "green"}]
      }
    ]
  }
}
```
**Viz types**: `array`, `matrix`, `tree`, `graph`, `stack`, `heap`, `linked_list`

**Use for**: Visual algorithm animations. Great for two-pointer, sliding window, tree traversals.

---

### `step` - Progressive Learning Unit
```json
{
  "type": "step",
  "order": 1,
  "content": {
    "title": "Step 1: Understand the Problem",
    "blocks": [
      {"type": "prose", "order": 1, "content": {"text": "..."}},
      {"type": "insight", "order": 2, "content": {"title": "...", "text": "..."}}
    ]
  }
}
```
**Use for**: Breaking explanation into collapsible sections for step-by-step learning mode.

---

## Quality Standards

### Code Requirements
- Must be correct and runnable Python
- Include type hints
- Add brief comments for non-obvious logic
- Handle edge cases

### Explanation Requirements
- **Insight first** - Lead with the "aha!" moment
- **Conversational tone** - Not academic, not robotic
- **Memorable analogies** - Help concepts stick
- **Interview-ready** - What would you actually say?

### Block Order (Recommended)
1. `problem_statement` - Full problem with examples and constraints (FIRST!)
2. `prose` - Problem understanding and approach
3. `insight` - Key realization
4. `pattern` - Algorithm pattern name
5. `comparison` - Compare different approaches with code
6. `code` - The main solution (should match the `implemented: true` approach)
7. `complexity` - Time/space analysis
8. `interview_tip` - How to verbalize
9. `example` - Concrete walkthrough

---

## API Reference

### Create a Problem
```bash
POST http://localhost:8080/api/problems
Content-Type: application/json

{
  "title": "Course Schedule",
  "source": "leetcode",
  "source_number": "207",
  "source_url": "https://leetcode.com/problems/course-schedule/",
  "difficulty": "medium",
  "raw_text": "There are a total of numCourses courses...",
  "tags": ["Graph", "DFS", "Topological Sort"]
}
```

**Response**: Returns the created problem with generated ID (e.g., `leetcode-207-course-schedule`)

### Create an Explanation
```bash
POST http://localhost:8080/api/explanations
Content-Type: application/json

{
  "problem_id": "leetcode-207-course-schedule",
  "blocks": [
    {"type": "prose", "order": 1, "content": {"text": "..."}},
    {"type": "insight", "order": 2, "content": {"title": "...", "text": "..."}},
    ...
  ],
  "step_mode": false
}
```

---

## Complete Example

See `examples/course-schedule.json` for a full explanation of LeetCode #207.

---

## Agent Checklist (⚠️ MANDATORY)

Before submitting your explanation, verify ALL of these:

### Schema Consistency
- [ ] `problem.id` follows format: `leetcode-{number}-{slug}` (e.g., `leetcode-207-course-schedule`)
- [ ] `problem.source_number` field exists and matches the problem number
- [ ] All blocks have sequential `order` values starting from 1

### Comparison Block (CRITICAL)
- [ ] **EVERY approach has `code` field** with COMPLETE, RUNNABLE Python
- [ ] Exactly ONE approach has `implemented: true`
- [ ] At least ONE approach has `is_optimal: true`
- [ ] 2-4 approaches included (brute force → optimal progression)
- [ ] No `...` or truncated code snippets

### Code Block
- [ ] Main code matches the `implemented: true` approach from comparison
- [ ] Highlights point to the CORE INSIGHT lines (or omitted if none)
- [ ] Code is complete, runnable Python with type hints
- [ ] Comments explain non-obvious logic

### Content Quality
- [ ] Insight explains *why* this approach works (the "aha!")
- [ ] Interview tip sounds natural spoken aloud
- [ ] Example trace shows step-by-step execution
- [ ] Complexity analysis is accurate with explanation

### Final Validation
- [ ] JSON is valid (no trailing commas, proper escaping)
- [ ] All required fields present for each block type
- [ ] Block order follows recommended sequence

---

## Visual Verification (For UI Changes)

If you're making UI changes, use the capture script:

```bash
SESSION_ID=<your-agent-id> ./capture.sh /problem/leetcode-207 my-screenshot
# Then read: web/screenshots/<your-agent-id>/my-screenshot.png
```
