import { useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLabSpring } from '../lib/LabSpring';
import { nextTabIndex } from '../lib/logic';

const TABS = [
  { label: 'Layout', body: 'The highlight is one element with a layoutId. When it renders under another tab, Motion measures both places and springs between them.' },
  { label: 'Springs', body: 'A spring is set by stiffness and damping, so a movement that is interrupted keeps its speed instead of starting over.' },
  { label: 'Presence', body: 'AnimatePresence keeps a removed element on the page until its way out has finished playing.' },
];

export function Tabs() {
  const spring = useLabSpring();
  const [active, setActive] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  const select = (index: number) => {
    setActive(index);
    buttons.current[index]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Motion ideas" className="inline-flex max-w-full gap-1 rounded-full bg-emerald-950 p-1.5">
        {TABS.map((tab, index) => (
          <button
            key={tab.label}
            ref={(el) => { buttons.current[index] = el; }}
            id={`${id}-tab-${index}`}
            role="tab"
            type="button"
            aria-selected={active === index}
            aria-controls={`${id}-panel`}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => {
              const next = nextTabIndex(index, event.key, TABS.length);
              if (next !== index) { event.preventDefault(); select(next); }
            }}
            className={`relative rounded-full px-4 py-2 font-semibold ${active === index ? 'text-emerald-950' : 'text-emerald-50 hover:text-white'}`}
          >
            {active === index && <motion.span layoutId={`${id}-pill`} className="absolute inset-0 rounded-full bg-emerald-200" transition={spring} />}
            <span className="relative">{tab.label}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`} className="mt-5 min-h-28">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={active} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14, transition: { duration: 0.1 } }} transition={spring}>
            {TABS[active].body}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
