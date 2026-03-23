import variants from '../data/normalizationVariants.json'
import type { LanguageType } from './types'
import { cleanBaseText, collapseWhitespace, escapeRegExp, uniqueStrings } from '../utils/text'

interface NormalizeResult {
  text: string
  applied: string[]
}

type VariantBucket = 'shared' | 'roman_bengali' | 'hinglish'

function applyVariantMap(
  value: string,
  replacements: Record<string, string>,
  label: string,
) {
  let next = value
  const applied: string[] = []

  for (const [source, target] of Object.entries(replacements).sort(
    ([left], [right]) => right.length - left.length,
  )) {
    const pattern =
      source.includes(' ') || /[^a-z0-9']/i.test(source)
        ? new RegExp(escapeRegExp(source), 'giu')
        : new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(source)}(?![\\p{L}\\p{N}])`, 'giu')

    if (pattern.test(next)) {
      next = next.replace(pattern, target)
      applied.push(`${label}: ${source} -> ${target}`)
    }
  }

  return {
    value: next,
    applied,
  }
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

export function normalizeForLookup(value: string): string {
  return collapseWhitespace(cleanBaseText(value).toLowerCase())
}

export function normalizeInput(value: string, language: LanguageType): NormalizeResult {
  const base = cleanBaseText(value)
  const workingLanguage =
    language === 'unknown' && !/[\u0980-\u09FF]/u.test(base) ? 'roman_bengali' : language
  const lowerCased =
    workingLanguage === 'bengali_script' ? base : base.toLowerCase()

  const applied: string[] = []
  let next = lowerCased

  for (const bucket of getBuckets(workingLanguage)) {
    const result = applyVariantMap(
      ` ${next} `,
      variants[bucket] as Record<string, string>,
      bucket,
    )

    next = collapseWhitespace(result.value)
    applied.push(...result.applied)
  }

  return {
    text: collapseWhitespace(next),
    applied: uniqueStrings(applied),
  }
}
