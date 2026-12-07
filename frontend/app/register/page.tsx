'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Mail, Lock, User, UserPlus, Sparkles, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const { register, user, loading } = useAuth();
  const router = useRouter();
  const [form,       setForm]       = useState({ username: '', email: '', password: '', confirm: '' });
  const [submitting, setSubmitting] = useState(false);
  const [showPass,   setShowPass]   = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace('/chat');
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    setSubmitting(true);
    try {
      await register(form.username, form.email, form.password);
      toast.success('Account created! Welcome 🎉');
      router.push('/chat');
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || 'Registration failed. Please try again.'
      );
    } finally { setSubmitting(false); }
  };

  const strength = (() => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 6)  s++;
    if (p.length >= 10) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong'][strength];
  const strengthColor = ['', 'bg-red-500', 'bg-orange-400', 'bg-yellow-400', 'bg-emerald-400', 'bg-emerald-400'][strength];

  return (
    <main className="min-h-screen animated-bg flex items-center justify-center p-4 relative overflow-hidden">

      {/* Blobs */}
      <div className="absolute top-10 right-20 w-80 h-80 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-20 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md">
        <div className="glass border border-white/10 rounded-3xl p-8 shadow-2xl shadow-black/40">

          {/* Logo */}
          <div className="flex flex-col items-center mb-7">
            <div className="relative mb-4">
              <div className="absolute inset-0 rounded-2xl bg-violet-500/30 blur-xl" />
              <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center shadow-lg">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold gradient-text">Create account</h1>
            <p className="text-white/40 text-sm mt-1">Start chatting with AI today</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Username */}
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1.5 uppercase tracking-wider">Username</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input type="text" required minLength={3}
                  value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
                  placeholder="johndoe"
                  className="w-full pl-10 pr-4 py-3 glass border border-white/8 rounded-xl text-white
                    placeholder-white/20 text-sm focus:outline-none focus:border-violet-500/50
                    focus:shadow-[0_0_0_2px_rgba(139,92,246,0.2)] transition-all duration-200" />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1.5 uppercase tracking-wider">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input type="email" required
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 glass border border-white/8 rounded-xl text-white
                    placeholder-white/20 text-sm focus:outline-none focus:border-violet-500/50
                    focus:shadow-[0_0_0_2px_rgba(139,92,246,0.2)] transition-all duration-200" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1.5 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input type={showPass ? 'text' : 'password'} required minLength={6}
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="At least 6 characters"
                  className="w-full pl-10 pr-10 py-3 glass border border-white/8 rounded-xl text-white
                    placeholder-white/20 text-sm focus:outline-none focus:border-violet-500/50
                    focus:shadow-[0_0_0_2px_rgba(139,92,246,0.2)] transition-all duration-200" />
                <button type="button" onClick={() => setShowPass(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {/* Strength bar */}
              {form.password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex gap-0.5 flex-1">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300
                        ${i <= strength ? strengthColor : 'bg-white/10'}`} />
                    ))}
                  </div>
                  <span className="text-[10px] text-white/40">{strengthLabel}</span>
                </div>
              )}
            </div>

            {/* Confirm */}
            <div>
              <label className="block text-xs font-medium text-white/50 mb-1.5 uppercase tracking-wider">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input type={showPass ? 'text' : 'password'} required
                  value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })}
                  placeholder="Repeat your password"
                  className={`w-full pl-10 pr-4 py-3 glass border rounded-xl text-white
                    placeholder-white/20 text-sm focus:outline-none transition-all duration-200
                    ${form.confirm && form.confirm !== form.password
                      ? 'border-red-500/50 focus:border-red-500/70'
                      : 'border-white/8 focus:border-violet-500/50 focus:shadow-[0_0_0_2px_rgba(139,92,246,0.2)]'
                    }`} />
              </div>
              {form.confirm && form.confirm !== form.password && (
                <p className="text-[11px] text-red-400 mt-1 ml-1">Passwords don&apos;t match</p>
              )}
            </div>

            <button type="submit" disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm
                bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500
                disabled:opacity-50 disabled:cursor-not-allowed
                shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40
                transition-all duration-200 hover:-translate-y-0.5 mt-1 text-white"
            >
              <UserPlus className="w-4 h-4" />
              {submitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="text-center text-sm text-white/30 mt-5">
            Already have an account?{' '}
            <Link href="/login" className="text-violet-400 hover:text-violet-300 font-medium transition">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
