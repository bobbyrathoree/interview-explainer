# Interview Explainer - Developer Guide

## Project Overview

Interview Explainer is a learning platform where AI agents create memorable explanations of hard coding problems (LeetCode, Project Euler, competitive programming). The goal is understanding that sticks, optimized for interview prep.

**Key Concept**: This project provides a "canvas" - a set of UI primitives (block types) that AI agents compose to create rich explanations.

## Tech Stack

| Component | Technology |
|-----------|------------|
| Backend | Go 1.22+ with Chi router |
| Frontend | Next.js 14, React 18, TypeScript |
| Styling | TailwindCSS with custom calming theme |
| Database | SQLite (local-first) |
| AI | Claude API (Anthropic) |

## Project Structure

```
interview-explainer/
├── backend/                    # Go backend
│   ├── cmd/server/main.go     # Entry point
│   ├── internal/
│   │   ├── api/               # HTTP handlers
│   │   ├── domain/            # Domain models
│   │   ├── storage/           # Database layer
│   │   └── ai/                # Claude API integration (TODO)
│   └── go.mod
│
├── web/                        # Next.js frontend
│   ├── src/
│   │   ├── app/               # App router pages
│   │   ├── components/
│   │   │   ├── blocks/        # Block renderers (the "canvas")
│   │   │   ├── viz/           # Visualization components
│   │   │   └── ui/            # Shared UI components
│   │   ├── lib/               # Utilities and types
│   │   └── styles/            # Global CSS
│   └── package.json
│
├── schema/                     # JSON Schema for validation
│   └── explanation.schema.json # Schema for problem explanations
│
├── examples/                   # Example explanation JSON files
│
├── validate.sh                # Schema validation script
├── dev.sh                     # Development server script
├── CLAUDE.md                  # This file (developer guide)
└── CANVAS.md                  # Agent instructions for creating explanations
```

## Development Commands

```bash
# START EVERYTHING WITH ONE COMMAND:
./dev.sh

# This starts both backend (:8080) and frontend (:3000)
# Press Ctrl+C to stop everything cleanly

# Alternative: run separately
cd backend && go run ./cmd/server
cd web && npm run dev

# Build for production
make build
```

## Workflow: Creating Explanations

**This project does NOT use an external AI API.** Instead, explanations are created by:

1. **User posts a screenshot** of a problem directly in a Claude Code CLI session
2. **Claude (or a task agent)** analyzes the image and creates an explanation
3. **The explanation** is saved as JSON using the block schema below
4. **The frontend** renders it beautifully

### Example Session
```
User: [posts screenshot of LeetCode problem]
Claude: I see this is "Course Schedule" - a cycle detection problem.
        Let me create an explanation...
        [Creates JSON with prose, insight, code, complexity blocks]
        [Validates against schema]
        [Saves to database]
```

See `examples/course-schedule.json` for a complete example.

## Schema Validation (MANDATORY)

**Before saving ANY explanation to the database, you MUST validate it against the JSON Schema.**

### Validation Command

```bash
./validate.sh examples/new-problem.json
```

### What It Validates

The schema (`schema/explanation.schema.json`) enforces:

**Problem fields:**
- Required: `id`, `title`, `source`, `source_number`, `difficulty`, `raw_text`, `tags`
- `id` format: `source-number-slug` (e.g., `leetcode-207-course-schedule`)
- `source` must be: `leetcode`, `project_euler`, `hackerrank`, `codeforces`, or `other`
- `difficulty` must be: `easy`, `medium`, or `hard`

**Block requirements:**
- Every block needs `type`, `order`, and `content`
- Block-specific content fields are validated (e.g., `code` block needs `language` and `code`)

**Comparison block (CRITICAL):**
- Every approach MUST have: `name`, `time`, `space`, `code`, `is_optimal`
- `code` must be at least 20 characters (no empty strings or snippets)
- Exactly ONE approach must have `implemented: true`
- At least ONE approach must have `is_optimal: true`

### Workflow

1. Create the JSON file in `examples/`
2. Run `./validate.sh examples/your-file.json`
3. Fix any errors reported
4. Only then POST to the API:
   ```bash
   jq '.problem' examples/your-file.json | curl -X POST http://localhost:8080/api/problems -H "Content-Type: application/json" -d @-

   problem_id=$(jq -r '.problem.id' examples/your-file.json)
   jq --arg pid "$problem_id" '{problem_id: $pid, blocks: .explanation.blocks}' examples/your-file.json | curl -X POST http://localhost:8080/api/explanations -H "Content-Type: application/json" -d @-
   ```

### If Validation Fails

