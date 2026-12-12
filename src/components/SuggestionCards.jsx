import { motion } from 'framer-motion';
import { ArrowUpRight, Code, FileText, Lightbulb, MessageCircle, PenLine, Puzzle } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { QUICK_ACTIONS } from '../utils/constants';

const META = {
  code: { icon: Code, tint: 'bg-violet-500/10 text-violet-500 dark:text-violet-400' },
  explain: { icon: Lightbulb, tint: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  summarize: { icon: FileText, tint: 'bg-sky-500/10 text-sky-600 dark:text-sky-400' },
  write: { icon: PenLine, tint: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
  problem: { icon: Puzzle, tint: 'bg-rose-500/10 text-rose-600 dark:text-rose-400' },
  general: { icon: MessageCircle, tint: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' },
};

export default function SuggestionCards() {
  const { sendMessage, generating } = useChat();

  return (
    <div className="mt-10 grid w-full grid-cols-1 gap-2.5 min-[480px]:grid-cols-2 md:grid-cols-3 md:gap-3">
      {QUICK_ACTIONS.map((action, i) => {
        const { icon: Icon, tint } = META[action.id];
        return (
          <motion.button
            key={action.id}
            type="button"
            // Same entry point as the composer: submits immediately (or opens auth and preserves it).
            onClick={() => sendMessage(action.prompt)}
            disabled={!!generating}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 + i * 0.05, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="group relative flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 text-left transition-colors hover:border-accent/40 hover:bg-surface-2/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-60 md:flex-col md:items-start md:p-4"
          >
            <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${tint}`}>
              <Icon size={18} />
            </span>
            <span className="min-w-0 md:pr-4">
              <span className="block text-sm font-semibold text-fg">{action.title}</span>
              <span className="mt-0.5 block text-[13px] leading-snug text-muted">{action.description}</span>
            </span>
            <ArrowUpRight
              size={16}
              className="absolute right-3.5 top-3.5 text-subtle opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent group-hover:opacity-100"
            />
          </motion.button>
        );
      })}
    </div>
  );
}
