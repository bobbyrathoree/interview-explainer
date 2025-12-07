import { Annotation, AnnotationType } from './types'

// API Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// Request types
export interface CreateAnnotationRequest {
  explanation_id: string
  block_index: number
  type: AnnotationType
  content: string
}

export interface UpdateAnnotationRequest {
  content?: string
  resolved?: boolean
}

// Error handling helper
class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error')
    throw new ApiError(response.status, errorText)
  }

  // Handle 204 No Content responses
  if (response.status === 204) {
    return undefined as T
  }

  return response.json()
}

/**
 * Fetch all annotations for a specific explanation
 */
export async function fetchAnnotations(explanationId: string): Promise<Annotation[]> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/annotations?explanation_id=${explanationId}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )
    return handleResponse<Annotation[]>(response)
  } catch (error) {
    if (error instanceof ApiError) {
      console.error(`Failed to fetch annotations: ${error.message}`)
      throw error
    }
    console.error('Network error fetching annotations:', error)
    throw new Error('Failed to fetch annotations. Please check your connection.')
  }
}

/**
 * Create a new annotation
 */
export async function createAnnotation(
  data: CreateAnnotationRequest
): Promise<Annotation> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/annotations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    return handleResponse<Annotation>(response)
  } catch (error) {
    if (error instanceof ApiError) {
      console.error(`Failed to create annotation: ${error.message}`)
      throw error
    }
    console.error('Network error creating annotation:', error)
    throw new Error('Failed to create annotation. Please check your connection.')
  }
}

/**
 * Update an existing annotation
 */
export async function updateAnnotation(
  id: string,
  data: UpdateAnnotationRequest
): Promise<Annotation> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/annotations/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    return handleResponse<Annotation>(response)
  } catch (error) {
    if (error instanceof ApiError) {
      console.error(`Failed to update annotation: ${error.message}`)
      throw error
    }
    console.error('Network error updating annotation:', error)
    throw new Error('Failed to update annotation. Please check your connection.')
  }
}

/**
 * Delete an annotation
 */
export async function deleteAnnotation(id: string): Promise<void> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/annotations/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    })
    return handleResponse<void>(response)
  } catch (error) {
    if (error instanceof ApiError) {
      console.error(`Failed to delete annotation: ${error.message}`)
      throw error
    }
    console.error('Network error deleting annotation:', error)
    throw new Error('Failed to delete annotation. Please check your connection.')
  }
}
