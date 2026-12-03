import { useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage.jsx';
import TypingIndicator from './TypingIndicator.jsx';
import DetectiveAvatar from './DetectiveAvatar.jsx';

export default function ChatWindow({ t, lang, messages, isThinking, children }) {
  const scrollRef = useRef(null);

  // Défilement automatique vers le dernier message
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages.length, isThinking]);

  return (
    <div className="chat">
      <div className="chat__head">
        <DetectiveAvatar size={40} />
        <div>
          <p className="chat__title">{t('chat.title')}</p>
          <p className="chat__status">
            <span className="online-dot" aria-hidden="true" />
            {t('chat.status')}
          </p>
        </div>
      </div>

      <div className="chat__scroll" ref={scrollRef} role="log" aria-live="polite" aria-label={t('chat.log')}>
        {messages.map((m) => (
          <ChatMessage key={m.id} message={m} t={t} lang={lang} />
        ))}
        {isThinking && <TypingIndicator t={t} />}
      </div>

      {children}
    </div>
  );
}
