import { useNavigate } from 'react-router-dom';
import { ChevronsUpDown, LogIn, LogOut, Settings, User, UserPlus, Keyboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { initials } from '../utils/helpers';
import { MenuItem, MenuSeparator, Popover } from './ui/Popover';

export function Avatar({ user, size = 32 }) {
  return (
    <span
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      className={`grid shrink-0 place-items-center rounded-full font-semibold ${
        user ? 'bg-accent/15 text-accent ring-1 ring-accent/25' : 'bg-surface-2 text-muted ring-1 ring-line'
      }`}
      aria-hidden="true"
    >
      {user ? initials(user.name) : <User size={size * 0.5} />}
    </span>
  );
}

export default function UserProfile({ collapsed = false }) {
  const { user, logout, openAuthModal } = useAuth();
  const { openSettings, notify, setMobileSidebarOpen } = useChat();
  const navigate = useNavigate();

  return (
    <Popover
      side="top"
      align="start"
      className="w-full"
      menuClassName="w-[248px]"
      renderTrigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label="Account menu"
          className={`flex w-full items-center gap-2.5 overflow-hidden rounded-lg p-1.5 transition-colors hover:bg-surface-2 ${
            collapsed ? 'justify-center' : ''
          } ${open ? 'bg-surface-2' : ''}`}
        >
          <Avatar user={user} />
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate text-sm font-medium text-fg">{user ? user.name : 'Guest'}</span>
                <span className="block truncate text-xs text-subtle">{user ? user.email : 'Not signed in'}</span>
              </span>
              <ChevronsUpDown size={15} className="shrink-0 text-subtle" />
            </>
          )}
        </button>
      )}
    >
      {(close) =>
        user ? (
          <>
            <div className="flex items-center gap-2.5 px-2.5 py-2">
              <Avatar user={user} size={36} />
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{user.name}</div>
                <div className="truncate text-xs text-subtle">{user.email}</div>
              </div>
            </div>
            <MenuSeparator />
            <MenuItem icon={User} onClick={() => { close(); openSettings('profile'); }}>Profile</MenuItem>
            <MenuItem icon={Settings} onClick={() => { close(); openSettings('general'); }}>Settings</MenuItem>
            <MenuItem icon={Keyboard} onClick={() => { close(); notify('⌘K search · ⇧⌘O new chat · Enter send'); }}>Keyboard shortcuts</MenuItem>
            <MenuSeparator />
            <MenuItem
              icon={LogOut}
              danger
              onClick={async () => {
                close();
                await logout();
                notify('You have been logged out');
              }}
            >
              Log out
            </MenuItem>
          </>
        ) : (
          <>
            <div className="px-2.5 py-2 text-xs text-muted">Sign in to save chats and sync your preferences.</div>
            <MenuItem icon={LogIn} onClick={() => { close(); openAuthModal('login'); }}>Log in</MenuItem>
            <MenuItem icon={UserPlus} onClick={() => { close(); openAuthModal('signup'); }}>Sign up</MenuItem>
            <MenuSeparator />
            <MenuItem
              icon={LogIn}
              hint="Page"
              onClick={() => {
                close();
                setMobileSidebarOpen(false);
                navigate('/login');
              }}
            >
              Open full sign-in
            </MenuItem>
            <MenuItem icon={Settings} onClick={() => { close(); openSettings('general'); }}>Settings</MenuItem>
          </>
        )
      }
    </Popover>
  );
}
