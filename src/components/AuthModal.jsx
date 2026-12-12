import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import Modal from './ui/Modal';
import { LogoMark } from './Logo';
import { ForgotPasswordForm, LoginForm, SignupForm } from './AuthForms';

const COPY = {
  login: ['Welcome back', 'Sign in to continue your conversation.'],
  signup: ['Create your account', 'Start chatting with NeuroChat AI for free.'],
  forgot: ['Reset your password', 'We’ll email you a link to reset it.'],
};

export default function AuthModal() {
  const { authModal, closeAuthModal, setAuthView, user } = useAuth();
  const { pending, cancelPending } = useChat();
  const { view, open } = authModal;
  const [title, subtitle] = COPY[view];

  // Dismissing without signing in keeps the prompt in the composer.
  const dismiss = () => {
    closeAuthModal();
    if (!user) cancelPending();
  };

  const preview = pending?.text || pending?.attachments?.[0]?.name;

  return (
    <Modal open={open} onClose={dismiss} className="max-w-[420px]" label={title}>
      <div className="relative max-h-[92dvh] overflow-y-auto rounded-t-3xl border border-line bg-elevated p-6 shadow-2xl sm:rounded-3xl sm:p-8">
        <button
          onClick={dismiss}
          aria-label="Close"
          className="absolute right-4 top-4 grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
        >
          <X size={18} />
        </button>

        <div className="flex flex-col items-center text-center">
          <LogoMark size={40} />
          <h2 className="mt-4 text-xl font-semibold tracking-tight text-fg">{title}</h2>
          <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
        </div>

        {preview && view !== 'forgot' && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-accent/25 bg-accent/5 p-3 text-left">
            <MessageSquare size={15} className="mt-0.5 shrink-0 text-accent" />
            <div className="min-w-0 text-xs">
              <div className="font-medium text-fg">Your message is saved</div>
              <div className="mt-0.5 line-clamp-2 text-muted">“{preview}”</div>
              <div className="mt-1 text-subtle">It will be sent automatically after you sign in.</div>
            </div>
          </div>
        )}

        <div className="mt-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={view}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.16 }}
            >
              {view === 'login' && <LoginForm onSuccess={closeAuthModal} onSwitch={setAuthView} />}
              {view === 'signup' && <SignupForm onSuccess={closeAuthModal} onSwitch={setAuthView} />}
              {view === 'forgot' && <ForgotPasswordForm onSwitch={setAuthView} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Modal>
  );
}
