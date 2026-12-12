import { motion } from 'framer-motion';

/** NeuroChat mark: an "N" drawn as a neural path between four nodes. */
export function LogoMark({ size = 28, animated = false, className = '' }) {
  const Path = animated ? motion.path : 'path';
  const Circle = animated ? motion.circle : 'circle';
  const draw = animated
    ? { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 0.9, ease: 'easeInOut', delay: 0.15 } }
    : {};
  const pop = (i) =>
    animated
      ? { initial: { scale: 0 }, animate: { scale: 1 }, transition: { delay: 0.2 + i * 0.12, type: 'spring', stiffness: 400 } }
      : {};

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative grid shrink-0 place-items-center rounded-[30%] bg-accent text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="none">
        <Path d="M6 18V6l12 12V6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...draw} />
        {[
          [6, 6],
          [6, 18],
          [18, 6],
          [18, 18],
        ].map(([cx, cy], i) => (
          <Circle key={i} cx={cx} cy={cy} r="2.1" fill="currentColor" {...pop(i)} />
        ))}
      </svg>
    </div>
  );
}

export function Wordmark({ className = '' }) {
  return (
    <span className={`whitespace-nowrap text-[15px] font-semibold tracking-tight ${className}`}>
      NeuroChat <span className="text-accent">AI</span>
    </span>
  );
}
