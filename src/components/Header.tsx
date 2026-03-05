import React from 'react';
import { Settings, Sparkles } from 'lucide-react';
import { useAuthStore } from '../store';
import type { TabId } from './TabBar';

const TAB_TITLES: Record<TabId, string> = {
  chat:     'Veldt AI',
  briefing: 'Daily Briefing',
  gmail:    'Inbox',
  calendar: 'Calendar',
  stripe:   'Revenue',
  memory:   'Memory',
};

interface Props {
  activeTab: TabId;
  onSettingsPress: () => void;
}

export default function Header({ activeTab, onSettingsPress }: Props) {
  const { userName, userAvatar } = useAuthStore();

  return (
    <header className="flex-shrink-0 bg-veldt-bg border-b border-veldt-border px-4 pt-safe-top">
      <div className="flex items-center justify-between h-14">
        {/* Logo / title */}
        <div className="flex items-center gap-2">
          {activeTab === 'chat' ? (
            <>
              <div className="w-7 h-7 rounded-lg bg-veldt-gold/20 border border-veldt-gold/40 flex items-center justify-center">
                <Sparkles size={14} className="text-veldt-gold" />
              </div>
              <span className="text-veldt-text font-bold text-lg tracking-tight">veldt</span>
            </>
          ) : (
            <h1 className="text-veldt-text font-semibold text-base">{TAB_TITLES[activeTab]}</h1>
          )}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {userAvatar ? (
            <img
              src={userAvatar}
              alt={userName || 'User'}
              className="w-8 h-8 rounded-full border border-veldt-border"
            />
          ) : userName ? (
            <div className="w-8 h-8 rounded-full bg-veldt-gold/20 border border-veldt-gold/30 flex items-center justify-center">
              <span className="text-veldt-gold text-xs font-bold">
                {userName.charAt(0).toUpperCase()}
              </span>
            </div>
          ) : null}
          <button
            onClick={onSettingsPress}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-veldt-text-dim hover:text-veldt-text transition-colors active:scale-95"
          >
            <Settings size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
