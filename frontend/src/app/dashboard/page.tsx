'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { statusAPI, mockAPI } from '@/lib/api';
import StatCard from '@/components/StatCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import Button from '@/components/Button';
import Card from '@/components/Card';
import { 
  TrendingUp, Shield, AlertTriangle, Award, Cloud, Wind, 
  Droplets, ThermometerSun, Activity, ArrowRight, FileText, Sparkles, BellRing, CheckCircle2, Clock3
} from 'lucide-react';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [dashboard, setDashboard] = useState<any>(null);
  const [weather, setWeather] = useState<any>(null);
  const [aqi, setAqi] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user) {
      loadData();
    }
  }, [user, authLoading, router]);

  const loadData = async () => {
    try {
      const [dashResponse, weatherResponse, aqiResponse] = await Promise.all([
        statusAPI.getDashboard(),
        mockAPI.getWeather('Mumbai').catch(() => null),
        mockAPI.getAQI('Mumbai').catch(() => null),
      ]);
      
      setDashboard(dashResponse.data.dashboard);
      setWeather(weatherResponse?.data);
      setAqi(aqiResponse?.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading your dashboard..." />
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto mb-4" />
          <p className="text-lg text-white/70">Unable to load dashboard data</p>
        </Card>
      </div>
    );
  }

  const metrics = dashboard.metrics || {};
  const policy = dashboard.policy;
  const claims = dashboard.claims || {};
  const alerts = dashboard.alerts || [];
  const riskLevel = (metrics.risk_level || 'low').toLowerCase();

  const riskStyles = {
    critical: 'bg-red-500/15 text-red-300 border-red-500/40',
    high: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
    medium: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    low: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  } as const;

  const riskStyle = riskStyles[riskLevel as keyof typeof riskStyles] || riskStyles.low;

  return (
    <div className="min-h-screen">
      <div className="section animate-fade-in space-y-8">
        <Card className="p-6 md:p-8 border border-white/20 bg-gradient-to-br from-slate-900/80 via-slate-800/50 to-cyan-950/50">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-300/30 bg-cyan-500/10 text-cyan-200 text-xs font-semibold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5" /> Worker Command Center
              </div>
              <h1 className="text-3xl md:text-5xl font-bold leading-tight">
                Welcome back, <span className="text-gradient">{user?.name}</span>
              </h1>
              <p className="text-base md:text-lg text-gray-300 max-w-2xl">
                Your live insurance status, environmental risk feed, and claim summary for this shift.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-full lg:min-w-[360px]">
              <div className="glass-subtle rounded-xl p-4">
                <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">Coverage Status</p>
                <div className="inline-flex items-center gap-2 text-emerald-300 font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> {policy?.status === 'active' ? 'Active & Protected' : 'Not Active'}
                </div>
              </div>
              <div className="glass-subtle rounded-xl p-4">
                <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">Risk Level</p>
                <div className={`inline-flex px-2.5 py-1 rounded-full border text-xs font-semibold uppercase ${riskStyle}`}>
                  {riskLevel}
                </div>
              </div>
              <div className="glass-subtle rounded-xl p-4">
                <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">Claims Filed</p>
                <p className="text-xl font-bold">{claims.total || 0}</p>
              </div>
              <div className="glass-subtle rounded-xl p-4">
                <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">Trust Score</p>
                <p className="text-xl font-bold">{metrics.trust_score || 0}/100</p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="primary" icon={Shield} onClick={() => router.push('/policy')}>
              View Policy
            </Button>
            <Button variant="secondary" icon={FileText} onClick={() => router.push('/claims')}>
              Open Claims
            </Button>
            <Button variant="outline" icon={Activity} onClick={() => router.push('/simulator')}>
              Run Simulator
            </Button>
          </div>
        </Card>

        {alerts.length > 0 && (
          <Card className="p-4 md:p-5">
            <div className="flex items-center gap-2 mb-3">
              <BellRing className="w-5 h-5 text-amber-300" />
              <h2 className="text-lg font-semibold">Priority Alerts</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {alerts.map((alert: any, index: number) => (
                <div
                  key={index}
                  className={`rounded-xl p-4 border-l-4 ${
                    alert.type === 'error' ? 'border-red-500 bg-red-500/10' :
                    alert.type === 'warning' ? 'border-amber-500 bg-amber-500/10' :
                    'border-cyan-500 bg-cyan-500/10'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    <div className="space-y-2">
                      <p className="font-medium text-white">{alert.message}</p>
                      {alert.action && (
                        <button className="text-sm text-primary-300 hover:text-primary-200 inline-flex items-center gap-1 transition-colors">
                          {alert.action} <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        <div>
          <h2 className="text-xl font-semibold mb-4">Key Metrics</h2>
          <div className="grid-stats animate-slide-up">
            <StatCard
              icon={TrendingUp}
              label="Earnings Protected"
              value={`₹${metrics.earnings_protected?.toLocaleString('en-IN') || 0}`}
              iconColor="text-emerald-400"
            />

            <StatCard
              icon={Shield}
              label="Active Coverage"
              value={`₹${metrics.active_coverage?.toLocaleString('en-IN') || 0}`}
              iconColor="text-cyan-300"
            />

            <StatCard
              icon={AlertTriangle}
              label="Risk Level"
              value={(metrics.risk_level || 'Low').toUpperCase()}
              iconColor={
                metrics.risk_level === 'critical' ? 'text-red-400' :
                metrics.risk_level === 'high' ? 'text-orange-400' :
                metrics.risk_level === 'medium' ? 'text-amber-400' :
                'text-emerald-400'
              }
            />

            <StatCard
              icon={Award}
              label="Trust Score"
              value={`${metrics.trust_score || 0}/100`}
              iconColor="text-violet-300"
            />
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Live Risk Monitor */}
          <Card className="lg:col-span-4">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-cyan-500/20 rounded-lg">
                <Activity className="w-5 h-5 text-cyan-300" />
              </div>
              <h3 className="text-xl font-bold">Live Risk Monitor</h3>
            </div>

            <div className="space-y-4">
              {/* Weather Widget */}
              {weather?.data && (
                <div className="glass-subtle p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Cloud className="w-5 h-5 text-blue-300" />
                      <span className="font-semibold">Weather</span>
                    </div>
                    <span className={`badge ${
                      weather.data.severity === 'high' ? 'badge-danger' :
                      weather.data.severity === 'medium' ? 'badge-warning' :
                      'badge-success'
                    }`}>
                      {weather.data.severity}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <ThermometerSun className="w-4 h-4 text-amber-400" />
                      <span>{weather.data.temperature}°C</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-blue-400" />
                      <span>{weather.data.rainfall_mm}mm</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wind className="w-4 h-4 text-gray-400" />
                      <span>{weather.data.wind_speed_kmh}km/h</span>
                    </div>
                    <div className="text-gray-400">{weather.data.condition}</div>
                  </div>
                  
                  {weather.data.alert && (
                    <div className="text-xs badge-warning w-full justify-start">
                      ⚠️ {weather.data.alert}
                    </div>
                  )}
                </div>
              )}

              {/* AQI Widget */}
              {aqi?.data && (
                <div className="glass-subtle p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Wind className="w-5 h-5 text-gray-300" />
                      <span className="font-semibold">Air Quality</span>
                    </div>
                    <span className={`badge ${
                      aqi.data.severity === 'critical' ? 'badge-danger' :
                      aqi.data.severity === 'high' ? 'badge-warning' :
                      'badge-success'
                    }`}>
                      {aqi.data.severity}
                    </span>
                  </div>
                  
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">{aqi.data.aqi}</span>
                    <span className="text-sm text-gray-400">{aqi.data.category}</span>
                  </div>
                  
                  <p className="text-xs text-gray-400">{aqi.data.health_advice}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Policy Card */}
          <Card className="lg:col-span-4">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Shield className="w-5 h-5 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold">Your Policy</h3>
            </div>

            {policy ? (
              <div className="space-y-4">
                <div className={`glass-subtle p-4 rounded-xl border-2 ${
                  policy.status === 'active' 
                    ? 'border-emerald-500/50 bg-emerald-500/5' 
                    : 'border-gray-500/50'
                }`}>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-gray-400">Status</span>
                    <span className={`badge ${
                      policy.status === 'active' ? 'badge-success' : 'badge-info'
                    }`}>
                      {policy.status}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Monthly Premium</p>
                      <p className="text-2xl font-bold">₹{policy.premium?.toLocaleString('en-IN')}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Coverage Amount</p>
                      <p className="text-2xl font-bold">₹{policy.coverage?.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </div>

                {policy.covered_events && policy.covered_events.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-400 mb-2">Covered Events</p>
                    <div className="flex flex-wrap gap-2">
                      {policy.covered_events.map((event: string) => (
                        <span key={event} className="badge badge-info capitalize">
                          {event}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <Button 
                  variant="secondary" 
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={() => router.push('/policy')}
                  className="w-full"
                >
                  Manage Policy
                </Button>
              </div>
            ) : (
              <div className="text-center py-8 space-y-4">
                <Shield className="w-16 h-16 text-gray-500 mx-auto" />
                <div>
                  <h4 className="text-lg font-semibold mb-2">No Active Policy</h4>
                  <p className="text-sm text-gray-400">Activate a plan to get coverage</p>
                </div>
                <Button 
                  variant="primary" 
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={() => router.push('/policy')}
                >
                  View Plans
                </Button>
              </div>
            )}
          </Card>

          {/* Recent Claims */}
          <Card className="lg:col-span-4">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-emerald-500/20 rounded-lg">
                <FileText className="w-5 h-5 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold">Recent Claims</h3>
            </div>

            {claims.recent && claims.recent.length > 0 ? (
              <div className="space-y-3">
                {claims.recent.slice(0, 5).map((claim: any, index: number) => (
                  <div 
                    key={index} 
                    className="glass-subtle p-4 rounded-xl hover:bg-white/10 transition-all cursor-pointer group"
                    onClick={() => router.push('/claims')}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="font-semibold capitalize group-hover:text-primary-400 transition-colors">
                        {claim.event?.type || claim.event_type}
                      </span>
                      <span className={`badge ${
                        claim.status === 'approved' || claim.status === 'paid' ? 'badge-success' :
                        claim.status === 'rejected' ? 'badge-danger' :
                        claim.status === 'pending' ? 'badge-warning' :
                        'badge-info'
                      }`}>
                        {claim.status}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">
                        {new Date(claim.createdAt).toLocaleDateString()}
                      </span>
                      <span className="font-bold">₹{claim.amount?.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                ))}

                {claims.total > 0 && (
                  <div className="glass-subtle p-4 rounded-xl mt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Total Claims</span>
                      <span className="font-semibold">{claims.total}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Approved</span>
                      <span className="text-emerald-400 font-semibold">{claims.approved}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Total Payout</span>
                      <span className="font-bold">₹{claims.total_payout?.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No claims yet</p>
                <p className="text-sm mt-1">Claims are processed automatically</p>
              </div>
            )}
          </Card>
        </div>

        <Card className="p-5 md:p-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h3 className="text-lg font-semibold">Shift Snapshot</h3>
              <p className="text-sm text-gray-400">Suggested worker-side timeline for pitching flow.</p>
            </div>
            <div className="inline-flex items-center gap-2 badge badge-info">
              <Clock3 className="w-4 h-4" /> Live worker mode
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="glass-subtle rounded-xl p-4">
              <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">Login</p>
              <p className="text-xl font-semibold">08:30 AM</p>
            </div>
            <div className="glass-subtle rounded-xl p-4">
              <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">Estimated Logout</p>
              <p className="text-xl font-semibold">06:00 PM</p>
            </div>
            <div className="glass-subtle rounded-xl p-4">
              <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">Active Duration</p>
              <p className="text-xl font-semibold">9.5 hours</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
