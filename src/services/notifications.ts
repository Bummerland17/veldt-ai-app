/**
 * Notifications Service
 * Local notifications for daily briefing + reminders (Android).
 * Uses Capacitor LocalNotifications — iOS-compatible when added later.
 */

import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

export async function requestPermissions(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return true;
  const result = await LocalNotifications.requestPermissions();
  return result.display === 'granted';
}

export async function scheduleDailyBriefing(
  briefingText: string,
  hour = 8,
  minute = 0
): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    console.log('[Notifications] Dev mode — would schedule:', briefingText);
    return;
  }

  // Cancel existing briefing notifications
  const pending = await LocalNotifications.getPending();
  const briefingIds = pending.notifications
    .filter(n => n.id >= 1000 && n.id < 2000)
    .map(n => ({ id: n.id }));
  if (briefingIds.length) {
    await LocalNotifications.cancel({ notifications: briefingIds });
  }

  const now = new Date();
  const scheduleTime = new Date(
    now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0
  );
  // If today's time has passed, schedule for tomorrow
  if (scheduleTime <= now) {
    scheduleTime.setDate(scheduleTime.getDate() + 1);
  }

  await LocalNotifications.schedule({
    notifications: [
      {
        id: 1000,
        title: '☀️ Good morning',
        body: briefingText.slice(0, 100) + (briefingText.length > 100 ? '…' : ''),
        schedule: {
          at: scheduleTime,
          repeats: true,
          every: 'day',
        },
        smallIcon: 'ic_stat_veldt',
        iconColor: '#c9a84c',
        channelId: 'briefing',
        extra: { type: 'daily_briefing' },
      },
    ],
  });
}

export async function sendImmediateNotification(
  title: string,
  body: string
): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    console.log('[Notifications]', title, '—', body);
    return;
  }
  await LocalNotifications.schedule({
    notifications: [
      {
        id: Math.floor(Math.random() * 9000) + 1,
        title,
        body,
        schedule: { at: new Date(Date.now() + 500) },
        smallIcon: 'ic_stat_veldt',
        iconColor: '#c9a84c',
      },
    ],
  });
}
