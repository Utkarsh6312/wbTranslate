import { describe, expect, it } from 'vitest'
import { detectLanguage } from '../engine/detectLanguage'

describe('detectLanguage', () => {
  it('recognizes Bengali script input', () => {
    const result = detectLanguage('আমি ভালো আছি')

    expect(result.language).toBe('bengali_script')
    expect(result.confidence).toBeGreaterThan(0.7)
  })

  it('recognizes Roman Bengali input', () => {
    const result = detectLanguage('ami bhalo achi')

    expect(result.language).toBe('roman_bengali')
    expect(result.confidence).toBeGreaterThan(0.5)
  })

  it('recognizes Hinglish input', () => {
    const result = detectLanguage('main theek hoon')

    expect(result.language).toBe('hinglish')
    expect(result.confidence).toBeGreaterThan(0.5)
  })

  it('reduces confidence on mixed Latin-script signals', () => {
    const result = detectLanguage('ami tum kahan')

    expect(result.confidence).toBeLessThan(0.7)
    expect(result.signals.some((signal) => signal.includes('Mixed Latin-script'))).toBe(
      true,
    )
  })

  it('treats punctuation-only input as unknown with zero confidence', () => {
    const result = detectLanguage('...?!')

    expect(result.language).toBe('unknown')
    expect(result.confidence).toBe(0)
  })
})
