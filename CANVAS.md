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

### `comparison` - Compare Approaches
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
        "is_optimal": true
      },
      {
        "name": "DFS with 3 colors",
        "time": "O(V + E)",
        "space": "O(V + E)",
        "pros": "Elegant recursion",
        "cons": "Stack overflow on deep graphs",
        "is_optimal": true
      }
    ]
  }
}
```
**Use for**: Showing why the chosen approach is best, or when multiple approaches are valid.

---

### `code` - Python Solution
```json
{
  "type": "code",
  "order": 5,
  "content": {
    "language": "python",
    "code": "def canFinish(numCourses: int, prerequisites: list[list[int]]) -> bool:\n    # Build adjacency list\n    graph = [[] for _ in range(numCourses)]\n    for course, prereq in prerequisites:\n        graph[prereq].append(course)\n    \n    state = [0] * numCourses  # 0=unvisited, 1=visiting, 2=visited\n    \n    def has_cycle(node: int) -> bool:\n        if state[node] == 1:  # Cycle found!\n            return True\n        if state[node] == 2:\n            return False\n        state[node] = 1\n        for neighbor in graph[node]:\n            if has_cycle(neighbor):\n                return True\n        state[node] = 2\n        return False\n    \n    return not any(has_cycle(i) for i in range(numCourses))",
    "highlights": [
      {"start": 10, "end": 13}
    ]
  }
}
```
**Use for**: The actual solution code. Always Python. Add comments. Use `highlights` to emphasize key lines.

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
1. `prose` - Problem understanding
2. `insight` - Key realization
3. `pattern` - Algorithm pattern name
4. `comparison` - Why this approach
5. `code` - The solution
6. `complexity` - Time/space analysis
7. `interview_tip` - How to verbalize
8. `example` - Concrete walkthrough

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

## Agent Checklist

Before submitting your explanation:

- [ ] Does the insight truly explain *why* this approach works?
- [ ] Is the code correct and well-commented?
- [ ] Is the complexity analysis accurate?
- [ ] Would the interview tip sound natural spoken aloud?
- [ ] Does the example trace through clearly?
- [ ] Are all block types valid and properly formatted?

---

## Visual Verification (For UI Changes)

If you're making UI changes, use the capture script:

```bash
SESSION_ID=<your-agent-id> ./capture.sh /problem/leetcode-207 my-screenshot
# Then read: web/screenshots/<your-agent-id>/my-screenshot.png
```
