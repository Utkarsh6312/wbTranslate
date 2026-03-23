import type { GenderPreference, OutputMode, OutputStyle } from './types'
import { cleanBaseText, collapseWhitespace, escapeRegExp } from '../utils/text'

function applyReplacementMap(value: string, replacements: Record<string, string>) {
  let next = value

  for (const [source, target] of Object.entries(replacements)) {
    next = next.replace(new RegExp(`\\b${escapeRegExp(source)}\\b`, 'giu'), target)
  }

  return next
}

function applyGenderPreference(value: string, gender: GenderPreference) {
  if (gender !== 'female') {
    return value
  }

  return value
    .replace(/\bkar raha hoon\b/giu, 'kar rahi hoon')
    .replace(/\bja raha hoon\b/giu, 'ja rahi hoon')
    .replace(/\bkha raha hoon\b/giu, 'kha rahi hoon')
    .replace(/\bchahta hoon\b/giu, 'chahti hoon')
    .replace(/\bkarta hoon\b/giu, 'karti hoon')
    .replace(/\bkarunga\b/giu, 'karungi')
    .replace(/\bjaunga\b/giu, 'jaungi')
    .replace(/\bkhaunga\b/giu, 'khaungi')
    .replace(/\blaya hoon\b/giu, 'layi hoon')
}

export function cleanupOutput(
  value: string,
  outputMode: OutputMode,
  style: OutputStyle,
  gender: GenderPreference,
): string {
  let next = cleanBaseText(value)

  if (outputMode === 'hinglish') {
    next = applyGenderPreference(next, gender)

    if (style === 'natural') {
      next = applyReplacementMap(next, {
        'achha hoon': 'theek hoon',
        'achha ho': 'theek ho',
        'achha hai': 'theek hai',
        'bahut': 'bohot',
      })
    }

    if (style === 'casual') {
      next = applyReplacementMap(next, {
        main: 'mai',
        hoon: 'hu',
        kyun: 'kyu',
      })
    }
  }

  return collapseWhitespace(next)
}
