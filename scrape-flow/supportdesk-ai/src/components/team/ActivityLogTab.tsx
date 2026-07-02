'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { motion } from 'framer-motion';
import { Clock, UserPlus, UserMinus, Shield, RefreshCw, MessageSquare, LogIn, type LucideIcon } from 'lucide-react';

const ACTION_ICONS: Record<string, LucideIcon> = {
  member_invited: UserPlus,
  member_joined: LogIn,
  member_removed: UserMinus,
  role_changed: Shield,
  invitation_sent: UserPlus,
  invitation_revoked: UserMinus,
  conversation_assigned: MessageSquare,
  conversation_resolved: MessageSquare,
  status_changed: RefreshCw,
};

const ACTION_LABELS: Record<string, string> = {
  member_invited: 'Member invited',
  member_joined: 'Member joined',
  member_removed: 'Member removed',
  role_changed: 'Role changed',
  invitation_sent: 'Invitation sent',
  invitation_revoked: 'Invitation revoked',
  conversation_assigned: 'Conversation assigned',
  conversation_resolved: 'Conversation resolved',
  status_changed: 'Status changed',
};

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatTimeFull(dateStr: string) {
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface ActivityItem {
  _id: string;
  actor: { userId: string; name: string; avatar?: string };
  action: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

interface ActivityLogTabProps {
  workspaceId: string;
}

export function ActivityLogTab({ workspaceId }: ActivityLogTabProps) {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get<{ activities: ActivityItem[] }>(
          `/workspaces/${workspaceId}/team/activity`
        );
        if (res.success && res.data) {
          setActivities(res.data.activities);
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [workspaceId]);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="flex items-center gap-3 p-3 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-muted" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 w-48 bg-muted rounded" />
              <div className="h-3 w-24 bg-muted rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <Clock size={36} className="mb-3 opacity-40" />
        <p className="text-[14px] font-medium">No activity yet</p>
        <p className="text-[12px]">Team actions will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-1 max-w-2xl">
      {activities.map((act, idx) => {
        const Icon = ACTION_ICONS[act.action] || RefreshCw;
        const initials = act.actor.name
          ? act.actor.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
          : '??';

        return (
          <motion.div
            key={act._id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.03, duration: 0.15 }}
            className="flex items-start gap-3 px-4 py-3 rounded-xl hover:bg-muted/30 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950/40 flex items-center
                            justify-center text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 flex-shrink-0">
              {act.actor.avatar
                ? <img src={act.actor.avatar} className="w-8 h-8 rounded-full object-cover" alt="" />
                : initials
              }
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 text-[13px]">
                <span className="font-medium text-foreground truncate">{act.actor.name}</span>
                <Icon size={12} className="text-muted-foreground flex-shrink-0" />
                <span className="text-muted-foreground">{ACTION_LABELS[act.action] || act.action}</span>
              </div>
              <p className="text-[11px] text-muted-foreground/70 mt-0.5">
                {formatTimeFull(act.createdAt)}
              </p>
            </div>
            <span className="text-[11px] text-muted-foreground flex-shrink-0">
              {formatTime(act.createdAt)}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
