import type { TranslationPassResult } from './types'
import { tokenizePreservingSpacing } from '../utils/tokenize'
import { fixPunctuationSpacing } from '../utils/text'

interface PhraseEntry {
  source: string
  target: string
  tokens: string[]
}

function toCompactTokens(value: string): string[] {
  return tokenizePreservingSpacing(value)
    .filter((token) => !/^\s+$/u.test(token))
    .map((token) => token.toLowerCase())
}

function buildPhraseEntries(dictionary: Record<string, string>): PhraseEntry[] {
  return Object.entries(dictionary)
    .map(([source, target]) => ({
      source,
      target,
      tokens: toCompactTokens(source),
    }))
    .sort(
      (left, right) =>
        right.tokens.length - left.tokens.length ||
        right.source.length - left.source.length,
    )
}

export function translatePhrases(
  value: string,
  dictionary: Record<string, string>,
): TranslationPassResult {
  const originalTokens = tokenizePreservingSpacing(value).filter(
    (token) => !/^\s+$/u.test(token),
  )
  const normalizedTokens = originalTokens.map((token) => token.toLowerCase())
  const entries = buildPhraseEntries(dictionary)
  const matchedKeys: string[] = []
  const outputSegments: string[] = []

  let index = 0

  while (index < normalizedTokens.length) {
    const match = entries.find((entry) =>
      entry.tokens.every((token, offset) => normalizedTokens[index + offset] === token),
    )

    if (match) {
      outputSegments.push(match.target)
      matchedKeys.push(match.source)
      index += match.tokens.length
      continue
    }

    outputSegments.push(originalTokens[index])
    index += 1
  }

  return {
    text: fixPunctuationSpacing(outputSegments.join(' ')),
    matchedKeys,
    unknownTokens: [],
    translatedTokens: matchedKeys.length,
    candidateTokens: matchedKeys.length,
  }
}
