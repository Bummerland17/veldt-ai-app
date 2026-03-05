import React, { useState, useEffect } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

import Chat from './components/Chat';
import Briefing from './components/Briefing';
import GmailCard from './components/GmailCard';
import CalendarCard from './components/CalendarCard';
import StripeWidget from './components/StripeWidget';
import Memory from './components/Memory';
import TabBar, { type TabId } from './components/TabBar';
import Header from './components/Header';
import Settings from './components/Settings';

import { useAuthStore, useGmailStore } from './store';
import { getAuthState } from './services/auth';
import { requestPermissions } from './services/notifications';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('chat');
  const [showSettings, setShowSettings] = useState(false);
  const { setAuth } = useAuthStore();
  const { unreadCount } = useGmailStore();

  useEffect(() => {
    initApp();
  }, []);

  async function initApp() {
    // Set dark status bar on Android
    if (Capacitor.isNativePlatform()) {
      try {
        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setBackgroundColor({ color: '#0f1a0e' });
      } catch {
        // ignore — StatusBar not available in web
      }
    }

    // Request notification permissions
    await requestPermissions();

    // Restore auth state
    const auth = await getAuthState();
    setAuth(auth);

    // Handle Android back button
    if (Capacitor.isNativePlatform()) {
      CapApp.addListener('backButton', ({ canGoBack }) => {
        if (showSettings) {
          setShowSettings(false);
        } else if (activeTab !== 'chat') {
          setActiveTab('chat');
        } else if (!canGoBack) {
          CapApp.exitApp();
        }
      });
    }
  }

  return (
    <div className="flex flex-col h-screen bg-veldt-bg text-veldt-text overflow-hidden">
      {/* Settings overlay */}
      {showSettings && (
        <Settings onClose={() => setShowSettings(false)} />
      )}

      {/* Main layout */}
      <Header
        activeTab={activeTab}
        onSettingsPress={() => setShowSettings(true)}
      />

      {/* Tab content — all mounted, visibility toggled to preserve state */}
      <main className="flex-1 overflow-hidden relative">
        <div className={`absolute inset-0 ${activeTab === 'chat' ? 'block' : 'hidden'}`}>
          <Chat />
        </div>
        <div className={`absolute inset-0 ${activeTab === 'briefing' ? 'block' : 'hidden'}`}>
          <Briefing />
        </div>
        <div className={`absolute inset-0 ${activeTab === 'gmail' ? 'block' : 'hidden'}`}>
          <GmailCard />
        </div>
        <div className={`absolute inset-0 ${activeTab === 'calendar' ? 'block' : 'hidden'}`}>
          <CalendarCard />
        </div>
        <div className={`absolute inset-0 ${activeTab === 'stripe' ? 'block' : 'hidden'}`}>
          <StripeWidget />
        </div>
        <div className={`absolute inset-0 ${activeTab === 'memory' ? 'block' : 'hidden'}`}>
          <Memory />
        </div>
      </main>

      <TabBar
        active={activeTab}
        onChange={setActiveTab}
        unreadCount={unreadCount}
      />
    </div>
  );
}
