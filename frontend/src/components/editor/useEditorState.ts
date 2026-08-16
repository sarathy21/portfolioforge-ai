'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Portfolio } from '@/types/portfolio'

const MAX_HISTORY = 50
const DEBOUNCE_MS = 1000

export function useEditorState(initialPortfolio: Portfolio) {
  const [savedPortfolio, setSavedPortfolio] = useState<Portfolio>(initialPortfolio)
  const [workingPortfolio, setWorkingPortfolio] = useState<Portfolio>(JSON.parse(JSON.stringify(initialPortfolio)))
  const [isDirty, setIsDirty] = useState(false)

  // History state
  const [undoStack, setUndoStack] = useState<Portfolio[]>([])
  const [redoStack, setRedoStack] = useState<Portfolio[]>([])

  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  // We use a ref for the last explicitly saved state to compare dirty status
  // without JSON stringify on every render.
  const lastSavedRef = useRef<Portfolio>(initialPortfolio)

  // Fast deep equals for dirty checking
  const checkDirty = useCallback((current: Portfolio, saved: Portfolio) => {
    return JSON.stringify(current.content) !== JSON.stringify(saved.content) || 
           current.template !== saved.template
  }, [])

  const pushToHistory = useCallback((newState: Portfolio, isTyping = false) => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    if (isTyping) {
      // Debounce history pushes for rapid typing
      typingTimeoutRef.current = setTimeout(() => {
        setUndoStack(prev => {
          const next = [...prev, JSON.parse(JSON.stringify(workingPortfolio))]
          return next.slice(-MAX_HISTORY)
        })
        setRedoStack([])
      }, DEBOUNCE_MS)
    } else {
      // Immediate push for structural changes (toggles, reordering, etc)
      setUndoStack(prev => {
        const next = [...prev, JSON.parse(JSON.stringify(workingPortfolio))]
        return next.slice(-MAX_HISTORY)
      })
      setRedoStack([])
    }
  }, [workingPortfolio])

  const updatePortfolio = useCallback((updater: (prev: Portfolio) => Portfolio, isTyping = false) => {
    setWorkingPortfolio(prev => {
      const next = updater(prev)
      pushToHistory(next, isTyping)
      setIsDirty(checkDirty(next, lastSavedRef.current))
      return next
    })
  }, [pushToHistory, checkDirty])

  const handleUndo = useCallback(() => {
    setUndoStack(prev => {
      if (prev.length === 0) return prev
      const lastState = prev[prev.length - 1]
      const newStack = prev.slice(0, -1)
      
      setRedoStack(r => [...r, JSON.parse(JSON.stringify(workingPortfolio))])
      setWorkingPortfolio(lastState)
      setIsDirty(checkDirty(lastState, lastSavedRef.current))
      
      return newStack
    })
  }, [workingPortfolio, checkDirty])

  const handleRedo = useCallback(() => {
    setRedoStack(prev => {
      if (prev.length === 0) return prev
      const nextState = prev[prev.length - 1]
      const newStack = prev.slice(0, -1)

      setUndoStack(u => [...u, JSON.parse(JSON.stringify(workingPortfolio))])
      setWorkingPortfolio(nextState)
      setIsDirty(checkDirty(nextState, lastSavedRef.current))
      
      return newStack
    })
  }, [workingPortfolio, checkDirty])

  // Mark as saved
  const markSaved = useCallback((portfolio: Portfolio) => {
    setSavedPortfolio(portfolio)
    lastSavedRef.current = portfolio
    setIsDirty(false)
  }, [])

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        if (e.shiftKey) {
          e.preventDefault()
          handleRedo()
        } else {
          e.preventDefault()
          handleUndo()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleUndo, handleRedo])

  // BeforeUnload Warning
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  return {
    workingPortfolio,
    savedPortfolio,
    updatePortfolio,
    isDirty,
    markSaved,
    canUndo: undoStack.length > 0,
    canRedo: redoStack.length > 0,
    handleUndo,
    handleRedo
  }
}
