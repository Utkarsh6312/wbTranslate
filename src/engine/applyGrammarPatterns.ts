import patterns from '../data/grammarPatterns.json'
import type { GenderPreference, GrammarPattern } from './types'

interface GrammarPassResult {
  text: string
  appliedPatterns: string[]
}

export function applyGrammarPatterns(
  value: string,
  direction: GrammarPattern['direction'],
  gender: GenderPreference,
): GrammarPassResult {
  let text = value
  const appliedPatterns: string[] = []

  for (const pattern of patterns as GrammarPattern[]) {
    if (pattern.direction !== direction) {
      continue
    }

    const matcher = new RegExp(pattern.pattern, pattern.flags ?? 'iu')

    if (!matcher.test(text)) {
      continue
    }

    const replacement =
      pattern.replacements?.[gender] ??
      pattern.replacements?.neutral ??
      pattern.replacement

    if (!replacement) {
      continue
    }

    text = text.replace(matcher, replacement)
    appliedPatterns.push(pattern.id)
  }

  return {
    text,
    appliedPatterns,
  }
}
