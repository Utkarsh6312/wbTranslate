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
})
