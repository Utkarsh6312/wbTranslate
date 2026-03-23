import { describe, expect, it } from 'vitest'
import { convertText } from '../engine/convert'

describe('convertText', () => {
  it('converts Bengali script to Roman Bengali', () => {
    const result = convertText('আমি ভালো আছি', {
      outputMode: 'roman_bengali',
      style: 'natural',
      gender: 'neutral',
    })

    expect(result.output).toBe('ami bhalo achi')
  })

  it('converts Bengali script to Hinglish with Roman Bengali intermediate', () => {
    const result = convertText('আমি বাড়ি যাচ্ছি', {
      outputMode: 'hinglish',
      style: 'natural',
      gender: 'neutral',
      showIntermediate: true,
    })

    expect(result.output).toBe('main ghar ja raha hoon')
    expect(result.intermediateRomanBengali).toBe('ami bari jacchi')
  })

  it('converts Roman Bengali to Hinglish', () => {
    const result = convertText('ami tomake bhalobashi', {
      outputMode: 'hinglish',
      style: 'natural',
      gender: 'neutral',
    })

    expect(result.output).toBe('main tumse pyaar karta hoon')
  })

  it('converts Hinglish to Roman Bengali', () => {
    const result = convertText('main tumse pyaar karta hoon', {
      outputMode: 'roman_bengali',
      style: 'natural',
      gender: 'neutral',
    })

    expect(result.output).toBe('ami tomake bhalobashi')
  })
})
