import { MAX_QUESTIONS, MIN_QUESTIONS } from '../logic/detectiveEngine.js';

const OPTIONS = Array.from({ length: MAX_QUESTIONS - MIN_QUESTIONS + 1 }, (_, i) => MIN_QUESTIONS + i);

export default function ProgressBar({ t, total, done, isClosed, canChangeTotal, onTotalChange }) {
  const percent = Math.round((done / total) * 100);

  return (
    <section className="progress" aria-label={t('progress.title')}>
      <div className="progress__top">
        <div>
          <p className="eyebrow">{t('progress.title')}</p>
          <p className="progress__count">{t('progress.answers', { done, total })}</p>
        </div>

        <label className={`progress__select ${canChangeTotal ? '' : 'is-locked'}`} title={t('progress.lengthHint')}>
          <span>{t('progress.length')}</span>
          <select
            value={total}
            disabled={!canChangeTotal}
            onChange={(e) => onTotalChange(Number(e.target.value))}
          >
            {OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div
        className="progress__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-valuetext={t('progress.answers', { done, total })}
      >
        <div className="progress__fill" style={{ width: `${percent}%` }} />
      </div>

      <ol className="progress__steps">
        {Array.from({ length: total }, (_, i) => {
          const state = i < done ? 'done' : i === done && !isClosed ? 'current' : 'todo';
          return (
            <li key={i} className={`step step--${state}`} title={`${t('progress.question', { n: i + 1 })} · ${t(`progress.${state}`)}`}>
              <span className="step__dot">
                {state === 'done' ? (
                  <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden="true">
                    <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                  </svg>
                ) : (
                  i + 1
                )}
              </span>
              <span className="visually-hidden">
                {t('progress.question', { n: i + 1 })} : {t(`progress.${state}`)}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="progress__legend" aria-hidden="true">
        <span><i className="legend legend--done" />{t('progress.done')}</span>
        <span><i className="legend legend--current" />{t('progress.current')}</span>
        <span><i className="legend legend--todo" />{t('progress.todo')}</span>
      </div>
    </section>
  );
}
