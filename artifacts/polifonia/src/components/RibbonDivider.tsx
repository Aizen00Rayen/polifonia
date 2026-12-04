import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Star } from './brand';

const WAVE = 'M0 60 C 150 10, 300 110, 450 60 S 750 10, 900 60 S 1200 110, 1350 60 S 1650 10, 1800 60';
const WAVE2 = 'M0 60 C 150 100, 300 20, 450 60 S 750 100, 900 60 S 1200 20, 1350 60 S 1650 100, 1800 60';

/** Scroll-velocity reactive crimson + gold acoustic ribbon. */
export function RibbonDivider({ tone = 'light', className }: { tone?: 'light' | 'dark'; className?: string }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 40, stiffness: 260 });
  const amp = useTransform(smooth, [-2500, 0, 2500], [2.1, 1, 2.1]);
  const skew = useTransform(smooth, [-2500, 0, 2500], [-8, 0, 8]);
  const x1 = useTransform(scrollY, (v) => -((v * 0.35) % 900));
  const x2 = useTransform(scrollY, (v) => -900 + ((v * 0.22) % 900));

  return (
    <div className={cn('relative h-28 overflow-hidden', tone === 'dark' ? 'bg-nocturne' : '', className)} aria-hidden>
      <motion.div className="absolute inset-0 flex items-center" style={reduce ? undefined : { scaleY: amp, skewX: skew }}>
        <motion.svg viewBox="0 0 1800 120" preserveAspectRatio="none" className="absolute h-full w-[200%] min-w-[1800px]" style={reduce ? undefined : { x: x1 }}>
          <path d={WAVE} fill="none" stroke="#7E0C1D" strokeWidth="3" />
          <path d={WAVE} fill="none" stroke="#7E0C1D" strokeOpacity="0.25" strokeWidth="14" />
        </motion.svg>
        <motion.svg viewBox="0 0 1800 120" preserveAspectRatio="none" className="absolute h-full w-[200%] min-w-[1800px]" style={reduce ? undefined : { x: x2 }}>
          <path d={WAVE2} fill="none" stroke="#E5A82E" strokeWidth="2" />
          <path d={WAVE2} fill="none" stroke="#E5A82E" strokeOpacity="0.3" strokeWidth="0.75" transform="translate(0 8)" />
        </motion.svg>
      </motion.div>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <span className={cn('grid h-10 w-10 place-items-center rounded-full border border-gold/60', tone === 'dark' ? 'bg-nocturne' : 'bg-ivory')}>
          <Star className="h-4 w-4 text-gold animate-twinkle" />
        </span>
      </div>
    </div>
  );
}
