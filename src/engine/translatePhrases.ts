import type { TranslationPassResult } from './types'
import { escapeRegExp, fixPunctuationSpacing } from '../utils/text'

export function translatePhrases(
  value: string,
  dictionary: Record<string, string>,
): TranslationPassResult {
  let text = value
  const matchedKeys: string[] = []

  const entries = Object.entries(dictionary).sort(
    ([left], [right]) => right.split(' ').length - left.split(' ').length || right.length - left.length,
  )

  for (const [source, target] of entries) {
    const matcher = new RegExp(
      `(^|[^\\p{L}\\p{N}])${escapeRegExp(source)}(?=$|[^\\p{L}\\p{N}])`,
      'giu',
    )

    let didMatch = false
    text = text.replace(matcher, (_match, prefix: string) => {
      didMatch = true
      return `${prefix}${target}`
    })

    if (didMatch) {
      matchedKeys.push(source)
    }
  }

  return {
    text: fixPunctuationSpacing(text),
    matchedKeys,
    unknownTokens: [],
    translatedTokens: matchedKeys.length,
    candidateTokens: matchedKeys.length,
  }
}
