import { CheckIcon, SparklesIcon } from './Icons';

export default function AuthShell({
  variant = 'login',
  emojis = ['🎧', '🎒', '⌚'],
  asideTitle,
  asideText,
  perks = [],
  kicker,
  title,
  subtitle,
  children,
}) {
  return (
    <section className="auth-page">
      <div className="container">
        <div className="auth-card">
          <aside className={`auth-aside auth-aside--${variant}`}>
            <span className="auth-orb auth-orb--one" aria-hidden="true" />
            <span className="auth-orb auth-orb--two" aria-hidden="true" />

            <div className="auth-emojis" aria-hidden="true">
              {emojis.map((emoji, index) => (
                <span
                  key={`${emoji}-${index}`}
                  className={`auth-emoji auth-emoji--${index + 1}`}
                >
                  {emoji}
                </span>
              ))}
            </div>

            <div className="auth-aside-content">
              <span className="auth-aside-kicker">
                <SparklesIcon size={14} /> hasbeejay&rsquo;s Marketplace
              </span>
              <h2 className="auth-aside-title">{asideTitle}</h2>
              <p className="auth-aside-text">{asideText}</p>
              {perks.length > 0 && (
                <ul className="auth-perks">
                  {perks.map((perk) => (
                    <li key={perk}>
                      <span className="auth-perk-icon" aria-hidden="true">
                        <CheckIcon size={13} />
                      </span>
                      {perk}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>

          <div className="auth-form-side">
            <div className="auth-form-inner">
              <span className="kicker">{kicker}</span>
              <h1 className="auth-title">{title}</h1>
              <p className="auth-sub">{subtitle}</p>
              {children}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
