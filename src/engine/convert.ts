import hinglishPhrases from '../data/hinglishPhrasesToRomanBn.json'
import hinglishWords from '../data/hinglishWordsToRomanBn.json'
import romanPhrases from '../data/romanBnPhrasesToHinglish.json'
import romanWords from '../data/romanBnWordsToHinglish.json'
import { mergeDictionaryBundles } from '../utils/jsonMerge'
import { clamp, uniqueStrings } from '../utils/text'
import { applyGrammarPatterns } from './applyGrammarPatterns'
import { cleanupOutput } from './cleanupOutput'
import { detectLanguage } from './detectLanguage'
import { normalizeInput } from './normalize'
import { translatePhrases } from './translatePhrases'
import { transliterateBnToRoman } from './transliterateBnToRoman'
import { translateWords } from './translateWords'
import type {
  ConversionOptions,
  ConversionResult,
  DictionaryBundle,
  LanguageType,
} from './types'

const DEFAULT_ROMAN_TO_HINGLISH: DictionaryBundle = {
  words: romanWords,
  phrases: romanPhrases,
}

const DEFAULT_HINGLISH_TO_ROMAN: DictionaryBundle = {
  words: hinglishWords,
  phrases: hinglishPhrases,
}

function confidenceFromPasses(
  detectionConfidence: number,
  phraseMatches: number,
  grammarMatches: number,
  translatedTokens: number,
  candidateTokens: number,
  warnings: string[],
) {
  const tokenCoverage =
    candidateTokens === 0 ? 0.2 : translatedTokens / Math.max(candidateTokens, 1)
  const fallbackPenalty =
    candidateTokens > 0 && phraseMatches === 0
      ? Math.min((candidateTokens - translatedTokens) * 0.02, 0.1)
      : 0

  return clamp(
    detectionConfidence * 0.4 +
      Math.min(phraseMatches * 0.12, 0.42) +
      Math.min(grammarMatches * 0.07, 0.16) +
      tokenCoverage * 0.14 -
      warnings.length * 0.03 -
      fallbackPenalty,
    0.12,
    0.99,
  )
}

function collectTargetWords(bundle: DictionaryBundle): Set<string> {
  return new Set(
    [...Object.values(bundle.words), ...Object.values(bundle.phrases)]
      .flatMap((value) => value.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [])
      .filter(Boolean),
  )
}

function translateRomanToHinglish(value: string, options: ConversionOptions) {
  const bundle = mergeDictionaryBundles(
    DEFAULT_ROMAN_TO_HINGLISH,
    options.customDictionary,
    options.preferCustomDictionary ?? true,
  )
  const skipWords = collectTargetWords(DEFAULT_ROMAN_TO_HINGLISH)

  const phrasePass = translatePhrases(value, bundle.phrases)
  const grammarPass = applyGrammarPatterns(
    phrasePass.text,
    'roman_to_hinglish',
    options.gender,
  )
  const allowWordFallback =
    !options.strictPhraseFirst ||
    phrasePass.matchedKeys.length > 0 ||
    grammarPass.appliedPatterns.length > 0
  const wordPass = allowWordFallback
    ? translateWords(grammarPass.text, bundle.words, { skipWords })
    : {
        text: grammarPass.text,
        matchedKeys: [],
        unknownTokens: [],
        translatedTokens: 0,
        candidateTokens: 0,
      }

  return {
    output: cleanupOutput(wordPass.text, 'hinglish', options.style, options.gender),
    phrasePass,
    grammarPass,
    wordPass,
    warnings: allowWordFallback
      ? []
      : ['Strict phrase-first mode kept unmatched text mostly unchanged.'],
  }
}

function translateHinglishToRoman(value: string, options: ConversionOptions) {
  const bundle = mergeDictionaryBundles(
    DEFAULT_HINGLISH_TO_ROMAN,
    options.customDictionary,
    options.preferCustomDictionary ?? true,
  )
  const skipWords = collectTargetWords(DEFAULT_HINGLISH_TO_ROMAN)

  const phrasePass = translatePhrases(value, bundle.phrases)
  const grammarPass = applyGrammarPatterns(
    phrasePass.text,
    'hinglish_to_roman',
    options.gender,
  )
  const allowWordFallback =
    !options.strictPhraseFirst ||
    phrasePass.matchedKeys.length > 0 ||
    grammarPass.appliedPatterns.length > 0
  const wordPass = allowWordFallback
    ? translateWords(grammarPass.text, bundle.words, { skipWords })
    : {
        text: grammarPass.text,
        matchedKeys: [],
        unknownTokens: [],
        translatedTokens: 0,
        candidateTokens: 0,
      }

  return {
    output: cleanupOutput(wordPass.text, 'roman_bengali', options.style, options.gender),
    phrasePass,
    grammarPass,
    wordPass,
    warnings: allowWordFallback
      ? []
      : ['Strict phrase-first mode kept unmatched text mostly unchanged.'],
  }
}

function resolveSourceLanguage(
  input: string,
  options: ConversionOptions,
): { sourceLanguage: LanguageType; detection: ConversionResult['detectedLanguage'] } {
  const detection = detectLanguage(input)

  if (options.sourceLanguage && options.sourceLanguage !== 'unknown') {
    return {
      sourceLanguage: options.sourceLanguage,
      detection: {
        ...detection,
        signals: uniqueStrings([
          ...detection.signals,
          `Manual override used: ${options.sourceLanguage}`,
        ]),
      },
    }
  }

  if (detection.language !== 'unknown') {
    return {
      sourceLanguage: detection.language,
      detection,
    }
  }

  return {
    sourceLanguage: options.outputMode === 'hinglish' ? 'roman_bengali' : 'hinglish',
    detection: {
      ...detection,
      signals: uniqueStrings([
        ...detection.signals,
        'Best-effort fallback used for unknown input',
      ]),
    },
  }
}

