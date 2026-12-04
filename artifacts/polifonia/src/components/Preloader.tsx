import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { STAR_PATH } from './brand';

/** Ribbon "P" path-draw + twinkling star, then a crimson curtain wipe. */
export function Preloader({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const id = window.setTimeout(onDone, 2600);
    return () => window.clearTimeout(id);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[200] grid place-items-center bg-ivory"
      initial={{ y: 0 }}
      exit={{ y: '-100%' }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
      aria-hidden
    >
      <motion.div
        className="absolute inset-x-0 bottom-0 h-full origin-bottom bg-crimson"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: [0, 0, 1] }}
        transition={{ duration: 2.6, times: [0, 0.78, 1], ease: [0.76, 0, 0.24, 1] }}
      />
      <div className="relative flex flex-col items-center">
        <svg viewBox="0 0 200 220" className="h-44 w-40">
          <circle cx="100" cy="110" r="96" fill="none" stroke="#E5A82E" strokeOpacity="0.35" strokeWidth="0.8" />
          <motion.path
            d="M86 196 C 80 150, 92 100, 84 44 C 120 26, 158 48, 146 84 C 136 112, 104 118, 88 108"
            fill="none"
            stroke="#7E0C1D"
            strokeWidth="13"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.3, ease: [0.65, 0, 0.35, 1] }}
          />
          <motion.path
            d="M104 186 C 98 150, 108 112, 100 62 C 124 54, 142 68, 134 86"
            fill="none"
            stroke="#E5A82E"
            strokeWidth="6"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, delay: 0.35, ease: [0.65, 0, 0.35, 1] }}
          />
          <motion.path
            d={STAR_PATH}
            fill="#E5A82E"
            transform="translate(140 30) scale(1.2)"
            initial={{ scale: 0, opacity: 0, rotate: -90 }}
            animate={{ scale: [0, 1.3, 1], opacity: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            style={{ transformOrigin: '154px 44px' }}
          />
        </svg>
        <motion.p
          className="font-display mt-4 text-2xl tracking-[0.35em] text-crimson"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.6 }}
        >
          POLIFONÍA
        </motion.p>
      </div>
    </motion.div>
  );
}
