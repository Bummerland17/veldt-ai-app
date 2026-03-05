import React from 'react';
import { X, LogOut, Bell, Shield, ChevronRight, ExternalLink, Sparkles } from 'lucide-react';
import { useAuthStore } from '../store';
import { getOAuthUrl, logout } from '../services/auth';

interface Props {
  onClose: () => void;
}

export default function Settings({ onClose }: Props) {
  const { isAuthenticated, userName, userEmail, clearAuth } = useAuthStore();

  async function handleLogout() {
    await logout();
    clearAuth();
    onClose();
  }

  function handleLogin() {
    window.location.href = getOAuthUrl();
  }

  return (
    <div className="fixed inset-0 bg-veldt-bg z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-safe-top h-14 border-b border-veldt-border flex-shrink-0">
        <h2 className="text-veldt-text font-semibold">Settings</h2>
        <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-veldt-text-dim active:scale-95">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {/* Account */}
        <Section title="Account">
          {isAuthenticated ? (
            <>
              <RowItem
                label={userName || 'Google Account'}
                subtitle={userEmail || undefined}
                icon={
                  <div className="w-8 h-8 rounded-full bg-veldt-gold/20 flex items-center justify-center">
                    <span className="text-veldt-gold text-sm font-bold">
                      {(userName || 'U').charAt(0).toUpperCase()}
                    </span>
                  </div>
                }
              />
              <RowItem
                label="Sign Out"
                icon={<LogOut size={18} className="text-veldt-danger" />}
                labelClass="text-veldt-danger"
                onPress={handleLogout}
              />
            </>
          ) : (
            <RowItem
              label="Sign in with Google"
              subtitle="Connect Gmail & Calendar"
              icon={<ExternalLink size={18} className="text-veldt-gold" />}
              labelClass="text-veldt-gold"
              onPress={handleLogin}
            />
          )}
        </Section>

        {/* Notifications */}
        <Section title="Notifications">
          <RowItem
            label="Daily Briefing"
            subtitle="Morning summary at 8:00 AM"
            icon={<Bell size={18} className="text-veldt-olive" />}
            chevron
          />
        </Section>

        {/* About */}
        <Section title="About">
          <RowItem
            label="Veldt AI"
            subtitle="Version 0.1.0 (Android MVP)"
            icon={<Sparkles size={18} className="text-veldt-gold" />}
          />
          <RowItem
            label="Privacy Policy"
            icon={<Shield size={18} className="text-veldt-text-dim" />}
            chevron
          />
        </Section>

        {/* iOS note */}
        <div className="mt-4 bg-veldt-surface border border-veldt-border rounded-xl p-4">
          <p className="text-veldt-text-dim text-xs leading-relaxed">
            🍎 <strong className="text-veldt-text">iOS coming soon.</strong> When revenue hits $1,000 MRR,
            Veldt AI launches on the App Store. Track your progress in the Revenue tab.
          </p>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <p className="text-veldt-text-dim text-xs font-semibold uppercase tracking-wide px-1 mb-2">
        {title}
      </p>
      <div className="bg-veldt-surface border border-veldt-border rounded-xl overflow-hidden divide-y divide-veldt-border">
        {children}
      </div>
    </div>
  );
}

function RowItem({
  label, subtitle, icon, chevron, onPress, labelClass = 'text-veldt-text',
}: {
  label: string;
  subtitle?: string;
  icon?: React.ReactNode;
  chevron?: boolean;
  onPress?: () => void;
  labelClass?: string;
}) {
  const Tag = onPress ? 'button' : 'div';
  return (
    <Tag
      onClick={onPress}
      className={`w-full flex items-center gap-3 px-4 py-3.5 text-left ${onPress ? 'active:bg-veldt-elevated' : ''}`}
    >
      {icon && <div className="flex-shrink-0">{icon}</div>}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${labelClass}`}>{label}</p>
        {subtitle && <p className="text-veldt-text-dim text-xs mt-0.5 truncate">{subtitle}</p>}
      </div>
      {chevron && <ChevronRight size={16} className="text-veldt-text-dim flex-shrink-0" />}
    </Tag>
  );
}
