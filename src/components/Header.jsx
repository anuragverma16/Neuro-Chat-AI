import { useState } from 'react';
import { Download, Menu, Moon, MoreHorizontal, PanelLeft, Pencil, Settings, Share, SquarePen, Sun, Trash2 } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { useTheme } from '../context/ThemeContext';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { copyToClipboard } from '../utils/helpers';
import ModelSelector from './ModelSelector';
import { MenuItem, MenuSeparator, Popover } from './ui/Popover';
import { IconButton } from './ui/Controls';

export default function Header() {
  const {
    activeConversation,
    setSidebarCollapsed,
    setMobileSidebarOpen,
    renameConversation,
    deleteConversation,
    newChat,
    openSettings,
    notify,
    exportConversation,
  } = useChat();
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const toggleSidebar = () => (isDesktop ? setSidebarCollapsed((v) => !v) : setMobileSidebarOpen(true));

  const share = async () => {
    if (!activeConversation) {
      notify('Start a conversation to share it');
      return;
    }
    const url = `${window.location.origin}/share/${activeConversation.id}`;
    const ok = await copyToClipboard(url);
    notify(ok ? 'Share link copied to clipboard' : 'Could not copy the link');
  };

  const startRename = () => {
    setTitle(activeConversation.title);
    setEditing(true);
  };

  const saveRename = () => {
    if (title.trim()) renameConversation(activeConversation.id, title);
    setEditing(false);
  };

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 bg-bg/85 px-2 backdrop-blur-md sm:px-3">
      <div className="flex min-w-0 items-center gap-1">
        <IconButton label="Toggle sidebar" onClick={toggleSidebar}>
          {isDesktop ? <PanelLeft size={18} /> : <Menu size={19} />}
        </IconButton>
        <ModelSelector variant="header" />
        {activeConversation && (
          <div className="ml-1 hidden min-w-0 items-center md:flex">
            <span className="mr-2 h-4 w-px bg-line" />
            {editing ? (
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={saveRename}
                onFocus={(e) => e.target.select()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveRename();
                  if (e.key === 'Escape') setEditing(false);
                }}
                aria-label="Conversation title"
                className="w-64 rounded-md border border-accent/60 bg-surface px-2 py-1 text-sm outline-none ring-4 ring-accent/10"
              />
            ) : (
              <button
                onClick={startRename}
                title="Rename conversation"
                className="max-w-[18rem] truncate rounded-md px-2 py-1 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg lg:max-w-[26rem]"
              >
                {activeConversation.title}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          onClick={share}
          className="hidden h-9 items-center gap-2 rounded-lg border border-line px-3 text-sm font-medium text-fg transition-colors hover:bg-surface-2 sm:flex"
        >
          <Share size={15} />
          Share
        </button>
        <IconButton label="Share conversation" onClick={share} className="sm:hidden">
          <Share size={17} />
        </IconButton>

        <Popover
          align="end"
          menuClassName="w-[220px]"
          renderTrigger={({ toggle, open }) => (
            <IconButton
              label="More options"
              onClick={() => {
                setConfirmDelete(false);
                toggle();
              }}
              active={open}
              aria-expanded={open}
            >
              <MoreHorizontal size={18} />
            </IconButton>
          )}
        >
          {(close) =>
            activeConversation ? (
              <>
                <MenuItem icon={Pencil} onClick={() => { close(); startRename(); }}>Rename</MenuItem>
                <MenuItem icon={Download} onClick={() => { close(); exportConversation(activeConversation); notify('Exported as Markdown'); }}>
                  Export as Markdown
                </MenuItem>
                <MenuItem icon={SquarePen} onClick={() => { close(); newChat(); }}>New chat</MenuItem>
                <MenuSeparator />
                <MenuItem
                  icon={Trash2}
                  danger
                  onClick={() => {
                    if (!confirmDelete) return setConfirmDelete(true);
                    close();
                    deleteConversation(activeConversation.id);
                  }}
                >
                  {confirmDelete ? 'Click again to delete' : 'Delete chat'}
                </MenuItem>
              </>
            ) : (
              <>
                <MenuItem icon={SquarePen} onClick={() => { close(); newChat(); }}>New chat</MenuItem>
                <MenuItem icon={resolvedTheme === 'dark' ? Sun : Moon} onClick={() => { close(); toggleTheme(); }}>
                  {resolvedTheme === 'dark' ? 'Light mode' : 'Dark mode'}
                </MenuItem>
                <MenuItem icon={Settings} onClick={() => { close(); openSettings('general'); }}>Settings</MenuItem>
              </>
            )
          }
        </Popover>
      </div>
    </header>
  );
}
