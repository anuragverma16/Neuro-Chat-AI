import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useClickOutside } from '../../hooks/useClickOutside';

/**
 * Lightweight dropdown. `renderTrigger({ open, toggle })` renders the button;
 * children may be a function receiving `close`.
 */
export function Popover({ renderTrigger, children, side = 'bottom', align = 'start', className = '', menuClassName = '' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const offset = side === 'bottom' ? -4 : 4;

  return (
    <div ref={ref} className={`relative ${className}`}>
      {renderTrigger({ open, toggle: () => setOpen((o) => !o) })}
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: offset, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: offset, scale: 0.97 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className={`absolute z-50 ${side === 'bottom' ? 'top-full mt-2 origin-top' : 'bottom-full mb-2 origin-bottom'} ${
              align === 'end' ? 'right-0' : 'left-0'
            } min-w-[200px] rounded-xl border border-line bg-elevated p-1 shadow-xl shadow-black/10 dark:shadow-black/50 ${menuClassName}`}
          >
            {typeof children === 'function' ? children(close) : children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MenuItem({ icon: Icon, children, onClick, danger = false, hint, disabled = false }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      disabled={disabled}
      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors disabled:pointer-events-none disabled:opacity-50 ${
        danger ? 'text-red-600 hover:bg-red-500/10 dark:text-red-400' : 'text-fg hover:bg-surface-2'
      }`}
    >
      {Icon && <Icon size={16} className={danger ? '' : 'text-muted'} />}
      <span className="flex-1 truncate">{children}</span>
      {hint && <span className="text-xs text-subtle">{hint}</span>}
    </button>
  );
}

export const MenuSeparator = () => <div className="my-1 h-px bg-line" />;

export const MenuLabel = ({ children }) => (
  <div className="px-2.5 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-wider text-subtle">{children}</div>
);
