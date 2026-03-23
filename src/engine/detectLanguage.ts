import type { DetectionResult, LanguageType } from './types'
import { scoreLexiconHits, normalizedTokenScore } from './scoring'
import { clamp, uniqueStrings } from '../utils/text'

const BENGALI_REGEX = /[\u0980-\u09FF]/u

const romanSignals: Record<string, number> = {
  ami: 1.7,
  tumi: 1.7,
  apni: 1.8,
  bhalo: 1.4,
  valo: 1.2,
  kothay: 1.5,
  tomar: 1.5,
  amar: 1.5,
  keno: 1.3,
  ki: 0.8,
  jacchi: 1.5,
  korchi: 1.5,
  bhalobashi: 1.8,
  achi: 1.2,
  acho: 1.2,
  bangla: 1.2,
}

const hinglishSignals: Record<string, number> = {
  main: 1.8,
  mai: 1.6,
  tum: 1.6,
  aap: 1.6,
  kya: 1.2,
  kahan: 1.4,
  kyun: 1.3,
  pyaar: 1.6,
  hoon: 1.4,
  hu: 1.2,
  raha: 1.5,
  rahi: 1.5,
  kar: 0.8,
  karte: 1.2,
  hai: 1.1,
  hain: 1.2,
  mujhe: 1.3,
}

function tokenizeLowercase(text: string): string[] {
  return (text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? []).filter(Boolean)
}

function getLatinPatternScore(tokens: string[], pattern: RegExp) {
  return tokens.reduce((score, token) => score + (pattern.test(token) ? 0.35 : 0), 0)
}

function decideLanguage(
  bengaliWeight: number,
  romanWeight: number,
  hinglishWeight: number,
): LanguageType {
  if (bengaliWeight > 0) {
    return 'bengali_script'
  }

  if (romanWeight === 0 && hinglishWeight === 0) {
    return 'unknown'
  }

  return romanWeight >= hinglishWeight ? 'roman_bengali' : 'hinglish'
}

export function detectLanguage(input: string): DetectionResult {
  const trimmed = input.trim()

  if (!trimmed) {
    return {
      language: 'unknown',
      confidence: 0,
      signals: ['Empty input'],
    }
  }

  const bengaliChars = [...trimmed].filter((character) => BENGALI_REGEX.test(character)).length
  const tokens = tokenizeLowercase(trimmed)

  if (tokens.length === 0 && bengaliChars === 0) {
    return {
      language: 'unknown',
      confidence: 0,
      signals: ['No alphabetic tokens found'],
    }
  }

  const romanLexiconScore = scoreLexiconHits(tokens, romanSignals)
  const hinglishLexiconScore = scoreLexiconHits(tokens, hinglishSignals)
  const romanPatternScore = getLatinPatternScore(tokens, /(chi|cho|ben|bo|bashi|keno|kothay)$/u)
  const hinglishPatternScore = getLatinPatternScore(
    tokens,
    /(hoon|hai|hain|raha|rahi|kar|karta|karte|pyaar)$/u,
  )

  const bengaliWeight = bengaliChars > 0 ? 3 + bengaliChars * 0.18 : 0
  const romanWeight = romanLexiconScore + romanPatternScore
  const hinglishWeight = hinglishLexiconScore + hinglishPatternScore
  const language = decideLanguage(bengaliWeight, romanWeight, hinglishWeight)
  const topWeight = Math.max(bengaliWeight, romanWeight, hinglishWeight)
  const runnerUp = [bengaliWeight, romanWeight, hinglishWeight]
    .sort((left, right) => right - left)[1]
  const confidenceBase =
    language === 'bengali_script'
      ? clamp(0.72 + bengaliChars * 0.02, 0, 0.99)
      : clamp(
          normalizedTokenScore(topWeight, tokens.length) +
            clamp((topWeight - runnerUp) / Math.max(topWeight, 1), 0, 0.45),
          0.18,
          0.97,
        )
  const mixedLatinPenalty =
    bengaliWeight === 0 && romanLexiconScore > 0.8 && hinglishLexiconScore > 0.8 ? 0.25 : 0

  const signals = uniqueStrings([
    bengaliChars > 0 ? `Detected Bengali Unicode characters (${bengaliChars})` : '',
    romanLexiconScore > 0 ? `Roman Bengali signal score ${romanLexiconScore.toFixed(1)}` : '',
    hinglishLexiconScore > 0 ? `Hinglish signal score ${hinglishLexiconScore.toFixed(1)}` : '',
    bengaliWeight === 0 && romanLexiconScore > 0.8 && hinglishLexiconScore > 0.8
      ? 'Mixed Latin-script signals; confidence reduced'
      : '',
  ])

  return {
    language,
    confidence: Number(clamp(confidenceBase - mixedLatinPenalty, 0.12, 0.97).toFixed(2)),
    signals,
  }
}
