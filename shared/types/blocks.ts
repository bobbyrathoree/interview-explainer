// Shared block type definitions
// These types are the "canvas" that AI agents use to paint explanations

export type BlockType =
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
  content: BlockContent
  order: number
}

export type BlockContent =
  | ProseContent
  | CodeContent
  | InsightContent
  | ComplexityContent
  | ExampleContent
  | PatternContent
  | InterviewTipContent
  | ComparisonContent
  | VisualizationContent
  | StepContent

// Individual block content types

export interface ProseContent {
  type: 'prose'
  text: string
}

export interface CodeContent {
  type: 'code'
  language: 'python' // Always Python for interview prep
  code: string
  highlights?: LineRange[]
}

export interface LineRange {
  start: number
  end: number
}

export interface InsightContent {
  type: 'insight'
  title: string
  content: string
}

export interface ComplexityContent {
  type: 'complexity'
  time: string  // e.g., "O(n log n)"
  space: string // e.g., "O(n)"
  explanation: string
}

export interface ExampleContent {
  type: 'example'
  input: string
  output: string
  trace?: TraceStep[]
}

export interface TraceStep {
  description: string
  state: unknown
}

export interface PatternContent {
  type: 'pattern'
  name: string // e.g., "Two Pointer", "Sliding Window"
  description: string
}

export interface InterviewTipContent {
  type: 'interview_tip'
  content: string // What to say out loud in interview
}

export interface ComparisonContent {
  type: 'comparison'
  approaches: Approach[]
}

export interface Approach {
  name: string
  time: string
  space: string
  pros?: string
  cons?: string
  is_optimal: boolean
}

export interface VisualizationContent {
  type: 'visualization'
  viz_type: VizType
  initial_state: VisualizationState
  steps: VisualizationStep[]
}

export type VizType =
  | 'array'
  | 'matrix'
  | 'tree'
  | 'graph'
  | 'stack'
  | 'heap'
  | 'linked_list'

export interface VisualizationState {
  // Type-specific state
  [key: string]: unknown
}

export interface VisualizationStep {
  description: string
  code_line?: number
  state_changes: unknown
  highlights?: Highlight[]
}

export interface Highlight {
  indices?: number[]
  nodes?: string[]
  color: string
}

export interface StepContent {
  type: 'step'
  title: string
  blocks: ExplanationBlock[]
}
