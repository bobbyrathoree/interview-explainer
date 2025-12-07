'use client'

interface ProseBlockProps {
  text: string
}

export function ProseBlock({ text }: ProseBlockProps) {
  return (
    <div className="prose prose-invert max-w-none">
      <p className="text-text-primary leading-relaxed whitespace-pre-wrap">
        {text}
      </p>
    </div>
  )
}
