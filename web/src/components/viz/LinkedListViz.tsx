'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { ArrowRight } from 'lucide-react'

interface ListNode {
  id: string
  value: string | number
  next?: string | null
}

interface LinkedListVizProps {
  nodes: ListNode[] | any[]
  current?: string
  visited?: Set<string> | string[]
  pointers?: Record<string, string> // pointer name -> node id
  highlights?: { nodeIds: string[]; color: string }[]
}

export function LinkedListViz({
  nodes,
  current,
  visited = new Set(),
  pointers = {},
  highlights = [],
}: LinkedListVizProps) {
  const visitedSet = Array.isArray(visited) ? new Set(visited) : visited

  const getNodeColor = (nodeId: string): string => {
    for (const highlight of highlights) {
      if (highlight.nodeIds.includes(nodeId)) {
        return getColorClass(highlight.color)
      }
    }

    if (current === nodeId) {
      return 'bg-accent-insight border-accent-insight shadow-lg shadow-accent-insight/50'
    }

    if (visitedSet.has(nodeId)) {
      return 'bg-accent-pattern/40 border-accent-pattern/60'
    }

    return 'bg-bg-tertiary border-text-muted/30'
  }

  const getColorClass = (color: string): string => {
    const colorMap: Record<string, string> = {
      insight: 'bg-accent-insight border-accent-insight',
      code: 'bg-accent-code border-accent-code',
      pattern: 'bg-accent-pattern border-accent-pattern',
      warning: 'bg-accent-warning border-accent-warning',
      error: 'bg-accent-error border-accent-error',
    }
    return colorMap[color] || colorMap.insight
  }

  const getPointersAtNode = (nodeId: string): string[] => {
    return Object.entries(pointers)
      .filter(([_, id]) => id === nodeId)
      .map(([name]) => name)
  }

  const POINTER_COLORS: Record<string, string> = {
    head: 'text-accent-insight bg-accent-insight/20 border-accent-insight',
    tail: 'text-accent-code bg-accent-code/20 border-accent-code',
    slow: 'text-accent-pattern bg-accent-pattern/20 border-accent-pattern',
    fast: 'text-accent-warning bg-accent-warning/20 border-accent-warning',
    prev: 'text-accent-error bg-accent-error/20 border-accent-error',
    curr: 'text-accent-insight bg-accent-insight/20 border-accent-insight',
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Linked list visualization */}
      <div className="flex items-center gap-3 overflow-x-auto pb-4">
        <AnimatePresence mode="popLayout">
          {nodes.map((node, index) => {
            const nodePointers = getPointersAtNode(node.id)
            const hasNext = node.next !== undefined && node.next !== null
            const isCurrent = current === node.id

            return (
              <motion.div
                key={node.id}
                layout
                initial={{ opacity: 0, x: -20, scale: 0.8 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.8 }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 25,
                }}
                className="flex items-center gap-3"
              >
                {/* Node */}
                <div className="flex flex-col items-center gap-2">
                  {/* Pointers above */}
                  {nodePointers.length > 0 && (
                    <div className="flex gap-1">
                      {nodePointers.map((pointer) => (
                        <motion.div
                          key={pointer}
                          layoutId={`pointer-${pointer}`}
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className={cn(
                            'px-2 py-1 rounded text-xs font-mono font-semibold border-2',
                            POINTER_COLORS[pointer] ||
                              'text-text-primary bg-bg-secondary border-text-muted'
                          )}
                        >
                          {pointer}
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {/* Node box */}
                  <motion.div
                    className={cn(
                      'w-16 h-16 flex items-center justify-center rounded-lg border-2 transition-all',
                      getNodeColor(node.id)
                    )}
                    animate={
                      isCurrent
                        ? {
                            scale: [1, 1.1, 1],
                            opacity: [1, 0.8, 1],
                          }
                        : {}
                    }
                    transition={
                      isCurrent
                        ? {
                            duration: 1.5,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }
                        : {}
                    }
                    whileHover={{ scale: 1.05 }}
                  >
                    <span className="font-mono text-sm font-bold text-text-primary">
                      {node.value}
                    </span>
                  </motion.div>

                  {/* Node ID */}
                  <span className="text-xs text-text-muted font-mono">{node.id}</span>
                </div>

                {/* Arrow to next node */}
                {hasNext && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center"
                  >
                    <ArrowRight
                      className={cn(
                        'w-6 h-6 transition-colors',
                        visitedSet.has(node.id) && node.next && visitedSet.has(node.next)
                          ? 'text-accent-pattern'
                          : 'text-text-muted'
                      )}
                    />
                  </motion.div>
                )}

                {/* Null indicator */}
                {!hasNext && index === nodes.length - 1 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2"
                  >
                    <ArrowRight className="w-6 h-6 text-text-muted" />
                    <span className="text-sm text-text-muted font-mono italic">null</span>
                  </motion.div>
                )}
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Info section */}
      <div className="flex items-center gap-6 text-xs text-text-muted">
        <div className="flex items-center gap-2">
          <span className="font-medium text-text-secondary">Length:</span>
          <span className="font-mono">{nodes.length}</span>
        </div>
        {Object.keys(pointers).length > 0 && (
          <div className="flex items-center gap-2">
            <span className="font-medium text-text-secondary">Pointers:</span>
            <div className="flex gap-1">
              {Object.entries(pointers).map(([name, nodeId]) => (
                <span key={name} className="font-mono">
                  {name}→{nodeId}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Pointer legend */}
      {Object.keys(pointers).length > 0 && (
        <div className="flex flex-wrap gap-3 p-3 bg-bg-secondary/50 rounded-lg border border-bg-tertiary">
          <span className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
            Pointers:
          </span>
          {Object.keys(pointers).map((pointer) => (
            <div key={pointer} className="flex items-center gap-2">
              <div
                className={cn(
                  'px-2 py-1 rounded text-xs font-mono font-semibold border-2',
                  POINTER_COLORS[pointer] ||
                    'text-text-primary bg-bg-secondary border-text-muted'
                )}
              >
                {pointer}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
