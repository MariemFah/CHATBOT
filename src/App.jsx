import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import DetectiveProfile from './components/DetectiveProfile.jsx';
import ChatWindow from './components/ChatWindow.jsx';
import ChatInput from './components/ChatInput.jsx';
import ProgressBar from './components/ProgressBar.jsx';
import ActionButtons from './components/ActionButtons.jsx';
import VerdictCard from './components/VerdictCard.jsx';
import { LogoMark } from './components/DetectiveAvatar.jsx';
import { DEFAULT_LANG, SUPPORTED_LANGS, translate } from './i18n/translations.js';
import { useInvestigation } from './hooks/useInvestigation.js';

const LANG_KEY = 'chatboot.lang';

function initialLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (SUPPORTED_LANGS.includes(saved)) return saved;
  } catch {
    /* stockage indisponible : on garde la langue par défaut */
  }
  return DEFAULT_LANG;
}

export default function App() {
  const [lang, setLang] = useState(initialLang);
  const t = useCallback((key, params) => translate(lang, key, params), [lang]);
  const game = useInvestigation(lang);
  const [verdictOpen, setVerdictOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = 'chatboot';
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  // Ouvre automatiquement la carte de verdict quand il est rendu
  useEffect(() => {
    setVerdictOpen(Boolean(game.verdict));
  }, [game.verdict]);

  const closeVerdict = useCallback(() => setVerdictOpen(false), []);

  const restart = () => {
    setVerdictOpen(false);
    game.restart();
  };

  const chips = ['time', 'paste', 'style', 'coherence'];

  return (
    <div className="app">
      <div className="ambient" aria-hidden="true">
        <span className="ambient__blob ambient__blob--1" />
        <span className="ambient__blob ambient__blob--2" />
        <span className="ambient__blob ambient__blob--3" />
      </div>

      <div className="shell">
        <Header t={t} lang={lang} onLangChange={setLang} status={game.status} />

        <main className="layout">
          <section className="hero">
            <div className="hero__intro">
              <span className="hero__orb">
                <LogoMark size={30} />
              </span>
              <h1 className="hero__title">{t('hero.hello')}</h1>
              <p className="hero__subtitle">{t('hero.subtitle')}</p>
            </div>

            <div className="console glass-card">
              <ProgressBar
                t={t}
                total={game.total}
                done={game.answeredCount}
                isClosed={game.isClosed}
                canChangeTotal={game.canChangeTotal}
                onTotalChange={game.setTotal}
              />
              <div className="console__chips">
                <span className="eyebrow">{t('hero.watched')}</span>
                <div className="chips">
                  {chips.map((c) => (
                    <span key={c} className="chip">
                      <span className={`chip__icon chip__icon--${c}`} aria-hidden="true" />
                      {t(`hero.chips.${c}`)}
                    </span>
                  ))}
                </div>
                <p className="console__disclaimer">{t('hero.disclaimer')}</p>
              </div>
            </div>

            <DetectiveProfile t={t} suspicion={game.liveSuspicion} clues={game.liveClues} />
          </section>

          <aside className="chat-panel glass-card">
            <ChatWindow t={t} lang={lang} messages={game.messages} isThinking={game.isThinking}>
              <ChatInput t={t} canAnswer={game.canAnswer} isClosed={game.isClosed} onSubmit={game.submit} />
              <ActionButtons
                t={t}
                onQuit={game.quit}
                onRestart={restart}
                isClosed={game.isClosed}
                hasVerdict={Boolean(game.verdict)}
                onShowVerdict={() => setVerdictOpen(true)}
              />
            </ChatWindow>
          </aside>
        </main>
      </div>

      {verdictOpen && game.verdict && (
        <VerdictCard t={t} verdict={game.verdict} onRestart={restart} onClose={closeVerdict} />
      )}
    </div>
  );
}
