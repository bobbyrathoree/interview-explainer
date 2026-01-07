import { Annotation, AnnotationType, Collection, Problem } from './types'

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

// ============================================================================
// Collections API
// ============================================================================

/**
 * Fetch all collections
 */
export async function fetchCollections(): Promise<Collection[]> {
  const response = await fetch(`${API_BASE_URL}/api/collections`)
  return handleResponse<Collection[]>(response)
}

/**
 * Fetch a single collection by ID
 */
export async function fetchCollection(id: string): Promise<Collection> {
  const response = await fetch(`${API_BASE_URL}/api/collections/${id}`)
  return handleResponse<Collection>(response)
}

/**
 * Create a new collection
 */
export async function createCollection(data: Partial<Collection>): Promise<Collection> {
  const response = await fetch(`${API_BASE_URL}/api/collections`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return handleResponse<Collection>(response)
}

/**
 * Update an existing collection
 */
export async function updateCollection(id: string, data: Partial<Collection>): Promise<Collection> {
  const response = await fetch(`${API_BASE_URL}/api/collections/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return handleResponse<Collection>(response)
}

/**
 * Delete a collection
 */
export async function deleteCollection(id: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/collections/${id}`, {
    method: 'DELETE',
  })
  return handleResponse<void>(response)
}

/**
 * Fetch all problems in a collection
 */
export async function fetchCollectionProblems(collectionId: string): Promise<Problem[]> {
  const response = await fetch(`${API_BASE_URL}/api/collections/${collectionId}/problems`)
  return handleResponse<Problem[]>(response)
}

/**
 * Add a problem to a collection
 */
export async function addProblemToCollection(collectionId: string, problemId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/collections/${collectionId}/problems`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ problem_id: problemId }),
  })
  return handleResponse<void>(response)
}

/**
 * Remove a problem from a collection
 */
export async function removeProblemFromCollection(collectionId: string, problemId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/collections/${collectionId}/problems/${problemId}`, {
    method: 'DELETE',
  })
  return handleResponse<void>(response)
}

/**
 * Fetch all collections a problem belongs to
 */
export async function fetchProblemCollections(problemId: string): Promise<Collection[]> {
  const response = await fetch(`${API_BASE_URL}/api/problems/${problemId}/collections`)
  return handleResponse<Collection[]>(response)
}

/**
 * Set all collections for a problem (bulk update)
 */
export async function setProblemCollections(problemId: string, collectionIds: string[]): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/problems/${problemId}/collections`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ collection_ids: collectionIds }),
  })
  return handleResponse<void>(response)
}
