export default function ActionButtons({ t, onQuit, onRestart, isClosed, hasVerdict, onShowVerdict }) {
  return (
    <div className="actions">
      {hasVerdict ? (
        <button type="button" className="chip-btn chip-btn--violet" onClick={onShowVerdict}>
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
            <path d="M15 15l4.5 4.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          {t('actions.showVerdict')}
        </button>
      ) : (
        <button type="button" className="chip-btn chip-btn--coral" onClick={onQuit} disabled={isClosed}>
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
            <path d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4M10 16l-4-4 4-4M6 12h10" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t('actions.quit')}
        </button>
      )}
      <button type="button" className="chip-btn" onClick={onRestart}>
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
          <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {t('actions.restart')}
      </button>
    </div>
  );
}
