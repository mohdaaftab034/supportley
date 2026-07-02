'use client';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface InviteResult {
  email: string;
  status: string;
  invitationId?: string;
}

export function useTeamActions(workspaceId: string, onRefetch: () => void) {
  const sendInvite = async (
    emails: string[],
    role: string,
    personalMessage?: string,
  ) => {
    const res = await api.post<{ results: InviteResult[] }>(
      `/workspaces/${workspaceId}/team/invitations`,
      { emails, role, personalMessage }
    );
    if (res.success && res.data) {
      const { results } = res.data;
      const sentCount = results.filter((r: InviteResult) => r.status === 'sent').length;
      if (sentCount > 0) toast.success(`${sentCount} invitation(s) sent!`);
      onRefetch();
      return results;
    }
    toast.error(res.error || 'Failed to send invitation');
    return [];
  };

  const updateRole = async (memberId: string, role: string) => {
    await api.put(
      `/workspaces/${workspaceId}/team/${memberId}/role`,
      { role }
    );
    toast.success(`Role updated to ${role}`);
    onRefetch();
  };

  const removeMember = async (memberId: string, memberName: string) => {
    await api.delete(
      `/workspaces/${workspaceId}/team/${memberId}`
    );
    toast.success(`${memberName} removed from team`);
    onRefetch();
  };

  const resendInvite = async (inviteId: string) => {
    await api.post(
      `/workspaces/${workspaceId}/team/invitations/${inviteId}/resend`
    );
    toast.success('Invitation resent!');
  };

  const revokeInvite = async (inviteId: string) => {
    await api.delete(
      `/workspaces/${workspaceId}/team/invitations/${inviteId}`
    );
    toast.success('Invitation revoked');
    onRefetch();
  };

  const updateMyStatus = async (status: 'online' | 'away' | 'offline') => {
    await api.put(
      `/workspaces/${workspaceId}/team/me/status`,
      { status }
    );
    onRefetch();
  };

  return {
    sendInvite,
    updateRole,
    removeMember,
    resendInvite,
    revokeInvite,
    updateMyStatus,
  };
}
