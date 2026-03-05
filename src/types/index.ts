// ─── Chat ────────────────────────────────────────────────────────────────────

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  status?: 'sending' | 'sent' | 'error';
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

// ─── Memory ──────────────────────────────────────────────────────────────────

export interface MemoryFact {
  id: string;
  category: 'personal' | 'work' | 'preference' | 'schedule' | 'goal' | 'other';
  key: string;
  value: string;
  confidence: number; // 0–1
  source: 'user_stated' | 'ai_inferred';
  createdAt: number;
  updatedAt: number;
}

// ─── Gmail ───────────────────────────────────────────────────────────────────

export interface EmailSummary {
  id: string;
  from: string;
  subject: string;
  snippet: string;
  date: number;
  isUnread: boolean;
  isImportant: boolean;
}

export interface GmailState {
  unreadCount: number;
  emails: EmailSummary[];
  lastFetched: number | null;
  loading: boolean;
  error: string | null;
}

// ─── Calendar ────────────────────────────────────────────────────────────────

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;       // ISO 8601
  end: string;         // ISO 8601
  location?: string;
  description?: string;
  isAllDay: boolean;
  calendar: string;
}

export interface CalendarState {
  events: CalendarEvent[];
  lastFetched: number | null;
  loading: boolean;
  error: string | null;
}

// ─── Stripe ──────────────────────────────────────────────────────────────────

export interface StripeMetrics {
  mrr: number;          // cents
  currency: string;
  activeSubscriptions: number;
  newThisMonth: number;
  churnedThisMonth: number;
  mrrGrowth: number;    // percentage vs last month
  lastFetched: number | null;
}

// ─── Briefing ────────────────────────────────────────────────────────────────

export interface DailyBriefing {
  date: string;         // YYYY-MM-DD
  generatedAt: number;
  text: string;
  emailCount: number;
  topEmails: string[];
  eventCount: number;
  nextEvent: CalendarEvent | null;
  mrr: number;
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface AuthState {
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  userEmail: string | null;
  userName: string | null;
  userAvatar: string | null;
  expiresAt: number | null;
}
