import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Sparkles, Mic, ChevronDown } from 'lucide-react';
import { useChatStore } from '../store';
import { sendMessage } from '../services/openai';
import type { Message } from '../types';

const EXAMPLE_PROMPTS = [
  'Summarize my emails',
  "What's on my calendar today?",
  "What's my MRR?",
  'Give me a morning briefing',
  'Draft a reply to my last email',
];

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  const time = new Date(message.timestamp).toLocaleTimeString('en-US', {
    hour: 'numeric', minute: '2-digit',
  });

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-veldt-gold flex items-center justify-center flex-shrink-0 mr-2 mt-1">
          <Sparkles size={14} className="text-veldt-bg" />
        </div>
      )}
      <div className={`max-w-[80%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? 'bg-veldt-gold text-veldt-bg font-medium rounded-br-sm'
              : 'bg-veldt-surface text-veldt-text border border-veldt-border rounded-bl-sm'
          }`}
        >
          {message.content || (
            <span className="flex gap-1 py-1">
              <span className="w-2 h-2 bg-veldt-gold rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-veldt-gold rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-veldt-gold rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </span>
          )}
        </div>
        <span className="text-xs text-veldt-text-dim mt-1 px-1">{time}</span>
      </div>
    </div>
  );
}

export default function Chat() {
  const [input, setInput] = useState('');
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    conversations, activeId, isStreaming,
    startConversation, addMessage, updateLastMessage,
    finalizeLastMessage, setStreaming,
  } = useChatStore();

  const conversation = conversations.find(c => c.id === activeId);
  const messages = conversation?.messages || [];

  // Auto-start a conversation on mount
  useEffect(() => {
    if (!activeId) startConversation();
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';
    }
  }, [input]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    setShowScrollBtn(!atBottom);
  }, []);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = useCallback(async (text?: string) => {
    const content = (text || input).trim();
    if (!content || isStreaming) return;

    setInput('');
    const convId = activeId || startConversation();

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: Date.now(),
      status: 'sent',
    };
    addMessage(convId, userMsg);

    const assistantMsg: Message = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      status: 'sending',
    };
    addMessage(convId, assistantMsg);
    setStreaming(true);

    try {
      const currentMessages = [...(conversation?.messages || []), userMsg];
      let fullText = '';

      await sendMessage(currentMessages, (chunk) => {
        fullText += chunk;
        updateLastMessage(convId, chunk);
      });

      finalizeLastMessage(convId, fullText);
    } catch (err) {
      finalizeLastMessage(convId, '⚠️ Something went wrong. Please try again.');
    } finally {
      setStreaming(false);
    }
  }, [input, isStreaming, activeId, conversation]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-veldt-bg">
      {/* Messages */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-4 scroll-smooth"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full pb-8">
            <div className="w-16 h-16 rounded-full bg-veldt-surface border border-veldt-border flex items-center justify-center mb-4 shadow-glow">
              <Sparkles size={28} className="text-veldt-gold" />
            </div>
            <h2 className="text-veldt-text font-semibold text-xl mb-1">Veldt AI</h2>
            <p className="text-veldt-text-dim text-sm mb-8 text-center max-w-xs">
              Your personal assistant. Ask me anything about your inbox, calendar, or business.
            </p>
            <div className="flex flex-col gap-2 w-full max-w-xs">
              {EXAMPLE_PROMPTS.map(prompt => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  className="text-left px-4 py-2.5 rounded-xl bg-veldt-surface border border-veldt-border text-veldt-text text-sm hover:border-veldt-gold hover:text-veldt-gold transition-colors active:scale-[0.98]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map(msg => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Scroll to bottom button */}
      {showScrollBtn && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-24 right-4 w-8 h-8 bg-veldt-surface border border-veldt-border rounded-full flex items-center justify-center shadow-card text-veldt-text-dim hover:text-veldt-gold transition-colors"
        >
          <ChevronDown size={16} />
        </button>
      )}

      {/* Input bar */}
      <div className="flex-shrink-0 px-4 pb-4 pt-2 bg-veldt-bg border-t border-veldt-border">
        <div className="flex items-end gap-2 bg-veldt-surface rounded-2xl border border-veldt-border px-3 py-2 shadow-card">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Veldt AI anything…"
            rows={1}
            disabled={isStreaming}
            className="flex-1 bg-transparent text-veldt-text placeholder-veldt-text-dim text-sm resize-none outline-none leading-relaxed py-1 max-h-28"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isStreaming}
            className="w-8 h-8 rounded-xl bg-veldt-gold flex items-center justify-center flex-shrink-0 mb-0.5 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all"
          >
            <Send size={14} className="text-veldt-bg" />
          </button>
        </div>
        <p className="text-veldt-text-dim text-xs text-center mt-2 opacity-50">
          Veldt AI can make mistakes. Verify important info.
        </p>
      </div>
    </div>
  );
}
