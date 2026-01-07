'use client'

import { useState, useEffect, useRef } from 'react'
import { Collection } from '@/lib/types'
import { fetchCollections, setProblemCollections } from '@/lib/api'
import { cn } from '@/lib/utils'

interface CollectionPickerProps {
  problemId: string
  currentCollectionIds: string[]
  onUpdate?: () => void
}

export function CollectionPicker({ problemId, currentCollectionIds, onUpdate }: CollectionPickerProps) {
  const [collections, setCollections] = useState<Collection[]>([])
  const [selected, setSelected] = useState<string[]>(currentCollectionIds)
  const [isOpen, setIsOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchCollections().then(setCollections).catch(console.error)
  }, [])

  useEffect(() => {
    setSelected(currentCollectionIds)
  }, [currentCollectionIds])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleToggle = async (collectionId: string) => {
    const newSelected = selected.includes(collectionId)
      ? selected.filter((id) => id !== collectionId)
      : [...selected, collectionId]

    setSelected(newSelected)
    setSaving(true)

    try {
      await setProblemCollections(problemId, newSelected)
      onUpdate?.()
    } catch (error) {
      // Revert on error
      setSelected(selected)
      console.error('Failed to update collections:', error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-3 py-1.5 text-sm bg-bg-tertiary text-text-secondary rounded-md hover:bg-bg-tertiary/80 transition-colors flex items-center gap-1"
      >
        <span>+</span>
        <span>Add to Collection</span>
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 right-0 w-64 bg-bg-secondary border border-bg-tertiary rounded-lg shadow-lg z-50">
          <div className="p-2 space-y-1 max-h-64 overflow-y-auto">
            {collections.length === 0 ? (
              <p className="text-sm text-text-muted px-3 py-2">No collections yet</p>
            ) : (
              collections.map((collection) => (
                <button
                  key={collection.id}
                  onClick={() => handleToggle(collection.id)}
                  disabled={saving}
                  className={cn(
                    'w-full text-left px-3 py-2 rounded flex items-center gap-2 transition-colors',
                    selected.includes(collection.id)
                      ? 'bg-accent-insight/20 text-accent-insight'
                      : 'hover:bg-bg-tertiary text-text-secondary'
                  )}
                >
                  <div
                    className="w-3 h-3 rounded flex-shrink-0"
                    style={{ backgroundColor: collection.color }}
                  />
                  <span className="flex-1 truncate">{collection.name}</span>
                  {selected.includes(collection.id) && <span>✓</span>}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
