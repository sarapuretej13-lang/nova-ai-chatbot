'use client';

import { X, Sun, Moon, Bot, MessageSquare, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

interface SettingsModalProps { onClose: () => void; }

export default function SettingsModal({ onClose }: SettingsModalProps) {
  const { user, updatePreferences } = useAuth();
  const [form, setForm] = useState({
    chatbotName:  user?.preferences.chatbotName  ?? 'Nova',
    theme:        user?.preferences.theme        ?? 'dark',
    chatCategory: user?.preferences.chatCategory ?? 'casual',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updatePreferences(form);
      if (form.theme === 'light') document.documentElement.classList.remove('dark');
      else document.documentElement.classList.add('dark');
      toast.success('Preferences saved ✨');
      onClose();
    } catch { toast.error('Failed to save preferences'); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md glass border border-white/10 rounded-3xl shadow-2xl shadow-black/50">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <h2 className="text-base font-semibold text-white">Preferences</h2>
          </div>
          <button onClick={onClose}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Chatbot name */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-white/50 uppercase tracking-wider mb-2">
              <Bot className="w-3.5 h-3.5" /> Assistant Name
            </label>
            <input type="text" value={form.chatbotName} maxLength={30}
              onChange={e => setForm({ ...form, chatbotName: e.target.value })}
              className="w-full px-4 py-2.5 glass border border-white/8 rounded-xl text-white
                placeholder-white/20 text-sm focus:outline-none focus:border-violet-500/50
                focus:shadow-[0_0_0_2px_rgba(139,92,246,0.2)] transition-all duration-200" />
          </div>

          {/* Theme */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-white/50 uppercase tracking-wider mb-2">
              {form.theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              Theme
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['light', 'dark'] as const).map(t => (
                <button key={t} onClick={() => setForm({ ...form, theme: t })}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200
                    ${form.theme === t
                      ? 'border-violet-500/50 bg-violet-500/20 text-violet-300 shadow-[0_0_12px_rgba(139,92,246,0.2)]'
                      : 'border-white/8 text-white/40 hover:border-white/20 hover:text-white/60'
                    }`}>
                  {t === 'light' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Chat style */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-white/50 uppercase tracking-wider mb-2">
              <MessageSquare className="w-3.5 h-3.5" /> Chat Style
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['casual', 'professional', 'creative'] as const).map(cat => (
                <button key={cat} onClick={() => setForm({ ...form, chatCategory: cat })}
                  className={`py-2.5 rounded-xl border text-xs font-medium capitalize transition-all duration-200
                    ${form.chatCategory === cat
                      ? 'border-violet-500/50 bg-violet-500/20 text-violet-300 shadow-[0_0_12px_rgba(139,92,246,0.2)]'
                      : 'border-white/8 text-white/40 hover:border-white/20 hover:text-white/60'
                    }`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-5 border-t border-white/5">
          <button onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-white/8 text-white/50 text-sm hover:bg-white/5 transition">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600
              hover:from-violet-500 hover:to-blue-500 disabled:opacity-50 text-white text-sm font-semibold
              shadow-lg shadow-violet-500/20 transition-all duration-200">
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
