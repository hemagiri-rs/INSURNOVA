'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Card from '@/components/Card';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Clock3, IndianRupee, UserRound, Bike, LogIn, LogOut, MapPin, ShieldCheck, Route } from 'lucide-react';

type PlatformType = 'swiggy' | 'zomato' | 'blinkit' | 'zepto' | 'dunzo';

const platformBadge: Record<string, string> = {
  Swiggy: 'badge-warning',
  Zomato: 'badge-danger',
  Blinkit: 'badge-success',
  Zepto: 'badge-info',
  Dunzo: 'badge-info',
  swiggy: 'badge-warning',
  zomato: 'badge-danger',
  blinkit: 'badge-success',
  zepto: 'badge-info',
  dunzo: 'badge-info',
};

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      setLoading(false);
    }
  }, [authLoading, user, router]);

  const profile = useMemo(() => {
    const platform = (user?.platform?.toLowerCase() as PlatformType) || 'swiggy';
    const fallbackLoginHour = 8;
    const loginDate = new Date();
    loginDate.setHours(fallbackLoginHour, 30, 0, 0);

    const logoutDate = new Date(loginDate.getTime() + 9.5 * 60 * 60 * 1000);
    const shiftHours = Number(((logoutDate.getTime() - loginDate.getTime()) / (1000 * 60 * 60)).toFixed(1));

    const averageSalaryMap: Record<PlatformType, number> = {
      swiggy: 24500,
      zomato: 25200,
      blinkit: 23800,
      zepto: 26000,
      dunzo: 23100,
    };

    const averageSalary = averageSalaryMap[platform] || 24000;

    return {
      name: user?.name || 'Delivery Partner',
      platform: user?.platform || 'Swiggy',
      city: 'Mumbai',
      loginTime: loginDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      logoutTime: logoutDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      shiftHours,
      averageSalary,
      trustScore: user?.trust_score || 0,
    };
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading profile data..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="section space-y-8 animate-fade-in">
        <Card className="p-6 md:p-8 border border-white/20 bg-gradient-to-br from-slate-900/80 via-slate-800/50 to-cyan-950/40">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-cyan-300 font-semibold mb-2">Worker Profile</p>
              <h1 className="text-4xl md:text-5xl font-bold mb-3">
                My <span className="text-gradient">Delivery Identity</span>
              </h1>
              <p className="text-lg text-gray-300">
                Personal shift timings, platform details, and earning baseline.
              </p>
            </div>

            <div className="glass-subtle rounded-xl p-4 min-w-full lg:min-w-[260px]">
              <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">Coverage Confidence</p>
              <p className="text-2xl font-bold text-emerald-300">{profile.trustScore >= 75 ? 'Strong' : 'Moderate'}</p>
              <p className="text-sm text-gray-400 mt-2">Based on trust score and current worker history.</p>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-gray-400">Worker</p>
              <UserRound className="w-5 h-5 text-blue-400" />
            </div>
            <p className="text-2xl font-bold">{profile.name}</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-gray-400">Average Salary</p>
              <IndianRupee className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-3xl font-bold">₹{profile.averageSalary.toLocaleString('en-IN')}</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-gray-400">Platform</p>
              <Bike className="w-5 h-5 text-amber-400" />
            </div>
            <div className={`badge ${platformBadge[profile.platform] || 'badge-info'}`}>{profile.platform}</div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-gray-400">Trust Score</p>
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-3xl font-bold">{profile.trustScore}/100</p>
          </Card>
        </div>

        <Card className="p-6 md:p-8 overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold">Today&apos;s Work Summary</h3>
              <p className="text-sm text-gray-400 mt-1">
                Single worker entry for your account.
              </p>
            </div>
            <div className="badge badge-info">
              <Clock3 className="w-3.5 h-3.5" /> Shift Tracker
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <div className="glass-subtle p-4 rounded-xl">
              <p className="text-sm text-gray-400 mb-2">Name</p>
              <p className="text-xl font-semibold">{profile.name}</p>
            </div>

            <div className="glass-subtle p-4 rounded-xl">
              <p className="text-sm text-gray-400 mb-2">City</p>
              <p className="text-xl font-semibold inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-300" /> {profile.city}
              </p>
            </div>

            <div className="glass-subtle p-4 rounded-xl">
              <p className="text-sm text-gray-400 mb-2">Login Time</p>
              <p className="text-xl font-semibold inline-flex items-center gap-2 text-blue-300">
                <LogIn className="w-4 h-4" /> {profile.loginTime}
              </p>
            </div>

            <div className="glass-subtle p-4 rounded-xl">
              <p className="text-sm text-gray-400 mb-2">Logout Time</p>
              <p className="text-xl font-semibold inline-flex items-center gap-2 text-amber-300">
                <LogOut className="w-4 h-4" /> {profile.logoutTime}
              </p>
            </div>

            <div className="glass-subtle p-4 rounded-xl">
              <p className="text-sm text-gray-400 mb-2">Shift Duration</p>
              <p className="text-xl font-semibold">{profile.shiftHours} hrs</p>
            </div>

            <div className="glass-subtle p-4 rounded-xl">
              <p className="text-sm text-gray-400 mb-2">Trust Score</p>
              <p className="text-xl font-semibold">{profile.trustScore}/100</p>
            </div>

            <div className="glass-subtle p-4 rounded-xl">
              <p className="text-sm text-gray-400 mb-2">Route Focus</p>
              <p className="text-xl font-semibold inline-flex items-center gap-2 text-cyan-300">
                <Route className="w-4 h-4" /> High-demand city zones
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}