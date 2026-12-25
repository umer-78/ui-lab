import { useEffect, useRef, useState } from 'react';

/** Copies what `text` returns and says so for a moment, to eyes and to screen readers. */
export function CopyButton({ text, label, className = '' }: { text: () => string; label: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle'), timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text()); setState('done'); } catch { setState('failed'); }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 1800);
  };
  return (
    <button type="button" className={`copy ${className}`} onClick={copy}>
      <span aria-live="polite">{state === 'done' ? 'Copied' : state === 'failed' ? 'Copy was blocked' : label}</span>
    </button>
  );
}
