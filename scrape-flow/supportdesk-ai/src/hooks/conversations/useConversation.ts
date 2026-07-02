"use client";

import { useConversationsContext } from "@/providers/ConversationsProvider";
import { api } from "@/lib/api";
import { useEffect, useState } from "react";
import { Message } from "@/types/conversations";

function mapAPIMessage(data: any): Message {
  return {
    id: data._id || data.id || `msg_${Date.now()}`,
    content: data.content || '',
    type: data.type || 'text',
    sender: data.sender === 'user' && data.source === 'widget' ? 'user'
      : data.sender === 'agent' ? 'agent'
      : data.sender === 'bot' ? 'bot'
      : data.type === 'system' ? 'system'
      : data.sender || 'user',
    senderName: data.senderName || (data.sender === 'user' ? 'Customer' : 'Agent'),
    isPrivateNote: data.isPrivateNote || false,
    createdAt: new Date(data.createdAt),
    status: data.status || 'sent',
  };
}

export function useConversation(id: string) {
  const { conversations, messagesMap, setMessagesForConversation, typingStatus } = useConversationsContext();
  const [loading, setLoading] = useState(false);

  const conversation = conversations.find(c => c.id === id);
  const messages = messagesMap[id] || [];
  const isTyping = typingStatus[id] || false;

  useEffect(() => {
    if (!id) return;
    if (messagesMap[id]) return; // Already loaded

    const fetchMessages = async () => {
      setLoading(true);
      try {
        const workspaceId = typeof window !== 'undefined' ? localStorage.getItem('currentWorkspaceId') : null;
        const res = await api.get<any>(`/workspaces/${workspaceId}/conversations/${id}/messages`);
        if (res.success && res.data) {
          const msgs = (res.data.messages || res.data || []).map(mapAPIMessage);
          setMessagesForConversation(id, msgs);
        }
      } catch {
        // Silently fail
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [id, messagesMap, setMessagesForConversation]);

  return {
    conversation,
    messages,
    isLoading: loading || (!conversation && id != null),
    isTyping,
  };
}
