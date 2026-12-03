import DetectiveAvatar from './DetectiveAvatar.jsx';

export default function TypingIndicator({ t }) {
  return (
    <div className="msg msg--detective msg--typing" role="status" aria-live="polite">
      <DetectiveAvatar size={34} className="msg__avatar" />
      <div className="typing">
        <span className="typing__label">{t('chat.thinking')}</span>
        <span className="typing__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </div>
    </div>
  );
}
