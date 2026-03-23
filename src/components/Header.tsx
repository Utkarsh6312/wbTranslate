import { APP_META } from '../app/routes'
import { PrivacyBadge } from './PrivacyBadge'

export function Header() {
  return (
    <header className="hero">
      <div className="hero__copy">
        <span className="eyebrow">Static web app</span>
        <h1>{APP_META.title}</h1>
        <p>{APP_META.subtitle}</p>
        <p className="hero__note">
          Best for common conversational conversion. Literary or highly contextual
          translation can still be imperfect.
        </p>
      </div>
      <div className="hero__panel">
        <div className="hero__stat">
          <strong>4 paths</strong>
          <span>Bengali script, Roman Bengali, and Hinglish workflows</span>
        </div>
        <div className="hero__stat">
          <strong>Phrase-first engine</strong>
          <span>Normalization, grammar templates, fallback dictionary, cleanup</span>
        </div>
        <div className="hero__stat">
          <strong>No tracking</strong>
          <span>History and custom dictionary stay in localStorage on this device</span>
        </div>
      </div>
      <PrivacyBadge />
    </header>
  )
}
