"use client";

import { useConversationsContext } from "@/providers/ConversationsProvider";
import { useMemo } from "react";

export function useConversations() {
  const {
    conversations,
    selectedId,
    selectConversation,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    totalCount,
    showInfoPanel,
    toggleInfoPanel
  } = useConversationsContext();

  const filteredConversations = useMemo(() => {
    return conversations.filter(conv => {
      // Status Filter
      if (filter.status !== 'All' && conv.status !== filter.status.toLowerCase()) {
        return false;
      }
      
      // Assignee Filter
      if (filter.assignee === 'Assigned to Me' && !conv.assignedTo) {
        return false;
      }

      // Tag Filter
      if (filter.tags.length > 0) {
        const hasAllTags = filter.tags.every(tag => conv.tags.includes(tag.replace('#', '')));
        if (!hasAllTags) return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesContact = conv.contact.name.toLowerCase().includes(q) || conv.contact.email.toLowerCase().includes(q);
        const matchesMessage = conv.lastMessage.toLowerCase().includes(q);
        if (!matchesContact && !matchesMessage) return false;
      }

      return true;
    });
  }, [conversations, filter, searchQuery]);

  return {
    conversations: filteredConversations,
    allConversations: conversations,
    selectedId,
    selectConversation,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    totalCount,
    showInfoPanel,
    toggleInfoPanel,
    filteredCount: filteredConversations.length,
    isLoading: false,
  };
}
