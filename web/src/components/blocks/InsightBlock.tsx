'use client'

interface InsightBlockProps {
  title: string
  content: string
}

export function InsightBlock({ title, content }: InsightBlockProps) {
  return (
    <div className="relative overflow-hidden rounded-lg border border-accent-insight/30 bg-accent-insight/5 p-4">
      {/* Decorative glow */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-accent-insight/10 rounded-full blur-3xl" />

      <div className="relative">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-accent-insight text-lg">💡</span>
          <h4 className="font-semibold text-accent-insight">
            {title}
          </h4>
        </div>

        <p className="text-text-primary leading-relaxed">
          {content}
        </p>
      </div>
    </div>
  )
}
