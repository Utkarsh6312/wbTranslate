import bnChars from '../data/bnChars.json'
import bnSpecialCases from '../data/bnSpecialCases.json'
import { normalizeInput } from './normalize'

const consonants = bnChars.consonants as Record<string, string>
const vowelSigns = bnChars.vowelSigns as Record<string, string>
const independentVowels = bnChars.independentVowels as Record<string, string>
const punctuation = bnChars.punctuation as Record<string, string>
const wordOverrides = bnSpecialCases.wordOverrides as Record<string, string>
const multiChar = Object.entries(
  bnSpecialCases.multiChar as Record<string, string>,
).sort(([left], [right]) => right.length - left.length)
const specialStarts = new Set(multiChar.map(([value]) => value[0]))

function isBengaliWord(value: string) {
  return /[\u0980-\u09FF]/u.test(value)
}

function transliterateWord(word: string): string {
  if (wordOverrides[word]) {
    return wordOverrides[word]
  }

  let output = ''

  for (let index = 0; index < word.length; index += 1) {
    const slice = word.slice(index)
    const match = multiChar.find(([pattern]) => slice.startsWith(pattern))

    if (match) {
      output += match[1]
      index += match[0].length - 1
      continue
    }

    const character = word[index]
    const next = word[index + 1]

    if (independentVowels[character]) {
      output += independentVowels[character]
      continue
    }

    if (punctuation[character]) {
      output += punctuation[character]
      continue
    }

    if (character === '্') {
      continue
    }

    if (vowelSigns[character]) {
      output += vowelSigns[character]
      continue
    }

    if (character === 'ং') {
      output += 'ng'
      continue
    }

    if (character === 'ঃ') {
      output += 'h'
      continue
    }

    if (character === 'ঁ') {
      output += 'n'
      continue
    }

    if (consonants[character]) {
      const base = consonants[character]

      if (next && vowelSigns[next]) {
        output += base + vowelSigns[next]
        index += 1
        continue
      }

      if (next === '্') {
        output += base
        index += 1
        continue
      }

      if (
        next &&
        (consonants[next] || next === 'ং' || next === 'ঃ' || next === 'ঁ' || specialStarts.has(next))
      ) {
        output += `${base}${bnSpecialCases.inherentVowel}`
        continue
      }

      output += base
      continue
    }

    output += character
  }

  return output
}

export function transliterateBnToRoman(value: string): string {
  const tokens = value.match(/[\u0980-\u09FF]+|[^\u0980-\u09FF]+/gu) ?? []
  const transliterated = tokens
    .map((token) => (isBengaliWord(token) ? transliterateWord(token) : token))
    .join('')

  return normalizeInput(transliterated, 'roman_bengali').text
}
