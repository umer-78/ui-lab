import { motion, useScroll, useSpring } from 'motion/react';
import { useLabSpring } from '../lib/LabSpring';

/** The bar across the top of the page: scroll position in, a sprung scaleX out. */
export function ScrollProgress() {
  const spring = useLabSpring();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { ...spring, restDelta: 0.001 });
  return <motion.div aria-hidden="true" style={{ scaleX }} className="fixed inset-x-0 top-0 z-50 h-1.5 origin-left bg-red-600" />;
}
