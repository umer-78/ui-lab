import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { START, atSpeed, readSpring, tame, writeSpring, type Spring } from './spring';

interface Lab {
  spring: Spring;
  setSpring: (next: Spring) => void;
  slow: boolean;
  setSlow: (on: boolean) => void;
}

const LabContext = createContext<Lab>({ spring: START, setSpring: () => {}, slow: false, setSlow: () => {} });

/** Holds the one spring everything on the page moves with, and keeps it in the address. */
export function LabProvider({ children }: { children: ReactNode }) {
  const [spring, set] = useState<Spring>(() => readSpring(window.location.hash) ?? START);
  const [slow, setSlow] = useState(false);
  const setSpring = useCallback((next: Spring) => set(tame(next)), []);
  useEffect(() => {
    const timer = setTimeout(() => {
      const hash = writeSpring(spring);
      if (spring !== START && window.location.hash !== hash) window.history.replaceState(null, '', hash);
    }, 300);
    return () => clearTimeout(timer);
  }, [spring]);
  useEffect(() => {
    const onHash = () => { const next = readSpring(window.location.hash); if (next) set(next); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const lab = useMemo(() => ({ spring, setSpring, slow, setSlow }), [spring, setSpring, slow]);
  return <LabContext value={lab}>{children}</LabContext>;
}

export const useLab = () => useContext(LabContext);

/** The lab's spring as a Motion transition. Copied code gets the numbers instead. */
export function useLabSpring() {
  const { spring, slow } = useLab();
  return useMemo(() => ({ type: 'spring' as const, ...(slow ? atSpeed(spring, 0.2) : spring) }), [spring, slow]);
}
