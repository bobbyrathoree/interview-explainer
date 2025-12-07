'use client'

import React, { useState } from 'react'
import { AnnotationType } from '@/lib/types'
import { CreateAnnotationRequest } from '@/lib/api'

export interface AddAnnotationFormProps {
  blockIndex: number
  explanationId: string
  onSubmit: (annotation: CreateAnnotationRequest) => void
  onCancel: () => void
}

const annotationTypes: { value: AnnotationType; label: string; icon: string; description: string }[] = [
  { value: 'note', label: 'Note', icon: '📝', description: 'Personal note' },
  { value: 'question', label: 'Question', icon: '❓', description: 'Ask AI to clarify' },
  { value: 'highlight', label: 'Highlight', icon: '✨', description: 'Mark as important' },
]

/**
 * Form component for adding a new annotation to a block
 * Allows users to select annotation type and enter content
 */
export function AddAnnotationForm({
  blockIndex,
  explanationId,
  onSubmit,
  onCancel,
}: AddAnnotationFormProps) {
  const [selectedType, setSelectedType] = useState<AnnotationType>('note')
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!content.trim()) {
      return
    }

    setIsSubmitting(true)

    try {
      const annotationData: CreateAnnotationRequest = {
        explanation_id: explanationId,
        block_index: blockIndex,
        type: selectedType,
        content: content.trim(),
      }

      await onSubmit(annotationData)

      // Reset form on successful submission
      setContent('')
      setSelectedType('note')
    } catch (error) {
      console.error('Error submitting annotation:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Type Selector */}
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-2">
          Type
        </label>
        <div className="flex gap-2">
          {annotationTypes.map(({ value, label, icon, description }) => (
            <button
              key={value}
              type="button"
              onClick={() => setSelectedType(value)}
              className={`
                flex-1 flex flex-col items-center gap-1 p-3 rounded-lg
                border transition-all duration-150
                ${
                  selectedType === value
                    ? 'bg-accent-insight/20 border-accent-insight text-text-primary'
                    : 'bg-bg-tertiary border-bg-tertiary text-text-secondary hover:border-text-muted'
                }
              `}
              title={description}
            >
              <span className="text-xl" role="img" aria-label={label}>
                {icon}
              </span>
              <span className="text-xs font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content Input */}
      <div>
        <label htmlFor="annotation-content" className="block text-sm font-medium text-text-secondary mb-2">
          Content
        </label>
        <textarea
          id="annotation-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={`Enter your ${selectedType}...`}
          rows={4}
          className="input resize-none"
          disabled={isSubmitting}
          required
        />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-ghost"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!content.trim() || isSubmitting}
        >
          {isSubmitting ? 'Adding...' : 'Add Annotation'}
        </button>
      </div>
    </form>
  )
}
