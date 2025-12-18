# Interview Explainer - Developer Guide

## Project Overview

Interview Explainer is a learning platform where AI agents create memorable explanations of hard coding problems (LeetCode, Project Euler, competitive programming). The goal is understanding that sticks, optimized for interview prep.

**Key Concept**: This project provides a "canvas" - a set of UI primitives (block types) that AI agents compose to create rich explanations. See `CANVAS.md` for the full block schema.

## Tech Stack

| Component | Technology |
|-----------|------------|
| Backend | Go 1.22+ with Chi router |
| Frontend | Next.js 14, React 18, TypeScript |
| Database | SQLite (local-first) |

## Project Structure

```
interview-explainer/
├── backend/                    # Go backend
│   ├── cmd/server/main.go     # Entry point
│   └── internal/              # API, domain, storage
├── web/                        # Next.js frontend
│   └── src/components/blocks/ # Block renderers (the "canvas")
├── schema/                     # JSON Schema for validation
├── examples/                   # Example explanation JSON files
├── validate.sh                # Schema validation script
├── dev.sh                     # Development server script
├── CLAUDE.md                  # This file
└── CANVAS.md                  # Agent instructions for creating explanations
```

## Development Commands

```bash
./dev.sh                    # Start backend (:8080) + frontend (:3000)
./validate.sh file.json     # Validate explanation JSON
```

## Workflow: Creating Explanations

1. **User posts a screenshot** of a problem in Claude Code
2. **Claude (or a task agent)** reads `CANVAS.md` and creates explanation JSON
3. **Validate** with `./validate.sh`
4. **Save** to database via API

See `examples/course-schedule.json` for a complete example.

## Schema Validation (MANDATORY)

**Before saving ANY explanation, validate it:**

```bash
./validate.sh examples/new-problem.json
```

The schema enforces:
- Required problem fields: `id`, `title`, `source`, `source_number`, `difficulty`, `raw_text`, `tags`
- Every comparison approach has: `name`, `time`, `space`, `code`, `is_optimal`
- Exactly ONE approach has `implemented: true`

### Save to Database

After validation passes:
```bash
jq '.problem' examples/file.json | curl -X POST http://localhost:8080/api/problems -H "Content-Type: application/json" -d @-

problem_id=$(jq -r '.problem.id' examples/file.json)
jq --arg pid "$problem_id" '{problem_id: $pid, blocks: .explanation.blocks}' examples/file.json | curl -X POST http://localhost:8080/api/explanations -H "Content-Type: application/json" -d @-
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/problems` | List problems (`?source=`, `?difficulty=`) |
| POST | `/api/problems` | Create problem |
| GET/PUT/DELETE | `/api/problems/:id` | Get/update/delete problem |
| GET | `/api/explanations` | List explanations (`?problem_id=`) |
| POST | `/api/explanations` | Create explanation |
| GET/PUT/DELETE | `/api/explanations/:id` | Get/update/delete explanation |
