'use client';

import { Send, Mic, MicOff, Paperclip, X, FileText, Image as ImageIcon } from 'lucide-react';
import { useState, useRef, KeyboardEvent, useEffect, useCallback } from 'react';

interface ChatInputProps {
  onSend: (message: string, files?: File[]) => void;
  disabled?: boolean;
}

const MAX_CHARS = 2000;
const ALLOWED_TYPES = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'application/pdf', 'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

// Web Speech API types
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}
interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  }
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [text, setText]           = useState('');
  const [files, setFiles]         = useState<File[]>([]);
  const [previews, setPreviews]   = useState<string[]>([]);
  const [listening, setListening] = useState(false);
  const [micSupported, setMicSupported] = useState(false);

  const textareaRef  = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  /* ── Check mic support ───────────────────────────────── */
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setMicSupported(!!SR);
  }, []);

  /* ── Revoke preview URLs on unmount ─────────────────── */
  useEffect(() => {
    return () => { previews.forEach(URL.revokeObjectURL); };
  }, [previews]);

  /* ── Send ────────────────────────────────────────────── */
  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if ((!trimmed && files.length === 0) || disabled) return;
    onSend(trimmed, files.length > 0 ? files : undefined);
    setText('');
    setFiles([]);
    setPreviews(prev => { prev.forEach(URL.revokeObjectURL); return []; });
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }, [text, files, disabled, onSend]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  /* ── File attach ─────────────────────────────────────── */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    const valid = selected.filter(f => {
      if (!ALLOWED_TYPES.includes(f.type)) return false;
      if (f.size > 10 * 1024 * 1024) return false;
      return true;
    });
    if (valid.length < selected.length) {
      alert('Some files were skipped (unsupported type or over 10 MB).');
    }
    // Max 5 files total
    const combined = [...files, ...valid].slice(0, 5);
    setFiles(combined);
    setPreviews(prev => {
      prev.forEach(URL.revokeObjectURL);
      return combined.map(f => f.type.startsWith('image/') ? URL.createObjectURL(f) : '');
    });
    // Reset input so same file can be re-selected
    e.target.value = '';
  };

  const removeFile = (idx: number) => {
    URL.revokeObjectURL(previews[idx]);
    setFiles(prev => prev.filter((_, i) => i !== idx));
    setPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  /* ── Mic ─────────────────────────────────────────────── */
  const toggleMic = () => {
    if (!micSupported) return;

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;

    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (e: SpeechRecognitionEvent) => {
      const transcript = Array.from(e.results)
        .map(r => r[0].transcript)
        .join('');
      setText(prev => {
        const base = prev.trimEnd();
        return base ? `${base} ${transcript}` : transcript;
      });
      // Auto-resize textarea
      setTimeout(() => {
        const el = textareaRef.current;
        if (el) { el.style.height = 'auto'; el.style.height = `${Math.min(el.scrollHeight, 160)}px`; }
      }, 0);
    };

    recognition.onerror = (e: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', e.error);
      setListening(false);
    };

    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const pct  = (text.length / MAX_CHARS) * 100;
  const over = text.length > MAX_CHARS;
  const warn = text.length > MAX_CHARS * 0.85;
  const canSend = (text.trim().length > 0 || files.length > 0) && !over && !disabled;

  return (
    <div className="p-4 glass-dark border-t border-white/5">

      {/* ── File previews ──────────────────────────────── */}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {files.map((file, idx) => (
            <div
              key={idx}
              className="relative group flex items-center gap-2 glass border border-white/10
                rounded-xl px-3 py-2 text-xs text-white/70 max-w-[180px]"
            >
              {/* Thumbnail or icon */}
              {previews[idx] ? (
                <img
                  src={previews[idx]}
                  alt={file.name}
                  className="w-8 h-8 rounded-lg object-cover shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center shrink-0">
                  {file.type === 'application/pdf'
                    ? <FileText className="w-4 h-4 text-violet-400" />
                    : <ImageIcon className="w-4 h-4 text-violet-400" />
                  }
                </div>
              )}

              <div className="flex flex-col min-w-0">
                <span className="truncate font-medium text-white/80">{file.name}</span>
                <span className="text-white/35">{formatBytes(file.size)}</span>
              </div>

              {/* Remove */}
              <button
                onClick={() => removeFile(idx)}
                className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500
                  flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-2.5 h-2.5 text-white" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ── Input row ──────────────────────────────────── */}
      <div className={`input-glow flex items-end gap-2 glass border rounded-2xl px-4 py-3 transition-all duration-200
        ${over ? 'border-red-500/50' : listening ? 'border-violet-400/60' : 'border-white/8'}`}>

        {/* Attach button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || files.length >= 5}
          title="Attach photo or file"
          className={`shrink-0 mb-0.5 w-7 h-7 rounded-xl flex items-center justify-center transition-all duration-200
            ${files.length >= 5 || disabled
              ? 'opacity-30 cursor-not-allowed'
              : 'text-white/40 hover:text-violet-400 hover:bg-violet-500/15'
            }`}
        >
          <Paperclip className="w-4 h-4" />
        </button>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,.pdf,.txt,.doc,.docx"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          disabled={disabled}
          rows={1}
          placeholder={listening ? '🎤 Listening…' : 'Type a message… (Enter to send)'}
          className="flex-1 resize-none bg-transparent text-white/90 placeholder-white/25
            text-sm focus:outline-none py-0.5 max-h-40 disabled:opacity-40"
        />

        {/* Right-side controls */}
        <div className="flex items-center gap-2 shrink-0 mb-0.5">

          {/* Char counter */}
          {text.length > 0 && (
            <div className="flex items-center gap-1.5">
              <svg className="w-5 h-5 -rotate-90" viewBox="0 0 20 20">
                <circle cx="10" cy="10" r="8" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
                <circle
                  cx="10" cy="10" r="8" fill="none"
                  stroke={over ? '#f87171' : warn ? '#fbbf24' : '#a78bfa'}
                  strokeWidth="2"
                  strokeDasharray={`${2 * Math.PI * 8}`}
                  strokeDashoffset={`${2 * Math.PI * 8 * (1 - Math.min(pct, 100) / 100)}`}
                  strokeLinecap="round"
                  className="transition-all duration-150"
                />
              </svg>
              {warn && (
                <span className={`text-[10px] font-mono ${over ? 'text-red-400' : 'text-yellow-400'}`}>
                  {MAX_CHARS - text.length}
                </span>
              )}
            </div>
          )}

          {/* Mic button */}
          {micSupported && (
            <button
              type="button"
              onClick={toggleMic}
              disabled={disabled}
              title={listening ? 'Stop recording' : 'Voice input'}
              className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all duration-200
                ${listening
                  ? 'bg-red-500/80 shadow-lg shadow-red-500/40 animate-pulse'
                  : disabled
                  ? 'opacity-30 cursor-not-allowed text-white/30'
                  : 'text-white/40 hover:text-violet-400 hover:bg-violet-500/15'
                }`}
            >
              {listening
                ? <MicOff className="w-3.5 h-3.5 text-white" />
                : <Mic    className="w-3.5 h-3.5" />
              }
            </button>
          )}

          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={!canSend}
            title="Send"
            className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-200
              ${canSend
                ? 'bg-gradient-to-br from-violet-500 to-blue-500 shadow-lg shadow-violet-500/30 hover:scale-110 hover:shadow-violet-500/50'
                : 'bg-white/5 opacity-40 cursor-not-allowed'
              }`}
          >
            <Send className="w-3.5 h-3.5 text-white" />
          </button>
        </div>
      </div>

      <p className="text-center text-[10px] text-white/15 mt-2 tracking-wide">
        Enter to send · Shift+Enter for new line · Max 5 files · 10 MB each
      </p>
    </div>
  );
}
