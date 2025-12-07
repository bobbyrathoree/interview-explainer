'use client'

import React from 'react'

export interface AnnotationMarkerProps {
  count: number
  onClick: () => void
}

/**
 * Small indicator badge shown on blocks that have annotations
 * Positioned at the top-right corner of the block
 * Displays a chat icon and the count of annotations
 */
export function AnnotationMarker({ count, onClick }: AnnotationMarkerProps) {
  if (count === 0) return null

  return (
    <button
      onClick={onClick}
      className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1
                 bg-accent-insight/20 hover:bg-accent-insight/30
                 border border-accent-insight/50
                 rounded-md text-xs font-medium text-accent-insight
                 transition-all duration-150 cursor-pointer
                 focus:outline-none focus:ring-2 focus:ring-accent-insight/50"
      aria-label={`${count} annotation${count === 1 ? '' : 's'}`}
      title={`View ${count} annotation${count === 1 ? '' : 's'}`}
    >
      <span role="img" aria-label="annotations">
        💬
      </span>
      <span>{count}</span>
    </button>
  )
}
