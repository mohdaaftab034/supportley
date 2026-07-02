'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

const EMAIL_TOGGLES = [
  { key: 'emailNewConversation',   label: 'New conversation assigned to me' },
  { key: 'emailConversationReply', label: 'Customer replies to a conversation' },
  { key: 'emailLowCSAT',           label: 'CSAT score below 3' },
  { key: 'emailAllConversations',  label: 'Every conversation in workspace' },
  { key: 'emailWeeklyReport',      label: 'Weekly analytics report' },
  { key: 'emailBillingAlerts',     label: 'Billing alerts (80%, 95%, 100% usage)' },
  { key: 'emailTeamUpdates',       label: 'New team member joined' },
];

const DIGEST_OPTIONS = [
  { value: 'realtime', label: 'Real-time' },
  { value: '15min',    label: 'Every 15 min' },
  { value: 'hourly',   label: 'Hourly' },
  { value: 'daily',    label: 'Daily digest' },
];

export default function NotificationsPage() {
  const [prefs, setPrefs] = useState<any>({
    emailNewConversation: false,
    emailConversationReply: false,
    emailLowCSAT: false,
    emailAllConversations: false,
    emailWeeklyReport: false,
    emailBillingAlerts: false,
    emailTeamUpdates: false,
    browserPushEnabled: false,
    digestFrequency: 'realtime',
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<any>('/settings/notifications');
      if (res.success && res.data) {
        setPrefs(res.data);
      }
    } catch {
      // Silently handle errors
    }
    setLoading(false);
  };

  const toggle = (key: string) => {
    setPrefs((p: any) => ({ ...p, [key]: !p[key] }));
  };

  const setDigest = (value: string) => {
    setPrefs((p: any) => ({ ...p, digestFrequency: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put('/settings/notifications', prefs);
      if (res.success) {
        toast.success('Preferences saved');
      } else {
        toast.error(res.error || 'Failed to save');
      }
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleTestPush = async () => {
    if (!('Notification' in window)) {
      toast.error('Browser notifications not supported');
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      await api.post('/settings/notifications/test-push');
      new Notification('SupportLey', { body: 'Test notification sent!' });
    } else {
      toast.error('Notification permission denied');
    }
  };

  if (loading) return <NotifSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[16px] font-semibold text-foreground">Notification Settings</h2>
        <p className="text-[13px] text-muted-foreground mt-0.5">
          Choose what you want to be notified about.
        </p>
      </div>

      {/* Email notifications */}
      <div>
        <h3 className="text-[13px] font-semibold text-foreground mb-3">Email Notifications</h3>
        <div className="space-y-1">
          {EMAIL_TOGGLES.map(item => (
            <ToggleRow
              key={item.key}
              label={item.label}
              checked={prefs[item.key]}
              onChange={() => toggle(item.key)}
            />
          ))}
        </div>
      </div>

      {/* Digest frequency */}
      <div>
        <h3 className="text-[13px] font-semibold text-foreground mb-3">Notification Digest</h3>
        <div className="grid grid-cols-4 gap-2 max-w-lg">
          {DIGEST_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setDigest(opt.value)}
              className={`px-3 py-2 rounded-lg border text-[12px] font-medium transition-all
                ${prefs.digestFrequency === opt.value
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-600'
                  : 'border-border text-muted-foreground hover:border-border-secondary'
                }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Browser push */}
      <div>
        <h3 className="text-[13px] font-semibold text-foreground mb-3">Browser Notifications</h3>
        <ToggleRow
          label="Enable browser push notifications"
          checked={prefs.browserPushEnabled}
          onChange={() => toggle('browserPushEnabled')}
        />
        {prefs.browserPushEnabled && (
          <button
            onClick={handleTestPush}
            className="mt-2 text-[12px] text-indigo-500 hover:text-indigo-400"
          >
            Send test notification
          </button>
        )}
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-[13px] font-medium
                   hover:bg-indigo-500 disabled:opacity-50 transition-colors"
      >
        {saving ? 'Saving...' : 'Save Preferences'}
      </button>
    </div>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex items-center justify-between py-2.5 cursor-pointer group">
      <span className="text-[13px] text-foreground group-hover:text-foreground/80">{label}</span>
      <button
        onClick={onChange}
        type="button"
        className={`relative w-9 h-5 rounded-full transition-colors flex-shrink-0
          ${checked ? 'bg-indigo-500' : 'bg-muted'}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white
                          transition-transform shadow-sm
                          ${checked ? 'translate-x-4' : 'translate-x-0'}`} />
      </button>
    </label>
  );
}

function NotifSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-4 w-44 bg-muted rounded" />
      <div className="h-3 w-60 bg-muted rounded" />
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="flex items-center justify-between py-2.5">
          <div className="h-3 w-64 bg-muted rounded" />
          <div className="w-9 h-5 bg-muted rounded-full" />
        </div>
      ))}
    </div>
  );
}
