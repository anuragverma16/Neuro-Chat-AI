import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import WelcomeScreen from './WelcomeScreen';
import MessageBubble from './MessageBubble';
import MessageComposer from './MessageComposer';

export default function ChatInterface() {
  const { activeConversation, settings } = useChat();
  const messages = activeConversation?.messages ?? [];
  const hasMessages = messages.length > 0;
  const last = messages[messages.length - 1];

  const scrollRef = useRef(null);
  const nearBottom = useRef(true);
  const [showJump, setShowJump] = useState(false);

  const scrollToBottom = (behavior = 'smooth') => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior });
  };

  // Jump to the end when switching conversations.
  useEffect(() => {
    nearBottom.current = true;
    requestAnimationFrame(() => scrollToBottom('auto'));
  }, [activeConversation?.id]);

  // Always follow a newly added message.
  useEffect(() => {
    nearBottom.current = true;
    requestAnimationFrame(() => scrollToBottom('smooth'));
  }, [messages.length]);

  // Follow streaming output only if the user hasn't scrolled up.
  useEffect(() => {
    if (settings.autoScroll && nearBottom.current) scrollToBottom('auto');
  }, [last?.content, last?.status, settings.autoScroll]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    nearBottom.current = dist < 120;
    setShowJump(dist > 280);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="relative min-h-0 flex-1">
        <div ref={scrollRef} onScroll={onScroll} className="h-full overflow-y-auto">
          <AnimatePresence mode="wait" initial={false}>
            {hasMessages ? (
              <motion.div
                key={`conv-${activeConversation.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="mx-auto w-full max-w-3xl space-y-7 px-4 pb-10 pt-4 sm:pt-6"
              >
                {messages.map((m, i) => (
                  <MessageBubble key={m.id} message={m} conversationId={activeConversation.id} isLast={i === messages.length - 1} />
                ))}
              </motion.div>
            ) : (
              <WelcomeScreen key="welcome" />
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {showJump && hasMessages && (
            <motion.button
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              onClick={() => scrollToBottom('smooth')}
              aria-label="Scroll to latest message"
              className="absolute bottom-3 left-1/2 grid size-9 -translate-x-1/2 place-items-center rounded-full border border-line bg-elevated text-muted shadow-lg hover:text-fg"
            >
              <ArrowDown size={17} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <MessageComposer />
    </div>
  );
}
