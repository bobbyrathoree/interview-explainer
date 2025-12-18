'use client'

import { useState, useMemo } from 'react'
import { Highlight, themes } from 'prism-react-renderer'
import { cn } from '@/lib/utils'

interface Approach {
  name: string
  time: string
  space: string
  pros?: string
  cons?: string
  code?: string
  implemented?: boolean
  is_optimal: boolean
}

interface ComparisonBlockProps {
  approaches: Approach[]
}

export function ComparisonBlock({ approaches }: ComparisonBlockProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null)

  // Sort approaches: implemented first, then optimal, then others
  const sortedApproaches = useMemo(() => {
    return [...approaches].sort((a, b) => {
      // Implemented comes first
      if (a.implemented && !b.implemented) return -1
      if (!a.implemented && b.implemented) return 1
      // Then optimal
      if (a.is_optimal && !b.is_optimal) return -1
      if (!a.is_optimal && b.is_optimal) return 1
      return 0
    })
  }, [approaches])

  const toggleExpanded = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index)
  }

  return (
    <div className="space-y-3">
      {sortedApproaches.map((approach, i) => (
        <div
          key={i}
          className={cn(
            'rounded-lg border transition-all',
            approach.is_optimal
              ? 'border-accent-code/30 bg-accent-code/5'
              : 'border-bg-tertiary bg-bg-secondary',
            approach.implemented && 'ring-2 ring-accent-insight/50'
          )}
        >
          {/* Header row */}
          <div className="p-4">
            <div className="flex items-start justify-between gap-4">
              {/* Name and badges */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className={cn(
                      'font-semibold text-base',
                      approach.is_optimal
                        ? 'text-accent-code'
                        : 'text-text-primary'
                    )}
                  >
                    {approach.name}
                  </span>
                  {approach.implemented && (
                    <span className="text-xs font-bold text-accent-insight bg-accent-insight/20 px-2 py-1 rounded-md border border-accent-insight/30">
                      IMPLEMENTED
                    </span>
                  )}
                  {approach.is_optimal && (
                    <span className="text-xs text-accent-code bg-accent-code/20 px-1.5 py-0.5 rounded">
                      Optimal
                    </span>
                  )}
                </div>

                {/* Complexity */}
                <div className="flex items-center gap-4 text-sm mb-2">
                  <div>
                    <span className="text-text-muted">Time: </span>
                    <span className="font-mono text-text-secondary">
                      {approach.time}
                    </span>
                  </div>
                  <div>
                    <span className="text-text-muted">Space: </span>
                    <span className="font-mono text-text-secondary">
                      {approach.space}
                    </span>
                  </div>
                </div>

                {/* Pros/Cons */}
                {(approach.pros || approach.cons) && (
                  <div className="text-sm space-y-1">
                    {approach.pros && (
                      <div className="text-accent-code">+ {approach.pros}</div>
                    )}
                    {approach.cons && (
                      <div className="text-accent-error">- {approach.cons}</div>
                    )}
                  </div>
                )}
              </div>

              {/* Expand button */}
              {approach.code && (
                <button
                  onClick={() => toggleExpanded(i)}
                  className="flex-shrink-0 text-xs text-text-muted hover:text-text-primary transition-colors px-3 py-1.5 rounded bg-bg-tertiary hover:bg-bg-primary"
                >
                  {expandedIndex === i ? 'Hide Code' : 'Show Code'}
                </button>
              )}
            </div>
          </div>

          {/* Expandable code section with syntax highlighting */}
          {approach.code && expandedIndex === i && (
            <div className="border-t border-bg-tertiary">
              <Highlight
                theme={themes.nightOwl}
                code={approach.code.trim()}
                language="python"
              >
                {({ className, style, tokens, getLineProps, getTokenProps }) => (
                  <pre
                    className={cn(className, "p-4 overflow-x-auto text-sm !bg-[#011627]")}
                    style={{ ...style, background: '#011627', margin: 0 }}
                  >
                    {tokens.map((line, lineIndex) => {
                      const lineProps = getLineProps({ line, key: lineIndex })
                      return (
                        <div
                          key={lineIndex}
                          {...lineProps}
                          className={cn(lineProps.className, 'flex')}
                        >
                          <span className="text-[#637777] w-10 flex-shrink-0 select-none text-right pr-4 font-mono">
                            {lineIndex + 1}
                          </span>
                          <span className="flex-1">
                            {line.map((token, tokenIndex) => {
                              const { style: tokenStyle, ...rest } = getTokenProps({ token, key: tokenIndex })
                              return (
                                <span
                                  key={tokenIndex}
                                  {...rest}
                                  style={tokenStyle}
                                />
                              )
                            })}
                          </span>
                        </div>
                      )
                    })}
                  </pre>
                )}
              </Highlight>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
