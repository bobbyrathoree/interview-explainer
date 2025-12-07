'use client'

import { useState } from 'react'
import { ChevronRight, Play } from 'lucide-react'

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
  const [currentStep, setCurrentStep] = useState(0)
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
        <div className="space-y-3 pt-2 border-t border-bg-tertiary">
          <button
            onClick={() => setShowTrace(!showTrace)}
            className="flex items-center gap-2 text-sm text-accent-insight hover:text-accent-insight/80 transition-colors"
          >
            <ChevronRight
              size={16}
              className={`transform transition-transform ${showTrace ? 'rotate-90' : ''}`}
            />
            {showTrace ? 'Hide' : 'Show'} step-by-step trace ({trace.length} steps)
          </button>

          {showTrace && (
            <div className="space-y-3">
              {/* Step navigation */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                  disabled={currentStep === 0}
                  className="px-3 py-1 text-sm bg-bg-tertiary rounded hover:bg-bg-tertiary/80 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Prev
                </button>
                <span className="text-sm text-text-secondary">
                  Step {currentStep + 1} of {trace.length}
                </span>
                <button
                  onClick={() => setCurrentStep(Math.min(trace.length - 1, currentStep + 1))}
                  disabled={currentStep === trace.length - 1}
                  className="px-3 py-1 text-sm bg-bg-tertiary rounded hover:bg-bg-tertiary/80 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>

              {/* Current step */}
              <div className="bg-bg-primary rounded-lg p-4 space-y-2">
                <p className="text-text-primary">{trace[currentStep].description}</p>
                {trace[currentStep].state !== undefined && trace[currentStep].state !== null && (
                  <pre className="text-xs text-text-secondary font-mono overflow-x-auto">
                    {typeof trace[currentStep].state === 'string'
                      ? String(trace[currentStep].state)
                      : JSON.stringify(trace[currentStep].state, null, 2)}
                  </pre>
                )}
              </div>

              {/* Step indicators */}
              <div className="flex gap-1 flex-wrap">
                {trace.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentStep(idx)}
                    className={`w-6 h-6 rounded text-xs ${
                      idx === currentStep
                        ? 'bg-accent-insight text-white'
                        : idx < currentStep
                        ? 'bg-accent-code/20 text-accent-code'
                        : 'bg-bg-tertiary text-text-muted'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
