# UI Lab

[![CI](https://github.com/umer-78/ui-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/umer-78/ui-lab/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-61dafb)
![Motion](https://img.shields.io/badge/Motion-13-ff0055)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8)
![Tests](https://img.shields.io/badge/tests-35-brightgreen)
![License](https://img.shields.io/badge/license-MIT-green)

**Live:** https://umer-78.github.io/ui-lab/

Twelve animation patterns for React that all move on one spring, and you tune the
spring by hand. Take hold of the first bump of its curve and pull: sideways changes
the timing, up and down changes how far it overshoots. Every pattern on the page
follows. When one feels right, **Copy with your spring** gives you its source with
your numbers written in.

![UI Lab](docs/screenshot.png)

## The patterns

| Pattern | File | The trick |
|---|---|---|
| Throw it, it comes home | [`SpringCard.tsx`](src/demos/SpringCard.tsx) | The throw's own speed goes into the spring through `velocity` |
| A highlight that travels | [`Tabs.tsx`](src/demos/Tabs.tsx) | One element with a `layoutId`, not two that fade |
| Rows that make room | [`PresenceList.tsx`](src/demos/PresenceList.tsx) | `AnimatePresence mode="popLayout"`, so the rest closes up while one leaves |
| Put it in order | [`ReorderList.tsx`](src/demos/ReorderList.tsx) | `Reorder.Group`, plus arrow keys |
| A pile you flick through | [`CardStack.tsx`](src/demos/CardStack.tsx) | Distance and speed together decide whether a card goes |
| A button that becomes the form | [`MorphDialog.tsx`](src/demos/MorphDialog.tsx) | Button and panel share a `layoutId`, and focus follows |
| Tools that lean in | [`Dock.tsx`](src/demos/Dock.tsx) | Pointer distance through `useTransform` into `useSpring` |
| Hold to be sure | [`HoldButton.tsx`](src/demos/HoldButton.tsx) | Fills in a straight line, springs back if you let go |
| A number that arrives | [`NumberTicker.tsx`](src/demos/NumberTicker.tsx) | `useSpring` for the value, `useTransform` for the text |
| Words that stand up | [`WordRise.tsx`](src/demos/WordRise.tsx) | `staggerChildren` on the line, one spring per word |
| Rows that open | [`Accordion.tsx`](src/demos/Accordion.tsx) | `height: "auto"` plus `layout`, so what is below moves with it |
| How far down you are | [`ScrollProgress.tsx`](src/demos/ScrollProgress.tsx) | `useScroll` into a spring |

## The spring

[`src/lib/spring.ts`](src/lib/spring.ts) works out the curve exactly instead of
stepping through it, for springs that bounce, creep or only just arrive. That is
what lets it run backwards: from the bump you drag to the stiffness and damping
that would draw it. The tests compare it with the same spring stepped by force.

The page also has five springs to start from, a slow-motion switch that plays
everything at a fifth of the speed, and links: `#s=300,14,1` opens the lab with that
stiffness, damping and mass.

## What you copy runs

The code shown is the file that is running, read in at build time. The copy has your
numbers in place of the lab's own hook and brings its small helper functions along,
so React and Motion are its only imports. A test type-checks all twelve copies on
their own.

## Keyboard and screen readers

- **The curve** is a slider: the arrow keys shape it, and the result is read out as a
  sentence ("Goes 25% too far, then settles in 0.65 s").
- **Dragging** always has another way. The card and the list rows move with the arrow
  keys, and the pile has two buttons.
- **Tabs** use a roving `tabindex` with `←` `→` `Home` `End`.
- **The form** takes focus when it opens and gives it back on `Escape`.
- **The number** hides its sixty steps a second from screen readers and announces
  only where it lands.
- **Reduced motion** turns off movement and layout animation everywhere, through
  `<MotionConfig reducedMotion="user">` in [`main.tsx`](src/main.tsx).

## How it is put together

```
src/lib/spring.ts      the spring: curve, bump, settling time, code and links. No React.
src/lib/logic.ts       every decision that is not animation. No React, no DOM.
src/lib/LabSpring.tsx  hands the tuned spring to every pattern
src/lib/coil.ts        the steel spring in the header (three.js), loaded after first paint
src/demos/             one file per pattern
src/components/        header, tuner, and the frame round each pattern
src/test/              vitest and Testing Library
```

## Develop

Requires **Node.js 22**.

```bash
git clone https://github.com/umer-78/ui-lab.git
cd ui-lab
npm ci
npm run dev        # http://localhost:5173
npm test           # 35 tests
npm run typecheck
npm run build
```

`npm run build` makes 138 kB of gzipped JavaScript for the page. The header's 3D
scene is another 136 kB in a file of its own, fetched after the page has painted and
only where WebGL is available. In an app where animation is a detail and not the
point, load Motion through `LazyMotion`, as
[task-board](https://github.com/umer-78/task-board) does.

Every push to `main` runs the tests and publishes `dist/` to GitHub Pages
([`deploy.yml`](.github/workflows/deploy.yml)).

## Licence

MIT, see [LICENSE](LICENSE). The two typefaces, Anybody and Schibsted Grotesk, are
under the SIL Open Font License ([`src/fonts/OFL.txt`](src/fonts/OFL.txt)).
