import { useCallback, useEffect, useRef, useState } from 'react';
import { copyToClipboard } from '../utils/helpers';

export function useCopy(timeout = 1600) {
  const [copied, setCopied] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = useCallback(
    async (text) => {
      const ok = await copyToClipboard(text);
      if (ok) {
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), timeout);
      }
      return ok;
    },
    [timeout],
  );
  return [copied, copy];
}
