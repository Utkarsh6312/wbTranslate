export function collapseWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export function normalizeLineBreaks(value: string): string {
  return value.replace(/\r\n?/g, '\n')
}

export function normalizeQuotes(value: string): string {
  return value
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, '-')
}

export function fixPunctuationSpacing(value: string): string {
  return value
    .replace(/\s+([,.;!?])/g, '$1')
    .replace(/([,.;!?])(?!\s|$)/g, '$1 ')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

export function cleanBaseText(value: string): string {
  return fixPunctuationSpacing(
    collapseWhitespace(normalizeQuotes(normalizeLineBreaks(value)).replace(/[।॥]/g, '.')),
  )
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(Math.max(value, min), max)
}

export function uniqueStrings(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))]
}
