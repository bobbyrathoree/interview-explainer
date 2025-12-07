'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ArrayVizProps {
  values: (number | string)[]
  pointers?: Record<string, number>
  highlights?: { indices: number[]; color: string }[]
}

const POINTER_COLORS: Record<string, string> = {
  l: 'text-accent-insight',
  r: 'text-accent-code',
  i: 'text-accent-pattern',
  j: 'text-accent-warning',
}

const HIGHLIGHT_COLORS: Record<string, string> = {
  insight: 'bg-accent-insight/20 border-accent-insight/50',
  code: 'bg-accent-code/20 border-accent-code/50',
  pattern: 'bg-accent-pattern/20 border-accent-pattern/50',
  warning: 'bg-accent-warning/20 border-accent-warning/50',
  error: 'bg-accent-error/20 border-accent-error/50',
}

export function ArrayViz({ values, pointers, highlights }: ArrayVizProps) {
  const getHighlightColor = (index: number): string | null => {
    if (!highlights) return null

    for (const highlight of highlights) {
      if (highlight.indices.includes(index)) {
        return HIGHLIGHT_COLORS[highlight.color] || HIGHLIGHT_COLORS.insight
      }
    }
    return null
  }

  const getPointersAtIndex = (index: number): string[] => {
    if (!pointers) return []
    return Object.entries(pointers)
      .filter(([_, idx]) => idx === index)
      .map(([name]) => name)
  }

  return (
    <div className="flex flex-col items-center gap-2 p-4">
      {/* Array */}
      <div className="flex gap-1">
        {values.map((value, index) => {
          const highlightColor = getHighlightColor(index)
          const pointersAtIndex = getPointersAtIndex(index)
          const hasPointers = pointersAtIndex.length > 0

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
              className="flex flex-col items-center gap-2"
            >
              {/* Array element */}
              <motion.div
                layout
                className={cn(
                  'w-12 h-12 flex items-center justify-center rounded-lg border transition-all duration-300',
                  highlightColor || 'bg-bg-tertiary border-bg-tertiary',
                  !highlightColor && 'hover:border-text-muted'
                )}
                whileHover={{ scale: 1.05 }}
              >
                <span className="text-sm font-mono text-text-primary font-medium">
                  {value}
                </span>
              </motion.div>

              {/* Index label */}
              <div className="text-xs text-text-muted font-mono">
                {index}
              </div>

              {/* Pointers */}
              {hasPointers && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                  className="flex gap-1"
                >
                  {pointersAtIndex.map((pointer) => (
                    <motion.div
                      key={pointer}
                      layoutId={`pointer-${pointer}`}
                      className={cn(
                        'px-2 py-0.5 rounded text-xs font-mono font-semibold',
                        POINTER_COLORS[pointer] || 'text-text-primary',
                        'bg-bg-secondary border border-current/30'
                      )}
                    >
                      {pointer}
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
