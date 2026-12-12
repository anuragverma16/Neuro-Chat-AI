import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import * as chatService from '../services/chatService';
import { storage } from '../utils/storage';
import { uid, downloadFile, conversationToMarkdown, slugify } from '../utils/helpers';
import { DEFAULT_SETTINGS } from '../utils/constants';
import { createSeedConversations } from '../utils/seed';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const { user, openAuthModal } = useAuth();

  // ---------- persisted state ----------
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...storage.get('settings', {}) }));
  const [conversations, setConversations] = useState(() => storage.get('conversations', []));
  const [activeId, setActiveId] = useState(() => storage.get('activeId', null));
  const [model, setModel] = useState(() => storage.get('model', null) || DEFAULT_SETTINGS.defaultModel);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => storage.get('sidebarCollapsed', false));

  // ---------- session state ----------
  const [generating, setGenerating] = useState(null); // { convId, messageId } | null
  const [pending, setPending] = useState(null); // message preserved during auth
  const [draft, setDraft] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [settingsModal, setSettingsModal] = useState({ open: false, tab: 'general' });
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Refs give async flows the latest values without stale closures.
  const userRef = useRef(user);
  const modelRef = useRef(model);
  const settingsRef = useRef(settings);
  const activeIdRef = useRef(activeId);
  const conversationsRef = useRef(conversations);
  const generatingRef = useRef(null);
  const abortRef = useRef(null);
  const sendRef = useRef(null);
  userRef.current = user;
  modelRef.current = model;
  settingsRef.current = settings;
  activeIdRef.current = activeId;
  conversationsRef.current = conversations;

  // ---------- persistence ----------
  useEffect(() => {
    const t = setTimeout(() => storage.set('conversations', conversations), 300);
    return () => clearTimeout(t);
  }, [conversations]);
  useEffect(() => storage.set('activeId', activeId), [activeId]);
  useEffect(() => storage.set('model', model), [model]);
  useEffect(() => storage.set('settings', settings), [settings]);
  useEffect(() => storage.set('sidebarCollapsed', sidebarCollapsed), [sidebarCollapsed]);

  // ---------- toast ----------
  const toastTimer = useRef();
  const notify = useCallback((message) => {
    clearTimeout(toastTimer.current);
    setToast({ id: uid(), message });
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // ---------- auth side-effects ----------
  const prevUser = useRef(user);
  useEffect(() => {
    const was = prevUser.current;
    prevUser.current = user;
    if (user && !was) {
      if (!storage.get('seeded', false)) {
        storage.set('seeded', true);
        setConversations((prev) => (prev.length ? prev : createSeedConversations()));
      }
      notify(`Welcome, ${user.name.split(' ')[0]}!`);
    }
    if (!user && was) {
      abortRef.current?.abort();
      setActiveId(null);
    }
  }, [user, notify]);

  // ---------- message helpers ----------
  const patchMessage = useCallback((convId, msgId, patch) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id !== convId
          ? c
          : {
              ...c,
              messages: c.messages.map((m) =>
                m.id === msgId ? { ...m, ...(typeof patch === 'function' ? patch(m) : patch) } : m,
              ),
            },
      ),
    );
  }, []);

  const runAssistant = useCallback(
    async (convId, prompt, files = []) => {
      const id = uid();
      const engine = chatService.resolveEngine(modelRef.current, prompt);
      const placeholder = {
        id,
        role: 'assistant',
        content: '',
        status: 'thinking',
        engine,
        responseType: engine === 'nlp' ? 'Intent-based response' : 'Generative response',
        createdAt: Date.now(),
      };
      setConversations((prev) =>
        prev.map((c) => (c.id === convId ? { ...c, updatedAt: Date.now(), messages: [...c.messages, placeholder] } : c)),
      );

      const controller = new AbortController();
      abortRef.current = controller;
      generatingRef.current = { convId, messageId: id };
      setGenerating(generatingRef.current);

      try {
        const res = await chatService.generateResponse({
          prompt: prompt || 'Please review the attached file.',
          model: modelRef.current,
          attachments: files,
          signal: controller.signal,
        });
        patchMessage(convId, id, { status: 'streaming', engine: res.engine, responseType: res.responseType });
        await chatService.streamText(res.content, (partial) => patchMessage(convId, id, { content: partial }), {
          signal: controller.signal,
          speed: settingsRef.current.streamSpeed,
        });
        patchMessage(convId, id, { status: 'done', suggestions: res.suggestions });
      } catch (err) {
        if (err?.name === 'AbortError') patchMessage(convId, id, { status: 'stopped' });
        else patchMessage(convId, id, { status: 'error', error: err?.message || 'Something went wrong.' });
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
          generatingRef.current = null;
          setGenerating(null);
        }
      }
    },
    [patchMessage],
  );

  /**
   * The single entry point for sending — used by the composer, quick-action cards,
   * follow-up suggestions, and the post-login pending flush.
   */
  const sendMessage = useCallback(
    (rawText, opts = {}) => {
      const text = (rawText ?? '').trim();
      const files = opts.attachments ?? [];
      if (!text && files.length === 0) return false;
      if (generatingRef.current) return false;

      if (!userRef.current) {
        setPending({ text, attachments: files, fromComposer: !!opts.fromComposer });
        openAuthModal('login');
        return 'pending';
      }

      const userMsg = {
        id: uid(),
        role: 'user',
        content: text,
        attachments: files.map(({ previewUrl, ...f }) => f),
        createdAt: Date.now(),
      };

      let convId = activeIdRef.current;
      const exists = convId && conversationsRef.current.some((c) => c.id === convId);
      if (!exists) {
        convId = uid();
        const conv = {
          id: convId,
          title: chatService.generateTitle(text || files[0]?.name),
          createdAt: Date.now(),
          updatedAt: Date.now(),
          messages: [userMsg],
        };
        setConversations((prev) => [conv, ...prev]);
        setActiveId(convId);
      } else {
        setConversations((prev) =>
          prev.map((c) => (c.id === convId ? { ...c, updatedAt: Date.now(), messages: [...c.messages, userMsg] } : c)),
        );
      }

      if (opts.fromComposer) {
        setDraft('');
        setAttachments([]);
      }
      runAssistant(convId, text, files);
      return true;
    },
    [openAuthModal, runAssistant],
  );
  sendRef.current = sendMessage;

  // Send the preserved message once the user has authenticated.
  useEffect(() => {
    if (!user || !pending) return undefined;
    const p = pending;
    const t = setTimeout(() => {
      setPending(null);
      sendRef.current(p.text, { attachments: p.attachments, fromComposer: p.fromComposer });
    }, 320);
    return () => clearTimeout(t);
  }, [user, pending]);

  /** Called when the auth modal is dismissed without signing in — keep the prompt in the composer. */
  const cancelPending = useCallback(() => {
    setPending((p) => {
      if (p && !p.fromComposer && p.text) setDraft(p.text);
      return null;
    });
  }, []);

  // ---------- conversation actions ----------
  const stopGenerating = useCallback(() => abortRef.current?.abort(), []);

  const newChat = useCallback(() => {
    setActiveId(null);
    setMobileSidebarOpen(false);
  }, []);

  const selectConversation = useCallback((id) => {
    setActiveId(id);
    setMobileSidebarOpen(false);
  }, []);

  const renameConversation = useCallback((id, title) => {
    const t = title.trim();
    if (!t) return;
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title: t } : c)));
  }, []);

  const deleteConversation = useCallback(
    (id) => {
      if (generatingRef.current?.convId === id) abortRef.current?.abort();
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeIdRef.current === id) setActiveId(null);
      notify('Conversation deleted');
    },
    [notify],
  );

  const clearHistory = useCallback(() => {
    abortRef.current?.abort();
    setConversations([]);
    setActiveId(null);
    notify('Conversation history cleared');
  }, [notify]);

  const regenerate = useCallback(
    (convId, assistantId) => {
      if (generatingRef.current) return;
      const conv = conversationsRef.current.find((c) => c.id === convId);
      if (!conv) return;
      const idx = conv.messages.findIndex((m) => m.id === assistantId);
      if (idx < 0) return;
      const userMsg = conv.messages.slice(0, idx).reverse().find((m) => m.role === 'user');
      if (!userMsg) return;
      setConversations((prev) => prev.map((c) => (c.id === convId ? { ...c, messages: c.messages.slice(0, idx) } : c)));
      runAssistant(convId, userMsg.content, userMsg.attachments || []);
    },
    [runAssistant],
  );

  const editMessage = useCallback(
    (convId, msgId, text) => {
      const t = text.trim();
      if (!t || generatingRef.current) return;
      const conv = conversationsRef.current.find((c) => c.id === convId);
      const idx = conv?.messages.findIndex((m) => m.id === msgId) ?? -1;
      if (idx < 0) return;
      const original = conv.messages[idx];
      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId
            ? { ...c, updatedAt: Date.now(), messages: [...c.messages.slice(0, idx), { ...original, content: t, edited: true }] }
            : c,
        ),
      );
      runAssistant(convId, t, original.attachments || []);
    },
    [runAssistant],
  );

  const setFeedback = useCallback(
    (convId, msgId, value) => {
      patchMessage(convId, msgId, (m) => ({ feedback: m.feedback === value ? null : value }));
    },
    [patchMessage],
  );

  const exportConversation = useCallback((conv) => {
    downloadFile(`${slugify(conv.title)}.md`, conversationToMarkdown(conv), 'text/markdown');
  }, []);

  const updateSettings = useCallback((patch) => setSettings((s) => ({ ...s, ...patch })), []);
  const openSettings = useCallback((tab = 'general') => setSettingsModal({ open: true, tab }), []);
  const closeSettings = useCallback(() => setSettingsModal((s) => ({ ...s, open: false })), []);

  // Guests can preview the welcome screen but have no history.
  const visibleConversations = useMemo(() => (user ? conversations : []), [user, conversations]);
  const activeConversation = useMemo(
    () => (user ? conversations.find((c) => c.id === activeId) ?? null : null),
    [user, conversations, activeId],
  );

  const value = {
    conversations: visibleConversations,
    activeConversation,
    activeId: activeConversation?.id ?? null,
    model,
    setModel,
    settings,
    updateSettings,
    generating,
    pending,
    cancelPending,
    draft,
    setDraft,
    attachments,
    setAttachments,
    sendMessage,
    stopGenerating,
    newChat,
    selectConversation,
    renameConversation,
    deleteConversation,
    clearHistory,
    regenerate,
    editMessage,
    setFeedback,
    exportConversation,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    settingsModal,
    openSettings,
    closeSettings,
    searchOpen,
    setSearchOpen,
    toast,
    notify,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
