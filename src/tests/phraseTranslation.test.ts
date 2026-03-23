import { describe, expect, it } from 'vitest'
import hinglishPhrases from '../data/hinglishPhrasesToRomanBn.json'
import romanPhrases from '../data/romanBnPhrasesToHinglish.json'
import { translatePhrases } from '../engine/translatePhrases'

describe('translatePhrases', () => {
  it('replaces Roman Bengali phrases with Hinglish phrases first', () => {
    const result = translatePhrases('ami bhalo achi', romanPhrases)

    expect(result.text).toBe('main theek hoon')
    expect(result.matchedKeys).toContain('ami bhalo achi')
  })

  it('replaces Hinglish phrases with Roman Bengali phrases first', () => {
    const result = translatePhrases('tum kaise ho', hinglishPhrases)

    expect(result.text).toBe('tumi kemon acho')
    expect(result.matchedKeys).toContain('tum kaise ho')
  })

  it('uses the longest phrase when shorter phrases overlap', () => {
    const result = translatePhrases('ami tomake bhalobashi', {
      ami: 'main',
      'ami tomake': 'main tumhe',
      'ami tomake bhalobashi': 'main tumse pyaar karta hoon',
    })

    expect(result.text).toBe('main tumse pyaar karta hoon')
    expect(result.matchedKeys).toEqual(['ami tomake bhalobashi'])
  })

  it('prevents incorrect partial overlap replacements', () => {
    const result = translatePhrases('tomar naam ki', {
      'naam ki': 'naam kya hai',
      'tomar naam ki': 'tumhara naam kya hai',
    })

    expect(result.text).toBe('tumhara naam kya hai')
    expect(result.matchedKeys).toEqual(['tomar naam ki'])
  })

  it('does not recursively re-translate already replaced phrase output', () => {
    const result = translatePhrases('ami bhalo achi, ami bhalo achi', romanPhrases)

    expect(result.text).toBe('main theek hoon, main theek hoon')
  })

  it('covers expanded conversational phrases in both directions', () => {
    expect(translatePhrases('nomoskar', romanPhrases).text).toBe('namaste')
    expect(translatePhrases('main office ja raha hoon', hinglishPhrases).text).toBe(
      'ami office e jacchi',
    )
  })
})
