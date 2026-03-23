import type { TranslationPassResult } from './types'
import { isWordToken, tokenizePreservingSpacing } from '../utils/tokenize'
import { fixPunctuationSpacing, uniqueStrings } from '../utils/text'

export function translateWords(
  value: string,
  dictionary: Record<string, string>,
  options?: {
    skipWords?: Set<string>
  },
): TranslationPassResult {
  const tokens = tokenizePreservingSpacing(value)
  const unknownTokens: string[] = []
  let translatedTokens = 0
  let candidateTokens = 0

  const next = tokens
    .map((token) => {
      if (!isWordToken(token) || !/[a-z]/iu.test(token)) {
        return token
      }

      const normalizedToken = token.toLowerCase()

      if (options?.skipWords?.has(normalizedToken)) {
        return token
      }

      candidateTokens += 1
      const replacement = dictionary[normalizedToken]

      if (!replacement) {
        unknownTokens.push(token)
        return token
      }

      translatedTokens += 1
      return replacement
    })
    .join('')

  return {
    text: fixPunctuationSpacing(next),
    matchedKeys: [],
    unknownTokens: uniqueStrings(unknownTokens),
    translatedTokens,
    candidateTokens,
  }
}
