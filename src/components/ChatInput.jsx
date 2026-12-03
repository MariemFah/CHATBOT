import { useEffect, useRef, useState } from 'react';
import { MAX_ANSWER_LENGTH } from '../logic/detectiveEngine.js';

const emptyMeta = () => ({ pasted: false, pastedChars: 0, keystrokes: 0, backspaces: 0 });

/**
 * Zone de saisie. Mesure discrètement des indices comportementaux :
 * collage (onPaste), nombre de frappes, corrections (Retour arrière / Suppr).
 */
export default function ChatInput({ t, canAnswer, isClosed, onSubmit }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const meta = useRef(emptyMeta());
  const ref = useRef(null);

  // Remise à zéro quand une nouvelle partie commence
  useEffect(() => {
    if (!isClosed) return;
    setValue('');
    setError('');
    meta.current = emptyMeta();
  }, [isClosed]);

  useEffect(() => {
    if (canAnswer) ref.current?.focus({ preventScroll: true });
  }, [canAnswer]);

  // Hauteur automatique
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const send = () => {
    if (!canAnswer) return;
    const text = value.trim();
    if (!text) return setError('errors.empty');
    if (text.length > MAX_ANSWER_LENGTH) return setError('errors.tooLong');
    if (onSubmit(text, { ...meta.current })) {
      setValue('');
      setError('');
      meta.current = emptyMeta();
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
      return;
    }
    if (e.key === 'Backspace' || e.key === 'Delete') meta.current.backspaces += 1;
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) meta.current.keystrokes += 1;
  };

  const onPaste = (e) => {
    const pasted = e.clipboardData?.getData('text') || '';
    if (pasted) {
      meta.current.pasted = true;
      meta.current.pastedChars += pasted.length;
    }
  };

  const placeholder = isClosed ? t('chat.closedPlaceholder') : canAnswer ? t('chat.placeholder') : t('chat.waitPlaceholder');

  return (
    <div className="composer">
      <div className={`composer__box ${error ? 'has-error' : ''}`}>
        <textarea
          ref={ref}
          rows={1}
          value={value}
          disabled={isClosed}
          placeholder={placeholder}
          aria-label={t('chat.placeholder')}
          aria-invalid={Boolean(error)}
          aria-describedby="composer-hint"
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError('');
          }}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          maxLength={MAX_ANSWER_LENGTH + 200}
        />
        <button
          type="button"
          className="send-btn"
          onClick={send}
          disabled={!canAnswer || !value.trim()}
          aria-label={t('chat.send')}
          title={t('chat.send')}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M4 12l15-7-5 15-2.5-6z" fill="currentColor" />
          </svg>
        </button>
      </div>
      <p id="composer-hint" className={`composer__hint ${error ? 'is-error' : ''}`} aria-live="polite">
        {error ? t(error) : t('chat.hint')}
      </p>
    </div>
  );
}
