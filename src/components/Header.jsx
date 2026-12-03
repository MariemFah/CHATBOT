import LanguageSwitcher from './LanguageSwitcher.jsx';
import DetectiveAvatar, { LogoMark } from './DetectiveAvatar.jsx';

const STATUS_KEY = {
  waiting: 'active',
  thinking: 'thinking',
  finishing: 'thinking',
  verdict: 'closed',
};

export default function Header({ t, lang, onLangChange, status }) {
  const statusKey = STATUS_KEY[status] || 'active';
  return (
    <header className="header">
      <div className="brand">
        <span className="brand__orb">
          <LogoMark size={22} />
        </span>
        <span className="brand__name">{t('app.title')}</span>
      </div>

      <div className="header__center">
        <span className="header__tagline">
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <path
              d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"
              fill="currentColor"
            />
          </svg>
          {t('app.tagline')}
        </span>
        <span className="header__challenge">{t('app.challenge')}</span>
      </div>

      <div className="header__right">
        <span className={`status-badge status-badge--${statusKey}`} role="status">
          <span className="status-badge__dot" aria-hidden="true" />
          {t(`app.status.${statusKey}`)}
        </span>
        <LanguageSwitcher lang={lang} onChange={onLangChange} t={t} />
        <DetectiveAvatar size={40} className="header__avatar" />
      </div>
    </header>
  );
}
