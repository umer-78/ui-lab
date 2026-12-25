import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLabSpring } from '../lib/LabSpring';
import { addItem, removeItem, type Item } from '../lib/logic';

const START = ['Tag v2.0', 'Record the demo', 'Write the README'].reduce<Item[]>((list, label) => addItem(list, label), []);

export function PresenceList() {
  const spring = useLabSpring();
  const [items, setItems] = useState(START);
  const [draft, setDraft] = useState('');

  return (
    <div>
      <form
        className="flex gap-2"
        onSubmit={(event) => { event.preventDefault(); setItems((list) => addItem(list, draft)); setDraft(''); }}
      >
        <label htmlFor="new-item" className="sr-only">New item</label>
        <input
          id="new-item"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Add an item"
          className="h-11 min-w-0 flex-1 rounded-lg bg-white px-3 text-emerald-950 placeholder:text-emerald-900/70"
        />
        <button type="submit" className="h-11 rounded-lg bg-emerald-950 px-5 font-semibold text-white hover:bg-emerald-800">Add</button>
      </form>
      <ul className="mt-3 space-y-2" aria-label="Items">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item) => (
            <motion.li
              key={item.id}
              layout
              initial={{ opacity: 0, y: -24, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, transition: { duration: 0.18 } }}
              transition={spring}
              className="flex items-center justify-between rounded-lg bg-white py-1 pr-1 pl-4"
            >
              <span>{item.label}</span>
              <button
                type="button"
                aria-label={`Remove ${item.label}`}
                onClick={() => setItems((list) => removeItem(list, item.id))}
                className="grid size-9 place-items-center rounded-md text-xl leading-none hover:bg-red-600 hover:text-white"
              >
                ×
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {items.length === 0 && <p className="mt-3">All gone. Add something above.</p>}
    </div>
  );
}
