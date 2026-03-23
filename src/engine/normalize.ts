import variants from '../data/normalizationVariants.json'
import type { LanguageType } from './types'
import {
  cleanBaseText,
  collapseWhitespace,
  escapeRegExp,
  uniqueStrings,
} from '../utils/text'

interface NormalizeResult {
  text: string
  applied: string[]
}

type VariantBucket = 'shared' | 'roman_bengali' | 'hinglish'

interface VariantConfig {
  tokens?: Record<string, string>
  phrases?: Record<string, string>
}

function sortRules(record: Record<string, string> | undefined) {
  return Object.entries(record ?? {}).sort(
    ([left], [right]) =>
      right.split(/\s+/).length - left.split(/\s+/).length || right.length - left.length,
  )
}

function applyPhraseRules(value: string, rules: Record<string, string>, label: string) {
  let next = value
  const applied: string[] = []

  for (const [source, target] of sortRules(rules)) {
    const pattern = new RegExp(
      `(?<![\\p{L}\\p{N}])${escapeRegExp(source)}(?![\\p{L}\\p{N}])`,
      'giu',
    )

    if (!pattern.test(next)) {
      continue
    }

    next = next.replace(pattern, target)
    applied.push(`${label}: ${source} -> ${target}`)
  }

  return { value: next, applied }
}

function applyTokenRules(value: string, rules: Record<string, string>, label: string) {
  let next = value
  const applied: string[] = []

  for (const [source, target] of sortRules(rules)) {
    const pattern = new RegExp(
      `(?<![\\p{L}\\p{N}])${escapeRegExp(source)}(?![\\p{L}\\p{N}])`,
      'giu',
    )

    if (!pattern.test(next)) {
      continue
    }

    next = next.replace(pattern, target)
    applied.push(`${label}: ${source} -> ${target}`)
  }

  return { value: next, applied }
}

function getBuckets(language: LanguageType): VariantBucket[] {
  if (language === 'roman_bengali') {
    return ['shared', 'roman_bengali']
  }

  if (language === 'hinglish') {
    return ['shared', 'hinglish']
  }

  return ['shared']
}

function getVariantConfig(bucket: VariantBucket): VariantConfig {
  return variants[bucket] as VariantConfig
}

export function normalizeForLookup(value: string): string {
  return collapseWhitespace(cleanBaseText(value).toLowerCase())
}

export function normalizeInput(value: string, language: LanguageType): NormalizeResult {
  const base = cleanBaseText(value)
  const workingLanguage =
    language === 'unknown' && !/[\u0980-\u09FF]/u.test(base) ? 'roman_bengali' : language
  const lowerCased = workingLanguage === 'bengali_script' ? base : base.toLowerCase()

  let next = collapseWhitespace(lowerCased)
  const applied: string[] = []

  for (const bucket of getBuckets(workingLanguage)) {
    const config = getVariantConfig(bucket)
    const phraseResult = applyPhraseRules(next, config.phrases ?? {}, `${bucket} phrase`)
    next = collapseWhitespace(phraseResult.value)
    applied.push(...phraseResult.applied)

    const tokenResult = applyTokenRules(next, config.tokens ?? {}, `${bucket} token`)
    next = collapseWhitespace(tokenResult.value)
    applied.push(...tokenResult.applied)
  }

  return {
    text: collapseWhitespace(next),
    applied: uniqueStrings(applied),
  }
}
