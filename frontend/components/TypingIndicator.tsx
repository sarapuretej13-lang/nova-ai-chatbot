'use client';

import { Bot } from 'lucide-react';

export default function TypingIndicator({ botName = 'Nova' }: { botName?: string }) {
  return (
    <div className="flex gap-3 msg-ai">
      <div className="relative shrink-0">
        <div className="absolute inset-0 rounded-full bg-violet-500/30 pulse-ring" />
        <div className="relative w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-indigo-700 border border-violet-400/30 flex items-center justify-center">
          <Bot className="w-4 h-4 text-white" />
        </div>
      </div>
      <div className="flex flex-col items-start">
        <span className="text-[11px] text-white/40 mb-1 px-1">{botName}</span>
        <div className="glass border border-white/10 rounded-2xl rounded-tl-sm px-4 py-3">
          <div className="flex gap-1 items-center h-4">
            <div className="w-2 h-2 rounded-full bg-violet-400 dot" />
            <div className="w-2 h-2 rounded-full bg-blue-400 dot" />
            <div className="w-2 h-2 rounded-full bg-indigo-400 dot" />
          </div>
        </div>
      </div>
    </div>
  );
}