export function convertText(
  input: string,
  options: ConversionOptions,
): ConversionResult {
  const { sourceLanguage, detection } = resolveSourceLanguage(input, options)
  const warnings: string[] = []
  const steps: string[] = []

  if (!input.trim()) {
    return {
      input,
      normalizedInput: '',
      detectedLanguage: detection,
      output: '',
      confidence: 0,
      steps: ['No conversion run because the input is empty.'],
      warnings: ['Enter some text to convert.'],
    }
  }

  if (detection.confidence < 0.55 && !options.sourceLanguage) {
    warnings.push('Low confidence detection. You can manually choose the input type.')
  }

  const normalized = normalizeInput(input, sourceLanguage)
  let normalizedInput = normalized.text
  let intermediateRomanBengali: string | undefined
  let output = normalizedInput
  let phraseMatches = 0
  let grammarMatches = 0
  let translatedTokens = 0
  let candidateTokens = 0
  let unknownTokens: string[] = []

  steps.push(`Normalized input for ${sourceLanguage.replace(/_/g, ' ')}`)

  if (sourceLanguage === 'bengali_script') {
    intermediateRomanBengali = transliterateBnToRoman(normalizedInput)
    steps.push('Transliterated Bengali script into Roman Bengali')

    if (options.outputMode === 'roman_bengali') {
      output = cleanupOutput(
        intermediateRomanBengali,
        'roman_bengali',
        options.style,
        options.gender,
      )
    } else {
      const romanNormalized = normalizeInput(intermediateRomanBengali, 'roman_bengali').text
      const result = translateRomanToHinglish(romanNormalized, options)
      output = result.output
      phraseMatches = result.phrasePass.matchedKeys.length
      grammarMatches = result.grammarPass.appliedPatterns.length
      translatedTokens = result.wordPass.translatedTokens
      candidateTokens = result.wordPass.candidateTokens
      unknownTokens = result.wordPass.unknownTokens
      warnings.push(...result.warnings)
      steps.push(`Applied ${phraseMatches} phrase match(es)`)
      steps.push(`Applied ${grammarMatches} grammar pattern(s)`)
    }
  } else if (sourceLanguage === 'roman_bengali') {
    normalizedInput = normalizeInput(normalizedInput, 'roman_bengali').text

    if (options.outputMode === 'roman_bengali') {
      output = cleanupOutput(normalizedInput, 'roman_bengali', options.style, options.gender)
      steps.push('Kept Roman Bengali output in normalized form')
    } else {
      const result = translateRomanToHinglish(normalizedInput, options)
      output = result.output
      phraseMatches = result.phrasePass.matchedKeys.length
      grammarMatches = result.grammarPass.appliedPatterns.length
      translatedTokens = result.wordPass.translatedTokens
      candidateTokens = result.wordPass.candidateTokens
      unknownTokens = result.wordPass.unknownTokens
      warnings.push(...result.warnings)
      steps.push(`Applied ${phraseMatches} phrase match(es)`)
      steps.push(`Applied ${grammarMatches} grammar pattern(s)`)
    }
  } else if (sourceLanguage === 'hinglish') {
    normalizedInput = normalizeInput(normalizedInput, 'hinglish').text

    if (options.outputMode === 'hinglish') {
      output = cleanupOutput(normalizedInput, 'hinglish', options.style, options.gender)
      steps.push('Kept Hinglish output in normalized form')
    } else {
      const result = translateHinglishToRoman(normalizedInput, options)
      output = result.output
      phraseMatches = result.phrasePass.matchedKeys.length
      grammarMatches = result.grammarPass.appliedPatterns.length
      translatedTokens = result.wordPass.translatedTokens
      candidateTokens = result.wordPass.candidateTokens
      unknownTokens = result.wordPass.unknownTokens
      warnings.push(...result.warnings)
      steps.push(`Applied ${phraseMatches} phrase match(es)`)
      steps.push(`Applied ${grammarMatches} grammar pattern(s)`)
    }
  } else {
    output = cleanupOutput(normalizedInput, options.outputMode, options.style, options.gender)
    warnings.push('Unknown input type. Returned best-effort normalized text.')
  }

  if (normalized.applied.length > 0) {
    steps.push(`Applied ${normalized.applied.length} normalization rule(s)`)
  }

  if (unknownTokens.length > 0) {
    warnings.push('Some words were passed through unchanged.')
    steps.push(`Fallback left ${unknownTokens.length} token(s) unchanged`)
  }

  return {
    input,
    normalizedInput,
    detectedLanguage: detection,
    intermediateRomanBengali:
      options.showIntermediate || sourceLanguage === 'bengali_script'
        ? intermediateRomanBengali
        : undefined,
    output,
    confidence: Number(
      confidenceFromPasses(
        detection.confidence,
        phraseMatches,
        grammarMatches,
        translatedTokens,
        candidateTokens,
        warnings,
      ).toFixed(2),
    ),
    steps,
    warnings: uniqueStrings(warnings),
  }
}
