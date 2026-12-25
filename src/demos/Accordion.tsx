import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLabSpring } from '../lib/LabSpring';

const ITEMS = [
  { q: 'Why animate height: "auto"?', a: 'CSS cannot move to auto on its own everywhere yet. Motion measures the content, animates to that height in pixels, then hands back auto so the text can still reflow.' },
  { q: 'Why does the list below shift smoothly?', a: 'Each item has the layout prop, so when one grows the others animate to their new positions instead of jumping.' },
  { q: 'What happens with reduced motion on?', a: 'MotionConfig reducedMotion="user" skips movement and layout animation. Opacity still fades, so nothing seems to teleport.' },
];

export function Accordion() {
  const spring = useLabSpring();
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();

  return (
    <ul className="space-y-2">
      {ITEMS.map((item, index) => {
        const isOpen = open === index;
        return (
          <motion.li layout key={item.q} transition={spring} className="overflow-hidden rounded-lg bg-white">
            <motion.button
              layout="position"
              type="button"
              aria-expanded={isOpen}
              aria-controls={`${id}-${index}`}
              onClick={() => setOpen(isOpen ? null : index)}
              transition={spring}
              className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2 text-left font-semibold"
            >
              {item.q}
              <motion.span aria-hidden="true" animate={{ rotate: isOpen ? 45 : 0 }} transition={spring} className="text-2xl leading-none text-red-700">+</motion.span>
            </motion.button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${id}-${index}`}
                  key="body"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={spring}
                >
                  <p className="px-4 pb-4">{item.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.li>
        );
      })}
    </ul>
  );
}
