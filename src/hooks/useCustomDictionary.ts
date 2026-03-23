import { useMemo } from 'react'
import type {
  CustomDictionaryState,
  DictionaryBundle,
  DictionaryEntry,
} from '../engine/types'
import { createId } from '../utils/ids'
import { collapseWhitespace } from '../utils/text'
import { useLocalStorage } from './useLocalStorage'

const STORAGE_KEY = 'wbtranslate.customDictionary'

const DEFAULT_STATE: CustomDictionaryState = {
  words: [],
  phrases: [],
}

function sanitizeEntries(entries: unknown): DictionaryEntry[] {
  if (!Array.isArray(entries)) {
    return []
  }

  return entries
    .map((entry) => {
      const candidate = entry as Partial<DictionaryEntry>
      const source = collapseWhitespace(candidate.source ?? '')
      const target = collapseWhitespace(candidate.target ?? '')

      if (!source || !target) {
        return null
      }

      return {
        id: candidate.id ?? createId('dict'),
        source,
        target,
      }
    })
    .filter((entry): entry is DictionaryEntry => Boolean(entry))
}

function toRecord(entries: DictionaryEntry[]): Record<string, string> {
  return Object.fromEntries(
    entries.map((entry) => [entry.source.toLowerCase(), entry.target]),
  )
}

export function useCustomDictionary() {
  const [state, setState, resetState] = useLocalStorage<CustomDictionaryState>(
    STORAGE_KEY,
    DEFAULT_STATE,
    {
      version: 1,
      migrate: (value) => {
        const candidate = value as Partial<CustomDictionaryState>
        return {
          words: sanitizeEntries(candidate.words),
          phrases: sanitizeEntries(candidate.phrases),
        }
      },
    },
  )

  const bundle = useMemo<DictionaryBundle>(
    () => ({
      words: toRecord(state.words),
      phrases: toRecord(state.phrases),
    }),
    [state],
  )

  const upsertEntry = (kind: keyof CustomDictionaryState, entry: Partial<DictionaryEntry>) => {
    const source = collapseWhitespace(entry.source ?? '')
    const target = collapseWhitespace(entry.target ?? '')

    if (!source || !target) {
      return false
    }

    setState((current) => {
      const nextEntry: DictionaryEntry = {
        id: entry.id ?? createId(kind),
        source,
        target,
      }

      const collection = current[kind]
      const nextCollection = collection.some((item) => item.id === nextEntry.id)
        ? collection.map((item) => (item.id === nextEntry.id ? nextEntry : item))
        : [nextEntry, ...collection]

      return { ...current, [kind]: nextCollection }
    })

    return true
  }

  const deleteEntry = (kind: keyof CustomDictionaryState, id: string) => {
    setState((current) => ({
      ...current,
      [kind]: current[kind].filter((entry) => entry.id !== id),
    }))
  }

  const importDictionary = (payload: string) => {
    const parsed = JSON.parse(payload) as
      | Partial<CustomDictionaryState>
      | { words?: Record<string, string>; phrases?: Record<string, string> }

    const words = Array.isArray(parsed.words)
      ? sanitizeEntries(parsed.words)
      : Object.entries(parsed.words ?? {}).map(([source, target]) => ({
          id: createId('word'),
          source: collapseWhitespace(source),
          target: collapseWhitespace(target),
        }))

    const phrases = Array.isArray(parsed.phrases)
      ? sanitizeEntries(parsed.phrases)
      : Object.entries(parsed.phrases ?? {}).map(([source, target]) => ({
          id: createId('phrase'),
          source: collapseWhitespace(source),
          target: collapseWhitespace(target),
        }))

    setState({
      words: sanitizeEntries(words),
      phrases: sanitizeEntries(phrases),
    })
  }

  return {
    state,
    bundle,
    upsertEntry,
    deleteEntry,
    resetDictionary: resetState,
    exportDictionary: () => JSON.stringify(state, null, 2),
    importDictionary,
  }
}
