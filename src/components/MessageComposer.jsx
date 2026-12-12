import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, FileText, Mic, Paperclip, Square, X } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { useAutoResize } from '../hooks/useAutoResize';
import { formatBytes, uid } from '../utils/helpers';
import ModelSelector from './ModelSelector';

const MAX_FILES = 5;
const MAX_SIZE = 10 * 1024 * 1024;
const MOCK_TRANSCRIPT = 'Explain the difference between LLM and NLP models.';

export default function MessageComposer() {
  const { draft, setDraft, attachments, setAttachments, sendMessage, generating, stopGenerating, settings, notify, activeId } = useChat();
  const textareaRef = useRef(null);
  const fileRef = useRef(null);
  const micTimer = useRef();
  const [listening, setListening] = useState(false);
  useAutoResize(textareaRef, draft, 200);

  const canSend = (draft.trim().length > 0 || attachments.length > 0) && !generating;

  useEffect(() => {
    if (window.matchMedia?.('(min-width: 768px)').matches) textareaRef.current?.focus();
  }, [activeId]);

  useEffect(() => () => clearTimeout(micTimer.current), []);

  const submit = () => {
    if (!canSend) return;
    sendMessage(draft, { attachments, fromComposer: true });
  };

  const onKeyDown = (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
    if (settings.enterToSend || e.metaKey || e.ctrlKey) {
      e.preventDefault();
      submit();
    }
  };

  const onFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    const tooBig = picked.filter((f) => f.size > MAX_SIZE);
    if (tooBig.length) notify(`${tooBig[0].name} is larger than 10 MB`);
    const room = MAX_FILES - attachments.length;
    if (picked.length > room) notify(`You can attach up to ${MAX_FILES} files`);
    const next = picked
      .filter((f) => f.size <= MAX_SIZE)
      .slice(0, Math.max(room, 0))
      .map((f) => ({
        id: uid(),
        name: f.name,
        size: f.size,
        type: f.type || 'application/octet-stream',
        previewUrl: f.type.startsWith('image/') ? URL.createObjectURL(f) : null,
      }));
    if (next.length) setAttachments((prev) => [...prev, ...next]);
  };

  const removeFile = (id) =>
    setAttachments((prev) => {
      const f = prev.find((x) => x.id === id);
      if (f?.previewUrl) URL.revokeObjectURL(f.previewUrl);
      return prev.filter((x) => x.id !== id);
    });

  const toggleMic = () => {
    if (listening) {
      clearTimeout(micTimer.current);
      setListening(false);
      return;
    }
    setListening(true);
    micTimer.current = setTimeout(() => {
      setListening(false);
      setDraft((d) => (d.trim() ? `${d.trim()} ${MOCK_TRANSCRIPT}` : MOCK_TRANSCRIPT));
      textareaRef.current?.focus();
    }, 2600);
  };

  return (
    <div className="shrink-0 bg-bg px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1 sm:px-4">
      <div className="mx-auto w-full max-w-3xl">
        <div className="rounded-[26px] border border-line bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_30px_-14px_rgba(0,0,0,0.18)] transition-[border-color,box-shadow] focus-within:border-accent/50 focus-within:ring-4 focus-within:ring-accent/10 dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)]">
          {/* Attachment previews */}
          <AnimatePresence initial={false}>
            {attachments.length > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap gap-2 px-3 pt-3">
                  {attachments.map((f) => (
                    <FilePreview key={f.id} file={f} onRemove={() => removeFile(f.id)} />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mock voice input */}
          <AnimatePresence initial={false}>
            {listening && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mx-3 mt-3 flex items-center gap-3 rounded-2xl bg-accent/10 px-3.5 py-2.5">
                  <div className="flex h-5 items-center gap-[3px]" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <motion.span
                        key={i}
                        className="w-[3px] rounded-full bg-accent"
                        animate={{ height: [6, 18, 8, 14, 6] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.12 }}
                      />
                    ))}
                  </div>
                  <span className="flex-1 text-sm text-fg">Listening… speak now</span>
                  <button onClick={toggleMic} className="text-xs font-medium text-accent hover:underline">
                    Cancel
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <textarea
            ref={textareaRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask anything..."
            rows={1}
            aria-label="Message NeuroChat AI"
            className="block max-h-[200px] w-full resize-none bg-transparent px-4 pb-1 pt-3.5 text-[15px] leading-6 text-fg outline-none placeholder:text-subtle"
          />

          <div className="flex items-center justify-between gap-2 px-2.5 pb-2.5 pt-1.5">
            <div className="flex min-w-0 items-center gap-1">
              <ComposerButton label="Attach files" onClick={() => fileRef.current?.click()}>
                <Paperclip size={18} />
              </ComposerButton>
              <input ref={fileRef} type="file" multiple hidden onChange={onFiles} />
              <ComposerButton label={listening ? 'Stop voice input' : 'Voice input'} onClick={toggleMic} active={listening}>
                <Mic size={18} />
              </ComposerButton>
              <div className="ml-1">
                <ModelSelector variant="compact" />
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {generating ? (
                <motion.button
                  key="stop"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.12 }}
                  onClick={stopGenerating}
                  aria-label="Stop generating"
                  title="Stop generating"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-fg text-bg transition-opacity hover:opacity-85"
                >
                  <Square size={12} fill="currentColor" />
                </motion.button>
              ) : (
                <motion.button
                  key="send"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.12 }}
                  onClick={submit}
                  disabled={!canSend}
                  aria-label="Send message"
                  title="Send message"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-subtle"
                >
                  <ArrowUp size={18} strokeWidth={2.4} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
        <p className="mt-2 text-center text-[11.5px] text-subtle">AI can make mistakes. Verify important information.</p>
      </div>
    </div>
  );
}

function ComposerButton({ label, onClick, children, active = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`grid size-8 place-items-center rounded-full transition-colors ${
        active ? 'bg-accent/15 text-accent' : 'text-muted hover:bg-surface-2 hover:text-fg'
      }`}
    >
      {children}
    </button>
  );
}

function FilePreview({ file, onRemove }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="group relative flex items-center gap-2.5 rounded-xl border border-line bg-surface-2 p-1.5 pr-3"
    >
      {file.previewUrl ? (
        <img src={file.previewUrl} alt="" className="size-10 rounded-lg object-cover" />
      ) : (
        <span className="grid size-10 place-items-center rounded-lg bg-accent/10 text-accent">
          <FileText size={18} />
        </span>
      )}
      <span className="min-w-0">
        <span className="block max-w-[150px] truncate text-[13px] font-medium text-fg">{file.name}</span>
        <span className="block text-[11px] text-subtle">{formatBytes(file.size)}</span>
      </span>
      <button
        onClick={onRemove}
        aria-label={`Remove ${file.name}`}
        className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full border border-line bg-elevated text-muted shadow-sm hover:text-fg"
      >
        <X size={11} />
      </button>
    </motion.div>
  );
}
