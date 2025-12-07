'use client'

import { useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface StepNavigatorProps {
  currentStep: number
  totalSteps: number
  stepTitle: string
  onPrevious: () => void
  onNext: () => void
  canGoPrevious: boolean
  canGoNext: boolean
}

export function StepNavigator({
  currentStep,
  totalSteps,
  stepTitle,
  onPrevious,
  onNext,
  canGoPrevious,
  canGoNext,
}: StepNavigatorProps) {
  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && canGoPrevious) {
        e.preventDefault()
        onPrevious()
      } else if (e.key === 'ArrowRight' && canGoNext) {
        e.preventDefault()
        onNext()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [canGoPrevious, canGoNext, onPrevious, onNext])

  return (
    <div className="card flex items-center justify-between gap-4 sticky top-4 z-10 shadow-lg">
      <button
        onClick={onPrevious}
        disabled={!canGoPrevious}
        className="btn btn-secondary disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
        aria-label="Previous step"
      >
        <ChevronLeft className="w-4 h-4" />
        Previous
      </button>

      <div className="flex-1 text-center">
        <div className="text-sm text-text-secondary">
          Step {currentStep} of {totalSteps}
        </div>
        <div className="font-medium text-text-primary">{stepTitle}</div>
      </div>

      <button
        onClick={onNext}
        disabled={!canGoNext}
        className="btn btn-secondary disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
        aria-label="Next step"
      >
        Next
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}
