'use client';

import { Plus, Trash2, MessageSquare, X, Clock } from 'lucide-react';
import { Conversation } from '@/services/chatService';

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 1)  return 'just now';
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export default function Sidebar({
  conversations, activeId, onSelect, onCreate, onDelete, isOpen, onClose,
}: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 z-20 md:hidden backdrop-blur-sm" onClick={onClose} />
      )}

      <aside className={`
        fixed md:static inset-y-0 left-0 z-30 w-64 flex flex-col
        glass-dark border-r border-white/5
        transition-transform duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
      `}>
        {/* Header */}
        <div className="p-4 border-b border-white/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-white/30">
              Conversations
            </span>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 text-white/40 md:hidden transition">
              <X className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={onCreate}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl
              bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500
              text-white text-sm font-semibold transition-all duration-200
              shadow-lg shadow-violet-500/20 hover:shadow-violet-500/40 hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </button>
        </div>

        {/* List */}
        <ul className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {conversations.length === 0 && (
            <li className="text-center py-12 px-4">
              <MessageSquare className="w-8 h-8 text-white/10 mx-auto mb-2" />
              <p className="text-white/30 text-xs">No conversations yet</p>
            </li>
          )}

          {conversations.map((conv) => {
            const isActive = activeId === conv._id;
            return (
              <li key={conv._id}>
                <button
                  onClick={() => onSelect(conv._id)}
                  className={`w-full flex items-start gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all duration-200 group relative
                    ${isActive
                      ? 'bg-gradient-to-r from-violet-600/30 to-blue-600/20 border border-violet-500/30'
                      : 'hover:bg-white/5 border border-transparent hover:border-white/5'
                    }`}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 rounded-r-full bg-gradient-to-b from-violet-400 to-blue-400" />
                  )}

                  <div className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0
                    ${isActive ? 'bg-violet-500/30' : 'bg-white/5'}`}>
                    <MessageSquare className={`w-3.5 h-3.5 ${isActive ? 'text-violet-300' : 'text-white/40'}`} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-medium truncate ${isActive ? 'text-white' : 'text-white/70'}`}>
                      {conv.title}
                    </p>
                    {conv.lastMessage && (
                      <p className="text-[10px] text-white/30 truncate mt-0.5">{conv.lastMessage}</p>
                    )}
                    <div className="flex items-center gap-1 mt-1">
                      <Clock className="w-2.5 h-2.5 text-white/20" />
                      <span className="text-[10px] text-white/20">{timeAgo(conv.updatedAt)}</span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(conv._id); }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-500/20 hover:text-red-400 text-white/30 transition"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Footer */}
        <div className="p-3 border-t border-white/5">
          <p className="text-center text-[10px] text-white/15 tracking-wide">
            Powered by OpenAI GPT
          </p>
        </div>
      </aside>
    </>
  );
}
