'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Mail, Lock, User, Briefcase, ArrowRight } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    platform: 'Swiggy',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const platforms = ['Swiggy', 'Zomato', 'Uber', 'Ola', 'Other'];
  const rainDrops = Array.from({ length: 50 }, (_, index) => ({
    left: `${(index * 7.3) % 100}%`,
    duration: `${1.1 + (index % 7) * 0.22}s`,
    delay: `${(index % 10) * 0.16}s`,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signup(formData);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 py-8 md:px-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.14),transparent_45%),radial-gradient(circle_at_80%_0%,rgba(99,102,241,0.2),transparent_35%),radial-gradient(circle_at_80%_80%,rgba(34,197,94,0.12),transparent_35%)]" />

      {/* Rain Animation Background */}
      <div className="rain">
        {rainDrops.map((drop, i) => (
          <div
            key={i}
            className="rain-drop"
            style={{
              left: drop.left,
              animationDuration: drop.duration,
              animationDelay: drop.delay,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-xl">
        <section className="rounded-3xl border border-white/15 bg-slate-900/70 p-6 backdrop-blur-xl shadow-[0_30px_80px_rgba(15,23,42,0.6)] md:p-8">
          <div className="mb-6">
            <p className="mb-2 inline-flex items-center rounded-full border border-emerald-300/35 bg-emerald-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-200">
              Start Protection
            </p>
            <h1 className="text-3xl font-bold leading-tight text-white md:text-4xl">
              Create your InsurNova account
            </h1>
            <p className="mt-2 text-sm text-slate-300 md:text-base">
              Get event-based coverage with zero manual claim filing.
            </p>
          </div>

          {error && (
            <div className="mb-6 rounded-xl border border-rose-400/45 bg-rose-500/15 px-4 py-3 text-sm font-medium text-rose-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-200">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/20 bg-slate-950/55 px-4 py-3 pl-11 text-white placeholder:text-slate-400 focus:border-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
                  placeholder="Hemagiri"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-200">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/20 bg-slate-950/55 px-4 py-3 pl-11 text-white placeholder:text-slate-400 focus:border-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-200">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/20 bg-slate-950/55 px-4 py-3 pl-11 text-white placeholder:text-slate-400 focus:border-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
              <p className="text-xs text-slate-400">Minimum 6 characters</p>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-200">
                Platform
              </label>
              <div className="relative">
                <Briefcase className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <select
                  name="platform"
                  value={formData.platform}
                  onChange={handleChange}
                  className="w-full cursor-pointer appearance-none rounded-xl border border-white/20 bg-slate-950/55 px-4 py-3 pl-11 text-white focus:border-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
                >
                  {platforms.map((platform) => (
                    <option key={platform} value={platform} className="bg-slate-900">
                      {platform}
                    </option>
                  ))}
                </select>
                <ArrowRight className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 rotate-90 text-slate-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 px-6 py-3.5 text-base font-semibold text-white shadow-[0_15px_30px_rgba(56,189,248,0.3)] transition hover:from-cyan-400 hover:to-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/15" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Already registered</span>
            <div className="h-px flex-1 bg-white/15" />
          </div>

          <Link
            href="/login"
            className="block w-full rounded-xl border border-white/25 bg-white/5 px-6 py-3 text-center font-semibold text-white transition hover:bg-white/12"
          >
            Sign In
          </Link>
        </section>
      </div>

      <div className="relative z-10 mx-auto mt-6 max-w-xl text-center text-sm text-slate-400">
        <p>By signing up, you agree to our terms and conditions</p>
      </div>
    </div>
  );
}
