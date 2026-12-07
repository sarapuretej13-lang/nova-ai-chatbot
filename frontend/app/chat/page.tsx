'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Sparkles } from 'lucide-react';

import { useAuth } from '@/context/AuthContext';
import { chatService, Conversation, Message } from '@/services/chatService';
import { getSocket, joinConversation, leaveConversation } from '@/services/socketService';

import Navbar          from '@/components/Navbar';
import Sidebar         from '@/components/Sidebar';
import ChatMessage     from '@/components/ChatMessage';
import ChatInput       from '@/components/ChatInput';
import TypingIndicator from '@/components/TypingIndicator';
import SettingsModal   from '@/components/SettingsModal';
import SuggestedPrompts from '@/components/SuggestedPrompts';

export default function ChatPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId,      setActiveId]      = useState<string | null>(null);
  const [messages,      setMessages]      = useState<Message[]>([]);
  const [sending,       setSending]       = useState(false);
  const [sidebarOpen,   setSidebarOpen]   = useState(false);
  const [settingsOpen,  setSettingsOpen]  = useState(false);

  const bottomRef  = useRef<HTMLDivElement>(null);
  const prevConvId = useRef<string | null>(null);

  /* ── Auth guard ─────────────────────────────────────── */
  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  /* ── Apply theme ────────────────────────────────────── */
  useEffect(() => {
    if (user?.preferences.theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  }, [user?.preferences.theme]);

  /* ── Load conversations ─────────────────────────────── */
  useEffect(() => {
    if (!user) return;
    chatService.getConversations()
      .then(({ conversations: c }) => setConversations(c))
      .catch(() => toast.error('Failed to load conversations'));
  }, [user]);

  /* ── Load messages on conversation change ───────────── */
  useEffect(() => {
    if (!activeId) { setMessages([]); return; }
    if (prevConvId.current && prevConvId.current !== activeId) {
      leaveConversation(prevConvId.current);
    }
    prevConvId.current = activeId;
    joinConversation(activeId);
    chatService.getMessages(activeId)
      .then(({ messages: m }) => setMessages(m))
      .catch(() => toast.error('Failed to load messages'));
  }, [activeId]);

  /* ── Socket.io real-time ────────────────────────────── */
  useEffect(() => {
    const socket = getSocket();
    const handler = (msg: Message) => {
      if (msg.conversation === activeId && msg.role === 'assistant') {
        setMessages(prev => prev.some(m => m._id === msg._id) ? prev : [...prev, msg]);
      }
    };
    socket.on('message', handler);
    return () => { socket.off('message', handler); };
  }, [activeId]);

  /* ── Auto-scroll ────────────────────────────────────── */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  /* ── Handlers ───────────────────────────────────────── */
  const handleCreateConversation = async () => {
    try {
      const { conversation } = await chatService.createConversation('New Chat');
      setConversations(prev => [conversation, ...prev]);
      setActiveId(conversation._id);
      setSidebarOpen(false);
    } catch { toast.error('Failed to create conversation'); }
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      await chatService.deleteConversation(id);
      setConversations(prev => prev.filter(c => c._id !== id));
      if (activeId === id) { setActiveId(null); setMessages([]); }
      toast.success('Conversation deleted');
    } catch { toast.error('Failed to delete conversation'); }
  };

  const handleSend = async (content: string, files?: File[]) => {
    // Auto-create conversation if none selected
    let convId = activeId;
    if (!convId) {
      try {
        const title = content.slice(0, 40) + (content.length > 40 ? '…' : '') || 'New Chat';
        const { conversation } = await chatService.createConversation(title);
        setConversations(prev => [conversation, ...prev]);
        setActiveId(conversation._id);
        convId = conversation._id;
        joinConversation(convId);
      } catch { toast.error('Failed to create conversation'); return; }
    }

    if (sending) return;
    setSending(true);

    // Build a preview content string for the optimistic bubble
    const previewContent = content.trim() ||
      (files && files.length > 0
        ? `[${files.length} file${files.length > 1 ? 's' : ''}: ${files.map(f => f.name).join(', ')}]`
        : '');

    const optimistic: Message = {
      _id: `temp-${Date.now()}`,
      conversation: convId,
      role: 'user',
      content: previewContent,
      rating: null,
      createdAt: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimistic]);

    try {
      const { userMessage, aiMessage } = await chatService.sendMessage(convId, content, files);
      setMessages(prev =>
        prev.filter(m => m._id !== optimistic._id).concat(userMessage, aiMessage)
      );
      setConversations(prev =>
        prev.map(c => c._id === convId
          ? { ...c, lastMessage: aiMessage.content.slice(0, 80), updatedAt: new Date().toISOString() }
          : c
        )
      );
    } catch (err: unknown) {
      setMessages(prev => prev.filter(m => m._id !== optimistic._id));
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || 'Failed to send message';
      toast.error(msg);
    } finally {
      setSending(false);
    }
  };

  const handleRate = useCallback(async (messageId: string, rating: number) => {
    try {
      const { message } = await chatService.rateMessage(messageId, rating);
      setMessages(prev => prev.map(m => m._id === messageId ? { ...m, rating: message.rating } : m));
      toast.success('Rating saved ⭐');
    } catch { toast.error('Failed to save rating'); }
  }, []);

  /* ── Loading screen ─────────────────────────────────── */
  if (loading) {
    return (
      <div className="min-h-screen animated-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-2xl bg-violet-500/30 blur-xl animate-pulse" />
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-white animate-spin" style={{ animationDuration: '3s' }} />
            </div>
          </div>
          <p className="text-white/40 text-sm tracking-wide">Loading your workspace…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen animated-bg overflow-hidden">
      <Navbar onToggleSidebar={() => setSidebarOpen(v => !v)} onOpenSettings={() => setSettingsOpen(true)} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          conversations={conversations}
          activeId={activeId}
          onSelect={id => { setActiveId(id); setSidebarOpen(false); }}
          onCreate={handleCreateConversation}
          onDelete={handleDeleteConversation}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main area */}
        <main className="flex flex-col flex-1 overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-6 space-y-5">
            {messages.length === 0 && !sending && (
              <SuggestedPrompts
                onSelect={handleSend}
                botName={user?.preferences.chatbotName}
              />
            )}

            {messages.map(msg => (
              <ChatMessage
                key={msg._id}
                message={msg}
                onRate={msg.role === 'assistant' ? handleRate : undefined}
                botName={user?.preferences.chatbotName}
              />
            ))}

            {sending && <TypingIndicator botName={user?.preferences.chatbotName} />}
            <div ref={bottomRef} />
          </div>

          <ChatInput onSend={(content, files) => handleSend(content, files)} disabled={sending} />
        </main>
      </div>

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
