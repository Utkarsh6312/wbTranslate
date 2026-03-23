export function PrivacyBadge() {
  return (
    <div className="privacy-row" aria-label="Privacy and offline guarantees">
      <span className="privacy-badge privacy-badge--primary">
        100% local • no upload • no API key
      </span>
      <span className="privacy-badge">Offline-first</span>
      <span className="privacy-badge">Rule-based + phrase-based</span>
    </div>
  )
}
