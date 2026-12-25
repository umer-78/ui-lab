import { useState } from 'react';
import { Reorder } from 'motion/react';
import { useLabSpring } from '../lib/LabSpring';
import { moveItem } from '../lib/logic';

const START = ['Sketch', 'Build', 'Test', 'Ship'];

export function ReorderList() {
  const spring = useLabSpring();
  const [order, setOrder] = useState(START);
  const [said, setSaid] = useState('');

  // Dragging has a keyboard route: arrows move the focused row one place.
  const onKeyDown = (event: React.KeyboardEvent, item: string) => {
    const by = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
    if (!by) return;
    event.preventDefault();
    const next = moveItem(order, order.indexOf(item), by);
    setOrder(next);
    setSaid(`${item} is now ${next.indexOf(item) + 1} of ${next.length}`);
  };

  return (
    <div>
      <Reorder.Group axis="y" values={order} onReorder={setOrder} className="space-y-2" aria-label="Order of work">
        {order.map((item, index) => (
          <Reorder.Item
            key={item}
            value={item}
            transition={spring}
            whileDrag={{ scale: 1.04, boxShadow: '0 14px 30px rgb(2 44 34 / 0.28)' }}
            tabIndex={0}
            onKeyDown={(event) => onKeyDown(event, item)}
            aria-label={`${item}, ${index + 1} of ${order.length}. Arrow up and down move it.`}
            className="relative flex h-12 cursor-grab touch-none items-center gap-3 rounded-lg bg-white px-4 font-semibold select-none active:cursor-grabbing"
          >
            <span aria-hidden="true" className="grid grid-cols-2 gap-0.5">{Array.from({ length: 6 }, (_, i) => <i key={i} className="size-1 rounded-full bg-emerald-950" />)}</span>
            {item}
          </Reorder.Item>
        ))}
      </Reorder.Group>
      <p className="sr-only" aria-live="polite">{said}</p>
    </div>
  );
}
