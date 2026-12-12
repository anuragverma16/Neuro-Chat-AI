import { useLayoutEffect } from 'react';

/** Grows a textarea with its content up to `max` pixels, then scrolls. */
export function useAutoResize(ref, value, max = 200) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, max)}px`;
    el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden';
  }, [ref, value, max]);
}
