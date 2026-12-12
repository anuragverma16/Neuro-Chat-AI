import { AnimatePresence, motion } from 'framer-motion';
import { CircleCheck } from 'lucide-react';
import { useChat } from '../../context/ChatContext';

export default function Toast() {
  const { toast } = useChat();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[200] flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-2 rounded-full border border-line bg-elevated px-4 py-2 text-sm text-fg shadow-lg shadow-black/10 dark:shadow-black/50"
          >
            <CircleCheck size={16} className="text-accent" />
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
