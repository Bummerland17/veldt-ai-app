import React, { useEffect } from 'react';
import { Sun, RefreshCw, Mail, Calendar, TrendingUp } from 'lucide-react';
import { useBriefingStore, useGmailStore, useCalendarStore, useStripeStore } from '../store';
import { generateBriefing } from '../services/openai';
import { fetchUnreadEmails } from '../services/gmail';
import { fetchTodayEvents, formatEventTime } from '../services/calendar';
import { fetchMetrics, formatMRR } from '../services/stripe';
import { format } from 'date-fns';

export default function Briefing() {
  const { briefing, loading, setBriefing, setLoading } = useBriefingStore();
  const { emails, setGmail } = useGmailStore();
  const { events, setCalendar } = useCalendarStore();
  const { metrics, setMetrics } = useStripeStore();

  const today = format(new Date(), 'EEEE, MMMM d');
  const alreadyGeneratedToday = briefing?.date === format(new Date(), 'yyyy-MM-dd');

  async function loadBriefing() {
    setLoading(true);
    try {
      // Parallel fetch
      const [fetchedEmails, fetchedEvents, fetchedMetrics] = await Promise.allSettled([
        fetchUnreadEmails(5),
        fetchTodayEvents(),
        fetchMetrics(),
      ]);

      const resolvedEmails = fetchedEmails.status === 'fulfilled' ? fetchedEmails.value : [];
      const resolvedEvents = fetchedEvents.status === 'fulfilled' ? fetchedEvents.value : [];
      const resolvedMetrics = fetchedMetrics.status === 'fulfilled' ? fetchedMetrics.value : null;

      setGmail({ emails: resolvedEmails, unreadCount: resolvedEmails.length, lastFetched: Date.now() });
      setCalendar({ events: resolvedEvents, lastFetched: Date.now() });
      if (resolvedMetrics) setMetrics(resolvedMetrics);

      const text = await generateBriefing(
        resolvedEmails,
        resolvedEvents,
        resolvedMetrics?.mrr || 0
      );

      const nextEvent = resolvedEvents.find(e => new Date(e.start) > new Date()) || null;

      setBriefing({
        date: format(new Date(), 'yyyy-MM-dd'),
        generatedAt: Date.now(),
        text,
        emailCount: resolvedEmails.length,
        topEmails: resolvedEmails.slice(0, 3).map(e => e.subject),
        eventCount: resolvedEvents.length,
        nextEvent,
        mrr: resolvedMetrics?.mrr || 0,
      });
    } catch (err) {
      console.error('Briefing error:', err);
      setLoading(false);
    }
  }

  // Auto-load on mount if not loaded today
  useEffect(() => {
    if (!alreadyGeneratedToday) loadBriefing();
  }, []);

  return (
    <div className="flex flex-col h-full bg-veldt-bg overflow-y-auto">
      <div className="px-4 pt-6 pb-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sun size={20} className="text-veldt-gold" />
              <span className="text-veldt-gold font-semibold">Daily Briefing</span>
            </div>
            <p className="text-veldt-text-dim text-sm">{today}</p>
          </div>
          <button
            onClick={loadBriefing}
            disabled={loading}
            className="w-9 h-9 rounded-xl bg-veldt-surface border border-veldt-border flex items-center justify-center text-veldt-text-dim hover:text-veldt-gold hover:border-veldt-gold transition-colors active:scale-95 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* AI Briefing Card */}
        {loading ? (
          <div className="bg-veldt-surface border border-veldt-border rounded-2xl p-5 mb-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-veldt-gold/20 animate-pulse" />
              <div className="h-4 bg-veldt-elevated rounded animate-pulse flex-1" />
            </div>
            <div className="space-y-2">
              <div className="h-3 bg-veldt-elevated rounded animate-pulse" />
              <div className="h-3 bg-veldt-elevated rounded animate-pulse w-4/5" />
              <div className="h-3 bg-veldt-elevated rounded animate-pulse w-3/5" />
            </div>
          </div>
        ) : briefing ? (
          <div className="bg-veldt-surface border border-veldt-gold/30 rounded-2xl p-5 mb-4 shadow-glow">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-veldt-gold/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Sun size={16} className="text-veldt-gold" />
              </div>
              <p className="text-veldt-text text-sm leading-relaxed">{briefing.text}</p>
            </div>
          </div>
        ) : (
          <div className="bg-veldt-surface border border-veldt-border rounded-2xl p-5 mb-4 text-center">
            <p className="text-veldt-text-dim text-sm">Tap refresh to generate your briefing</p>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {/* Emails */}
          <div className="bg-veldt-surface border border-veldt-border rounded-xl p-3 text-center">
            <Mail size={18} className="text-veldt-olive mx-auto mb-1" />
            <p className="text-veldt-text font-bold text-lg leading-none">
              {briefing?.emailCount ?? '—'}
            </p>
            <p className="text-veldt-text-dim text-xs mt-1">Unread</p>
          </div>

          {/* Events */}
          <div className="bg-veldt-surface border border-veldt-border rounded-xl p-3 text-center">
            <Calendar size={18} className="text-veldt-olive mx-auto mb-1" />
            <p className="text-veldt-text font-bold text-lg leading-none">
              {briefing?.eventCount ?? '—'}
            </p>
            <p className="text-veldt-text-dim text-xs mt-1">Events</p>
          </div>

          {/* MRR */}
          <div className="bg-veldt-surface border border-veldt-border rounded-xl p-3 text-center">
            <TrendingUp size={18} className="text-veldt-gold mx-auto mb-1" />
            <p className="text-veldt-gold font-bold text-lg leading-none">
              {metrics ? formatMRR(metrics.mrr).replace(',000', 'k') : '—'}
            </p>
            <p className="text-veldt-text-dim text-xs mt-1">MRR</p>
          </div>
        </div>

        {/* Top Emails */}
        {emails.length > 0 && (
          <div className="mb-4">
            <h3 className="text-veldt-text-dim text-xs font-semibold uppercase tracking-wide mb-2 px-1">
              Top Emails
            </h3>
            <div className="space-y-2">
              {emails.slice(0, 3).map(email => (
                <div
                  key={email.id}
                  className="bg-veldt-surface border border-veldt-border rounded-xl px-4 py-3"
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-veldt-text-dim text-xs font-medium">{email.from}</span>
                    {email.isUnread && (
                      <span className="w-2 h-2 rounded-full bg-veldt-gold flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-veldt-text text-sm font-medium truncate">{email.subject}</p>
                  <p className="text-veldt-text-dim text-xs mt-0.5 truncate">{email.snippet}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Next Event */}
        {briefing?.nextEvent && (
          <div className="mb-4">
            <h3 className="text-veldt-text-dim text-xs font-semibold uppercase tracking-wide mb-2 px-1">
              Next Up
            </h3>
            <div className="bg-veldt-surface border border-veldt-border rounded-xl px-4 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-veldt-elevated flex items-center justify-center flex-shrink-0">
                <Calendar size={18} className="text-veldt-olive" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-veldt-text text-sm font-medium truncate">
                  {briefing.nextEvent.title}
                </p>
                <p className="text-veldt-text-dim text-xs">
                  {formatEventTime(briefing.nextEvent)}
                  {briefing.nextEvent.location && ` · ${briefing.nextEvent.location}`}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
