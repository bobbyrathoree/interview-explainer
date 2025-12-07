'use client'

import React, { useState } from 'react'
import { Annotation, AnnotationType } from '@/lib/types'
import { CreateAnnotationRequest } from '@/lib/api'
import { AddAnnotationForm } from './AddAnnotationForm'

export interface AnnotationSidebarProps {
  annotations: Annotation[]
  blockIndex: number | null
  explanationId: string
  onClose: () => void
  onAddAnnotation: (data: CreateAnnotationRequest) => void
  onResolve: (id: string) => void
  onDelete: (id: string) => void
}

const typeIcons: Record<AnnotationType, string> = {
  note: '📝',
  question: '❓',
  highlight: '✨',
}

const typeLabels: Record<AnnotationType, string> = {
  note: 'Note',
  question: 'Question',
  highlight: 'Highlight',
}

/**
 * Sidebar panel that displays annotations for a selected block
 * Slides in from the right side of the screen
 * Allows viewing, adding, resolving, and deleting annotations
 */
export function AnnotationSidebar({
  annotations,
  blockIndex,
  explanationId,
  onClose,
  onAddAnnotation,
  onResolve,
  onDelete,
}: AnnotationSidebarProps) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Filter annotations for the selected block
  const blockAnnotations = annotations.filter(
    (ann) => blockIndex !== null && ann.block_index === blockIndex
  )

  const handleAddAnnotation = async (data: CreateAnnotationRequest) => {
    await onAddAnnotation(data)
    setShowAddForm(false)
  }

  const handleResolveToggle = async (annotation: Annotation) => {
    await onResolve(annotation.id)
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      await onDelete(id)
    } finally {
      setDeletingId(null)
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  if (blockIndex === null) {
    return null
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40 animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <div
        className="fixed right-0 top-0 h-full w-80 bg-bg-secondary border-l border-bg-tertiary
                   shadow-2xl z-50 flex flex-col
                   animate-[slideInFromRight_0.3s_ease-out]"
        role="dialog"
        aria-label="Annotations sidebar"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-bg-tertiary">
          <div>
            <h2 className="text-lg font-semibold text-text-primary">
              Annotations
            </h2>
            <p className="text-sm text-text-secondary">
              Block {blockIndex + 1}
            </p>
          </div>
          <button
            onClick={onClose}
            className="btn-ghost p-2 rounded-lg hover:bg-bg-tertiary"
            aria-label="Close sidebar"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {blockAnnotations.length === 0 && !showAddForm && (
            <div className="text-center py-8 text-text-secondary">
              <p className="text-sm">No annotations yet</p>
              <p className="text-xs mt-1">Add one to get started</p>
            </div>
          )}

          {blockAnnotations.map((annotation) => (
            <div
              key={annotation.id}
              className={`card space-y-2 ${
                annotation.type === 'question' && annotation.resolved
                  ? 'opacity-60'
                  : ''
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg" role="img" aria-label={typeLabels[annotation.type]}>
                    {typeIcons[annotation.type]}
                  </span>
                  <div>
                    <span className="text-sm font-medium text-text-primary">
                      {typeLabels[annotation.type]}
                    </span>
                    <p className="text-xs text-text-muted">
                      {formatTimestamp(annotation.created_at)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(annotation.id)}
                  disabled={deletingId === annotation.id}
                  className="text-text-muted hover:text-accent-error transition-colors p-1"
                  aria-label="Delete annotation"
                  title="Delete"
                >
                  {deletingId === annotation.id ? (
                    <svg
                      className="w-4 h-4 animate-spin"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  )}
                </button>
              </div>

              {/* Content */}
              <p className="text-sm text-text-primary whitespace-pre-wrap">
                {annotation.content}
              </p>

              {/* Resolved checkbox for questions */}
              {annotation.type === 'question' && (
                <div className="pt-2 border-t border-bg-tertiary">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={annotation.resolved}
                      onChange={() => handleResolveToggle(annotation)}
                      className="w-4 h-4 rounded border-bg-tertiary
                                 bg-bg-tertiary text-accent-insight
                                 focus:ring-2 focus:ring-accent-insight/50
                                 cursor-pointer"
                    />
                    <span className="text-xs text-text-secondary">
                      {annotation.resolved ? 'Resolved' : 'Mark as resolved'}
                    </span>
                  </label>
                </div>
              )}
            </div>
          ))}

          {/* Add Annotation Form */}
          {showAddForm && blockIndex !== null && (
            <div className="card">
              <AddAnnotationForm
                blockIndex={blockIndex}
                explanationId={explanationId}
                onSubmit={handleAddAnnotation}
                onCancel={() => setShowAddForm(false)}
              />
            </div>
          )}
        </div>

        {/* Footer - Add Button */}
        {!showAddForm && (
          <div className="p-4 border-t border-bg-tertiary">
            <button
              onClick={() => setShowAddForm(true)}
              className="btn btn-primary w-full"
            >
              <svg
                className="w-4 h-4 inline-block mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add Annotation
            </button>
          </div>
        )}
      </div>

      {/* Sidebar slide-in animation */}
      <style jsx>{`
        @keyframes slideInFromRight {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
      `}</style>
    </>
  )
}
