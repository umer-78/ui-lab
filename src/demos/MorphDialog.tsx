import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLabSpring } from '../lib/LabSpring';

export function MorphDialog() {
  const spring = useLabSpring();
  const [open, setOpen] = useState(false);
  const id = useId();
  const opener = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  const close = () => { setOpen(false); requestAnimationFrame(() => opener.current?.focus()); };
  useEffect(() => { if (open) field.current?.focus({ preventScroll: true }); }, [open]);

  return (
    <div className="relative grid h-64 place-items-center" onKeyDown={(event) => { if (event.key === 'Escape' && open) { event.stopPropagation(); close(); } }}>
      <AnimatePresence initial={false} mode="popLayout">
        {open ? (
          <motion.div key="panel" layoutId={`${id}-box`} transition={spring} role="dialog" aria-labelledby={`${id}-title`} style={{ borderRadius: 18 }} className="w-full max-w-sm bg-emerald-950 p-5 text-white">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.08 } }} exit={{ opacity: 0, transition: { duration: 0.05 } }}>
              <h3 id={`${id}-title`} className="text-lg font-bold">Leave a note</h3>
              <label htmlFor={`${id}-note`} className="sr-only">Your note</label>
              <textarea ref={field} id={`${id}-note`} rows={3} placeholder="It stays on this page" className="mt-3 w-full resize-none rounded-lg bg-emerald-900 p-3 text-white placeholder:text-emerald-100" />
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={close} className="h-11 rounded-lg bg-emerald-200 px-5 font-semibold text-emerald-950">Done</button>
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <motion.button key="button" ref={opener} layoutId={`${id}-box`} transition={spring} type="button" onClick={() => setOpen(true)} style={{ borderRadius: 28 }} className="h-14 bg-emerald-950 px-8 text-lg font-bold text-white">
            <motion.span layout="position">Leave a note</motion.span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
