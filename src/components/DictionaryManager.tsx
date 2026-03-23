import { useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import type { CustomDictionaryState, DictionaryEntry } from '../engine/types'
import { downloadTextFile } from '../utils/download'

interface DictionaryManagerProps {
  state: CustomDictionaryState
  onSave: (
    kind: keyof CustomDictionaryState,
    entry: Partial<DictionaryEntry>,
  ) => boolean
  onDelete: (kind: keyof CustomDictionaryState, id: string) => void
  onImport: (payload: string) => void
  onExport: () => string
  onReset: () => void
}

const EMPTY_FORM = {
  id: '',
  source: '',
  target: '',
}

export function DictionaryManager({
  state,
  onSave,
  onDelete,
  onImport,
  onExport,
  onReset,
}: DictionaryManagerProps) {
  const [tab, setTab] = useState<keyof CustomDictionaryState>('words')
  const [form, setForm] = useState(EMPTY_FORM)
  const [message, setMessage] = useState('')
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const activeEntries = state[tab]

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const success = onSave(tab, form)

    setMessage(success ? 'Saved locally.' : 'Both source and target are required.')

    if (success) {
      setForm(EMPTY_FORM)
    }
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    try {
      const payload = await file.text()
      onImport(payload)
      setMessage('Imported custom dictionary.')
    } catch {
      setMessage('Import failed. Check that the JSON is valid.')
    }

    event.target.value = ''
  }

  const handleExport = () => {
    downloadTextFile(onExport(), 'wbtranslate-custom-dictionary.json')
    setMessage('Exported custom dictionary JSON.')
  }

  return (
    <section className="panel" id="dictionary">
      <div className="panel-heading">
        <div>
          <h2>Custom dictionary</h2>
          <p>Add local word or phrase overrides, then import or export as JSON.</p>
        </div>
        <div className="button-row">
          <button type="button" className="button button--ghost" onClick={handleImportClick}>
            Import JSON
          </button>
          <button type="button" className="button button--ghost" onClick={handleExport}>
            Export JSON
          </button>
          <button type="button" className="button button--ghost button--danger" onClick={onReset}>
            Reset custom data
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        hidden
        onChange={handleImportFile}
      />

      <div className="tab-row" role="tablist" aria-label="Dictionary types">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'words'}
          className={`tab ${tab === 'words' ? 'tab--active' : ''}`}
          onClick={() => setTab('words')}
        >
          Words ({state.words.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'phrases'}
          className={`tab ${tab === 'phrases' ? 'tab--active' : ''}`}
          onClick={() => setTab('phrases')}
        >
          Phrases ({state.phrases.length})
        </button>
      </div>

      <form className="dictionary-form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Source</span>
          <input
            className="input"
            value={form.source}
            onChange={(event) =>
              setForm((current) => ({ ...current, source: event.target.value }))
            }
            placeholder={tab === 'words' ? 'ami' : 'ami tomake bhalobashi'}
          />
        </label>
        <label className="field">
          <span className="field__label">Target</span>
          <input
            className="input"
            value={form.target}
            onChange={(event) =>
              setForm((current) => ({ ...current, target: event.target.value }))
            }
            placeholder={tab === 'words' ? 'main' : 'main tumse pyaar karta hoon'}
          />
        </label>
        <div className="button-row">
          <button type="submit" className="button">
            {form.id ? 'Update entry' : `Add ${tab === 'words' ? 'word' : 'phrase'}`}
          </button>
          {form.id ? (
            <button
              type="button"
              className="button button--ghost"
              onClick={() => setForm(EMPTY_FORM)}
            >
              Cancel edit
            </button>
          ) : null}
        </div>
      </form>

      {message ? <p className="inline-message">{message}</p> : null}

      <div className="dictionary-list">
        {activeEntries.length === 0 ? (
          <div className="empty-state">No custom {tab} yet.</div>
        ) : (
          activeEntries.map((entry) => (
            <article key={entry.id} className="dictionary-item">
              <div>
                <strong>{entry.source}</strong>
                <p>{entry.target}</p>
              </div>
              <div className="button-row">
                <button
                  type="button"
                  className="button button--ghost"
                  onClick={() => setForm(entry)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="button button--ghost button--danger"
                  onClick={() => onDelete(tab, entry.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  )
}
