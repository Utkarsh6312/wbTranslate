export type LanguageType =
  | 'bengali_script'
  | 'roman_bengali'
  | 'hinglish'
  | 'unknown'

export type OutputMode = 'roman_bengali' | 'hinglish'
export type OutputStyle = 'natural' | 'literal' | 'casual'
export type GenderPreference = 'neutral' | 'male' | 'female'

export interface DetectionResult {
  language: LanguageType
  confidence: number
  signals: string[]
}

export interface DictionaryBundle {
  words: Record<string, string>
  phrases: Record<string, string>
}

export interface ConversionOptions {
  sourceLanguage?: LanguageType
  outputMode: OutputMode
  style: OutputStyle
  gender: GenderPreference
  showIntermediate?: boolean
  strictPhraseFirst?: boolean
  preferCustomDictionary?: boolean
  customDictionary?: Partial<DictionaryBundle>
}

export interface ConversionResult {
  input: string
  normalizedInput: string
  detectedLanguage: DetectionResult
  intermediateRomanBengali?: string
  output: string
  confidence: number
  steps: string[]
  warnings: string[]
}

export interface TranslationPassResult {
  text: string
  matchedKeys: string[]
  unknownTokens: string[]
  translatedTokens: number
  candidateTokens: number
}

export interface GrammarPattern {
  id: string
  direction: 'roman_to_hinglish' | 'hinglish_to_roman'
  description: string
  pattern: string
  flags?: string
  replacement?: string
  replacements?: Partial<Record<GenderPreference, string>>
}

export interface DictionaryEntry {
  id: string
  source: string
  target: string
}

export interface CustomDictionaryState {
  words: DictionaryEntry[]
  phrases: DictionaryEntry[]
}

export interface HistoryItem {
  id: string
  timestamp: string
  input: string
  output: string
  sourceLanguage: LanguageType
  outputMode: OutputMode
}
