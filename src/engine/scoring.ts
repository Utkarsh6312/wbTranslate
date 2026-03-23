import { clamp } from '../utils/text'

export function scoreLexiconHits(tokens: string[], lexicon: Record<string, number>) {
  return tokens.reduce(
    (accumulator, token) => accumulator + (lexicon[token] ?? 0),
    0,
  )
}

export function normalizedTokenScore(rawScore: number, tokenCount: number) {
  if (tokenCount === 0) {
    return 0
  }

  return clamp(rawScore / Math.max(tokenCount * 2, 1))
}
