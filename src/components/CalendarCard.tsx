import React, { useEffect, useState } from 'react';
import { Calendar, RefreshCw, Clock, MapPin, CalendarDays } from 'lucide-react';
import { useCalendarStore } from '../store';
import { fetchWeekEvents, formatEventTime, formatEventDate } from '../services/calendar';
import { format, isToday, isTomorrow } from 'date-fns';

export default function CalendarCard() {
  const { events, loading, error, lastFetched, setCalendar } = useCalendarStore();
  const [view, setView] = useState<'today' | 'week'>('today');

  async function load() {
    setCalendar({ loading: true, error: null });
    try {
      const fetched = await fetchWeekEvents();
      setCalendar({ events: fetched, lastFetched: Date.now(), loading: false });
    } catch (err: any) {
      setCalendar({ loading: false, error: err.message || 'Failed to load events' });
    }
  }

  useEffect(() => {
    if (!lastFetched || Date.now() - lastFetched > 5 * 60 * 1000) load();
  }, []);

  const today = new Date();
  const filtered = view === 'today'
    ? events.filter(e => isToday(new Date(e.start)))
    : events;

  // Group by date for week view
  const grouped = filtered.reduce<Record<string, typeof events>>((acc, event) => {
    const key = format(new Date(event.start), 'yyyy-MM-dd');
    if (!acc[key]) acc[key] = [];
    acc[key].push(event);
    return acc;
  }, {});

  function getDayLabel(dateStr: string) {
    const d = new Date(dateStr);
    if (isToday(d)) return 'Today';
    if (isTomorrow(d)) return 'Tomorrow';
    return format(d, 'EEEE, MMM d');
  }

  return (
    <div className="flex flex-col h-full bg-veldt-bg overflow-y-auto">
      <div className="px-4 pt-6 pb-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calendar size={20} className="text-veldt-olive" />
            <h2 className="text-veldt-text font-semibold">Calendar</h2>
          </div>
          <button
            onClick={load}
            disabled={loading}
            className="w-9 h-9 rounded-xl bg-veldt-surface border border-veldt-border flex items-center justify-center text-veldt-text-dim hover:text-veldt-gold hover:border-veldt-gold transition-colors active:scale-95 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* View toggle */}
        <div className="flex bg-veldt-surface border border-veldt-border rounded-xl p-1 mb-4">
          {(['today', 'week'] as const).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all capitalize ${
                view === v
                  ? 'bg-veldt-gold text-veldt-bg'
                  : 'text-veldt-text-dim hover:text-veldt-text'
              }`}
            >
              {v === 'today' ? 'Today' : 'This Week'}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-veldt-danger/10 border border-veldt-danger/30 rounded-xl px-4 py-3 mb-4">
            <p className="text-veldt-danger text-sm">{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading && events.length === 0 && (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-veldt-surface border border-veldt-border rounded-xl px-4 py-3">
                <div className="h-4 bg-veldt-elevated rounded animate-pulse mb-2 w-2/3" />
                <div className="h-3 bg-veldt-elevated rounded animate-pulse w-1/3" />
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && !error && (
          <div className="flex flex-col items-center py-12 text-center">
            <CalendarDays size={40} className="text-veldt-border mb-3" />
            <p className="text-veldt-text-dim text-sm">
              {view === 'today' ? 'No events today' : 'No events this week'}
            </p>
            <p className="text-veldt-text-dim text-xs mt-1">Enjoy the clear schedule!</p>
          </div>
        )}

        {/* Events */}
        {view === 'today' ? (
          <div className="space-y-2">
            {filtered
              .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
              .map(event => <EventRow key={event.id} event={event} />)}
          </div>
        ) : (
          Object.entries(grouped)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([dateStr, dayEvents]) => (
              <div key={dateStr} className="mb-5">
                <h3 className="text-veldt-text-dim text-xs font-semibold uppercase tracking-wide mb-2 px-1">
                  {getDayLabel(dateStr)}
                </h3>
                <div className="space-y-2">
                  {dayEvents
                    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
                    .map(event => <EventRow key={event.id} event={event} />)}
                </div>
              </div>
            ))
        )}
      </div>
    </div>
  );
}

function EventRow({ event }: { event: ReturnType<typeof useCalendarStore.getState>['events'][0] }) {
  const startTime = formatEventTime(event);
  const isPast = new Date(event.end) < new Date();

  return (
    <div className={`bg-veldt-surface border border-veldt-border rounded-xl px-4 py-3 ${isPast ? 'opacity-50' : ''}`}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          <div className="w-3 h-3 rounded-full bg-veldt-olive mt-1" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-veldt-text text-sm font-medium truncate">{event.title}</p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {!event.isAllDay && (
              <span className="flex items-center gap-1 text-veldt-text-dim text-xs">
                <Clock size={10} />
                {startTime}
              </span>
            )}
            {event.isAllDay && (
              <span className="text-veldt-text-dim text-xs">All day</span>
            )}
            {event.location && (
              <span className="flex items-center gap-1 text-veldt-text-dim text-xs truncate">
                <MapPin size={10} />
                {event.location}
              </span>
            )}
          </div>
          <p className="text-veldt-text-dim text-xs mt-0.5">{event.calendar}</p>
        </div>
      </div>
    </div>
  );
}
