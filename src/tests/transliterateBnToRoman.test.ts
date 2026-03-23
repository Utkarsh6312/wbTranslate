import { describe, expect, it } from 'vitest'
import { transliterateBnToRoman } from '../engine/transliterateBnToRoman'

describe('transliterateBnToRoman', () => {
  it('transliterates common conversational words with the practical scheme', () => {
    expect(transliterateBnToRoman('\u0986\u09AE\u09BF')).toBe('ami')
    expect(transliterateBnToRoman('\u09AC\u09BE\u0982\u09B2\u09BE')).toBe('bangla')
    expect(transliterateBnToRoman('\u099A\u09BE')).toBe('cha')
    expect(transliterateBnToRoman('\u09AB\u09CB\u09A8')).toBe('fon')
  })

  it('keeps common verb forms and location words consistent', () => {
    expect(
      transliterateBnToRoman(
        '\u09A4\u09C1\u09AE\u09BF \u0995\u09A5\u09BE\u09AF\u09BC \u09AF\u09BE\u099A\u09CD\u099B\u09CB',
      ),
    ).toBe('tumi kothay jaccho')

    expect(
      transliterateBnToRoman(
        '\u0986\u09AE\u09BF \u09AC\u09BE\u09A1\u09BC\u09BF \u09AF\u09BE\u099A\u09CD\u099B\u09BF',
      ),
    ).toBe('ami bari jacchi')
  })

  it('handles practical conjunct and cluster outputs for common words', () => {
    expect(transliterateBnToRoman('\u09AA\u09CD\u09B0\u09B6\u09CD\u09A8')).toBe('proshno')
    expect(transliterateBnToRoman('\u09B6\u09CD\u09B0\u09A6\u09CD\u09A7\u09BE')).toBe(
      'shraddha',
    )
    expect(transliterateBnToRoman('\u09A4\u09CD\u09B0\u09C1\u099F\u09BF')).toBe('truti')
  })

  it('handles practical nasal and visarga-heavy words', () => {
    expect(transliterateBnToRoman('\u09B8\u0982\u09AC\u09BE\u09A6')).toBe('shongbad')
    expect(transliterateBnToRoman('\u099A\u09BE\u0981\u09A6')).toBe('chand')
    expect(transliterateBnToRoman('\u09A6\u09C1\u0983\u0996')).toBe('dukkho')
  })
})
