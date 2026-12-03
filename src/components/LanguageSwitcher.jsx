import { SUPPORTED_LANGS } from '../i18n/translations.js';

export default function LanguageSwitcher({ lang, onChange, t }) {
  return (
    <div className="lang-switch" role="group" aria-label={t('lang.label')}>
      {SUPPORTED_LANGS.map((code) => (
        <button
          key={code}
          type="button"
          className={`lang-switch__btn ${lang === code ? 'is-active' : ''}`}
          aria-pressed={lang === code}
          onClick={() => onChange(code)}
        >
          {t(`lang.${code}`)}
        </button>
      ))}
      <span className={`lang-switch__thumb ${lang === 'en' ? 'is-right' : ''}`} aria-hidden="true" />
    </div>
  );
}
