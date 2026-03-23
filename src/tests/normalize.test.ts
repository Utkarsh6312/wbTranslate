import { describe, expect, it } from 'vitest'
import { normalizeInput } from '../engine/normalize'

describe('normalizeInput', () => {
  it('normalizes Roman Bengali single-token variants', () => {
    expect(normalizeInput('valo', 'roman_bengali').text).toBe('bhalo')
    expect(normalizeInput('kothai', 'roman_bengali').text).toBe('kothay')
    expect(normalizeInput('bhalobasi', 'roman_bengali').text).toBe('bhalobashi')
  })

  it('normalizes Roman Bengali phrase-level casual forms', () => {
    expect(normalizeInput('bujhtesi na', 'roman_bengali').text).toBe('bujhte parchi na')
    expect(normalizeInput('ki kortesi', 'roman_bengali').text).toBe('ki korchi')
  })

  it('normalizes Hinglish core variants predictably', () => {
    expect(normalizeInput('mai hu', 'hinglish').text).toBe('main hoon')
    expect(normalizeInput('tm tmse pyar krte ho', 'hinglish').text).toBe(
      'tum tumse pyaar karte ho',
    )
  })

  it('normalizes Hinglish phrase-level forms without touching unrelated words', () => {
    expect(normalizeInput('kar raha hu', 'hinglish').text).toBe('kar raha hoon')
    expect(normalizeInput('mail hu', 'hinglish').text).toBe('mail hoon')
    expect(normalizeInput('html', 'hinglish').text).toBe('html')
  })

  it('trims repeated spaces and fixes punctuation spacing', () => {
    expect(normalizeInput('ami   bhalo  achi !', 'roman_bengali').text).toBe(
      'ami bhalo achi!',
    )
  })

  it('normalizes smart quotes and Bengali sentence punctuation', () => {
    expect(normalizeInput('“ami”।', 'roman_bengali').text).toBe('"ami".')
  })
})
