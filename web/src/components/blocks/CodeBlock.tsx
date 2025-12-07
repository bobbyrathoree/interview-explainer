'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

interface CodeBlockProps {
  language: string
  code: string
  highlights?: { start: number; end: number }[]
}

export function CodeBlock({ language, code, highlights }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)
  const lines = code.split('\n')

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const isLineHighlighted = (lineNumber: number) => {
    if (!highlights) return false
    return highlights.some(h => lineNumber >= h.start && lineNumber <= h.end)
  }

  return (
    <div className="relative group">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-bg-tertiary rounded-t-lg border-b border-bg-primary">
        <span className="text-xs font-medium text-text-muted uppercase">
          {language}
        </span>
        <button
          onClick={handleCopy}
          className="text-xs text-text-muted hover:text-text-primary transition-colors"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      {/* Code */}
      <pre className="bg-bg-secondary rounded-b-lg p-4 overflow-x-auto text-sm">
        <code className="font-mono">
          {lines.map((line, i) => (
            <div
              key={i}
              className={cn(
                'flex',
                isLineHighlighted(i + 1) && 'bg-accent-insight/10 -mx-4 px-4'
              )}
            >
              <span className="text-text-muted w-8 flex-shrink-0 select-none text-right pr-4">
                {i + 1}
              </span>
              <span className="text-text-primary">{line || ' '}</span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  )
}
