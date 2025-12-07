'use client'

interface ComplexityBlockProps {
  time: string
  space: string
  explanation: string
}

export function ComplexityBlock({ time, space, explanation }: ComplexityBlockProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 p-4 bg-bg-secondary rounded-lg border border-bg-tertiary">
      {/* Time complexity */}
      <div className="flex-1">
        <div className="text-xs font-medium text-text-muted uppercase mb-1">
          Time Complexity
        </div>
        <div className="text-lg font-mono text-accent-code">
          {time}
        </div>
      </div>

      {/* Divider */}
      <div className="hidden sm:block w-px bg-bg-tertiary" />
      <div className="sm:hidden h-px bg-bg-tertiary" />

      {/* Space complexity */}
      <div className="flex-1">
        <div className="text-xs font-medium text-text-muted uppercase mb-1">
          Space Complexity
        </div>
        <div className="text-lg font-mono text-accent-pattern">
          {space}
        </div>
      </div>

      {/* Explanation */}
      {explanation && (
        <>
          <div className="hidden sm:block w-px bg-bg-tertiary" />
          <div className="sm:hidden h-px bg-bg-tertiary" />
          <div className="flex-[2]">
            <div className="text-xs font-medium text-text-muted uppercase mb-1">
              Why?
            </div>
            <div className="text-sm text-text-secondary">
              {explanation}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
