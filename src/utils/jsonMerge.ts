import type { DictionaryBundle } from '../engine/types'
import { collapseWhitespace } from './text'

function normalizeRecord(record: Record<string, string> | undefined): Record<string, string> {
  return Object.fromEntries(
    Object.entries(record ?? {})
      .map(([key, value]) => [collapseWhitespace(key.toLowerCase()), collapseWhitespace(value)])
      .filter(([key, value]) => key.length > 0 && value.length > 0),
  )
}

export function mergeDictionaryBundles(
  base: DictionaryBundle,
  custom: Partial<DictionaryBundle> | undefined,
  preferCustom: boolean,
): DictionaryBundle {
  const normalizedBase = {
    words: normalizeRecord(base.words),
    phrases: normalizeRecord(base.phrases),
  }

  const normalizedCustom = {
    words: normalizeRecord(custom?.words),
    phrases: normalizeRecord(custom?.phrases),
  }

  return {
    words: preferCustom
      ? { ...normalizedBase.words, ...normalizedCustom.words }
      : { ...normalizedCustom.words, ...normalizedBase.words },
    phrases: preferCustom
      ? { ...normalizedBase.phrases, ...normalizedCustom.phrases }
      : { ...normalizedCustom.phrases, ...normalizedBase.phrases },
  }
}
