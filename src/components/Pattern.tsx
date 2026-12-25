import { useId, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import logic from '../lib/logic.ts?raw';
import { withSpring } from '../lib/spring';
import { useLab, useLabSpring } from '../lib/LabSpring';
import { CopyButton } from './CopyButton';

interface Props {
  title: string;
  trick: ReactNode;
  file: string;
  source: string;
  children: ReactNode;
}

/** One specimen on the sheet: the pattern to use, how it is done, and its real source. */
export function Pattern({ title, trick, file, source, children }: Props) {
  const { spring } = useLab(), transition = useLabSpring(), id = useId(), [open, setOpen] = useState(false);
  return (
    <section className="pattern" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <p className="trick">{trick}</p>
      <div className="stage">{children}</div>
      <div className="source-bar">
        <button type="button" className="copy" aria-expanded={open} aria-controls={`${id}-code`} onClick={() => setOpen(!open)}>{open ? 'Hide code' : 'Show code'}</button>
        <CopyButton text={() => withSpring(source, spring, logic)} label="Copy with your spring" />
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={`${id}-code`} className="source" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ ...transition, damping: transition.damping * 2.2 }}>
            <pre tabIndex={0} aria-label={`Source of ${file}`}><code>{withSpring(source, spring, logic)}</code></pre>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
