import type { ConversionResult } from '../engine/types'

interface OutputPanelProps {
  result: ConversionResult | null
  onCopy: () => void
  onDownload: () => void
}

export function OutputPanel({ result, onCopy, onDownload }: OutputPanelProps) {
  const hasOutput = Boolean(result?.output.trim())

  return (
    <section className="output-panel">
      <div className="panel-heading">
        <div>
          <h2>Output</h2>
          <p>Runs fully in your browser.</p>
        </div>
        <div className="button-row">
          <button
            type="button"
            className="button button--ghost"
            onClick={onCopy}
            disabled={!hasOutput}
          >
            Copy
          </button>
          <button
            type="button"
            className="button button--ghost"
            onClick={onDownload}
            disabled={!hasOutput}
          >
            Download .txt
          </button>
        </div>
      </div>

      <label className="field">
        <span className="field__label">Converted text</span>
        <textarea
          className="textarea textarea--output"
          readOnly
          value={result?.output ?? ''}
          placeholder="Converted text appears here"
          rows={7}
        />
      </label>
    </section>
  )
}
