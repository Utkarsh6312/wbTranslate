import type { DetectionResult, LanguageType } from '../engine/types'

const labels: Record<LanguageType, string> = {
  bengali_script: 'Bengali script',
  roman_bengali: 'Roman Bengali',
  hinglish: 'Hinglish',
  unknown: 'Unknown',
}

interface DetectionBadgeProps {
  result: DetectionResult
}

export function DetectionBadge({ result }: DetectionBadgeProps) {
  const confidencePercent = Math.round(result.confidence * 100)
  const isLowConfidence = result.confidence < 0.55

  return (
    <div
      className={`detection-badge ${isLowConfidence ? 'detection-badge--warning' : ''}`}
      aria-live="polite"
    >
      <span>Detected: {labels[result.language]}</span>
      <strong>({confidencePercent}%)</strong>
      {isLowConfidence ? <em>Low confidence</em> : null}
    </div>
  )
}
