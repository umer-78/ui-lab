import { useState, type ReactNode } from 'react';
import { Hero } from './components/Hero';
import { Pattern } from './components/Pattern';
import { Tuner } from './components/Tuner';
import { LabProvider, useLab } from './lib/LabSpring';
import { Accordion } from './demos/Accordion';
import { CardStack } from './demos/CardStack';
import { Dock } from './demos/Dock';
import { HoldButton } from './demos/HoldButton';
import { MorphDialog } from './demos/MorphDialog';
import { NumberTicker } from './demos/NumberTicker';
import { PresenceList } from './demos/PresenceList';
import { ReorderList } from './demos/ReorderList';
import { ScrollProgress } from './demos/ScrollProgress';
import { SpringCard } from './demos/SpringCard';
import { Tabs } from './demos/Tabs';
import { WordRise } from './demos/WordRise';

// The code shown on the page is the file that runs, read in as text.
const sources = import.meta.glob<string>('./demos/*.tsx', { query: '?raw', import: 'default', eager: true });

const PATTERNS: { title: string; file: string; trick: ReactNode; demo: ReactNode }[] = [
  { title: 'Throw it, it comes home', file: 'SpringCard', trick: <>The throw's own speed goes into the spring, through <code>velocity</code>.</>, demo: <SpringCard /> },
  { title: 'A highlight that travels', file: 'Tabs', trick: <>One element with a <code>layoutId</code>, not two that fade.</>, demo: <Tabs /> },
  { title: 'Rows that make room', file: 'PresenceList', trick: <><code>AnimatePresence</code> with <code>popLayout</code>: the rest closes up while one leaves.</>, demo: <PresenceList /> },
  { title: 'Put it in order', file: 'ReorderList', trick: <><code>Reorder.Group</code>, plus arrow keys for people who do not drag.</>, demo: <ReorderList /> },
  { title: 'A pile you flick through', file: 'CardStack', trick: <>Distance and speed together decide whether a card goes or comes back.</>, demo: <CardStack /> },
  { title: 'A button that becomes the form', file: 'MorphDialog', trick: <>Button and panel share a <code>layoutId</code>, and focus follows.</>, demo: <MorphDialog /> },
  { title: 'Tools that lean in', file: 'Dock', trick: <>Pointer distance through <code>useTransform</code> into <code>useSpring</code>.</>, demo: <Dock /> },
  { title: 'Hold to be sure', file: 'HoldButton', trick: <>Fills in a straight line while you hold, springs back if you let go.</>, demo: <HoldButton /> },
  { title: 'A number that arrives', file: 'NumberTicker', trick: <><code>useSpring</code> for the value. Screen readers hear only the last one.</>, demo: <NumberTicker /> },
  { title: 'Words that stand up', file: 'WordRise', trick: <><code>staggerChildren</code> on the line, one spring per word.</>, demo: <WordRise /> },
  { title: 'Rows that open', file: 'Accordion', trick: <><code>height: "auto"</code> and <code>layout</code>, so what is below moves with it.</>, demo: <Accordion /> },
  { title: 'How far down you are', file: 'ScrollProgress', trick: <>The red bar at the top of the window: <code>useScroll</code> into a spring.</>, demo: <p className="max-w-[44ch]">Scroll, and watch the top edge trail a little behind you. With a bouncy spring it overshoots, which is a good way to see why a progress bar wants a calm one.</p> },
];

/** On a phone the tuner folds into a bar at the bottom, so a pattern and the spring fit on one screen. */
function PocketTuner() {
  const { spring } = useLab(), [open, setOpen] = useState(false);
  return (
    <div className={open ? 'pocket open' : 'pocket'}>
      <button type="button" className="pocket-bar" aria-expanded={open} aria-controls="pocket-tuner" onClick={() => setOpen(!open)}>
        <span>{spring.stiffness} / {spring.damping} / {spring.mass}</span><b>{open ? 'Close' : 'Tune the spring'}</b>
      </button>
      {open && <div id="pocket-tuner" className="pocket-body"><Tuner /></div>}
    </div>
  );
}

export default function App() {
  return (
    <LabProvider>
      <a className="skip" href="#bench">Skip to the patterns</a>
      <ScrollProgress />
      <Hero />
      <main id="bench" className="bench">
        <aside className="side" aria-label="Your spring"><Tuner /></aside>
        <div className="sheet">
          {PATTERNS.map((p) => <Pattern key={p.file} title={p.title} trick={p.trick} file={`${p.file}.tsx`} source={sources[`./demos/${p.file}.tsx`]}>{p.demo}</Pattern>)}
        </div>
      </main>
      <PocketTuner />
      <footer className="foot">
        <p>Made by <a href="https://umer-78.github.io/">Umer Hashmi</a> with React, <a href="https://motion.dev">Motion</a> and Tailwind CSS. <a href="https://github.com/umer-78/ui-lab">The code</a> is MIT licensed.</p>
        <p>With reduced motion on in your system settings, everything still works and nothing swings.</p>
      </footer>
    </LabProvider>
  );
}
