import React, { useEffect, useState } from 'react';
import { Mail, RefreshCw, Reply, ChevronRight, Inbox } from 'lucide-react';
import { useGmailStore, useChatStore } from '../store';
import { fetchUnreadEmails } from '../services/gmail';
import { formatDistanceToNow } from 'date-fns';

export default function GmailCard() {
  const { emails, unreadCount, loading, error, lastFetched, setGmail } = useGmailStore();
  const { activeId, startConversation, addMessage, setStreaming } = useChatStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  async function load() {
    setGmail({ loading: true, error: null });
    try {
      const fetched = await fetchUnreadEmails(15);
      setGmail({
        emails: fetched,
        unreadCount: fetched.filter(e => e.isUnread).length,
        lastFetched: Date.now(),
        loading: false,
      });
    } catch (err: any) {
      setGmail({ loading: false, error: err.message || 'Failed to load emails' });
    }
  }

  useEffect(() => {
    // Auto-load if not fetched recently (5 min cache)
    if (!lastFetched || Date.now() - lastFetched > 5 * 60 * 1000) {
      load();
    }
  }, []);

  function openDraftReply(email: typeof emails[0]) {
    // Navigate to chat and pre-fill a draft reply prompt
    const convId = activeId || startConversation();
    addMessage(convId, {
      id: crypto.randomUUID(),
      role: 'user',
      content: `Draft a reply to this email from ${email.from} with subject "${email.subject}". Keep it professional and concise.`,
      timestamp: Date.now(),
      status: 'sent',
    });
    // The Chat tab will handle sending this
  }

  return (
    <div className="flex flex-col h-full bg-veldt-bg overflow-y-auto">
      <div className="px-4 pt-6 pb-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Mail size={20} className="text-veldt-olive" />
            <h2 className="text-veldt-text font-semibold">Inbox</h2>
            {unreadCount > 0 && (
              <span className="bg-veldt-gold text-veldt-bg text-xs font-bold px-2 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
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

        {/* Loading skeleton */}
        {loading && emails.length === 0 && (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-veldt-surface border border-veldt-border rounded-xl px-4 py-3">
                <div className="h-3 bg-veldt-elevated rounded animate-pulse mb-2 w-1/3" />
                <div className="h-4 bg-veldt-elevated rounded animate-pulse mb-1 w-4/5" />
                <div className="h-3 bg-veldt-elevated rounded animate-pulse w-3/5" />
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && emails.length === 0 && !error && (
          <div className="flex flex-col items-center py-12 text-center">
            <Inbox size={40} className="text-veldt-border mb-3" />
            <p className="text-veldt-text-dim text-sm">No unread emails</p>
            <p className="text-veldt-text-dim text-xs mt-1">You're all caught up!</p>
          </div>
        )}

        {/* Email list */}
        {emails.map(email => (
          <div key={email.id} className="mb-2">
            <button
              onClick={() => setExpandedId(expandedId === email.id ? null : email.id)}
              className={`w-full text-left bg-veldt-surface border rounded-xl px-4 py-3 transition-all active:scale-[0.99] ${
                expandedId === email.id
                  ? 'border-veldt-gold/40 rounded-b-none'
                  : 'border-veldt-border'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-medium ${email.isUnread ? 'text-veldt-gold' : 'text-veldt-text-dim'}`}>
                  {email.from}
                </span>
                <div className="flex items-center gap-1.5">
                  {email.isImportant && (
                    <span className="text-veldt-gold text-xs">★</span>
                  )}
                  {email.isUnread && (
                    <span className="w-2 h-2 rounded-full bg-veldt-gold" />
                  )}
                  <ChevronRight
                    size={14}
                    className={`text-veldt-text-dim transition-transform ${expandedId === email.id ? 'rotate-90' : ''}`}
                  />
                </div>
              </div>
              <p className={`text-sm font-medium truncate ${email.isUnread ? 'text-veldt-text' : 'text-veldt-text-dim'}`}>
                {email.subject}
              </p>
              <p className="text-veldt-text-dim text-xs mt-0.5 truncate">{email.snippet}</p>
            </button>

            {expandedId === email.id && (
              <div className="bg-veldt-elevated border border-veldt-gold/20 border-t-0 rounded-b-xl px-4 py-3">
                <p className="text-veldt-text-dim text-xs mb-3">{email.snippet}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => openDraftReply(email)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-veldt-gold/10 border border-veldt-gold/30 rounded-lg text-veldt-gold text-xs font-medium hover:bg-veldt-gold/20 transition-colors active:scale-95"
                  >
                    <Reply size={12} />
                    Draft Reply
                  </button>
                  <span className="text-veldt-text-dim text-xs self-center ml-auto">
                    {formatDistanceToNow(email.date, { addSuffix: true })}
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}

        {lastFetched && (
          <p className="text-veldt-text-dim text-xs text-center mt-4">
            Updated {formatDistanceToNow(lastFetched, { addSuffix: true })}
          </p>
        )}
      </div>
    </div>
  );
}
