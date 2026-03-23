import { describe, expect, it } from 'vitest'
import { applyGrammarPatterns } from '../engine/applyGrammarPatterns'

describe('applyGrammarPatterns', () => {
  it('applies Roman Bengali to Hinglish grammar templates', () => {
    const result = applyGrammarPatterns('ami jacchi', 'roman_to_hinglish', 'neutral')

    expect(result.text).toBe('main ja raha hoon')
    expect(result.appliedPatterns).toContain('ami-jacchi')
  })

  it('applies Hinglish to Roman Bengali grammar templates', () => {
    const result = applyGrammarPatterns(
      'main ja raha hoon',
      'hinglish_to_roman',
      'neutral',
    )

    expect(result.text).toBe('ami jacchi')
    expect(result.appliedPatterns).toContain('main-ja-raha-hoon')
  })
})
