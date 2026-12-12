import { useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import ChatInterface from '../components/ChatInterface';
import AuthModal from '../components/AuthModal';
import SettingsModal from '../components/SettingsModal';
import SearchModal from '../components/SearchModal';

export default function Chat() {
  const { newChat, setSearchOpen } = useChat();

  useEffect(() => {
    const onKey = (e) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (mod && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        newChat();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [newChat, setSearchOpen]);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-bg text-fg">
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col">
        <Header />
        <ChatInterface />
      </main>
      <AuthModal />
      <SettingsModal />
      <SearchModal />
    </div>
  );
}
