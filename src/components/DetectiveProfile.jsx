import DetectiveAvatar from './DetectiveAvatar.jsx';

export default function DetectiveProfile({ t, suspicion, clues }) {
  const traits = t('profile.traits', { asArray: true });
  const level = suspicion == null ? null : suspicion >= 62 ? 'ai' : suspicion <= 38 ? 'human' : 'mid';

  return (
    <section className="profile glass-card">
      <div className="profile__id">
        <DetectiveAvatar size={56} />
        <div>
          <h2 className="profile__name">{t('app.title')}</h2>
          <p className="profile__role">{t('profile.role')}</p>
        </div>
      </div>

      <ul className="profile__traits">
        {traits.map((trait) => (
          <li key={trait}>{trait}</li>
        ))}
      </ul>

      <div className="profile__meter">
        <div className="profile__meter-head">
          <span className="eyebrow">{t('profile.suspicion')}</span>
          <strong className={`meter-value meter-value--${level || 'none'}`}>
            {suspicion == null ? '—' : `${suspicion} %`}
          </strong>
        </div>
        <div className="meter">
          <span className="meter__human">{t('profile.leanHuman')}</span>
          <div className="meter__track">
            <span className="meter__needle" style={{ left: `${suspicion ?? 50}%`, opacity: suspicion == null ? 0.35 : 1 }} />
          </div>
          <span className="meter__ai">{t('profile.leanAI')}</span>
        </div>
        {suspicion == null && <p className="profile__hint">{t('profile.noSuspicion')}</p>}
      </div>

      <div className="notebook">
        <p className="eyebrow">{t('profile.notebook')}</p>
        {clues.length === 0 ? (
          <p className="notebook__empty">{t('profile.empty')}</p>
        ) : (
          <ul className="notebook__list">
            {clues.map((clue) => (
              <li key={clue.id} className={`clue clue--${clue.leaning}`}>
                <span className="clue__pin" aria-hidden="true" />
                {t(`clues.${clue.id}`)}
                {clue.count > 1 && <span className="clue__count">×{clue.count}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
