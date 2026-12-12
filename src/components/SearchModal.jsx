import { useEffect, useMemo, useState } from 'react';
import { MessageSquare, Search, SquarePen } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import Modal from './ui/Modal';

function snippet(text, q) {
  const i = text.toLowerCase().indexOf(q);
  if (i < 0) return '';
  const start = Math.max(0, i - 30);
  return `${start > 0 ? '…' : ''}${text.slice(start, i + q.length + 50).replace(/\s+/g, ' ')}…`;
}

export default function SearchModal() {
  const { searchOpen, setSearchOpen, conversations, selectConversation, newChat } = useChat();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      setIndex(0);
    }
  }, [searchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!q) return sorted.slice(0, 8).map((c) => ({ conv: c, snippet: '' }));
    return sorted
      .map((c) => {
        if (c.title.toLowerCase().includes(q)) return { conv: c, snippet: '' };
        const m = c.messages.find((msg) => msg.content?.toLowerCase().includes(q));
        return m ? { conv: c, snippet: snippet(m.content, q) } : null;
      })
      .filter(Boolean);
  }, [conversations, query]);

  const close = () => setSearchOpen(false);
  const open = (id) => {
    selectConversation(id);
    close();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[index]) {
      open(results[index].conv.id);
    }
  };

  return (
    <Modal open={searchOpen} onClose={close} className="max-w-[580px] sm:mb-[18vh]" label="Search conversations">
      <div className="overflow-hidden rounded-t-3xl border border-line bg-elevated shadow-2xl sm:rounded-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={18} className="shrink-0 text-subtle" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search conversations…"
            aria-label="Search conversations"
            className="h-14 w-full bg-transparent text-[15px] text-fg outline-none placeholder:text-subtle"
          />
          <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 text-[11px] text-subtle sm:block">Esc</kbd>
        </div>

        <div className="max-h-[50dvh] overflow-y-auto p-2">
          <button
            onClick={() => {
              newChat();
              close();
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-surface-2"
          >
            <SquarePen size={16} className="text-muted" /> New chat
          </button>

          {!user ? (
            <p className="px-3 py-8 text-center text-sm text-subtle">Sign in to search your conversation history.</p>
          ) : results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-subtle">{query ? `No results for “${query}”` : 'No conversations yet.'}</p>
          ) : (
            <>
              <div className="px-3 pb-1 pt-3 text-[11.5px] font-medium text-subtle">{query ? 'Results' : 'Recent'}</div>
              {results.map(({ conv, snippet: s }, i) => (
                <button
                  key={conv.id}
                  onClick={() => open(conv.id)}
                  onMouseEnter={() => setIndex(i)}
                  className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left ${i === index ? 'bg-surface-2' : ''}`}
                >
                  <MessageSquare size={16} className="mt-0.5 shrink-0 text-muted" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm text-fg">{conv.title}</span>
                    {s && <span className="mt-0.5 block truncate text-xs text-subtle">{s}</span>}
                  </span>
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}
