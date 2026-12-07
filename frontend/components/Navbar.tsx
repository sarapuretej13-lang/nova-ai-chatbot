'use client';

import { LogOut, Settings, Menu, Sparkles, Zap } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface NavbarProps {
  onToggleSidebar: () => void;
  onOpenSettings: () => void;
}

export default function Navbar({ onToggleSidebar, onOpenSettings }: NavbarProps) {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    router.push('/login');
  };

  return (
    <header className="h-14 flex items-center justify-between px-4 glass-dark border-b border-white/5 shrink-0 relative z-10">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="relative w-8 h-8">
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 blur-sm opacity-70" />
            <div className="relative w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-bold text-sm gradient-text">
              {user?.preferences.chatbotName ?? 'Nova'}
            </span>
            <span className="text-[10px] text-white/40 tracking-widest uppercase">Assistant</span>
          </div>
        </div>
      </div>

      {/* Center — status pill */}
      <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-xs text-emerald-400 font-medium">Online</span>
      </div>

      {/* Right */}
      <div className="flex items-center gap-1">
        {/* User pill */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full glass mr-1">
          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-400 to-blue-400 flex items-center justify-center">
            <span className="text-[10px] font-bold text-white uppercase">
              {user?.username?.[0]}
            </span>
          </div>
          <span className="text-xs text-white/70">{user?.username}</span>
        </div>

        <button
          onClick={onOpenSettings}
          className="p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/10 transition"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
        <button
          onClick={handleLogout}
          className="p-2 rounded-xl text-white/50 hover:text-red-400 hover:bg-red-500/10 transition"
          title="Logout"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
