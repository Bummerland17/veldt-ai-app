import React, { useEffect } from 'react';
import { TrendingUp, TrendingDown, RefreshCw, Users, DollarSign, Activity } from 'lucide-react';
import { useStripeStore } from '../store';
import { fetchMetrics, formatMRR } from '../services/stripe';
import { formatDistanceToNow } from 'date-fns';

export default function StripeWidget() {
  const { metrics, loading, error, setMetrics, setLoading, setError } = useStripeStore();

  async function load() {
    setLoading(true);
    try {
      const data = await fetchMetrics();
      setMetrics(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load Stripe data');
    }
  }

  useEffect(() => {
    if (!metrics?.lastFetched || Date.now() - metrics.lastFetched > 15 * 60 * 1000) {
      load();
    }
  }, []);

  const growthPositive = (metrics?.mrrGrowth ?? 0) >= 0;

  return (
    <div className="flex flex-col h-full bg-veldt-bg overflow-y-auto">
      <div className="px-4 pt-6 pb-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Activity size={20} className="text-veldt-gold" />
            <h2 className="text-veldt-text font-semibold">Revenue</h2>
          </div>
          <button
            onClick={load}
            disabled={loading}
            className="w-9 h-9 rounded-xl bg-veldt-surface border border-veldt-border flex items-center justify-center text-veldt-text-dim hover:text-veldt-gold hover:border-veldt-gold transition-colors active:scale-95 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-veldt-danger/10 border border-veldt-danger/30 rounded-xl px-4 py-3 mb-4">
            <p className="text-veldt-danger text-sm">{error}</p>
          </div>
        )}

        {/* MRR Hero Card */}
        <div className="bg-veldt-surface border border-veldt-gold/30 rounded-2xl p-6 mb-4 shadow-glow">
          {loading ? (
            <div className="text-center">
              <div className="h-12 bg-veldt-elevated rounded animate-pulse mb-2 w-2/3 mx-auto" />
              <div className="h-4 bg-veldt-elevated rounded animate-pulse w-1/3 mx-auto" />
            </div>
          ) : metrics ? (
            <div className="text-center">
              <p className="text-veldt-text-dim text-sm mb-2 uppercase tracking-wide font-medium">
                Monthly Recurring Revenue
              </p>
              <p className="text-veldt-gold font-bold text-5xl mb-2">
                {formatMRR(metrics.mrr, metrics.currency)}
              </p>
              <div className={`flex items-center justify-center gap-1 text-sm font-medium ${
                growthPositive ? 'text-veldt-success' : 'text-veldt-danger'
              }`}>
                {growthPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                {Math.abs(metrics.mrrGrowth).toFixed(1)}% vs last month
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-veldt-text-dim text-sm">Connect Stripe to see your MRR</p>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        {metrics && (
          <div className="grid grid-cols-2 gap-3 mb-4">
            <StatCard
              icon={<Users size={18} className="text-veldt-olive" />}
              label="Active Subs"
              value={metrics.activeSubscriptions.toLocaleString()}
            />
            <StatCard
              icon={<DollarSign size={18} className="text-veldt-olive" />}
              label="ARR"
              value={formatMRR(metrics.mrr * 12, metrics.currency)}
            />
            <StatCard
              icon={<TrendingUp size={18} className="text-veldt-success" />}
              label="New This Month"
              value={`+${metrics.newThisMonth}`}
              valueClass="text-veldt-success"
            />
            <StatCard
              icon={<TrendingDown size={18} className="text-veldt-danger" />}
              label="Churned"
              value={`-${metrics.churnedThisMonth}`}
              valueClass="text-veldt-danger"
            />
          </div>
        )}

        {/* Target progress (toward $1k MRR for iOS) */}
        {metrics && (
          <div className="bg-veldt-surface border border-veldt-border rounded-xl p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-veldt-text-dim text-xs font-medium">iOS Launch Target</span>
              <span className="text-veldt-gold text-xs font-bold">
                {Math.min(100, Math.round((metrics.mrr / 100) / 10))}% of $1,000 MRR
              </span>
            </div>
            <div className="w-full bg-veldt-elevated rounded-full h-2">
              <div
                className="bg-veldt-gold rounded-full h-2 transition-all duration-500"
                style={{ width: `${Math.min(100, Math.round((metrics.mrr / 100) / 10))}%` }}
              />
            </div>
            <p className="text-veldt-text-dim text-xs mt-2">
              {formatMRR(Math.max(0, 100000 - metrics.mrr), metrics.currency)} to go before iOS launch 🍎
            </p>
          </div>
        )}

        {metrics?.lastFetched && (
          <p className="text-veldt-text-dim text-xs text-center">
            Updated {formatDistanceToNow(metrics.lastFetched, { addSuffix: true })}
          </p>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon, label, value, valueClass = 'text-veldt-text',
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="bg-veldt-surface border border-veldt-border rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">{icon}<span className="text-veldt-text-dim text-xs">{label}</span></div>
      <p className={`font-bold text-xl ${valueClass}`}>{value}</p>
    </div>
  );
}