Do NOT save to the database. Fix the JSON first:
- Missing fields → Add them
- Wrong format → Correct it
- Empty code → Write complete, runnable Python code
- Missing `implemented: true` → Mark exactly one approach

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/problems` | List all problems (supports `?source=`, `?difficulty=`, `?search=`) |
| POST | `/api/problems` | Create a new problem |
| GET | `/api/problems/:id` | Get a problem by ID |
| PUT | `/api/problems/:id` | Update a problem |
| DELETE | `/api/problems/:id` | Delete a problem |
| GET | `/api/explanations` | List explanations (supports `?problem_id=`) |
| POST | `/api/explanations` | Create a new explanation |
| GET | `/api/explanations/:id` | Get explanation with annotations |
| PUT | `/api/explanations/:id` | Update explanation (including rating) |
| DELETE | `/api/explanations/:id` | Delete an explanation |
| POST | `/api/annotations` | Create an annotation |
| PUT | `/api/annotations/:id` | Update an annotation |
| DELETE | `/api/annotations/:id` | Delete an annotation |
| GET | `/api/review-queue` | Get problems due for review |
| POST | `/api/generate` | Generate explanation (TODO) |

## The Canvas: Block Types

Explanations are composed of blocks. Each block has a `type` and `content`:

### Block Types Reference

| Type | Purpose | Content Schema |
|------|---------|---------------|
| `prose` | Narrative text | `{ text: string }` |
| `code` | Python solution | `{ language: string, code: string, highlights?: [{start, end}] }` |
| `insight` | Key "aha moment" | `{ title: string, content: string }` |
| `complexity` | Time/space analysis | `{ time: string, space: string, explanation: string }` |
| `example` | Input/output trace | `{ input: string, output: string, trace?: [{description, state}] }` |
| `pattern` | Algorithm pattern | `{ name: string, description: string }` |
| `interview_tip` | What to say | `{ content: string }` |
| `comparison` | Compare approaches | `{ approaches: [{name, time, space, pros?, cons?, is_optimal}] }` |
| `visualization` | Step-through animation | `{ viz_type, initial_state, steps: [...] }` |
| `step` | Progressive learning | `{ title: string, blocks: ExplanationBlock[] }` |

### Adding a New Block Type

1. **Add Go type** in `backend/internal/domain/models.go`:
   ```go
   type NewBlockContent struct {
       // fields
   }
   ```

2. **Add TypeScript type** in `web/src/lib/types.ts`:
   ```typescript
   export interface NewBlockContent {
       // fields
   }
   ```

3. **Create React component** in `web/src/components/blocks/NewBlock.tsx`

4. **Register in BlockRenderer** in `web/src/components/blocks/BlockRenderer.tsx`:
   ```typescript
   case 'new_block':
       return <NewBlock {...content} />
   ```

## Database Schema

### Problems Table
- `id` (TEXT PRIMARY KEY)
- `title`, `source`, `source_url`, `difficulty`
- `raw_text`, `screenshot_url`
- `tags` (JSON array)
- `created_at`, `updated_at`

### Explanations Table
- `id`, `problem_id` (FK)
- `version` (auto-increment per problem)
- `blocks` (JSON array of ExplanationBlock)
- `rating` (1-5, nullable)
- `step_mode` (boolean)
- `created_at`, `updated_at`

### Annotations Table
- `id`, `explanation_id` (FK)
- `block_index`, `type` (note/question/highlight)
- `content`, `resolved` (boolean)
- `created_at`, `updated_at`

### Review Schedules Table (SM-2 Algorithm)
- `problem_id` (PK, FK)
- `ease_factor`, `interval_days`, `next_review`
- `review_count`, `last_rating`
- `updated_at`

## UI Theme

The UI uses a calming dark theme designed for focus and memory retention:

```css
/* Base colors */
--bg-primary: #0d1117;      /* Deep navy background */
--bg-secondary: #161b22;    /* Cards */
--bg-tertiary: #21262d;     /* Hover states */

/* Text */
--text-primary: #e6edf3;    /* Main text */
--text-secondary: #8b949e;  /* Secondary text */
--text-muted: #6e7681;      /* Muted text */

/* Accents */
--accent-insight: #58a6ff;  /* Insights, links */
--accent-code: #7ee787;     /* Code, success */
--accent-warning: #d29922;  /* Interview tips, warnings */
--accent-pattern: #a371f7;  /* Patterns */
--accent-error: #f85149;    /* Errors, hard difficulty */
```

## Code Standards

### Go
- Use standard library formatting (`gofmt`)
- Error handling: return errors, don't panic
- Use meaningful variable names
- Add comments for exported functions

### TypeScript/React
- Strict TypeScript mode
- Functional components with hooks
- Use `cn()` utility for conditional classes
- Client components marked with `'use client'`

## Agent Visual Verification (MANDATORY)

**Before marking any UI task as done, agents MUST visually verify their work.**

### How It Works

1. Use a unique SESSION_ID (your agent ID or task name)
2. Capture screenshots to your isolated directory
3. View the screenshots with the Read tool
4. Iterate until it looks correct

### Capture Command

```bash
SESSION_ID=<your-unique-id> ./capture.sh <url> <screenshot-name>
```

### Example Agent Workflow

```bash
# 1. Make your code changes
# 2. Capture the result (use your agent/task ID as SESSION_ID)
SESSION_ID=task-abc123 ./capture.sh /problem/leetcode-207 after-changes

# 3. View the screenshot (Read tool can see images)
# Path: web/screenshots/task-abc123/after-changes.png

# 4. If it doesn't look right, fix and re-capture
# 5. Repeat until satisfied
```

### Directory Structure

Each agent's screenshots are isolated:
```
web/screenshots/
├── task-abc123/          ← Agent 1's screenshots
│   ├── initial.png
│   └── after-fix.png
├── task-def456/          ← Agent 2's screenshots
│   └── my-component.png
└── task-xyz789/          ← Agent 3's screenshots
    └── visualization.png
```

Agents only see their own screenshots - no conflicts with parallel work.

---

## Future Work (TODO)

1. **AI Integration** (`backend/internal/ai/`)
   - Claude API client
   - Screenshot OCR via Claude Vision
   - Prompt builder with block schema
   - Streaming response handling

2. **Visualizations** (`web/src/components/viz/`)
   - Array/pointer animations
   - Tree/graph visualizations
   - Step-through player

3. **Step-by-Step Mode**
   - Progressive disclosure UI
   - Navigation between steps

4. **Cloud Sync**
   - Optional cloud backup
   - Export/import functionality

## Related Files

- `/Users/bobbyrathore/.claude/plans/delightful-hugging-allen.md` - Full design plan
- `web/src/lib/types.ts` - All TypeScript types
- `backend/internal/domain/models.go` - All Go domain models
