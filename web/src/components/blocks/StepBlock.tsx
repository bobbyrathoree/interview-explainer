'use client'

import { ExplanationBlock } from '@/lib/types'
import { BlockRenderer } from './BlockRenderer'
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'

interface StepBlockProps {
  title: string
  blocks: ExplanationBlock[]
}

export function StepBlock({ title, blocks }: StepBlockProps) {
  const [isExpanded, setIsExpanded] = useState(true)

  return (
    <div className="border border-bg-tertiary rounded-lg overflow-hidden">
      {/* Step header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 bg-bg-secondary hover:bg-bg-tertiary transition-colors"
      >
        <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
        <ChevronDown
          size={20}
          className={`text-text-secondary transform transition-transform ${
            isExpanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Step content */}
      {isExpanded && (
        <div className="p-4 space-y-4 bg-bg-primary/50">
          {blocks.map((block, idx) => (
            <BlockRenderer key={idx} block={block} />
          ))}
        </div>
      )}
    </div>
  )
}
