'use client'

interface PatternBlockProps {
  name: string
  description: string
}

export function PatternBlock({ name, description }: PatternBlockProps) {
  return (
    <div className="inline-flex items-center gap-3 px-4 py-2 bg-accent-pattern/10 border border-accent-pattern/30 rounded-lg">
      <span className="tag tag-pattern font-medium">
        {name}
      </span>
      <span className="text-sm text-text-secondary">
        {description}
      </span>
    </div>
  )
}
