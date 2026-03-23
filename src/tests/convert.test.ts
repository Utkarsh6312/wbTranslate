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

  it('converts expanded daily-use Roman Bengali phrases', () => {
    const result = convertText('ami office e jacchi', {
      outputMode: 'hinglish',
      style: 'natural',
      gender: 'neutral',
    })

    expect(result.output).toBe('main office ja raha hoon')
  })

  it('does not warn when full phrase conversion already produced target-language tokens', () => {
    const result = convertText('ami bhalo achi', {
      outputMode: 'hinglish',
      style: 'natural',
      gender: 'neutral',
    })

    expect(result.output).toBe('main theek hoon')
    expect(result.warnings).not.toContain('Some words were passed through unchanged.')
  })

  it('gives phrase-driven conversions higher confidence than word fallback', () => {
    const phraseResult = convertText('ami bhalo achi', {
      outputMode: 'hinglish',
      style: 'natural',
      gender: 'neutral',
    })
    const fallbackResult = convertText('ami bhalo', {
      outputMode: 'hinglish',
      style: 'natural',
      gender: 'neutral',
    })

    expect(phraseResult.confidence).toBeGreaterThan(fallbackResult.confidence)
  })

  it('converts Hinglish to Roman Bengali', () => {
    const result = convertText('main tumse pyaar karta hoon', {
      outputMode: 'roman_bengali',
      style: 'natural',
      gender: 'neutral',
    })

    expect(result.output).toBe('ami tomake bhalobashi')
  })

  it('converts expanded daily-use Hinglish phrases', () => {
    const result = convertText('mujhe ek cup chai chahiye', {
      outputMode: 'roman_bengali',
      style: 'natural',
      gender: 'neutral',
    })

    expect(result.output).toBe('ami ek cup cha chai')
  })
})
