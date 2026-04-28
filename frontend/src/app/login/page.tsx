'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import Button from '@/components/Button';
import { Mail, Lock, ArrowRight, Shield, CheckCircle2 } from 'lucide-react';

const demoCredentials = {
  email: 'demo@insurnova.com',
  password: 'Demo@123456',
};

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(formData.email, formData.password);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 py-8 md:px-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.14),transparent_45%),radial-gradient(circle_at_80%_0%,rgba(99,102,241,0.2),transparent_35%),radial-gradient(circle_at_80%_80%,rgba(34,197,94,0.12),transparent_35%)]" />

      <div className="relative z-10 mx-auto w-full max-w-xl animate-fade-in">
        <div className="text-center mb-6">
          <div className="mx-auto inline-flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 rounded-2xl shadow-[0_15px_35px_rgba(56,189,248,0.35)]">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <span className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-cyan-300 via-blue-300 to-emerald-300 bg-clip-text text-transparent">
              InsurNova
            </span>
          </div>
          <h1 className="text-4xl font-bold mb-2">Welcome Back</h1>
          <p className="text-gray-300">Sign in to your InsurNova worker account</p>
        </div>

        <div className="card p-8 space-y-6 border border-white/20 bg-slate-900/70 backdrop-blur-xl">
          <div className="rounded-xl border border-emerald-300/25 bg-emerald-400/10 p-3 text-sm text-emerald-100">
            <div className="inline-flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4" />
              Claims are triggered automatically from verified events.
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 text-red-300 text-sm animate-slide-in-right">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Input */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-semibold text-gray-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input pl-12"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-semibold text-gray-300">
                  Password
                </label>
                <Link 
                  href="#" 
                  className="text-sm text-primary-400 hover:text-primary-300 transition-colors"
                >
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="input pl-12"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              icon={ArrowRight}
              iconPosition="right"
              loading={loading}
              className="w-full py-3.5"
            >
              Sign In
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-slate-900 text-gray-400">Don&apos;t have an account?</span>
            </div>
          </div>

          <Link href="/signup">
            <Button variant="secondary" className="w-full">
              Create Account
            </Button>
          </Link>

          {process.env.NODE_ENV !== 'production' && (
            <div className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-4 text-sm text-cyan-100">
              <p className="font-semibold">Development login</p>
              <p className="mt-1 text-cyan-50/90">Email: {demoCredentials.email}</p>
              <p className="text-cyan-50/90">Password: {demoCredentials.password}</p>
            </div>
          )}
        </div>

        <p className="text-center text-sm text-slate-400 mt-6">
          Protected by enterprise-grade security.
        </p>
      </div>
    </div>
  );
}
