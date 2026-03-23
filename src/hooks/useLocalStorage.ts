import { useEffect, useMemo, useState } from 'react'

interface StorageEnvelope<T> {
  version: number
  value: T
}

interface UseLocalStorageOptions<T> {
  version: number
  migrate?: (unknownValue: unknown) => T
}

function safeRead<T>(
  key: string,
  defaultValue: T,
  options: UseLocalStorageOptions<T>,
): T {
  if (typeof window === 'undefined') {
    return defaultValue
  }

  try {
    const raw = window.localStorage.getItem(key)

    if (!raw) {
      return defaultValue
    }

    const parsed = JSON.parse(raw) as Partial<StorageEnvelope<T>>

    if (parsed.version === options.version && 'value' in parsed) {
      return parsed.value as T
    }

    if (options.migrate) {
      return options.migrate(parsed)
    }
  } catch {
    window.localStorage.removeItem(key)
  }

  return defaultValue
}

export function useLocalStorage<T>(
  key: string,
  defaultValue: T,
  options: UseLocalStorageOptions<T>,
) {
  const stableDefault = useMemo(() => defaultValue, [defaultValue])
  const [value, setValue] = useState<T>(() => safeRead(key, stableDefault, options))

  useEffect(() => {
    const payload: StorageEnvelope<T> = {
      version: options.version,
      value,
    }

    try {
      window.localStorage.setItem(key, JSON.stringify(payload))
    } catch {
      // Ignore quota or private mode failures and keep state in memory.
    }
  }, [key, options.version, value])

  const reset = () => {
    setValue(stableDefault)
    try {
      window.localStorage.removeItem(key)
    } catch {
      // Ignore storage removal failures.
    }
  }

  return [value, setValue, reset] as const
}
