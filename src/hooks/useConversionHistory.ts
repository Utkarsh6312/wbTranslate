import { useMemo } from 'react'
import type { HistoryItem } from '../engine/types'
import { useLocalStorage } from './useLocalStorage'

const HISTORY_LIMIT = 20
const STORAGE_KEY = 'wbtranslate.history'

export function useConversionHistory() {
  const [history, setHistory, resetHistory] = useLocalStorage<HistoryItem[]>(
    STORAGE_KEY,
    [],
    { version: 1 },
  )

  const sortedHistory = useMemo(
    () => [...history].sort((left, right) => right.timestamp.localeCompare(left.timestamp)),
    [history],
  )

  const addHistoryItem = (item: HistoryItem) => {
    setHistory((current) =>
      [item, ...current.filter((entry) => entry.id !== item.id)].slice(0, HISTORY_LIMIT),
    )
  }

  const deleteHistoryItem = (id: string) => {
    setHistory((current) => current.filter((entry) => entry.id !== id))
  }

  return {
    history: sortedHistory,
    addHistoryItem,
    deleteHistoryItem,
    clearHistory: resetHistory,
  }
}
