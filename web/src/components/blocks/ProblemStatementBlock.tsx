'use client'

interface ProblemStatementBlockProps {
  description: string
  examples: {
    input: string
    output: string
    explanation?: string
  }[]
  constraints: string[]
}

export function ProblemStatementBlock({
  description,
  examples,
  constraints,
}: ProblemStatementBlockProps) {
  return (
    <div className="relative overflow-hidden rounded-lg border-2 border-accent-insight/40 bg-gradient-to-br from-accent-insight/10 to-accent-insight/5 p-6">
      {/* Decorative glow */}
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-accent-insight/20 rounded-full blur-3xl" />

      <div className="relative">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">🎯</span>
          <h3 className="text-xl font-bold text-accent-insight">
            Problem Statement
          </h3>
        </div>

        {/* Description */}
        <div className="mb-6">
          <p className="text-text-primary leading-relaxed whitespace-pre-wrap">
            {description}
          </p>
        </div>

        {/* Examples */}
        {examples.length > 0 && (
          <div className="mb-6 space-y-4">
            <h4 className="text-sm font-semibold text-text-muted uppercase tracking-wide">
              Examples
            </h4>
            {examples.map((example, i) => (
              <div
                key={i}
                className="bg-bg-secondary rounded-lg p-4 border border-bg-tertiary"
              >
                <div className="space-y-2">
                  <div>
                    <span className="text-xs font-medium text-text-muted uppercase">
                      Input:
                    </span>
                    <pre className="mt-1 text-sm text-text-primary font-mono bg-bg-tertiary rounded px-3 py-2 overflow-x-auto">
                      {example.input}
                    </pre>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-text-muted uppercase">
                      Output:
                    </span>
                    <pre className="mt-1 text-sm text-text-primary font-mono bg-bg-tertiary rounded px-3 py-2 overflow-x-auto">
                      {example.output}
                    </pre>
                  </div>
                  {example.explanation && (
                    <div>
                      <span className="text-xs font-medium text-text-muted uppercase">
                        Explanation:
                      </span>
                      <p className="mt-1 text-sm text-text-secondary leading-relaxed">
                        {example.explanation}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Constraints */}
        {constraints.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-text-muted uppercase tracking-wide mb-2">
              Constraints
            </h4>
            <ul className="space-y-1.5">
              {constraints.map((constraint, i) => (
                <li
                  key={i}
                  className="text-sm text-text-secondary flex items-start"
                >
                  <span className="text-accent-insight mr-2 mt-0.5">•</span>
                  <span className="font-mono">{constraint}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
