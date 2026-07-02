'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { MoreVertical, Mail, Trash2, BarChart2, Users } from 'lucide-react';
import { RoleSelector } from './RoleSelector';
import { ConfirmDialog } from './ConfirmDialog';
import { TeamMemberData } from '@/hooks/useTeam';

const STATUS_DOT: Record<string, string> = {
  online:  'bg-green-500',
  away:    'bg-amber-400',
  offline: 'bg-gray-300',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function formatRelativeTime(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffDays < 1) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}

function MemberStatsExpanded({ member }: { member: TeamMemberData }) {
  const stats = member.stats || {};
  const ms = stats.avgResponseTimeMs || 0;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div>
        <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Resolved</p>
        <p className="text-[16px] font-semibold text-foreground mt-1">{stats.conversationsResolved ?? 0}</p>
      </div>
      <div>
        <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Assigned</p>
        <p className="text-[16px] font-semibold text-foreground mt-1">{stats.conversationsAssigned ?? 0}</p>
      </div>
      <div>
        <p className="text-[11px] text-muted-foreground uppercase tracking-wide">Avg Response</p>
        <p className="text-[16px] font-semibold text-foreground mt-1">
          {ms > 0 ? `${Math.round(ms / 1000)}s` : '--'}
        </p>
      </div>
      <div>
        <p className="text-[11px] text-muted-foreground uppercase tracking-wide">CSAT</p>
        <p className="text-[16px] font-semibold text-foreground mt-1">
          {stats.avgCsatScore > 0 ? stats.avgCsatScore.toFixed(1) : '--'}
        </p>
      </div>
    </div>
  );
}

function MemberRow({
  member,
  isCurrentUser,
  isAdmin,
  canEdit,
  expanded,
  onToggleExpand,
  onRoleChange,
  onRemove,
}: {
  member: TeamMemberData;
  isCurrentUser: boolean;
  isAdmin: boolean;
  canEdit: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onRoleChange: (role: string) => void;
  onRemove: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const user = member.userId;
  const initials = getInitials(user.name);

  return (
    <div className="bg-background border border-border/50 rounded-xl overflow-hidden
                    hover:border-border transition-colors">

      <div className="flex items-center gap-4 px-4 py-3.5">
        <div className="relative flex-shrink-0">
          <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-950/40 flex items-center
                          justify-center text-[13px] font-semibold text-indigo-600 dark:text-indigo-400">
            {user.avatar
              ? <img src={user.avatar} className="w-10 h-10 rounded-full object-cover" alt="" />
              : initials
            }
          </div>
          <span
            className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2
                        border-background ${STATUS_DOT[member.status] || 'bg-gray-300'}`}
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-[14px] font-medium text-foreground truncate">
              {user.name}
              {isCurrentUser && (
                <span className="ml-1.5 text-[11px] text-muted-foreground font-normal">(you)</span>
              )}
            </p>
          </div>
          <p className="text-[12px] text-muted-foreground truncate">{user.email}</p>
        </div>

        <div className="hidden md:flex items-center gap-3 text-[12px] text-muted-foreground">
          <span title="Open conversations">
            {(member.stats?.conversationsAssigned ?? 0)} assigned
          </span>
          <span title="Resolved">
            {(member.stats?.conversationsResolved ?? 0)} resolved
          </span>
          {(member.stats?.avgCsatScore ?? 0) > 0 && (
            <span title="Avg CSAT">
              {member.stats!.avgCsatScore!.toFixed(1)} csat
            </span>
          )}
        </div>

        <div className="flex-shrink-0">
          {canEdit && isAdmin ? (
            <RoleSelector
              currentRole={member.role}
              onChange={onRoleChange}
              disabled={!canEdit}
            />
          ) : (
            <span className={`px-2.5 py-1 rounded-full text-[11px] font-medium
                              border capitalize inline-flex items-center gap-1
                              ${member.role === 'owner'
                                ? 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800'
                                : member.role === 'admin'
                                ? 'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800'
                                : member.role === 'manager'
                                ? 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-400 dark:border-purple-800'
                                : member.role === 'agent'
                                ? 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800'
                                : 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-900 dark:text-gray-400 dark:border-gray-700'
                              }`}>
              {member.role === 'owner' ? 'Owner' : member.role}
            </span>
          )}
        </div>

        <span className="hidden lg:block text-[11px] text-muted-foreground flex-shrink-0">
          {formatRelativeTime(member.joinedAt)}
        </span>

        {canEdit && !isCurrentUser && (
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <MoreVertical size={15} />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 top-full mt-1 z-50 w-44
                                bg-background border border-border rounded-lg shadow-lg
                                overflow-hidden py-1">
                  <button
                    onClick={() => {
                      onToggleExpand();
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-[13px]
                               hover:bg-muted transition-colors"
                  >
                    <BarChart2 size={14} /> View stats
                  </button>
                  <button
                    onClick={() => {
                      window.open(`mailto:${user.email}`);
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-[13px]
                               hover:bg-muted transition-colors"
                  >
                    <Mail size={14} /> Send email
                  </button>
                  <div className="border-t border-border/50 my-1" />
                  <button
                    onClick={() => { onRemove(); setMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-[13px]
                               text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {expanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="border-t border-border/30 bg-muted/20 px-4 py-4"
        >
          <MemberStatsExpanded member={member} />
        </motion.div>
      )}
    </div>
  );
}

interface MembersTabProps {
  members: TeamMemberData[];
  currentUser: { _id?: string; role?: string } | null;
  isAdmin: boolean;
  actions: {
    updateRole: (memberId: string, role: string) => Promise<void>;
    removeMember: (memberId: string, memberName: string) => Promise<void>;
  };
}

export function MembersTab({ members, currentUser, isAdmin, actions }: MembersTabProps) {
  const [expandedMember, setExpandedMember] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      {members.map(member => (
        <MemberRow
          key={member._id}
          member={member}
          isCurrentUser={member.userId._id === currentUser?._id}
          isAdmin={isAdmin}
          canEdit={isAdmin && member.role !== 'owner'}
          expanded={expandedMember === member._id}
          onToggleExpand={() =>
            setExpandedMember(p => p === member._id ? null : member._id)
          }
          onRoleChange={(role) => actions.updateRole(member._id, role)}
          onRemove={() => setConfirmRemove(member._id)}
        />
      ))}

      {confirmRemove && (
        <ConfirmDialog
          title="Remove team member?"
          description="This member will lose access to the workspace. Their assigned conversations will be unassigned."
          confirmLabel="Remove"
          onConfirm={async () => {
            const m = members.find(m => m._id === confirmRemove);
            await actions.removeMember(confirmRemove, m?.userId?.name ?? 'Member');
            setConfirmRemove(null);
          }}
          onCancel={() => setConfirmRemove(null)}
          danger
        />
      )}

      {members.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Users size={36} className="mb-3 opacity-40" />
          <p className="text-[14px] font-medium">No members yet</p>
          <p className="text-[12px]">Invite your first team member</p>
        </div>
      )}
    </div>
  );
}
