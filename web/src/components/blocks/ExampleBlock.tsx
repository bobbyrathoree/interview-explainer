'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, ChevronRight } from 'lucide-react'
import { AlgorithmJourney } from '@/components/viz'

interface TraceStep {
  description: string
  state: unknown
}

interface ExampleBlockProps {
  input: string
  output: string
  trace?: TraceStep[]
}

export function ExampleBlock({ input, output, trace }: ExampleBlockProps) {
  const [showTrace, setShowTrace] = useState(false)

  return (
    <div className="card space-y-4">
      <div className="flex items-center gap-2 text-text-secondary">
        <Play size={16} className="text-accent-code" />
        <span className="text-sm font-medium uppercase tracking-wide">Example</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Input */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-text-muted uppercase tracking-wide">Input</div>
          <div className="bg-bg-primary rounded-lg p-3 font-mono text-sm text-text-primary">
            {input}
          </div>
        </div>

        {/* Output */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-text-muted uppercase tracking-wide">Output</div>
          <div className="bg-bg-primary rounded-lg p-3 font-mono text-sm text-accent-code">
            {output}
          </div>
        </div>
      </div>

      {/* Trace (optional) */}
      {trace && trace.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-bg-tertiary">
          <button
            onClick={() => setShowTrace(!showTrace)}
            className="flex items-center gap-2 text-sm text-accent-insight hover:text-accent-insight/80 transition-colors"
          >
            <ChevronRight
              size={16}
              className={`transform transition-transform ${showTrace ? 'rotate-90' : ''}`}
            />
            <span className="font-medium">
              {showTrace ? 'Hide' : 'Show'} Algorithm Journey
            </span>
            <span className="text-text-muted">({trace.length} steps)</span>
          </button>

          <AnimatePresence>
            {showTrace && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <AlgorithmJourney trace={trace} input={input} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
