import { useId } from 'react';

/** Avatar du détective : orbe violet, chapeau et loupe. */
export default function DetectiveAvatar({ size = 40, className = '' }) {
  const uid = useId().replace(/:/g, '');
  return (
    <span className={`avatar ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 64 64" width={size} height={size}>
        <defs>
          <radialGradient id={`orb-${uid}`} cx="32%" cy="28%" r="80%">
            <stop offset="0" stopColor="#d6c2ff" />
            <stop offset="0.5" stopColor="#8b5cf6" />
            <stop offset="1" stopColor="#4c1d95" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="31" fill={`url(#orb-${uid})`} />
        {/* chapeau */}
        <path d="M17 27h30l-3-9c-.6-1.8-2.6-2.7-4.3-1.9L32 19l-7.7-2.9c-1.7-.8-3.7.1-4.3 1.9z" fill="#fff" />
        <rect x="13" y="26" width="38" height="4" rx="2" fill="#fff" />
        <rect x="20" y="22" width="24" height="2.6" rx="1.3" fill="#7c3aed" opacity=".55" />
        {/* yeux */}
        <circle cx="25.5" cy="37" r="2.6" fill="#fff" />
        <circle cx="38.5" cy="37" r="2.6" fill="#fff" />
        {/* loupe */}
        <circle cx="41" cy="44" r="6" fill="rgba(255,255,255,.18)" stroke="#fff" strokeWidth="2.6" />
        <path d="M45.4 48.4l4.6 4.6" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <path d="M25 46c2.2 1.6 5 1.8 7.6.6" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </svg>
    </span>
  );
}

/** Logo seul (loupe), utilisé dans l'en-tête et le hero. */
export function LogoMark({ size = 22 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="5.6" fill="none" stroke="#fff" strokeWidth="2.6" />
      <path d="M14.8 14.8l4.4 4.4" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}
