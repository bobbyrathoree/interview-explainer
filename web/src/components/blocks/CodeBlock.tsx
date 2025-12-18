'use client'

import { useState } from 'react'
import { Highlight, themes } from 'prism-react-renderer'
import { cn } from '@/lib/utils'
import { Copy, Check } from 'lucide-react'

interface CodeBlockProps {
  language: string
  code: string
  highlights?: { start: number; end: number }[]
}

export function CodeBlock({ language, code, highlights }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const isLineHighlighted = (lineNumber: number) => {
    if (!highlights) return false
    return highlights.some(h => lineNumber >= h.start && lineNumber <= h.end)
  }

  // Map common language names to prism language keys
  const getPrismLanguage = (lang: string) => {
    const langMap: Record<string, string> = {
      'python': 'python',
      'py': 'python',
      'javascript': 'javascript',
      'js': 'javascript',
      'typescript': 'typescript',
      'ts': 'typescript',
      'java': 'java',
      'cpp': 'cpp',
      'c++': 'cpp',
      'c': 'c',
      'go': 'go',
      'rust': 'rust',
      'sql': 'sql',
      'bash': 'bash',
      'shell': 'bash',
    }
    return langMap[lang.toLowerCase()] || 'python'
  }

  return (
    <div className="relative group rounded-lg overflow-hidden border border-bg-tertiary">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#1e1e2e] border-b border-bg-tertiary">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <span className="text-xs font-medium text-text-muted uppercase ml-2">
            {language}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-xs text-text-muted hover:text-text-primary transition-colors px-2 py-1 rounded hover:bg-bg-tertiary"
        >
          {copied ? (
            <>
              <Check size={14} className="text-accent-code" />
              <span className="text-accent-code">Copied!</span>
            </>
          ) : (
            <>
              <Copy size={14} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code with syntax highlighting */}
      <Highlight
        theme={themes.nightOwl}
        code={code.trim()}
        language={getPrismLanguage(language)}
      >
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre
            className={cn(className, "p-4 overflow-x-auto text-sm !bg-[#011627]")}
            style={{ ...style, background: '#011627', margin: 0 }}
          >
            {tokens.map((line, i) => {
              const lineProps = getLineProps({ line, key: i })
              const isHighlighted = isLineHighlighted(i + 1)

              return (
                <div
                  key={i}
                  {...lineProps}
                  className={cn(
                    lineProps.className,
                    'flex',
                    isHighlighted && 'bg-accent-insight/20 -mx-4 px-4 border-l-2 border-accent-insight'
                  )}
                >
                  <span className="text-[#637777] w-10 flex-shrink-0 select-none text-right pr-4 font-mono">
                    {i + 1}
                  </span>
                  <span className="flex-1">
                    {line.map((token, key) => {
                      const { className: tokenClassName, style: tokenStyle, ...rest } = getTokenProps({ token, key })
                      return (
                        <span
                          key={key}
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
  )
}
