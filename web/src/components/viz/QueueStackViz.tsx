'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface QueueStackVizProps {
  type: 'queue' | 'stack'
  items: (string | number)[]
  highlights?: { indices: number[]; color: string }[]
}

export function QueueStackViz({ type, items, highlights = [] }: QueueStackVizProps) {
  const getHighlightColor = (index: number): string | null => {
    for (const highlight of highlights) {
      if (highlight.indices.includes(index)) {
        return getColorClass(highlight.color)
      }
    }
    return null
  }

  const getColorClass = (color: string): string => {
    const colorMap: Record<string, string> = {
      insight: 'bg-accent-insight/30 border-accent-insight',
      code: 'bg-accent-code/30 border-accent-code',
      pattern: 'bg-accent-pattern/30 border-accent-pattern',
      warning: 'bg-accent-warning/30 border-accent-warning',
      error: 'bg-accent-error/30 border-accent-error',
    }
    return colorMap[color] || colorMap.insight
  }

  if (type === 'queue') {
    return (
      <div className="flex flex-col gap-3 p-4">
        {/* Queue visualization - horizontal */}
        <div className="flex items-center gap-3">
          {/* Front label */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-xs text-accent-insight font-semibold uppercase tracking-wide whitespace-nowrap"
          >
            Front →
          </motion.div>

          {/* Queue items */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            <AnimatePresence mode="popLayout">
              {items.map((item, index) => {
                const highlightColor = getHighlightColor(index)
                return (
                  <motion.div
                    key={`${item}-${index}`}
                    layout
                    initial={{ opacity: 0, x: -20, scale: 0.8 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 20, scale: 0.8 }}
                    transition={{
                      type: 'spring',
                      stiffness: 300,
                      damping: 25,
                    }}
                    className="flex flex-col items-center gap-1"
                  >
                    {/* Item box */}
                    <motion.div
                      className={cn(
                        'min-w-[3rem] h-12 px-3 flex items-center justify-center rounded-lg border-2 transition-all',
                        highlightColor || 'bg-accent-insight/20 border-accent-insight/40'
                      )}
                      whileHover={{ scale: 1.05 }}
                    >
                      <span className="font-mono text-sm font-medium text-text-primary">
                        {item}
                      </span>
                    </motion.div>
                    {/* Index */}
                    <span className="text-xs text-text-muted font-mono">{index}</span>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>

          {/* Back label */}
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-xs text-accent-insight font-semibold uppercase tracking-wide whitespace-nowrap"
          >
            ← Back
          </motion.div>
        </div>

        {/* Queue info */}
        <div className="flex items-center gap-4 text-xs text-text-muted">
          <div className="flex items-center gap-2">
            <span className="font-medium text-text-secondary">Size:</span>
            <span className="font-mono">{items.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-text-secondary">Operation:</span>
            <span className="font-mono">
              {items.length === 0 ? 'Empty' : 'Dequeue from front, Enqueue at back'}
            </span>
          </div>
        </div>
      </div>
    )
  }

  // Stack visualization - vertical
  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-start gap-4">
        {/* Stack items */}
        <div className="flex-1 flex flex-col-reverse gap-2 min-h-[200px]">
          <AnimatePresence mode="popLayout">
            {items.map((item, index) => {
              const highlightColor = getHighlightColor(index)
              const isTop = index === items.length - 1
              return (
                <motion.div
                  key={`${item}-${index}`}
                  layout
                  initial={{ opacity: 0, y: -20, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.8 }}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 25,
                  }}
                  className="flex items-center gap-3"
                >
                  {/* Item box */}
                  <motion.div
                    className={cn(
                      'flex-1 h-12 px-4 flex items-center justify-center rounded-lg border-2 transition-all',
                      highlightColor || 'bg-accent-warning/20 border-accent-warning/40',
                      isTop && 'ring-2 ring-accent-warning/50'
                    )}
                    whileHover={{ scale: 1.02 }}
                  >
                    <span className="font-mono text-sm font-medium text-text-primary">
                      {item}
                    </span>
                  </motion.div>

                  {/* Top label */}
                  {isTop && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="text-xs text-accent-warning font-semibold uppercase tracking-wide"
                    >
                      ← Top
                    </motion.div>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>

          {/* Empty state */}
          {items.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex items-center justify-center border-2 border-dashed border-text-muted/30 rounded-lg"
            >
              <span className="text-sm text-text-muted italic">Empty stack</span>
            </motion.div>
          )}
        </div>

        {/* Stack base */}
        <div className="flex flex-col gap-2 items-center justify-end min-h-[200px]">
          <div className="text-xs text-text-muted font-mono rotate-180 writing-mode-vertical-rl">
            Stack grows upward ↑
          </div>
        </div>
      </div>

      {/* Stack info */}
      <div className="flex items-center gap-4 text-xs text-text-muted">
        <div className="flex items-center gap-2">
          <span className="font-medium text-text-secondary">Size:</span>
          <span className="font-mono">{items.length}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-medium text-text-secondary">Operation:</span>
          <span className="font-mono">
            {items.length === 0 ? 'Empty' : 'Push/Pop from top'}
          </span>
        </div>
      </div>
    </div>
  )
}
