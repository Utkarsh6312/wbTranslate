import type { HistoryItem } from '../engine/types'

interface HistoryPanelProps {
  history: HistoryItem[]
  onReuse: (item: HistoryItem) => void
  onDelete: (id: string) => void
  onClear: () => void
}

export function HistoryPanel({
  history,
  onReuse,
  onDelete,
  onClear,
}: HistoryPanelProps) {
  return (
    <section className="panel" id="history">
      <div className="panel-heading">
        <div>
          <h2>Recent history</h2>
          <p>Stored only in localStorage on this device.</p>
        </div>
        <button type="button" className="button button--ghost" onClick={onClear}>
          Clear all
        </button>
      </div>

      {history.length === 0 ? (
        <div className="empty-state">No conversions yet.</div>
      ) : (
        <div className="history-list">
          {history.map((item) => (
            <article key={item.id} className="history-item">
              <div className="history-item__meta">
                <span>{item.sourceLanguage.replace(/_/g, ' ')}</span>
                <span>→</span>
                <span>{item.outputMode.replace(/_/g, ' ')}</span>
              </div>
              <strong>{item.input.slice(0, 90)}</strong>
              <p>{item.output.slice(0, 110)}</p>
              <div className="button-row">
                <button
                  type="button"
                  className="button button--ghost"
                  onClick={() => onReuse(item)}
                >
                  Reuse
                </button>
                <button
                  type="button"
                  className="button button--ghost button--danger"
                  onClick={() => onDelete(item.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
