import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  CircleAlert,
  Copy,
  CornerDownRight,
  File as FileIcon,
  Pencil,
  RefreshCw,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { useCopy } from '../hooks/useCopy';
import { useAutoResize } from '../hooks/useAutoResize';
import { formatBytes } from '../utils/helpers';
import { LogoMark } from './Logo';
import MarkdownRenderer from './MarkdownRenderer';
import TypingIndicator from './TypingIndicator';

const enter = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
};

export default function MessageBubble({ message, conversationId, isLast }) {
  return message.role === 'user' ? (
    <UserMessage message={message} conversationId={conversationId} />
  ) : (
    <AssistantMessage message={message} conversationId={conversationId} isLast={isLast} />
  );
}

function ActionButton({ label, onClick, children, active = false, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={active || undefined}
      disabled={disabled}
      className={`grid size-8 place-items-center rounded-lg transition-colors hover:bg-surface-2 disabled:opacity-40 ${
        active ? 'text-accent' : 'text-subtle hover:text-fg'
      }`}
    >
      {children}
    </button>
  );
}

function AttachmentChip({ file }) {
  return (
    <div className="flex max-w-[240px] items-center gap-2.5 rounded-xl border border-line bg-surface px-2.5 py-2">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
        <FileIcon size={15} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-medium text-fg">{file.name}</span>
        <span className="block text-[11px] text-subtle">{formatBytes(file.size)}</span>
      </span>
    </div>
  );
}

function UserMessage({ message, conversationId }) {
  const { editMessage, generating } = useChat();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(message.content);
  const [copied, copy] = useCopy();
  const ref = useRef(null);
  useAutoResize(ref, value, 260);

  useEffect(() => {
    if (editing) ref.current?.focus();
  }, [editing]);

  const save = () => {
    if (!value.trim() || generating) return;
    setEditing(false);
    if (value.trim() !== message.content) editMessage(conversationId, message.id, value);
  };

  return (
    <motion.div {...enter} className="group flex flex-col items-end">
      {message.attachments?.length > 0 && (
        <div className="mb-2 flex flex-wrap justify-end gap-2">
          {message.attachments.map((f) => (
            <AttachmentChip key={f.id} file={f} />
          ))}
        </div>
      )}

      {editing ? (
        <div className="w-full rounded-2xl border border-accent/40 bg-surface-2 p-3 ring-4 ring-accent/10 sm:max-w-[85%]">
          <textarea
            ref={ref}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                save();
              }
              if (e.key === 'Escape') setEditing(false);
            }}
            rows={1}
            aria-label="Edit message"
            className="block w-full resize-none bg-transparent text-[15px] leading-relaxed text-fg outline-none"
          />
          <div className="mt-3 flex justify-end gap-2">
            <button
              onClick={() => {
                setValue(message.content);
                setEditing(false);
              }}
              className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] font-medium hover:bg-surface-2"
            >
              Cancel
            </button>
            <button
              onClick={save}
              disabled={!value.trim() || !!generating}
              className="rounded-full bg-accent px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-accent-hover disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      ) : (
        message.content && (
          <div className="max-w-[88%] whitespace-pre-wrap break-words rounded-3xl rounded-br-lg bg-surface-2 px-4 py-2.5 text-[15px] leading-relaxed text-fg sm:max-w-[80%]">
            {message.content}
          </div>
        )
      )}

      {!editing && (
        <div className="mt-1 flex items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
          {message.edited && <span className="mr-1 text-[11px] text-subtle">Edited</span>}
          <ActionButton label={copied ? 'Copied' : 'Copy message'} onClick={() => copy(message.content)}>
            {copied ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
          </ActionButton>
          <ActionButton
            label="Edit message"
            disabled={!!generating}
            onClick={() => {
              setValue(message.content);
              setEditing(true);
            }}
          >
            <Pencil size={15} />
          </ActionButton>
        </div>
      )}
    </motion.div>
  );
}

function ModelBadge({ engine = 'llm', type }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-subtle" title="Engine that produced this response">
      <span className={`size-1.5 rounded-full ${engine === 'nlp' ? 'bg-emerald-500' : 'bg-accent'}`} />
      {engine.toUpperCase()} · {type || (engine === 'nlp' ? 'Intent-based response' : 'Generative response')}
    </span>
  );
}

function AssistantMessage({ message, conversationId, isLast }) {
  const { regenerate, setFeedback, sendMessage, settings, generating, notify } = useChat();
  const [copied, copy] = useCopy();
  const { status } = message;
  const finished = status === 'done' || status === 'stopped';

  const like = (value) => {
    setFeedback(conversationId, message.id, value);
    if (message.feedback !== value) notify('Thanks for your feedback!');
  };

  return (
    <motion.div {...enter} className="group flex gap-3 sm:gap-4">
      <div className="mt-0.5 shrink-0">
        <LogoMark size={28} />
      </div>

      <div className="min-w-0 flex-1 pt-0.5">
        {status === 'thinking' && <TypingIndicator engine={message.engine} />}

        {status === 'error' && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-500/25 bg-red-500/5 p-3.5 text-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-red-600 dark:text-red-400">
              <CircleAlert size={17} className="mt-0.5 shrink-0" />
              <span>{message.error}</span>
            </div>
            <button
              onClick={() => regenerate(conversationId, message.id)}
              disabled={!!generating}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-fg hover:bg-surface-2 disabled:opacity-50"
            >
              <RotateCcw size={13} /> Retry
            </button>
          </div>
        )}

        {(status === 'streaming' || finished) && (
          <>
            {message.content && <MarkdownRenderer content={message.content} />}
            {status === 'streaming' && (
              <span className="mt-1 inline-block h-4 w-[3px] animate-pulse rounded-full bg-accent align-middle" aria-hidden="true" />
            )}
            {status === 'stopped' && <p className="mt-2 text-xs italic text-subtle">Response stopped.</p>}
          </>
        )}

        {status !== 'thinking' && status !== 'error' && (
          <div className="mt-2.5 flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1">
            {finished && (
              <div className="-ml-1.5 flex items-center gap-0.5">
                <ActionButton label={copied ? 'Copied' : 'Copy response'} onClick={() => copy(message.content)} disabled={!message.content}>
                  {copied ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
                </ActionButton>
                <ActionButton label="Good response" active={message.feedback === 'up'} onClick={() => like('up')}>
                  <ThumbsUp size={15} fill={message.feedback === 'up' ? 'currentColor' : 'none'} />
                </ActionButton>
                <ActionButton label="Bad response" active={message.feedback === 'down'} onClick={() => like('down')}>
                  <ThumbsDown size={15} fill={message.feedback === 'down' ? 'currentColor' : 'none'} />
                </ActionButton>
                <ActionButton label="Regenerate response" disabled={!!generating} onClick={() => regenerate(conversationId, message.id)}>
                  <RefreshCw size={15} />
                </ActionButton>
              </div>
            )}
            {settings.showModelBadge && <ModelBadge engine={message.engine} type={message.responseType} />}
          </div>
        )}

        {isLast && status === 'done' && settings.showSuggestions && message.suggestions?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.3 }}
            className="mt-4 flex flex-col items-start gap-1.5"
          >
            <span className="mb-0.5 text-[11.5px] font-medium uppercase tracking-wider text-subtle">Follow-ups</span>
            {message.suggestions.map((s) => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                disabled={!!generating}
                className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-left text-[13px] text-muted transition-colors hover:border-accent/40 hover:bg-surface-2 hover:text-fg disabled:opacity-50"
              >
                <CornerDownRight size={13} className="shrink-0 text-accent" />
                {s}
              </button>
            ))}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
