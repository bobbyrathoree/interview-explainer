'use client'

import { ExplanationBlock } from '@/lib/types'
import { ProseBlock } from './ProseBlock'
import { CodeBlock } from './CodeBlock'
import { InsightBlock } from './InsightBlock'
import { ComplexityBlock } from './ComplexityBlock'
import { PatternBlock } from './PatternBlock'
import { InterviewTipBlock } from './InterviewTipBlock'
import { ComparisonBlock } from './ComparisonBlock'
import { VisualizationBlock } from './VisualizationBlock'
import { ExampleBlock } from './ExampleBlock'
import { StepBlock } from './StepBlock'
import { ProblemStatementBlock } from './ProblemStatementBlock'

interface BlockRendererProps {
  block: ExplanationBlock
  onAnnotate?: (blockIndex: number) => void
}

export function BlockRenderer({ block, onAnnotate }: BlockRendererProps) {
  const content = block.content as Record<string, unknown>

  switch (block.type) {
    case 'problem_statement':
      return (
        <ProblemStatementBlock
          description={content.description as string}
          examples={content.examples as {
            input: string
            output: string
            explanation?: string
          }[]}
          constraints={content.constraints as string[]}
        />
      )

    case 'prose':
      return <ProseBlock text={content.text as string} />

    case 'code':
      return (
        <CodeBlock
          language={content.language as string}
          code={content.code as string}
          highlights={content.highlights as { start: number; end: number }[] | undefined}
        />
      )

    case 'insight':
      return (
        <InsightBlock
          title={content.title as string}
          content={content.content as string}
        />
      )

    case 'complexity':
      return (
        <ComplexityBlock
          time={content.time as string}
          space={content.space as string}
          explanation={content.explanation as string}
        />
      )

    case 'pattern':
      return (
        <PatternBlock
          name={content.name as string}
          description={content.description as string}
        />
      )

    case 'interview_tip':
      return <InterviewTipBlock content={content.content as string} />

    case 'comparison':
      return (
        <ComparisonBlock
          approaches={content.approaches as {
            name: string
            time: string
            space: string
            pros?: string
            cons?: string
            code?: string
            implemented?: boolean
            is_optimal: boolean
          }[]}
        />
      )

    case 'visualization':
      return (
        <VisualizationBlock
          viz_type={content.viz_type as 'array' | 'matrix' | 'tree' | 'graph' | 'stack' | 'heap' | 'linked_list'}
          initial_state={content.initial_state as { values: (number | string)[]; pointers?: Record<string, number> }}
          steps={content.steps as {
            description: string
            code_line?: number
            state_changes: { values?: (number | string)[]; pointers?: Record<string, number> }
            highlights?: { indices?: number[]; nodes?: string[]; color: string }[]
          }[]}
        />
      )

    case 'example':
      return (
        <ExampleBlock
          input={content.input as string}
          output={content.output as string}
          trace={content.trace as { description: string; state: unknown }[] | undefined}
        />
      )

    case 'step':
      return (
        <StepBlock
          title={content.title as string}
          blocks={content.blocks as ExplanationBlock[]}
        />
      )

    default:
      return (
        <div className="card bg-accent-error/10 text-accent-error text-sm">
          Unknown block type: {block.type}
        </div>
      )
  }
}
