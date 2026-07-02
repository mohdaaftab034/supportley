'use client';
import { useState } from 'react';
import { UserPlus, Users, Activity, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useWorkspaces } from '@/context/WorkspaceContext';
import { useTeam } from '@/hooks/useTeam';
import { useTeamActions } from '@/hooks/useTeamActions';
import { MembersTab } from '@/components/team/MembersTab';
import { InviteModal } from '@/components/team/InviteModal';
import { PermissionsTab } from '@/components/team/PermissionsTab';
import { ActivityLogTab } from '@/components/team/ActivityLogTab';
import { TeamPageSkeleton } from '@/components/team/TeamPageSkeleton';
import type { InvitationData } from '@/hooks/useTeam';

type Tab = 'members' | 'invitations' | 'activity' | 'permissions';

export default function TeamPage() {
  const { currentWorkspaceId } = useWorkspaces();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('members');
  const [showInviteModal, setShowInviteModal] = useState(false);

  const { members, invitations, loading, refetch } = useTeam(currentWorkspaceId || '');
  const actions = useTeamActions(currentWorkspaceId || '', refetch);

  const currentMember = members.find(m => m.userId._id === user?._id);
  const isAdmin = ['owner', 'admin'].includes(currentMember?.role ?? '');

  const TABS = [
    { id: 'members' as Tab,     label: `Members (${members.length})`, icon: Users    },
    { id: 'invitations' as Tab, label: `Pending (${invitations.length})`, icon: UserPlus, adminOnly: true },
    { id: 'activity' as Tab,    label: 'Activity Log',  icon: Activity, adminOnly: true },
    { id: 'permissions' as Tab, label: 'Permissions',   icon: Shield   },
  ];

  if (loading || !currentWorkspaceId) return <TeamPageSkeleton />;

  return (
    <div className="team-page h-full flex flex-col overflow-hidden">

      <div className="flex-shrink-0 px-6 py-5 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[18px] font-semibold text-foreground">Team</h1>
            <p className="text-[13px] text-muted-foreground mt-0.5">
              {members.length} member{members.length !== 1 ? 's' : ''} &middot;{' '}
              {members.filter(m => m.status === 'online').length} online now
            </p>
          </div>
          <button
            onClick={() => setShowInviteModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white
                       text-[13px] font-medium hover:bg-indigo-500 transition-colors"
          >
            <UserPlus size={15} />
            Add Team Member
          </button>
        </div>

        <div className="flex gap-0 mt-4 -mb-5 overflow-x-auto scrollbar-hide">
          {TABS.filter(t => !t.adminOnly || isAdmin).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-[13px] border-b-2
                          whitespace-nowrap transition-all duration-150
                          ${activeTab === tab.id
                            ? 'border-indigo-500 text-indigo-500 font-medium'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                          }`}
            >
              <tab.icon size={14} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="p-6"
        >
          {activeTab === 'members' && (
            <MembersTab
              members={members}
              currentUser={user ? { _id: user._id, role: currentMember?.role } : null}
              isAdmin={isAdmin}
              actions={actions}
            />
          )}
          {activeTab === 'invitations' && (
            <InvitationsTab
              invitations={invitations}
              actions={actions}
            />
          )}
          {activeTab === 'activity' && (
            <ActivityLogTab workspaceId={currentWorkspaceId} />
          )}
          {activeTab === 'permissions' && (
            <PermissionsTab />
          )}
        </motion.div>
      </div>

      {showInviteModal && (
        <InviteModal
          onClose={() => setShowInviteModal(false)}
          onInvite={actions.sendInvite}
        />
      )}
    </div>
  );
}

function InvitationsTab({
  invitations,
  actions,
}: {
  invitations: InvitationData[];
  actions: { resendInvite: (id: string) => Promise<void>; revokeInvite: (id: string) => Promise<void> };
}) {
  if (invitations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <UserPlus size={36} className="mb-3 opacity-40" />
        <p className="text-[14px] font-medium">No pending invitations</p>
        <p className="text-[12px]">Invite team members to collaborate</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {invitations.map(invite => (
        <div
          key={invite._id}
          className="flex items-center gap-4 px-4 py-3.5 bg-background border border-border/50 rounded-xl"
        >
          <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-950/40 flex items-center
                          justify-center text-[13px] font-semibold text-indigo-600 dark:text-indigo-400 flex-shrink-0">
            {invite.email[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-medium text-foreground truncate">{invite.email}</p>
            <p className="text-[12px] text-muted-foreground">
              {invite.role} &middot; invited by {invite.invitedBy?.name || 'unknown'}
            </p>
          </div>
          <span className="text-[11px] text-amber-600 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400 px-2.5 py-1 rounded-full font-medium">
            Pending
          </span>
          <div className="flex gap-1.5">
            <button
              onClick={() => actions.resendInvite(invite._id)}
              className="px-3 py-1.5 rounded-lg border border-border text-[12px] text-muted-foreground
                         hover:bg-muted transition-colors"
            >
              Resend
            </button>
            <button
              onClick={() => actions.revokeInvite(invite._id)}
              className="px-3 py-1.5 rounded-lg border border-border text-[12px] text-red-500
                         hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              Revoke
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
