import type {
  ConversionResult,
  GenderPreference,
  LanguageType,
  OutputMode,
  OutputStyle,
} from '../engine/types'
import { AdvancedOptions } from './AdvancedOptions'
import { DetectionBadge } from './DetectionBadge'
import { OutputPanel } from './OutputPanel'

interface ConverterCardProps {
  input: string
  onInputChange: (value: string) => void
  manualSource: LanguageType | 'unknown'
  onManualSourceChange: (value: LanguageType | 'unknown') => void
  outputMode: OutputMode
  onOutputModeChange: (value: OutputMode) => void
  style: OutputStyle
  onStyleChange: (value: OutputStyle) => void
  gender: GenderPreference
  onGenderChange: (value: GenderPreference) => void
  result: ConversionResult | null
  onConvert: () => void
  onSwap: () => void
  onClear: () => void
  onCopyOutput: () => void
  onDownloadOutput: () => void
  showDetectedLanguage: boolean
  showNormalizedInput: boolean
  showIntermediateRoman: boolean
  showConfidenceSummary: boolean
  strictPhraseFirst: boolean
  preferCustomDictionary: boolean
  onToggleAdvanced: (
    key:
      | 'showDetectedLanguage'
      | 'showNormalizedInput'
      | 'showIntermediateRoman'
      | 'showConfidenceSummary'
      | 'strictPhraseFirst'
      | 'preferCustomDictionary',
  ) => void
}

export function ConverterCard({
  input,
  onInputChange,
  manualSource,
  onManualSourceChange,
  outputMode,
  onOutputModeChange,
  style,
  onStyleChange,
  gender,
  onGenderChange,
  result,
  onConvert,
  onSwap,
  onClear,
  onCopyOutput,
  onDownloadOutput,
  showDetectedLanguage,
  showNormalizedInput,
  showIntermediateRoman,
  showConfidenceSummary,
  strictPhraseFirst,
  preferCustomDictionary,
  onToggleAdvanced,
}: ConverterCardProps) {
  return (
    <section className="panel panel--converter" id="converter">
      <div className="panel-heading">
        <div>
          <h2>Converter</h2>
          <p>Paste Bengali, Roman Bengali, or Hinglish text.</p>
        </div>
      </div>

      <div className="converter-grid">
        <div className="converter-grid__input">
          <label className="field">
            <span className="field__label">Input</span>
            <textarea
              className="textarea"
              value={input}
              onChange={(event) => onInputChange(event.target.value)}
              placeholder="Paste Bengali, Roman Bengali, or Hinglish text"
              rows={8}
            />
          </label>

          {showDetectedLanguage && result ? (
            <DetectionBadge result={result.detectedLanguage} />
          ) : null}

          <div className="control-grid">
            <label className="field">
              <span className="field__label">Manual input type</span>
              <select
                className="select"
                value={manualSource}
                onChange={(event) =>
                  onManualSourceChange(event.target.value as LanguageType | 'unknown')
                }
              >
                <option value="unknown">Auto detect</option>
                <option value="bengali_script">Bengali script</option>
                <option value="roman_bengali">Roman Bengali</option>
                <option value="hinglish">Hinglish</option>
              </select>
            </label>

            <label className="field">
              <span className="field__label">Output mode</span>
              <select
                className="select"
                value={outputMode}
                onChange={(event) => onOutputModeChange(event.target.value as OutputMode)}
              >
                <option value="roman_bengali">Roman Bengali</option>
                <option value="hinglish">Hinglish</option>
              </select>
            </label>

            <label className="field">
              <span className="field__label">Style</span>
              <select
                className="select"
                value={style}
                onChange={(event) => onStyleChange(event.target.value as OutputStyle)}
              >
                <option value="natural">Natural</option>
                <option value="literal">Literal</option>
                <option value="casual">Casual</option>
              </select>
            </label>

            <label className="field">
              <span className="field__label">Gender preference</span>
              <select
                className="select"
                value={gender}
                onChange={(event) => onGenderChange(event.target.value as GenderPreference)}
              >
                <option value="neutral">Neutral</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </label>
          </div>

          <div className="button-row button-row--spacious">
            <button type="button" className="button" onClick={onConvert}>
              Convert
            </button>
            <button type="button" className="button button--ghost" onClick={onSwap}>
              Swap
            </button>
            <button type="button" className="button button--ghost" onClick={onClear}>
              Clear
            </button>
          </div>

          <AdvancedOptions
            showDetectedLanguage={showDetectedLanguage}
            showNormalizedInput={showNormalizedInput}
            showIntermediateRoman={showIntermediateRoman}
            showConfidenceSummary={showConfidenceSummary}
            strictPhraseFirst={strictPhraseFirst}
            preferCustomDictionary={preferCustomDictionary}
            onToggle={onToggleAdvanced}
          />
        </div>

        <OutputPanel result={result} onCopy={onCopyOutput} onDownload={onDownloadOutput} />
      </div>

      {result ? (
        <div className="helper-grid">
          {showNormalizedInput ? (
            <article className="helper-card">
              <h3>Normalized input</h3>
              <p>{result.normalizedInput || '—'}</p>
            </article>
          ) : null}
          {showIntermediateRoman ? (
            <article className="helper-card">
              <h3>Intermediate Roman Bengali</h3>
              <p>{result.intermediateRomanBengali ?? 'Not needed for this path'}</p>
            </article>
          ) : null}
          {showConfidenceSummary ? (
            <article className="helper-card">
              <h3>Confidence summary</h3>
              <p>{Math.round(result.confidence * 100)}% overall confidence</p>
              <ul className="helper-list">
                {result.detectedLanguage.signals.map((signal) => (
                  <li key={signal}>{signal}</li>
                ))}
                {result.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </article>
          ) : null}
          {result.warnings.length > 0 ? (
            <article className="helper-card helper-card--warning">
              <h3>Warnings</h3>
              <ul className="helper-list">
                {result.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </article>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
