/**
 * Global app state via Zustand.
 * Slices: auth, chat, gmail, calendar, stripe, briefing.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AuthState, Message, Conversation,
  GmailState, CalendarState, StripeMetrics, DailyBriefing
} from './types';

// ─── Chat Store ───────────────────────────────────────────────────────────────

interface ChatStore {
  conversations: Conversation[];
  activeId: string | null;
  isStreaming: boolean;

  startConversation: () => string;
  setActiveConversation: (id: string) => void;
  addMessage: (conversationId: string, message: Message) => void;
  updateLastMessage: (conversationId: string, delta: string) => void;
  finalizeLastMessage: (conversationId: string, fullText: string) => void;
  setStreaming: (v: boolean) => void;
  deleteConversation: (id: string) => void;
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeId: null,
      isStreaming: false,

      startConversation() {
        const id = crypto.randomUUID();
        const conv: Conversation = {
          id,
          title: 'New chat',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set(s => ({ conversations: [conv, ...s.conversations], activeId: id }));
        return id;
      },

      setActiveConversation(id) {
        set({ activeId: id });
      },

      addMessage(conversationId, message) {
        set(s => ({
          conversations: s.conversations.map(c =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: [...c.messages, message],
                  updatedAt: Date.now(),
                  // Auto-title from first user message
                  title: c.messages.length === 0 && message.role === 'user'
                    ? message.content.slice(0, 40) + (message.content.length > 40 ? '…' : '')
                    : c.title,
                }
              : c
          ),
        }));
      },

      updateLastMessage(conversationId, delta) {
        set(s => ({
          conversations: s.conversations.map(c => {
            if (c.id !== conversationId) return c;
            const msgs = [...c.messages];
            const last = msgs[msgs.length - 1];
            if (last && last.role === 'assistant') {
              msgs[msgs.length - 1] = { ...last, content: last.content + delta };
            }
            return { ...c, messages: msgs };
          }),
        }));
      },

      finalizeLastMessage(conversationId, fullText) {
        set(s => ({
          conversations: s.conversations.map(c => {
            if (c.id !== conversationId) return c;
            const msgs = [...c.messages];
            const last = msgs[msgs.length - 1];
            if (last && last.role === 'assistant') {
              msgs[msgs.length - 1] = { ...last, content: fullText, status: 'sent' };
            }
            return { ...c, messages: msgs, updatedAt: Date.now() };
          }),
        }));
      },

      setStreaming(v) { set({ isStreaming: v }); },

      deleteConversation(id) {
        const { conversations, activeId } = get();
        const filtered = conversations.filter(c => c.id !== id);
        set({
          conversations: filtered,
          activeId: activeId === id ? (filtered[0]?.id || null) : activeId,
        });
      },
    }),
    { name: 'veldt_chat' }
  )
);

// ─── Auth Store ───────────────────────────────────────────────────────────────

interface AuthStore extends AuthState {
  setAuth: (auth: Partial<AuthState>) => void;
  clearAuth: () => void;
}

const defaultAuth: AuthState = {
  isAuthenticated: false,
  accessToken: null,
  refreshToken: null,
  userEmail: null,
  userName: null,
  userAvatar: null,
  expiresAt: null,
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      ...defaultAuth,
      setAuth: (auth) => set(s => ({ ...s, ...auth })),
      clearAuth: () => set(defaultAuth),
    }),
    { name: 'veldt_auth' }
  )
);

// ─── Gmail Store ──────────────────────────────────────────────────────────────

interface GmailStore extends GmailState {
  setGmail: (s: Partial<GmailState>) => void;
}

export const useGmailStore = create<GmailStore>()(set => ({
  unreadCount: 0,
  emails: [],
  lastFetched: null,
  loading: false,
  error: null,
  setGmail: (s) => set(prev => ({ ...prev, ...s })),
}));

// ─── Calendar Store ───────────────────────────────────────────────────────────

interface CalendarStore extends CalendarState {
  setCalendar: (s: Partial<CalendarState>) => void;
}

export const useCalendarStore = create<CalendarStore>()(set => ({
  events: [],
  lastFetched: null,
  loading: false,
  error: null,
  setCalendar: (s) => set(prev => ({ ...prev, ...s })),
}));

// ─── Stripe Store ─────────────────────────────────────────────────────────────

interface StripeStore {
  metrics: StripeMetrics | null;
  loading: boolean;
  error: string | null;
  setMetrics: (m: StripeMetrics) => void;
  setLoading: (v: boolean) => void;
  setError: (e: string | null) => void;
}

export const useStripeStore = create<StripeStore>()(set => ({
  metrics: null,
  loading: false,
  error: null,
  setMetrics: (metrics) => set({ metrics, loading: false, error: null }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error, loading: false }),
}));

// ─── Briefing Store ───────────────────────────────────────────────────────────

interface BriefingStore {
  briefing: DailyBriefing | null;
  loading: boolean;
  setBriefing: (b: DailyBriefing) => void;
  setLoading: (v: boolean) => void;
}

export const useBriefingStore = create<BriefingStore>()(set => ({
  briefing: null,
  loading: false,
  setBriefing: (briefing) => set({ briefing, loading: false }),
  setLoading: (loading) => set({ loading }),
}));
