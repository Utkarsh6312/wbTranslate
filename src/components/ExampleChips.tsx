interface ExampleChipsProps {
  examples: string[]
  onSelect: (example: string) => void
}

export function ExampleChips({ examples, onSelect }: ExampleChipsProps) {
  return (
    <section className="panel" id="examples">
      <div className="panel-heading">
        <div>
          <h2>Demo examples</h2>
          <p>Tap any example to load it into the converter.</p>
        </div>
      </div>
      <div className="chip-row">
        {examples.map((example) => (
          <button
            type="button"
            key={example}
            className="chip"
            onClick={() => onSelect(example)}
          >
            {example}
          </button>
        ))}
      </div>
    </section>
  )
}
