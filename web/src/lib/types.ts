// Shared types matching the backend domain models

export type Source = 'leetcode' | 'project_euler' | 'hackerrank' | 'codeforces' | 'other'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type AnnotationType = 'note' | 'question' | 'highlight'

export interface Problem {
  id: string
  title: string
  source: Source
  source_url?: string
  difficulty: Difficulty
  raw_text?: string
  screenshot_url?: string
  tags: string[]
  created_at: string
  updated_at: string
}

export interface Explanation {
  id: string
  problem_id: string
  version: number
  blocks: ExplanationBlock[]
  rating?: number
  step_mode: boolean
  created_at: string
  updated_at: string
}

export type BlockType =
  | 'problem_statement'
  | 'prose'
  | 'code'
  | 'insight'
  | 'complexity'
  | 'example'
  | 'pattern'
  | 'interview_tip'
  | 'comparison'
  | 'visualization'
  | 'step'

export interface ExplanationBlock {
  type: BlockType
  content: unknown
  order: number
}

// Block content types
export interface ProseContent {
  text: string
}

export interface CodeContent {
  language: string
  code: string
  highlights?: { start: number; end: number }[]
}

export interface InsightContent {
  title: string
  content: string
}

export interface ComplexityContent {
  time: string
  space: string
  explanation: string
}

export interface ExampleContent {
  input: string
  output: string
  trace?: { description: string; state: unknown }[]
}

export interface PatternContent {
  name: string
  description: string
}

export interface InterviewTipContent {
  content: string
}

export interface ComparisonContent {
  approaches: {
    name: string
    time: string
    space: string
    pros?: string
    cons?: string
    code?: string
    implemented?: boolean
    is_optimal: boolean
  }[]
}

export interface ProblemStatementContent {
  description: string
  examples: {
    input: string
    output: string
    explanation?: string
  }[]
  constraints: string[]
}

export interface VisualizationContent {
  viz_type: 'array' | 'matrix' | 'tree' | 'graph' | 'stack' | 'heap' | 'linked_list'
  initial_state: unknown
  steps: {
    description: string
    code_line?: number
    state_changes: unknown
    highlights?: { indices?: number[]; nodes?: string[]; color: string }[]
  }[]
}

export interface StepContent {
  title: string
  blocks: ExplanationBlock[]
}

export interface Annotation {
  id: string
  explanation_id: string
  block_index: number
  type: AnnotationType
  content: string
  resolved: boolean
  created_at: string
  updated_at: string
}

export interface ReviewSchedule {
  problem_id: string
  ease_factor: number
  interval_days: number
  next_review: string
  review_count: number
  last_rating: number
  updated_at: string
}

export interface ReviewQueueItem {
  problem: Problem
  review_schedule?: ReviewSchedule
  days_overdue: number
  status: 'overdue' | 'due_today' | 'upcoming' | 'new'
}

export interface Collection {
  id: string
  name: string
  description?: string
  color: string
  icon: string
  position: number
  problem_count?: number
  created_at: string
  updated_at: string
}
