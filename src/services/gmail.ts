/**
 * Gmail Service
 * Fetches unread emails via the backend proxy (which uses Google OAuth tokens).
 * All OAuth tokens live server-side — never in the app.
 */

import axios from 'axios';
import type { EmailSummary } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function fetchUnreadEmails(limit = 10): Promise<EmailSummary[]> {
  const { data } = await axios.get(`${API_BASE}/gmail/unread`, {
    params: { limit },
  });
  return data.emails as EmailSummary[];
}

export async function fetchEmailById(id: string): Promise<EmailSummary & { body: string }> {
  const { data } = await axios.get(`${API_BASE}/gmail/message/${id}`);
  return data;
}

export async function draftReply(emailId: string, instruction: string): Promise<string> {
  const { data } = await axios.post(`${API_BASE}/gmail/draft-reply`, {
    emailId,
    instruction,
  });
  return data.draft as string;
}

export async function sendReply(
  emailId: string,
  body: string,
  threadId: string
): Promise<void> {
  await axios.post(`${API_BASE}/gmail/send-reply`, { emailId, body, threadId });
}

export async function getUnreadCount(): Promise<number> {
  const { data } = await axios.get(`${API_BASE}/gmail/count`);
  return data.count as number;
}
