import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { LogoMark } from './Logo';
import SuggestionCards from './SuggestionCards';

export default function WelcomeScreen() {
  const { user, openAuthModal } = useAuth();
  const first = user?.name?.split(' ')[0];

  return (
    <motion.div
      key="welcome"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12, transition: { duration: 0.18 } }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center px-4 py-10"
    >
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="relative"
      >
        <motion.span
          className="absolute inset-0 rounded-[30%] bg-accent/40"
          animate={{ scale: [1, 1.45], opacity: [0.45, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut' }}
        />
        <LogoMark size={52} animated />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.35 }}
        className="mt-7 text-balance text-center text-[26px] font-semibold leading-tight tracking-tight text-fg sm:text-[32px]"
      >
        {first ? `Hello, ${first}!` : 'Hello!'} <span className="text-muted">How can I help you today?</span>
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16, duration: 0.35 }}
        className="mt-3 max-w-md text-balance text-center text-[15px] text-muted"
      >
        Your intelligent assistant for learning, coding, writing, and everyday tasks.
      </motion.p>

      <SuggestionCards />

      {!user && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 text-center text-xs text-subtle"
        >
          You’re previewing as a guest.{' '}
          <button onClick={() => openAuthModal('login')} className="font-medium text-accent hover:underline">
            Sign in
          </button>{' '}
          to save your chats.
        </motion.p>
      )}
    </motion.div>
  );
}
