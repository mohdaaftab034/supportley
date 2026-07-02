"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { Conversation, Message, ConversationStatus, Contact } from '@/types/conversations';
import { api } from '@/lib/api';
import { getSocket, getGlobalSocket } from '@/lib/socket';
import { useSocket } from '@/hooks/conversations/useSocket';

interface FilterState {
  status: string;
  assignee: string;
  tags: string[];
}

interface ConversationsContextType {
  conversations: Conversation[];
  selectedId: string | null;
  selectConversation: (id: string | null) => void;
  filter: FilterState;
  setFilter: React.Dispatch<React.SetStateAction<FilterState>>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  totalCount: number;
  showInfoPanel: boolean;
  toggleInfoPanel: (show?: boolean) => void;
  sendMessage: (conversationId: string, content: string, isPrivateNote: boolean) => void;
  updateConversationStatus: (id: string, status: ConversationStatus) => void;
  messagesMap: Record<string, Message[]>;
  typingStatus: Record<string, boolean>;
  isLoading: boolean;
  setMessagesForConversation: (id: string, messages: Message[]) => void;
  addMessageToConversation: (conversationId: string, message: Message) => void;
}

function mapAPIConversation(data: any): Conversation {
  const contact: Contact = {
    id: data.contactId?._id || data.contactId?.id || 'unknown',
    name: data.contactId?.name || 'Unknown User',
    email: data.contactId?.email || '',
    avatar: data.contactId?.avatar,
    phone: data.contactId?.phone || data.contactId?.mobile || '',
    location: data.contactId?.location || data.contactId?.country || '',
    firstSeen: data.contactId?.createdAt
      ? new Date(data.contactId.createdAt).toLocaleDateString()
      : new Date(data.createdAt).toLocaleDateString(),
    isOnline: data.contactId?.isOnline || false,
  };

  return {
    id: data._id || data.id,
    contact,
    status: data.status || 'open',
    priority: data.priority || 'medium',
    tags: data.tags || [],
    assignedTo: data.assignedTo
      ? {
          id: data.assignedTo._id || data.assignedTo.id,
          name: data.assignedTo.name || 'Agent',
          email: data.assignedTo.email || '',
          avatar: data.assignedTo.avatar,
        }
      : null,
    messages: [],
    lastMessage: data.lastMessage || '',
    csatScore: data.csatScore ?? data.csat ?? null,
    createdAt: new Date(data.createdAt),
    updatedAt: new Date(data.lastMessageAt || data.updatedAt || data.createdAt),
    source: data.source || 'widget',
    isRead: data.isRead ?? true,
    autoReplyEnabled: data.autoReplyEnabled ?? true,
  };
}

function mapAPIMessage(data: any): Message {
  return {
    id: data._id || data.id || `msg_${Date.now()}`,
    content: data.content || '',
    type: data.type || 'text',
    sender: data.sender === 'user' && data.source === 'widget' ? 'user' : data.sender === 'agent' ? 'agent' : data.sender === 'bot' ? 'bot' : data.type === 'system' ? 'system' : data.sender || 'user',
    senderName: data.senderName || (data.sender === 'user' ? 'Customer' : 'Agent'),
    isPrivateNote: data.isPrivateNote || false,
    createdAt: new Date(data.createdAt),
    status: data.status || 'sent',
  };
}

const ConversationsContext = createContext<ConversationsContextType | undefined>(undefined);

