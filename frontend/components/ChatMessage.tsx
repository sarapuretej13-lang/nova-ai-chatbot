'use client';

import { Bot, User, Star, Copy, Check, FileText, Download } from 'lucide-react';
import { Message } from '@/services/chatService';
import { useState } from 'react';

interface ChatMessageProps {
  message: Message;
  onRate?: (messageId: string, rating: number) => void;
  botName?: string;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ChatMessage({ message, onRate, botName = 'Nova' }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const [hovered, setHovered] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const attachments = message.attachments ?? [];

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} msg-${isUser ? 'user' : 'ai'}`}>

      {/* Avatar */}
      <div className="relative shrink-0">
        {!isUser && (
          <div className="absolute inset-0 rounded-full bg-violet-500/30 pulse-ring" />
        )}
        <div className={`relative w-8 h-8 rounded-full flex items-center justify-center
          ${isUser
            ? 'bg-gradient-to-br from-violet-500 to-blue-500'
            : 'bg-gradient-to-br from-violet-600 to-indigo-700 border border-violet-400/30'
          }`}>
          {isUser
            ? <User className="w-4 h-4 text-white" />
            : <Bot  className="w-4 h-4 text-white" />
          }
        </div>
      </div>

      {/* Content */}
      <div className={`flex flex-col max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <span className="text-[11px] text-white/40 mb-1 px-1">
          {isUser ? 'You' : botName}
        </span>

        {/* Attachments — images inline, files as chips */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {attachments.map((att, i) => {
              const isImage = att.mimetype.startsWith('image/');
              return isImage ? (
                <a key={i} href={att.url} target="_blank" rel="noopener noreferrer">
                  <img
                    src={att.url}
                    alt={att.originalName}
                    className="max-w-[200px] max-h-[160px] rounded-xl object-cover
                      border border-white/10 hover:opacity-90 transition-opacity cursor-pointer"
                  />
                </a>
              ) : (
                <a
                  key={i}
                  href={att.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={att.originalName}
                  className="flex items-center gap-2 glass border border-white/10 rounded-xl
                    px-3 py-2 text-xs text-white/70 hover:border-violet-400/40 transition-colors"
                >
                  <FileText className="w-4 h-4 text-violet-400 shrink-0" />
                  <div className="flex flex-col min-w-0">
                    <span className="truncate font-medium text-white/80 max-w-[120px]">{att.originalName}</span>
                    <span className="text-white/35">{formatBytes(att.size)}</span>
                  </div>
                  <Download className="w-3 h-3 text-white/30 shrink-0" />
                </a>
              );
            })}
          </div>
        )}

        {/* Text bubble */}
        {message.content && (
          <div className={`relative group px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words
            ${isUser
              ? 'bg-gradient-to-br from-violet-600 to-blue-600 text-white rounded-tr-sm shadow-lg shadow-violet-500/20'
              : 'glass border border-white/10 text-white/90 rounded-tl-sm'
            }`}>
            {message.content}

            {/* Copy button — AI messages only */}
            {!isUser && (
              <button
                onClick={handleCopy}
                className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100
                  w-6 h-6 rounded-full bg-white/10 border border-white/10
                  flex items-center justify-center transition-all duration-200
                  hover:bg-violet-500/40 hover:border-violet-400/50"
                title="Copy message"
              >
                {copied
                  ? <Check className="w-3 h-3 text-emerald-400" />
                  : <Copy className="w-3 h-3 text-white/60" />
                }
              </button>
            )}
          </div>
        )}

        {/* Star rating — AI messages only */}
        {!isUser && onRate && (
          <div className="flex gap-0.5 mt-1.5 px-1" onMouseLeave={() => setHovered(0)}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onMouseEnter={() => setHovered(star)}
                onClick={() => onRate(message._id, star)}
                title={`Rate ${star} star${star > 1 ? 's' : ''}`}
              >
                <Star className={`w-3 h-3 transition-all duration-150 ${
                  star <= (hovered || message.rating || 0)
                    ? 'fill-yellow-400 text-yellow-400 scale-110'
                    : 'text-white/20'
                }`} />
              </button>
            ))}
          </div>
        )}

        <span className="text-[10px] text-white/25 mt-1 px-1">
          {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}
