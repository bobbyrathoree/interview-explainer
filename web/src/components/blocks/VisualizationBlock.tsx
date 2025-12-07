'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrayViz } from '@/components/viz/ArrayViz'
import { VizPlayer } from '@/components/viz/VizPlayer'

interface VisualizationBlockProps {
  viz_type: 'array' | 'matrix' | 'tree' | 'graph' | 'stack' | 'heap' | 'linked_list'
  initial_state: {
    values: (number | string)[]
    pointers?: Record<string, number>
  }
  steps: {
    description: string
    code_line?: number
    state_changes: {
      values?: (number | string)[]
      pointers?: Record<string, number>
    }
    highlights?: { indices?: number[]; nodes?: string[]; color: string }[]
  }[]
}

export function VisualizationBlock({
  viz_type,
  initial_state,
  steps,
}: VisualizationBlockProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)

  // Stop playing when reaching the end
  useEffect(() => {
    if (currentStep >= steps.length - 1) {
      setIsPlaying(false)
    }
  }, [currentStep, steps.length])

  // Calculate the current state by applying all state changes up to the current step
  const currentState = useMemo(() => {
    let state = {
      values: [...initial_state.values],
      pointers: initial_state.pointers ? { ...initial_state.pointers } : undefined,
    }

    // Apply state changes from step 0 to currentStep
    for (let i = 0; i <= currentStep; i++) {
      const step = steps[i]
      if (step.state_changes) {
        if (step.state_changes.values) {
          state.values = [...step.state_changes.values]
        }
        if (step.state_changes.pointers) {
          state.pointers = { ...step.state_changes.pointers }
        }
      }
    }

    return state
  }, [currentStep, initial_state, steps])

  const currentStepData = steps[currentStep]

  const handleStepChange = (newStep: number | ((prev: number) => number)) => {
    setCurrentStep((prev) => {
      const next = typeof newStep === 'function' ? newStep(prev) : newStep
      return Math.max(0, Math.min(steps.length - 1, next))
    })
  }

  const handlePlayPause = () => {
    setIsPlaying((prev) => !prev)
  }

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed)
  }

  // For non-array visualizations, show a "Coming soon" message
  if (viz_type !== 'array') {
    return (
      <div className="relative overflow-hidden rounded-lg border border-accent-pattern/30 bg-accent-pattern/5 p-6">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-accent-pattern/10 rounded-full blur-3xl" />

        <div className="relative text-center">
          <div className="text-4xl mb-3">🚧</div>
          <h4 className="font-semibold text-accent-pattern mb-2">
            {viz_type.charAt(0).toUpperCase() + viz_type.slice(1)} Visualization
          </h4>
          <p className="text-text-secondary text-sm">
            Coming soon! This visualization type is under development.
          </p>
        </div>
      </div>
    )
  }

  // Array visualization
  return (
    <div className="relative overflow-hidden rounded-lg border border-accent-code/30 bg-accent-code/5">
      {/* Decorative glow */}
      <div className="absolute -top-10 -left-10 w-32 h-32 bg-accent-code/10 rounded-full blur-3xl" />

      <div className="relative">
        {/* Visualization area */}
        <div className="p-6 border-b border-accent-code/20">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <ArrayViz
                values={currentState.values}
                pointers={currentState.pointers}
                highlights={currentStepData.highlights?.map((h) => ({
                  indices: h.indices || [],
                  color: h.color,
                }))}
              />
            </motion.div>
          </AnimatePresence>

          {/* Step description */}
          <motion.div
            key={`desc-${currentStep}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.3 }}
            className="mt-6 text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-secondary border border-bg-tertiary">
              <span className="text-sm text-text-primary">
                {currentStepData.description}
              </span>
              {currentStepData.code_line !== undefined && (
                <span className="text-xs text-text-muted font-mono">
                  Line {currentStepData.code_line}
                </span>
              )}
            </div>
          </motion.div>
        </div>

        {/* Player controls */}
        <div className="p-4 bg-bg-secondary/50">
          <VizPlayer
            currentStep={currentStep}
            totalSteps={steps.length}
            isPlaying={isPlaying}
            speed={speed}
            onStepChange={handleStepChange}
            onPlayPause={handlePlayPause}
            onSpeedChange={handleSpeedChange}
          />
        </div>
      </div>
    </div>
  )
}
