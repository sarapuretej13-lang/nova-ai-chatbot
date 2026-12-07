'use client';

import { Lightbulb, Code2, Feather, BookOpen, Zap, Globe } from 'lucide-react';

const PROMPTS = [
  { icon: Code2,     label: 'Explain a concept',  text: 'Explain how machine learning works in simple terms.' },
  { icon: Feather,   label: 'Write for me',        text: 'Write a short motivational paragraph to start my day.' },
  { icon: BookOpen,  label: 'Summarise',           text: 'Summarise the key ideas behind the book Atomic Habits.' },
  { icon: Lightbulb, label: 'Brainstorm ideas',    text: 'Give me 5 creative side project ideas for a web developer.' },
  { icon: Zap,       label: 'Debug help',          text: 'What are common reasons why a React component re-renders too often?' },
  { icon: Globe,     label: 'Translate',           text: 'Translate "Hello, how are you today?" into French, Spanish, and Japanese.' },
];

interface SuggestedPromptsProps {
  onSelect: (text: string) => void;
  botName?: string;
}

export default function SuggestedPrompts({ onSelect, botName = 'Nova' }: SuggestedPromptsProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6 py-8 text-center">
      {/* Hero */}
      <div className="relative mb-6">
        <div className="absolute inset-0 rounded-full bg-violet-500/20 blur-2xl scale-150" />
        <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center shadow-xl shadow-violet-500/30">
          <Zap className="w-8 h-8 text-white" />
        </div>
      </div>

      <h2 className="text-2xl font-bold gradient-text mb-1">What can I help with?</h2>
      <p className="text-white/40 text-sm mb-8">
        I&apos;m <span className="text-violet-400 font-medium">{botName}</span>, your AI assistant.
        Pick a suggestion or type anything below.
      </p>

      {/* Prompt chips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full max-w-2xl">
        {PROMPTS.map(({ icon: Icon, label, text }) => (
          <button
            key={label}
            onClick={() => onSelect(text)}
            className="prompt-chip flex items-start gap-3 p-3.5 rounded-xl glass border border-white/8 text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-violet-500/20 border border-violet-500/20 flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4 text-violet-400" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white/80 mb-0.5">{label}</p>
              <p className="text-[11px] text-white/35 leading-relaxed line-clamp-2">{text}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
