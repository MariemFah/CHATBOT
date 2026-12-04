import { useEffect, useRef, useState } from 'react';
import DetectiveAvatar from './DetectiveAvatar.jsx';

function Gauge({ value, tone, label }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);

  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className={`gauge gauge--${tone}`}>
      <svg viewBox="0 0 128 128" width="128" height="128" aria-hidden="true">
        <circle cx="64" cy="64" r={r} className="gauge__bg" />
        <circle
          cx="64"
          cy="64"
          r={r}
          className="gauge__fg"
          strokeDasharray={c}
          strokeDashoffset={c - (shown / 100) * c}
          transform="rotate(-90 64 64)"
        />
      </svg>
      <div className="gauge__center">
        <strong>{value}%</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

const TONE = { AI: 'ai', HUMAN: 'human', UNCERTAIN: 'uncertain' };

export default function VerdictCard({ t, verdict, onRestart, onClose }) {
  const dialogRef = useRef(null);
  const tone = TONE[verdict.verdict];

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const top = verdict.topClues.length
    ? verdict.topClues.map((id) => t(`clues.${id}`).toLowerCase()).join(', ')
    : t('verdict.noTop');

  const reasoning = t(`verdict.reasoningText.${verdict.reasoningKey}`, {
    score: verdict.suspicion,
    top,
    n: verdict.answered,
  });

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <article
        className={`verdict verdict--${tone}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="verdict-title"
        tabIndex={-1}
        ref={dialogRef}
      >
        <button type="button" className="verdict__close" onClick={onClose} aria-label={t('verdict.review')}>
          ×
        </button>

        <header className="verdict__head">
          <div className="verdict__stamp">
            <DetectiveAvatar size={44} />
            <div>
              <p className="eyebrow">{t('verdict.case', { id: verdict.caseId })}</p>
              <h2 id="verdict-title">{t('verdict.title')}</h2>
            </div>
          </div>

          <div className="verdict__result">
            <Gauge value={verdict.suspicion} tone={tone} label={t('verdict.suspicion')} />
            <div>
              <p className={`verdict__label verdict__label--${tone}`}>{t(`verdict.labels.${verdict.verdict}`)}</p>
              <div className="verdict__facts">
                <span>{t('verdict.answered', { n: verdict.answered })}</span>
                {verdict.avgResponseMs > 0 && (
                  <span>{t('verdict.avgTime', { s: Math.round(verdict.avgResponseMs / 100) / 10 })}</span>
                )}
                {verdict.early && <span className="fact--warn">{t('verdict.early')}</span>}
              </div>
            </div>
          </div>
        </header>

        <div className="verdict__grid">
          <section className="verdict__section verdict__section--clues">
            <h3>{t('verdict.clues')}</h3>
            {verdict.clues.length === 0 ? (
              <p className="muted">{t('verdict.noClues')}</p>
            ) : (
              <ul>
                {verdict.clues.slice(0, 6).map((c) => (
                  <li key={c.id} className={`clue clue--${c.leaning}`}>
                    <span className="clue__pin" aria-hidden="true" />
                    <span>{t(`clues.${c.id}`)}</span>
                    <span className="clue__lean">{c.leaning === 'ai' ? t('profile.leanAI') : t('profile.leanHuman')}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="verdict__section verdict__section--contra">
            <h3>{t('verdict.contradictions')}</h3>
            {verdict.contradictions.length === 0 ? (
              <p className="muted">{t('verdict.noContradictions')}</p>
            ) : (
              <ul>
                {verdict.contradictions.map((id) => (
                  <li key={id}>{t(`contradictions.${id}`)}</li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className="verdict__section verdict__section--reasoning">
          <h3>{t('verdict.reasoning')}</h3>
          <p>{reasoning}</p>
        </section>

        <section className="verdict__section verdict__section--ai">
          <h3>{t('verdict.ai.title')}</h3>
          {verdict.jev ? (
            <>
              <p>{t(/jev/i.test(verdict.jev.model) ? 'verdict.ai.jev' : 'verdict.ai.backup', { model: verdict.jev.model })}</p>
              <ol className="ai-scores">
                {verdict.jev.scores.map((p, i) => (
                  <li key={i} className={p >= 0.5 ? 'ai-scores--ai' : 'ai-scores--human'}>
                    <span>{t('verdict.ai.answer', { n: i + 1 })}</span>
                    <strong>{Math.round(p * 100)} %</strong>
                  </li>
                ))}
              </ol>
              <p className="muted">{t('verdict.ai.mix')}</p>
            </>
          ) : (
            <p className="muted">{t('verdict.ai.offline')}</p>
          )}
          {verdict.followUps > 0 && <p>{t('verdict.ai.followUps', { n: verdict.followUps })}</p>}
        </section>

        <aside className="verdict__limits">
          <strong>{t('verdict.limits')}</strong>
          <p>{t('verdict.limitsText')}</p>
        </aside>

        <footer className="verdict__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            {t('verdict.review')}
          </button>
          <button type="button" className="btn btn--primary" onClick={onRestart}>
            {t('verdict.restart')}
          </button>
        </footer>
      </article>
    </div>
  );
}
