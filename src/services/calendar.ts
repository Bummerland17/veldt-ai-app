/**
 * Google Calendar Service
 * Fetches upcoming events via backend proxy.
 */

import axios from 'axios';
import type { CalendarEvent } from '../types';
import { startOfDay, endOfDay, addDays } from 'date-fns';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function fetchTodayEvents(): Promise<CalendarEvent[]> {
  const now = new Date();
  return fetchEventsInRange(startOfDay(now), endOfDay(now));
}

export async function fetchWeekEvents(): Promise<CalendarEvent[]> {
  const now = new Date();
  return fetchEventsInRange(startOfDay(now), endOfDay(addDays(now, 7)));
}

export async function fetchEventsInRange(
  start: Date,
  end: Date
): Promise<CalendarEvent[]> {
  const { data } = await axios.get(`${API_BASE}/calendar/events`, {
    params: {
      timeMin: start.toISOString(),
      timeMax: end.toISOString(),
    },
  });
  return data.events as CalendarEvent[];
}

export async function createReminder(
  title: string,
  dateTime: string,
  description?: string
): Promise<CalendarEvent> {
  const { data } = await axios.post(`${API_BASE}/calendar/events`, {
    title,
    dateTime,
    description,
  });
  return data.event as CalendarEvent;
}

export function getNextEvent(events: CalendarEvent[]): CalendarEvent | null {
  const now = new Date();
  const upcoming = events
    .filter(e => new Date(e.start) > now)
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  return upcoming[0] || null;
}

export function formatEventTime(event: CalendarEvent): string {
  if (event.isAllDay) return 'All day';
  const start = new Date(event.start);
  return start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function formatEventDate(event: CalendarEvent): string {
  const start = new Date(event.start);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (start.toDateString() === today.toDateString()) return 'Today';
  if (start.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return start.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}
