import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BrainCircuit,
  Check,
  Database,
  Download,
  LogIn,
  LogOut,
  MessageSquare,
  Monitor,
  Moon,
  Palette,
  SlidersHorizontal,
  Sun,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { downloadFile, EMAIL_RE } from '../utils/helpers';
import Modal from './ui/Modal';
import { Segmented, Toggle } from './ui/Controls';
import { MODEL_OPTIONS } from './ModelSelector';
import { Avatar } from './UserProfile';

const TABS = [
  { id: 'general', label: 'General', icon: SlidersHorizontal },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'model', label: 'AI Model', icon: BrainCircuit },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'data', label: 'Data & Account', icon: Database },
];

export default function SettingsModal() {
  const { settingsModal, closeSettings } = useChat();
  const [tab, setTab] = useState(settingsModal.tab);

  useEffect(() => {
    if (settingsModal.open) setTab(settingsModal.tab);
  }, [settingsModal.open, settingsModal.tab]);

  const current = TABS.find((t) => t.id === tab) ?? TABS[0];

  return (
    <Modal open={settingsModal.open} onClose={closeSettings} className="max-w-[780px]" label="Settings">
      <div className="flex h-[min(620px,90dvh)] flex-col overflow-hidden rounded-t-3xl border border-line bg-elevated shadow-2xl sm:h-[min(580px,86dvh)] sm:rounded-3xl">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-5">
          <h2 className="text-base font-semibold tracking-tight">Settings</h2>
          <button onClick={closeSettings} aria-label="Close settings" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg">
            <X size={18} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-line p-2 sm:w-52 sm:flex-col sm:border-b-0 sm:border-r sm:p-3" aria-label="Settings sections">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = t.id === tab;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition-colors ${
                    active ? 'bg-surface-2 font-medium text-fg' : 'text-muted hover:bg-surface-2/60 hover:text-fg'
                  }`}
                >
                  <Icon size={16} />
                  {t.label}
                </button>
              );
            })}
          </nav>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-7 sm:py-5">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.14 }}>
                <h3 className="mb-2 text-sm font-semibold text-fg">{current.label}</h3>
                {tab === 'general' && <GeneralTab />}
                {tab === 'appearance' && <AppearanceTab />}
                {tab === 'model' && <ModelTab />}
                {tab === 'profile' && <ProfileTab />}
                {tab === 'chat' && <ChatTab />}
                {tab === 'data' && <DataTab />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function Row({ title, description, children }) {
  return (
    <div className="flex flex-col gap-3 border-b border-line py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <div className="text-sm font-medium text-fg">{title}</div>
        {description && <div className="mt-0.5 text-[13px] leading-snug text-muted">{description}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function GeneralTab() {
  const { settings, updateSettings } = useChat();
  return (
    <>
      <Row title="Enter to send" description="When off, use Ctrl/⌘ + Enter to send and Enter for a new line.">
        <Toggle label="Enter to send" checked={settings.enterToSend} onChange={(v) => updateSettings({ enterToSend: v })} />
      </Row>
      <Row title="Auto-scroll" description="Follow new responses as they stream in.">
        <Toggle label="Auto-scroll" checked={settings.autoScroll} onChange={(v) => updateSettings({ autoScroll: v })} />
      </Row>
      <Row title="Language" description="Interface language (preview).">
        <select
          value={settings.language}
          onChange={(e) => updateSettings({ language: e.target.value })}
          className="h-9 rounded-lg border border-line bg-surface px-3 text-sm text-fg outline-none focus:border-accent/60"
        >
          <option value="en">English</option>
          <option value="hi">हिन्दी</option>
          <option value="es">Español</option>
          <option value="fr">Français</option>
          <option value="de">Deutsch</option>
        </select>
      </Row>
    </>
  );
}

function AppearanceTab() {
  const { theme, setTheme, fontSize, setFontSize } = useTheme();
  const options = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ];
  return (
    <>
      <div className="py-4">
        <div className="text-sm font-medium text-fg">Theme</div>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {options.map((o) => {
            const Icon = o.icon;
            const active = theme === o.value;
            return (
              <button
                key={o.value}
                onClick={() => setTheme(o.value)}
                aria-pressed={active}
                className={`overflow-hidden rounded-xl border text-left transition-colors ${active ? 'border-accent ring-4 ring-accent/10' : 'border-line hover:border-subtle'}`}
              >
                <ThemePreview kind={o.value} />
                <div className="flex items-center justify-between px-3 py-2 text-[13px] font-medium">
                  <span className="flex items-center gap-1.5">
                    <Icon size={14} /> {o.label}
                  </span>
                  {active && <Check size={14} className="text-accent" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
      <Row title="Font size" description="Adjust text size across the app.">
        <Segmented
          value={fontSize}
          onChange={setFontSize}
          size="sm"
          options={[
            { value: 'sm', label: 'Small' },
            { value: 'md', label: 'Default' },
            { value: 'lg', label: 'Large' },
          ]}
        />
      </Row>
    </>
  );
}

function ThemePreview({ kind }) {
  const pane = (dark) => (
    <div className={`flex h-full flex-1 gap-1.5 p-2 ${dark ? 'bg-[#0B0D11]' : 'bg-white'}`}>
      <div className={`w-1/4 rounded ${dark ? 'bg-[#111318]' : 'bg-[#f2f2f4]'}`} />
      <div className="flex flex-1 flex-col justify-end gap-1">
        <div className={`ml-auto h-1.5 w-1/2 rounded-full ${dark ? 'bg-[#24272f]' : 'bg-[#e5e5ea]'}`} />
        <div className="h-1.5 w-3/4 rounded-full bg-[#8B5CF6]/70" />
        <div className={`h-3 rounded ${dark ? 'bg-[#1b1e25]' : 'bg-[#f2f2f4]'}`} />
      </div>
    </div>
  );
  return (
    <div className="flex h-16 border-b border-line">
      {kind === 'system' ? (
        <>
          {pane(false)}
          {pane(true)}
        </>
      ) : (
        pane(kind === 'dark')
      )}
    </div>
  );
}

function ModelTab() {
  const { settings, updateSettings, setModel, notify } = useChat();
  return (
    <div className="py-3">
      <p className="mb-4 text-[13px] text-muted">The default model is used for every new session. You can still switch per message from the selector.</p>
      <div className="space-y-2">
        {MODEL_OPTIONS.map((m) => {
          const Icon = m.icon;
          const active = settings.defaultModel === m.id;
          return (
            <button
              key={m.id}
              onClick={() => {
                updateSettings({ defaultModel: m.id });
                setModel(m.id);
                notify(`Default model set to ${m.label}`);
              }}
              aria-pressed={active}
              className={`flex w-full items-center gap-3.5 rounded-xl border p-3.5 text-left transition-colors ${
                active ? 'border-accent bg-accent/5 ring-4 ring-accent/10' : 'border-line hover:bg-surface-2/60'
              }`}
            >
              <span className={`grid size-9 place-items-center rounded-lg ${active ? 'bg-accent text-white' : 'bg-surface-2 text-muted'}`}>
                <Icon size={17} />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-medium">{m.label}</span>
                <span className="block text-[13px] text-muted">{m.description}</span>
              </span>
              <span className={`grid size-5 place-items-center rounded-full border ${active ? 'border-accent bg-accent text-white' : 'border-line'}`}>
                {active && <Check size={12} strokeWidth={3} />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ProfileTab() {
  const { user, updateProfile, openAuthModal, logout } = useAuth();
  const { notify, closeSettings } = useChat();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [error, setError] = useState('');

  if (!user) {
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <Avatar user={null} size={52} />
        <p className="mt-4 text-sm font-medium">You’re browsing as a guest</p>
        <p className="mt-1 max-w-xs text-[13px] text-muted">Sign in to set up your profile and save your conversations.</p>
        <button
          onClick={() => {
            closeSettings();
            openAuthModal('login');
          }}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
        >
          <LogIn size={15} /> Sign in
        </button>
      </div>
    );
  }

  const dirty = name !== user.name || email !== user.email;
  const save = (e) => {
    e.preventDefault();
    if (!name.trim()) return setError('Name is required');
    if (!EMAIL_RE.test(email)) return setError('Enter a valid email address');
    setError('');
    updateProfile({ name: name.trim(), email: email.trim() });
    notify('Profile updated');
  };

  return (
    <form onSubmit={save} className="py-3">
      <div className="flex items-center gap-4">
        <Avatar user={{ name: name || user.name }} size={56} />
        <div>
          <div className="text-sm font-medium">{user.name}</div>
          <div className="text-[13px] text-muted">Signed in with {user.provider === 'google' ? 'Google' : 'email'}</div>
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium">Display name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/10" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium">Email</span>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/10" />
        </label>
      </div>
      {error && <p className="mt-2 text-xs text-red-600 dark:text-red-400">{error}</p>}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={async () => {
            closeSettings();
            await logout();
            notify('You have been logged out');
          }}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400"
        >
          <LogOut size={15} /> Log out
        </button>
        <button type="submit" disabled={!dirty} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50">
          Save changes
        </button>
      </div>
    </form>
  );
}

function ChatTab() {
  const { settings, updateSettings } = useChat();
  return (
    <>
      <Row title="Follow-up suggestions" description="Show suggested next questions after each response.">
        <Toggle label="Follow-up suggestions" checked={settings.showSuggestions} onChange={(v) => updateSettings({ showSuggestions: v })} />
      </Row>
      <Row title="Model indicator" description="Show whether a response came from the LLM or NLP engine.">
        <Toggle label="Model indicator" checked={settings.showModelBadge} onChange={(v) => updateSettings({ showModelBadge: v })} />
      </Row>
      <Row title="Streaming speed" description="How fast responses type out.">
        <Segmented
          value={settings.streamSpeed}
          onChange={(v) => updateSettings({ streamSpeed: v })}
          size="sm"
          options={[
            { value: 'slow', label: 'Slow' },
            { value: 'normal', label: 'Normal' },
            { value: 'fast', label: 'Fast' },
          ]}
        />
      </Row>
    </>
  );
}

function DataTab() {
  const { conversations, clearHistory, closeSettings, notify } = useChat();
  const { user, logout } = useAuth();
  const [confirm, setConfirm] = useState(false);

  return (
    <>
      <Row title="Export conversations" description={`Download all ${conversations.length} conversations as JSON.`}>
        <button
          disabled={!conversations.length}
          onClick={() => {
            downloadFile('neurochat-conversations.json', JSON.stringify(conversations, null, 2), 'application/json');
            notify('Conversations exported');
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-medium hover:bg-surface-2 disabled:opacity-50"
        >
          <Download size={15} /> Export
        </button>
      </Row>
      <Row title="Clear conversation history" description="Permanently delete all conversations on this device.">
        {confirm ? (
          <div className="flex items-center gap-2">
            <button onClick={() => setConfirm(false)} className="rounded-lg border border-line px-3 py-2 text-sm hover:bg-surface-2">
              Cancel
            </button>
            <button
              onClick={() => {
                clearHistory();
                setConfirm(false);
              }}
              className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Delete all
            </button>
          </div>
        ) : (
          <button
            disabled={!conversations.length}
            onClick={() => setConfirm(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-500/10 disabled:opacity-50 dark:text-red-400"
          >
            <Trash2 size={15} /> Clear all
          </button>
        )}
      </Row>
      {user && (
        <Row title="Log out" description={`Signed in as ${user.email}`}>
          <button
            onClick={async () => {
              closeSettings();
              await logout();
              notify('You have been logged out');
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-medium hover:bg-surface-2"
          >
            <LogOut size={15} /> Log out
          </button>
        </Row>
      )}
    </>
  );
}
