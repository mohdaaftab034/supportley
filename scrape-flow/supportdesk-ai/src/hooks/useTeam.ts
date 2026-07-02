'use client';
import { useState, useEffect, useRef } from 'react';
import { api } from '@/lib/api';
import { useSocket } from '@/hooks/conversations/useSocket';
import { toast } from 'sonner';

export interface TeamMemberUser {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export interface TeamMemberStats {
  conversationsResolved: number;
  conversationsAssigned: number;
  avgResponseTimeMs: number;
  avgCsatScore: number;
  messagesThisMonth: number;
}

export interface TeamMemberData {
  _id: string;
  workspaceId: string;
  userId: TeamMemberUser;
  role: 'owner' | 'admin' | 'manager' | 'agent' | 'viewer';
  status: 'online' | 'away' | 'offline';
  lastSeenAt?: string;
  stats: TeamMemberStats;
  invitedBy?: { _id: string; name: string };
  joinedAt: string;
  isActive: boolean;
}

export interface InvitationData {
  _id: string;
  email: string;
  role: string;
  status: string;
  invitedBy: { _id: string; name: string; avatar?: string };
  createdAt: string;
  expiresAt: string;
}

async function fetchTeamData(workspaceId: string) {
  if (!workspaceId) return null;
  const [membersRes, invitesRes] = await Promise.all([
    api.get<{ members: TeamMemberData[]; pendingCount: number }>(`/workspaces/${workspaceId}/team`),
    api.get<{ invitations: InvitationData[] }>(`/workspaces/${workspaceId}/team/invitations`),
  ]);
  return {
    members: membersRes.success && membersRes.data ? membersRes.data.members : [],
    invitations: invitesRes.success && invitesRes.data ? invitesRes.data.invitations : [],
  };
}

export function useTeam(workspaceId: string) {
  const [members, setMembers] = useState<TeamMemberData[]>([]);
  const [invitations, setInvitations] = useState<InvitationData[]>([]);
  const [loading, setLoading] = useState(true);
  const socket = useSocket(workspaceId);
  const fetchRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const id = ++fetchRef.current;

    setLoading(true);

    if (!workspaceId) {
      setLoading(false);
      return;
    }

    fetchTeamData(workspaceId)
      .then(result => {
        if (cancelled || id !== fetchRef.current || !result) return;
        setMembers(result.members);
        setInvitations(result.invitations);
      })
      .catch(() => {
        // Silently handle fetch errors
      })
      .finally(() => {
        if (!cancelled && id === fetchRef.current) {
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [workspaceId]);

  useEffect(() => {
    if (!socket) return;

    const handleMemberJoined = () => {
      toast.success('A new member joined the team!');
      fetchTeamData(workspaceId).then(result => {
        if (result) {
          setMembers(result.members);
          setInvitations(result.invitations);
        }
      });
    };

    const handleMemberRemoved = (data: { memberId: string }) => {
      setMembers(prev => prev.filter(m => m._id !== data.memberId));
    };

    const handleMemberUpdated = (data: { memberId: string; changes: Partial<TeamMemberData> }) => {
      setMembers(prev =>
        prev.map(m => (m._id === data.memberId ? { ...m, ...data.changes } : m))
      );
    };

    const handlePresenceUpdate = (data: { userId: string; status: TeamMemberData['status'] }) => {
      setMembers(prev =>
        prev.map(m =>
          m.userId._id === data.userId
            ? { ...m, status: data.status, lastSeenAt: new Date().toISOString() }
            : m
        )
      );
    };

    socket.on('team:member_joined', handleMemberJoined);
    socket.on('team:member_removed', handleMemberRemoved);
    socket.on('team:member_updated', handleMemberUpdated);
    socket.on('team:presence_update', handlePresenceUpdate);

    return () => {
      socket.off('team:member_joined', handleMemberJoined);
      socket.off('team:member_removed', handleMemberRemoved);
      socket.off('team:member_updated', handleMemberUpdated);
      socket.off('team:presence_update', handlePresenceUpdate);
    };
  }, [socket, workspaceId]);

  const refetch = () => {
    fetchTeamData(workspaceId).then(result => {
      if (result) {
        setMembers(result.members);
        setInvitations(result.invitations);
      }
    });
  };

  return { members, invitations, loading, refetch };
}
