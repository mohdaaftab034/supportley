"use client";

import { useState } from "react";
import { useConversationsContext } from "@/providers/ConversationsProvider";
import { useWorkspaces } from "@/context/WorkspaceContext";
import { api } from "@/lib/api";
import { toast } from "sonner";

export function useConversationActions(conversationId: string) {
  const { currentWorkspace } = useWorkspaces();
  const workspaceId = currentWorkspace?.id;
  
  const { sendMessage: contextSendMessage, updateConversationStatus } = useConversationsContext();
  const [isAiSuggesting, setIsAiSuggesting] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{ suggestion: string, basedOn?: string[], kbChunksUsed?: number, message?: string } | null>(null);

  const sendMessage = ({ content, isPrivateNote }: { content: string, isPrivateNote: boolean }) => {
    contextSendMessage(conversationId, content, isPrivateNote);
    if (!isPrivateNote) {
      toast.success("Reply sent successfully");
    } else {
      toast.success("Private note added");
    }
  };

  const generateAiSuggestion = async () => {
    setIsAiSuggesting(true);
    setAiSuggestion(null);

    try {
      if (!workspaceId) throw new Error("No workspace");
      // Get the last user message from the conversation
      const res = await api.get<any>(`/workspaces/${workspaceId}/conversations/${conversationId}/messages?limit=5`);
      let lastUserMsg = '';
      if (res.success && res.data) {
        const msgs = res.data.messages || res.data || [];
        const userMsg = [...msgs].reverse().find((m: any) => m.sender === 'user' || m.sender === 'customer');
        lastUserMsg = userMsg?.content || '';
      }

      const suggestRes = await api.post<any>(`/workspaces/${workspaceId}/conversations/${conversationId}/ai-suggest`, {
        question: lastUserMsg || 'Help the customer with their inquiry',
      });

      if (suggestRes.success && suggestRes.data) {
        setAiSuggestion({
          suggestion: suggestRes.data.suggestion || suggestRes.data.reply || '',
          basedOn: suggestRes.data.basedOn,
          kbChunksUsed: suggestRes.data.kbChunksUsed,
          message: suggestRes.data.message
        });
      } else {
        toast.error('Could not generate AI suggestion');
      }
    } catch {
      toast.error('Could not generate AI suggestion');
    } finally {
      setIsAiSuggesting(false);
    }
  };

  const toggleAutoReply = async (enabled: boolean) => {
    try {
      if (!workspaceId) throw new Error("No workspace");
      const res = await api.put<any>(`/workspaces/${workspaceId}/conversations/${conversationId}/auto-reply`, {
        autoReplyEnabled: enabled,
      });

      if (res.success) {
        toast.success(`Auto-reply ${enabled ? "enabled" : "disabled"} for this conversation`);
      } else {
        toast.error("Failed to update auto-reply setting");
      }
    } catch (error) {
      toast.error("Failed to update auto-reply setting");
    }
  };

  const resolveConversation = () => {
    updateConversationStatus(conversationId, 'resolved');
    toast.success("Conversation marked as resolved");
  };

  const clearAiSuggestion = () => {
    setAiSuggestion(null);
  };

  return {
    sendMessage,
    isAiSuggesting,
    aiSuggestion,
    generateAiSuggestion,
    clearAiSuggestion,
    resolveConversation,
    toggleAutoReply,
  };
}
