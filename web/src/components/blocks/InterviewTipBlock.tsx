'use client'

interface InterviewTipBlockProps {
  content: string
}

export function InterviewTipBlock({ content }: InterviewTipBlockProps) {
  return (
    <div className="relative pl-4 border-l-2 border-accent-warning">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-accent-warning">🎤</span>
        <span className="text-xs font-medium text-accent-warning uppercase">
          Interview Script
        </span>
      </div>

      <blockquote className="text-text-secondary italic">
        "{content}"
      </blockquote>
    </div>
  )
}
