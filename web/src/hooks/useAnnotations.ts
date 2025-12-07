import { useState, useEffect, useCallback } from 'react'
import { Annotation } from '@/lib/types'
import {
  fetchAnnotations,
  createAnnotation,
  updateAnnotation,
  deleteAnnotation,
  CreateAnnotationRequest,
  UpdateAnnotationRequest,
} from '@/lib/api'

interface UseAnnotationsReturn {
  annotations: Annotation[]
  isLoading: boolean
  error: string | null
  addAnnotation: (data: CreateAnnotationRequest) => Promise<Annotation | null>
  updateAnnotationById: (id: string, data: UpdateAnnotationRequest) => Promise<Annotation | null>
  deleteAnnotationById: (id: string) => Promise<boolean>
  refetch: () => Promise<void>
}

/**
 * Custom hook for managing annotations in a specific explanation
 * Provides CRUD operations with optimistic updates and error handling
 */
export function useAnnotations(explanationId: string): UseAnnotationsReturn {
  const [annotations, setAnnotations] = useState<Annotation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch annotations on mount and when explanationId changes
  const fetchData = useCallback(async () => {
    if (!explanationId) {
      setAnnotations([])
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      const data = await fetchAnnotations(explanationId)
      setAnnotations(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch annotations'
      setError(errorMessage)
      console.error('Error fetching annotations:', err)
    } finally {
      setIsLoading(false)
    }
  }, [explanationId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Add a new annotation with optimistic update
  const addAnnotation = useCallback(async (
    data: CreateAnnotationRequest
  ): Promise<Annotation | null> => {
    try {
      setError(null)

      // Optimistic update: add temporary annotation
      const tempId = `temp-${Date.now()}`
      const tempAnnotation: Annotation = {
        id: tempId,
        explanation_id: data.explanation_id,
        block_index: data.block_index,
        type: data.type,
        content: data.content,
        resolved: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      setAnnotations(prev => [...prev, tempAnnotation])

      // Make API call
      const newAnnotation = await createAnnotation(data)

      // Replace temp annotation with real one
      setAnnotations(prev =>
        prev.map(ann => ann.id === tempId ? newAnnotation : ann)
      )

      return newAnnotation
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create annotation'
      setError(errorMessage)
      console.error('Error creating annotation:', err)

      // Rollback optimistic update
      setAnnotations(prev =>
        prev.filter(ann => !ann.id.startsWith('temp-'))
      )

      return null
    }
  }, [])

  // Update an annotation with optimistic update
  const updateAnnotationById = useCallback(async (
    id: string,
    data: UpdateAnnotationRequest
  ): Promise<Annotation | null> => {
    try {
      setError(null)

      // Store previous state for rollback
      const previousAnnotations = [...annotations]

      // Optimistic update
      setAnnotations(prev =>
        prev.map(ann =>
          ann.id === id
            ? { ...ann, ...data, updated_at: new Date().toISOString() }
            : ann
        )
      )

      // Make API call
      const updatedAnnotation = await updateAnnotation(id, data)

      // Update with server response
      setAnnotations(prev =>
        prev.map(ann => (ann.id === id ? updatedAnnotation : ann))
      )

      return updatedAnnotation
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update annotation'
      setError(errorMessage)
      console.error('Error updating annotation:', err)

      // Rollback on error
      setAnnotations(annotations)

      return null
    }
  }, [annotations])

  // Delete an annotation with optimistic update
  const deleteAnnotationById = useCallback(async (id: string): Promise<boolean> => {
    try {
      setError(null)

      // Store previous state for rollback
      const previousAnnotations = [...annotations]

      // Optimistic update
      setAnnotations(prev => prev.filter(ann => ann.id !== id))

      // Make API call
      await deleteAnnotation(id)

      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete annotation'
      setError(errorMessage)
      console.error('Error deleting annotation:', err)

      // Rollback on error
      setAnnotations(annotations)

      return false
    }
  }, [annotations])

  return {
    annotations,
    isLoading,
    error,
    addAnnotation,
    updateAnnotationById,
    deleteAnnotationById,
    refetch: fetchData,
  }
}
