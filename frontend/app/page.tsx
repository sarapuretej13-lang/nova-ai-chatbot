'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Bot } from 'lucide-react';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      router.replace(user ? '/chat' : '/login');
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="flex flex-col items-center gap-3">
        <div className="bg-indigo-600 p-3 rounded-full animate-pulse">
          <Bot className="w-8 h-8 text-white" />
        </div>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Loading…</p>
      </div>
    </div>
  );
}