export function ConversationsProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterState>({ status: 'All', assignee: 'All', tags: [] });
  const [searchQuery, setSearchQuery] = useState("");
  const [showInfoPanel, setShowInfoPanel] = useState(false);
  const [messagesMap, setMessagesMap] = useState<Record<string, Message[]>>({});
  const [typingStatus, setTypingStatus] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);

  const workspaceId = typeof window !== 'undefined'
    ? localStorage.getItem('currentWorkspaceId')
    : null;

  // Fetch conversations from API
  const fetchConversations = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (filter.status !== 'All') params.set('status', filter.status);
      if (filter.assignee === 'Assigned to Me') params.set('assignedTo', 'me');
      else if (filter.assignee === 'Unassigned') params.set('assignedTo', 'unassigned');
      if (searchQuery) params.set('search', searchQuery);

      const res = await api.get<any>(`/workspaces/${workspaceId}/conversations?${params}`);
      if (res.success && res.data) {
        const convList = (res.data.conversations || res.data || []).map(mapAPIConversation);
        setConversations(convList);
      }
    } catch {
      // Silently fail — conversations will be empty
    } finally {
      setIsLoading(false);
    }
  }, [filter.status, filter.assignee, searchQuery]);

  // Initial load + refetch when filters/search change
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Auto-select first conversation only once on initial load
  // (not on subsequent re-fetches, which would steal focus from the user)
  const hasAutoSelected = useRef(false);
  useEffect(() => {
    if (!hasAutoSelected.current && conversations.length > 0 && !selectedId) {
      setSelectedId(conversations[0].id);
      hasAutoSelected.current = true;
    }
  }, [conversations, selectedId]);

  // Socket.io real-time integration
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token || !workspaceId) return;

    const socket = getSocket(token, workspaceId);

    socket.on('connect', () => {
      // Connected — ready to receive events
    });

    socket.on('conversation:new', (data: any) => {
      const conv = data.conversation || data;
      setConversations(prev => {
        if (prev.find(c => c.id === conv._id || c.id === conv.id)) return prev;
        return [mapAPIConversation(conv), ...prev];
      });
    });

    socket.on('conversation:updated', ({ conversationId, changes }: any) => {
      setConversations(prev =>
        prev.map(c =>
          c.id === conversationId ? { ...c, ...changes } : c
        )
      );
    });

    socket.on('conversation:deleted', ({ conversationId }: any) => {
      setConversations(prev => prev.filter(c => c.id !== conversationId));
      setMessagesMap(prev => {
        const next = { ...prev };
        delete next[conversationId];
        return next;
      });
      if (selectedId === conversationId) setSelectedId(null);
    });

    socket.on('message:new', ({ conversationId, message }: any) => {
      const msg = mapAPIMessage(message);
      setMessagesMap(prev => {
        const existing = prev[conversationId];
        if (existing) {
          // Deduplicate by id — don't add if already present
          if (existing.some(m => m.id === msg.id)) return prev;
          return { ...prev, [conversationId]: [...existing, msg] };
        }
        return { ...prev, [conversationId]: [msg] };
      });
      setTypingStatus(prev => ({ ...prev, [conversationId]: false }));
      
      setConversations(prev => {
        const convIndex = prev.findIndex(c => c.id === conversationId);
        if (convIndex === -1) return prev;
        
        const conv = prev[convIndex];
        const updatedConv = { 
          ...conv, 
          lastMessage: msg.content, 
          updatedAt: new Date(), 
          isRead: conv.id === selectedId 
        };
        
        const newConversations = [...prev];
        newConversations.splice(convIndex, 1);
        newConversations.unshift(updatedConv);
        return newConversations;
      });
    });

    socket.on('contact:typing', ({ conversationId }: any) => {
      setTypingStatus(prev => ({ ...prev, [conversationId]: true }));
    });

    socket.on('contact:typing:stop', ({ conversationId }: any) => {
      setTypingStatus(prev => ({ ...prev, [conversationId]: false }));
    });

    return () => {
      socket.off('connect');
      socket.off('conversation:new');
      socket.off('conversation:updated');
      socket.off('conversation:deleted');
      socket.off('message:new');
      socket.off('contact:typing');
      socket.off('contact:typing:stop');
    };
  }, [workspaceId, selectedId]);

  const selectConversation = (id: string | null) => {
    setSelectedId(id);
    if (id) {
      // Mark as read locally
      setConversations(prev =>
        prev.map(c => c.id === id ? { ...c, isRead: true } : c)
      );
      // Mark as read on server
      api.get(`/workspaces/${workspaceId}/conversations/${id}`).catch(() => {});
    }
  };

  const toggleInfoPanel = (show?: boolean) => {
    setShowInfoPanel(prev => show !== undefined ? show : !prev);
  };

  const sendMessage = (conversationId: string, content: string, isPrivateNote: boolean) => {
    // Optimistic update
    const tempMsg: Message = {
      id: `temp_${Date.now()}`,
      content,
      type: 'text',
      sender: 'agent',
      senderName: 'You',
      isPrivateNote,
      createdAt: new Date(),
      status: 'sent',
    };

    setMessagesMap(prev => ({
      ...prev,
      [conversationId]: [...(prev[conversationId] || []), tempMsg],
    }));

    // Clear the typing indicator when the agent sends a message
    setTypingStatus(prev => ({ ...prev, [conversationId]: false }));

    setConversations(prev =>
      prev.map(c =>
        c.id === conversationId
          ? { ...c, lastMessage: content, updatedAt: new Date() }
          : c
      )
    );

    // Send to API
    api.post(`/workspaces/${workspaceId}/conversations/${conversationId}/messages`, {
      content,
      isPrivateNote,
    }).then(res => {
      if (res.success && res.data) {
        const realMsg = mapAPIMessage(res.data);
        setMessagesMap(prev => {
          const msgs = prev[conversationId] || [];
          // If socket already delivered the real message, just remove the temp
          if (msgs.some(m => m.id === realMsg.id)) {
            return { ...prev, [conversationId]: msgs.filter(m => m.id !== tempMsg.id) };
          }
          // Otherwise replace temp with real
          return { ...prev, [conversationId]: msgs.map(m => m.id === tempMsg.id ? realMsg : m) };
        });
      }
    }).catch(() => {
      // Remove temp message on error
      setMessagesMap(prev => ({
        ...prev,
        [conversationId]: (prev[conversationId] || []).filter(m => m.id !== tempMsg.id),
      }));
    });
  };

  const updateConversationStatus = (id: string, status: ConversationStatus) => {
    setConversations(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    api.put(`/workspaces/${workspaceId}/conversations/${id}/status`, { status }).catch(() => {});
  };

  const setMessagesForConversation = (id: string, msgs: Message[]) => {
    setMessagesMap(prev => ({ ...prev, [id]: msgs }));
  };

  const addMessageToConversation = (conversationId: string, message: Message) => {
    setMessagesMap(prev => ({
      ...prev,
      [conversationId]: [...(prev[conversationId] || []), message],
    }));
  };

  const value = {
    conversations,
    selectedId,
    selectConversation,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    totalCount: conversations.length,
    showInfoPanel,
    toggleInfoPanel,
    sendMessage,
    updateConversationStatus,
    messagesMap,
    typingStatus,
    isLoading,
    setMessagesForConversation,
    addMessageToConversation,
  };

  return (
    <ConversationsContext.Provider value={value}>
      {children}
    </ConversationsContext.Provider>
  );
}

export function useConversationsContext() {
  const context = useContext(ConversationsContext);
  if (context === undefined) {
    throw new Error('useConversationsContext must be used within a ConversationsProvider');
  }
  return context;
}
