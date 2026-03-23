import { describe, expect, it } from 'vitest'
import { normalizeInput } from '../engine/normalize'

describe('normalizeInput', () => {
  it('normalizes Roman Bengali spelling variants', () => {
    expect(normalizeInput('valo', 'roman_bengali').text).toBe('bhalo')
  })

  it('normalizes Hinglish spelling variants', () => {
    expect(normalizeInput('mai hu', 'hinglish').text).toBe('main hoon')
  })

  it('trims repeated spaces and fixes punctuation spacing', () => {
    expect(normalizeInput('ami   bhalo  achi !', 'roman_bengali').text).toBe(
      'ami bhalo achi!',
    )
  })
})
