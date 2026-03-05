import React from 'react';
import { MessageCircle, Sun, Mail, Calendar, Brain, Activity } from 'lucide-react';

export type TabId = 'chat' | 'briefing' | 'gmail' | 'calendar' | 'stripe' | 'memory';

interface Tab {
  id: TabId;
  label: string;
  icon: React.ReactNode;
}

const TABS: Tab[] = [
  { id: 'chat',     label: 'Chat',     icon: <MessageCircle size={20} /> },
  { id: 'briefing', label: 'Briefing', icon: <Sun size={20} /> },
  { id: 'gmail',    label: 'Email',    icon: <Mail size={20} /> },
  { id: 'calendar', label: 'Calendar', icon: <Calendar size={20} /> },
  { id: 'stripe',   label: 'Revenue',  icon: <Activity size={20} /> },
  { id: 'memory',   label: 'Memory',   icon: <Brain size={20} /> },
];

interface Props {
  active: TabId;
  onChange: (tab: TabId) => void;
  unreadCount?: number;
}

export default function TabBar({ active, onChange, unreadCount = 0 }: Props) {
  return (
    <nav className="flex-shrink-0 bg-veldt-surface border-t border-veldt-border px-2 pb-safe">
      <div className="flex">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 relative transition-colors active:scale-95 ${
              active === tab.id ? 'text-veldt-gold' : 'text-veldt-text-dim'
            }`}
          >
            <span className="relative">
              {tab.icon}
              {tab.id === 'gmail' && unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-veldt-gold text-veldt-bg text-[9px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </span>
            <span className="text-[10px] font-medium">{tab.label}</span>
            {active === tab.id && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-veldt-gold rounded-full" />
            )}
          </button>
        ))}
      </div>
    </nav>
  );
}
