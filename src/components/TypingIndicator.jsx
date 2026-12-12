import { motion } from 'framer-motion';

export default function TypingIndicator({ engine = 'llm' }) {
  return (
    <div className="flex h-7 items-center gap-2.5" role="status" aria-live="polite">
      <div className="flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="size-1.5 rounded-full bg-accent"
            animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
          />
        ))}
      </div>
      <span className="text-[13px] text-subtle">{engine === 'nlp' ? 'Detecting intent…' : 'Thinking…'}</span>
    </div>
  );
}
