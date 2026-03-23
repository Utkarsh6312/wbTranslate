interface AdvancedOptionsProps {
  showDetectedLanguage: boolean
  showNormalizedInput: boolean
  showIntermediateRoman: boolean
  showConfidenceSummary: boolean
  strictPhraseFirst: boolean
  preferCustomDictionary: boolean
  onToggle: (
    key:
      | 'showDetectedLanguage'
      | 'showNormalizedInput'
      | 'showIntermediateRoman'
      | 'showConfidenceSummary'
      | 'strictPhraseFirst'
      | 'preferCustomDictionary',
  ) => void
}

export function AdvancedOptions({
  showDetectedLanguage,
  showNormalizedInput,
  showIntermediateRoman,
  showConfidenceSummary,
  strictPhraseFirst,
  preferCustomDictionary,
  onToggle,
}: AdvancedOptionsProps) {
  return (
    <details className="advanced-panel">
      <summary>Advanced settings</summary>
      <div className="advanced-grid">
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={showDetectedLanguage}
            onChange={() => onToggle('showDetectedLanguage')}
          />
          <span>Show detected language</span>
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={showNormalizedInput}
            onChange={() => onToggle('showNormalizedInput')}
          />
          <span>Show normalized input</span>
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={showIntermediateRoman}
            onChange={() => onToggle('showIntermediateRoman')}
          />
          <span>Show intermediate Roman Bengali</span>
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={showConfidenceSummary}
            onChange={() => onToggle('showConfidenceSummary')}
          />
          <span>Show confidence summary</span>
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={strictPhraseFirst}
            onChange={() => onToggle('strictPhraseFirst')}
          />
          <span>Strict phrase-first mode</span>
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={preferCustomDictionary}
            onChange={() => onToggle('preferCustomDictionary')}
          />
          <span>Custom dictionary has priority</span>
        </label>
      </div>
    </details>
  )
}
