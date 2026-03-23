export function tokenizePreservingSpacing(text: string): string[] {
  return text.match(/[\p{L}\p{N}'’]+|\s+|[^\s\p{L}\p{N}'’]+/gu) ?? []
}

export function isWordToken(token: string): boolean {
  return /[\p{L}\p{N}]/u.test(token) && !/^\s+$/u.test(token)
}
