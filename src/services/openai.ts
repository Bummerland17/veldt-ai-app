/**
 * OpenAI Service
 * Chat completions via GPT-4o-mini + daily briefing generation.
 * Calls go through the backend proxy to keep the API key server-side.
 */

import axios from 'axios';
import type { Message, DailyBriefing, CalendarEvent, EmailSummary } from '../types';
import { buildMemoryContext, extractAndStoreMemories, stripMemoryTags } from './memory';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

// ─── System prompt ───────────────────────────────────────────────────────────

function buildSystemPrompt(): string {
  const memoryContext = buildMemoryContext();

  return `You are Veldt AI — a sharp, personal assistant. You remember context across sessions, help manage email and calendar, and give concise, useful answers. You have access to the user's Gmail, Google Calendar, and Stripe data when they ask.

Personality: Direct, warm, capable. Never sycophantic. Short answers unless depth is needed.

Memory instructions: When you learn something important about the user that's worth remembering long-term, emit it as a memory tag (these are stripped from display):
<remember category="work|personal|preference|schedule|goal|other" key="short_key">value</remember>

Available commands the user can ask:
- "Summarize my emails" — fetches and summarizes unread Gmail
- "What's on my calendar today/this week?" — shows upcoming events
- "What's my MRR?" — shows Stripe revenue metrics
- "Give me a briefing" — full morning summary
- General chat, reminders, advice
${memoryContext}`;
}

// ─── Chat completion ──────────────────────────────────────────────────────────

export async function sendMessage(
  messages: Message[],
  onChunk?: (chunk: string) => void
): Promise<string> {
  const systemPrompt = buildSystemPrompt();

  const payload = {
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages.map(m => ({ role: m.role, content: m.content })),
    ],
    stream: Boolean(onChunk),
    max_tokens: 1000,
    temperature: 0.7,
  };

  if (onChunk) {
    // Streaming response
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error(`API error ${response.status}`);

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let fullText = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const lines = decoder.decode(value).split('\n');
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6);
        if (data === '[DONE]') continue;
        try {
          const parsed = JSON.parse(data);
          const delta = parsed.choices?.[0]?.delta?.content || '';
          if (delta) {
            fullText += delta;
            onChunk(delta);
          }
        } catch {
          // skip malformed chunks
        }
      }
    }

    extractAndStoreMemories(fullText);
    return stripMemoryTags(fullText);
  } else {
    // Non-streaming
    const { data } = await axios.post(`${API_BASE}/chat`, payload);
    const text = data.choices?.[0]?.message?.content || '';
    extractAndStoreMemories(text);
    return stripMemoryTags(text);
  }
}

// ─── Daily briefing ───────────────────────────────────────────────────────────

export async function generateBriefing(
  emails: EmailSummary[],
  events: CalendarEvent[],
  mrr: number
): Promise<string> {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  const emailSummary = emails.slice(0, 5).map(e =>
    `- "${e.subject}" from ${e.from}`
  ).join('\n') || 'No unread emails.';

  const eventSummary = events
    .filter(e => {
      const start = new Date(e.start);
      const now = new Date();
      return start.toDateString() === now.toDateString();
    })
    .slice(0, 5)
    .map(e => {
      const time = e.isAllDay ? 'all day' : new Date(e.start).toLocaleTimeString('en-US', {
        hour: 'numeric', minute: '2-digit',
      });
      return `- ${e.title} at ${time}`;
    }).join('\n') || 'No events today.';

  const mrrFormatted = (mrr / 100).toLocaleString('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0,
  });

  const prompt = `Generate a concise morning briefing for ${today}. Be warm but direct. 3–4 sentences max. Include: ${emails.length} unread emails (top ones: ${emailSummary}), today's calendar (${eventSummary}), and MRR of ${mrrFormatted}. End with one short motivating thought.`;

  const { data } = await axios.post(`${API_BASE}/chat`, {
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 200,
    temperature: 0.8,
  });

  return data.choices?.[0]?.message?.content || 'Good morning. Have a great day.';
}
