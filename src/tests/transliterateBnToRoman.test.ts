import { describe, expect, it } from 'vitest'
import { transliterateBnToRoman } from '../engine/transliterateBnToRoman'

describe('transliterateBnToRoman', () => {
  it('transliterates simple Bengali words', () => {
    expect(transliterateBnToRoman('আমি')).toBe('ami')
    expect(transliterateBnToRoman('বাংলা')).toBe('bangla')
  })

  it('transliterates a practical conversational sentence consistently', () => {
    expect(transliterateBnToRoman('তুমি কোথায় যাচ্ছো')).toBe('tumi kothay jaccho')
  })
})
