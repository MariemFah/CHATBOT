import DetectiveAvatar from './DetectiveAvatar.jsx';

function formatTime(time, lang) {
  return new Date(time).toLocaleTimeString(lang === 'fr' ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
}

export default function ChatMessage({ message, t, lang }) {
  const time = formatTime(message.time, lang);

  if (message.role === 'system') {
    return (
      <div className="msg msg--system" role="note">
        <span>{t(message.key, message.params)}</span>
      </div>
    );
  }

  if (message.role === 'visitor') {
    const seconds = Math.max(1, Math.round(message.meta.responseTimeMs / 1000));
    return (
      <div className="msg msg--visitor">
        <div className="msg__body">
          <div className="msg__meta">
            <span className="msg__author">{t('chat.you')}</span>
            <time>{time}</time>
          </div>
          <div className="bubble bubble--visitor">{message.text}</div>
          <div className="msg__tags">
            <span className="tag">⏱ {t('chat.seconds', { s: seconds })}</span>
            {message.meta.pasted && <span className="tag tag--paste">⎘ {t('chat.pastedTag')}</span>}
          </div>
        </div>
      </div>
    );
  }

  const isQuestion = message.kind === 'question';
  const text = isQuestion ? message.text || t(`questions.${message.qid}`) : t(message.key, message.params);

  return (
    <div className="msg msg--detective">
      <DetectiveAvatar size={34} className="msg__avatar" />
      <div className="msg__body">
        <div className="msg__meta">
          <span className="msg__author">{t('app.title')}</span>
          <time>{time}</time>
        </div>
        {isQuestion && (
          <span className={`question-label${message.generatedBy ? ' question-label--ai' : ''}`}>
            {t('chat.questionLabel', { n: message.index + 1, total: message.total })}
            {message.generatedBy && ` · ${t('chat.followUpTag')}`}
          </span>
        )}
        <div className={`bubble ${isQuestion ? 'bubble--question' : 'bubble--detective'}`}>{text}</div>
      </div>
    </div>
  );
}
