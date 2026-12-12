import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  LogIn,
  MessageSquare,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Search,
  Settings,
  SquarePen,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { groupConversations } from '../utils/helpers';
import { LogoMark, Wordmark } from './Logo';
import UserProfile from './UserProfile';
import { MenuItem, Popover } from './ui/Popover';
import { IconButton } from './ui/Controls';

export default function Sidebar() {
  const { sidebarCollapsed, setSidebarCollapsed, mobileSidebarOpen, setMobileSidebarOpen } = useChat();

  return (
    <>
      {/* Desktop */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 68 : 272 }}
        transition={{ type: 'spring', stiffness: 420, damping: 42 }}
        className="relative z-30 hidden h-full shrink-0 flex-col border-r border-line bg-sidebar lg:flex"
        aria-label="Sidebar"
      >
        <SidebarContent collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((v) => !v)} />
      </motion.aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div key="drawer" className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
            <motion.div
              className="absolute inset-0 bg-black/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.aside
              className="absolute inset-y-0 left-0 flex w-[288px] max-w-[85vw] flex-col border-r border-line bg-sidebar shadow-2xl"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 42 }}
            >
              <SidebarContent collapsed={false} mobile onToggle={() => setMobileSidebarOpen(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function SidebarContent({ collapsed, mobile = false, onToggle }) {
  const { conversations, activeId, selectConversation, newChat, setSearchOpen, openSettings, setMobileSidebarOpen } = useChat();
  const { user, openAuthModal } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const groups = useMemo(() => groupConversations(conversations), [conversations]);

  const openSearch = () => {
    setMobileSidebarOpen(false);
    setSearchOpen(true);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Brand row */}
      <div className={`flex h-14 shrink-0 items-center ${collapsed ? 'justify-center' : 'justify-between pl-3 pr-2'}`}>
        {collapsed ? (
          <button
            onClick={onToggle}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="group relative grid size-9 place-items-center rounded-lg hover:bg-surface-2"
          >
            <span className="transition-opacity group-hover:opacity-0">
              <LogoMark size={26} />
            </span>
            <PanelLeftOpen size={18} className="absolute text-muted opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        ) : (
          <>
            <button onClick={newChat} className="flex items-center gap-2.5 overflow-hidden rounded-lg px-1 py-1" aria-label="NeuroChat AI home">
              <LogoMark size={26} />
              <Wordmark />
            </button>
            <IconButton label={mobile ? 'Close sidebar' : 'Collapse sidebar'} onClick={onToggle}>
              {mobile ? <X size={18} /> : <PanelLeftClose size={18} />}
            </IconButton>
          </>
        )}
      </div>

      {/* Primary actions */}
      <nav className={`flex shrink-0 flex-col gap-0.5 ${collapsed ? 'items-center px-2' : 'px-2'}`}>
        <NavButton icon={SquarePen} label="New chat" hint="⇧⌘O" collapsed={collapsed} onClick={newChat} />
        <NavButton icon={Search} label="Search chats" hint="⌘K" collapsed={collapsed} onClick={openSearch} />
      </nav>

      {/* History */}
      <div className="mt-3 min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-2 pb-2">
        {!collapsed && (
          <>
            {!user ? (
              <div className="mx-1 mt-2 rounded-xl border border-line bg-surface p-4">
                <div className="grid size-8 place-items-center rounded-lg bg-accent/10 text-accent">
                  <MessageSquare size={16} />
                </div>
                <p className="mt-3 text-sm font-medium text-fg">Save your conversations</p>
                <p className="mt-1 text-[13px] leading-snug text-muted">Sign in to keep your chat history and pick up where you left off.</p>
                <button
                  onClick={() => openAuthModal('login')}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  <LogIn size={15} /> Log in
                </button>
              </div>
            ) : groups.length === 0 ? (
              <div className="px-3 py-8 text-center text-[13px] text-subtle">
                No conversations yet.
                <br />
                Start one below.
              </div>
            ) : (
              groups.map((g) => (
                <div key={g.label} className="mb-3">
                  <div className="sticky top-0 z-10 bg-sidebar px-2.5 pb-1 pt-2 text-[11.5px] font-medium text-subtle">{g.label}</div>
                  <ul className="flex flex-col gap-px">
                    {g.items.map((c) => (
                      <li key={c.id}>
                        <ConversationItem conv={c} active={c.id === activeId} onSelect={() => selectConversation(c.id)} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className={`flex shrink-0 flex-col gap-0.5 border-t border-line p-2 ${collapsed ? 'items-center' : ''}`}>
        <NavButton icon={Settings} label="Settings" collapsed={collapsed} onClick={() => openSettings('general')} />
        <NavButton
          icon={resolvedTheme === 'dark' ? Sun : Moon}
          label={resolvedTheme === 'dark' ? 'Light mode' : 'Dark mode'}
          collapsed={collapsed}
          onClick={toggleTheme}
          iconKey={resolvedTheme}
        />
        <div className="mt-1 w-full">
          <UserProfile collapsed={collapsed} />
        </div>
      </div>
    </div>
  );
}

function NavButton({ icon: Icon, label, hint, collapsed, onClick, iconKey }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={collapsed ? label : undefined}
      aria-label={label}
      className={`group flex items-center gap-3 overflow-hidden rounded-lg text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
        collapsed ? 'size-10 justify-center' : 'h-9 w-full px-2.5'
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={iconKey || label}
          initial={{ rotate: -45, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          exit={{ rotate: 45, opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="grid place-items-center"
        >
          <Icon size={18} />
        </motion.span>
      </AnimatePresence>
      {!collapsed && (
        <>
          <span className="flex-1 truncate whitespace-nowrap text-left">{label}</span>
          {hint && <span className="hidden text-[11px] text-subtle opacity-0 transition-opacity group-hover:opacity-100 lg:inline">{hint}</span>}
        </>
      )}
    </button>
  );
}

function ConversationItem({ conv, active, onSelect }) {
  const { renameConversation, deleteConversation } = useChat();
  const [mode, setMode] = useState('idle'); // idle | rename | confirm
  const [value, setValue] = useState(conv.title);

  const save = () => {
    if (value.trim() && value.trim() !== conv.title) renameConversation(conv.id, value);
    setMode('idle');
  };

  if (mode === 'rename') {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="px-0.5"
      >
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={save}
          onFocus={(e) => e.target.select()}
          onKeyDown={(e) => e.key === 'Escape' && setMode('idle')}
          aria-label="Conversation title"
          className="w-full rounded-lg border border-accent/60 bg-surface px-2.5 py-[7px] text-[13.5px] text-fg outline-none ring-4 ring-accent/10"
        />
      </form>
    );
  }

  return (
    <div
      className={`group relative flex items-center rounded-lg transition-colors ${
        active ? 'bg-surface-2 text-fg' : 'text-muted hover:bg-surface-2/70 hover:text-fg'
      } ${mode === 'confirm' ? 'bg-red-500/10' : ''}`}
    >
      <button
        type="button"
        onClick={onSelect}
        className={`min-w-0 flex-1 truncate px-2.5 py-2 text-left text-[13.5px] ${mode === 'confirm' ? 'text-red-600 dark:text-red-400' : ''}`}
        title={conv.title}
      >
        {mode === 'confirm' ? 'Delete this chat?' : conv.title}
      </button>

      {mode === 'confirm' ? (
        <div className="flex items-center gap-0.5 pr-1">
          <button
            onClick={() => deleteConversation(conv.id)}
            aria-label="Confirm delete"
            className="grid size-7 place-items-center rounded-md text-red-600 hover:bg-red-500/15 dark:text-red-400"
          >
            <Check size={15} />
          </button>
          <button onClick={() => setMode('idle')} aria-label="Cancel delete" className="grid size-7 place-items-center rounded-md hover:bg-surface">
            <X size={15} />
          </button>
        </div>
      ) : (
        <Popover
          align="end"
          className={`pr-1 transition-opacity ${
            active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          } has-[[aria-expanded=true]]:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100`}
          menuClassName="min-w-[168px]"
          renderTrigger={({ toggle, open }) => (
            <button
              type="button"
              onClick={toggle}
              aria-label="Conversation options"
              aria-expanded={open}
              className="grid size-7 place-items-center rounded-md text-muted hover:bg-surface hover:text-fg"
            >
              <MoreHorizontal size={16} />
            </button>
          )}
        >
          {(close) => (
            <>
              <MenuItem
                icon={Pencil}
                onClick={() => {
                  close();
                  setValue(conv.title);
                  setMode('rename');
                }}
              >
                Rename
              </MenuItem>
              <MenuItem
                icon={Trash2}
                danger
                onClick={() => {
                  close();
                  setMode('confirm');
                }}
              >
                Delete
              </MenuItem>
            </>
          )}
        </Popover>
      )}
    </div>
  );
}
