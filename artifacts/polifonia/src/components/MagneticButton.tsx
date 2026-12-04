import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import type { ReactNode, MouseEvent } from 'react';
import { cn } from '@/lib/utils';

export function MagneticButton({
  href,
  children,
  className,
  testId,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  testId?: string;
}) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });

  function onMove(e: MouseEvent<HTMLAnchorElement>) {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.3);
    y.set((e.clientY - r.top - r.height / 2) * 0.4);
  }
  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.a
      href={href}
      onMouseMove={onMove}
      onMouseLeave={reset}
      style={{ x: sx, y: sy }}
      data-testid={testId}
      className={cn(
        'group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full bg-crimson px-8 py-4 text-[0.95rem] font-semibold text-ivory shadow-lg shadow-crimson/25 transition-colors hover:bg-crimson-hot',
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute inset-0 -translate-x-[101%] rounded-full bg-gradient-to-r from-gold via-gold-soft to-gold transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 rtl:translate-x-[101%] rtl:group-hover:translate-x-0"
      />
      <span
        aria-hidden
        className="absolute inset-y-0 -left-1/3 w-1/4 skew-x-[-20deg] bg-silk/50 opacity-0 transition-all duration-700 group-hover:left-[110%] group-hover:opacity-100"
      />
      <span className="relative flex items-center gap-3 transition-colors duration-500 group-hover:text-ink">{children}</span>
    </motion.a>
  );
}
