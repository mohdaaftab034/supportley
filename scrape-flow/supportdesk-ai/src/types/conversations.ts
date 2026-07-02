export type ConversationStatus = 'open' | 'resolved' | 'pending' | 'spam' | 'snoozed';
export type Priority = 'urgent' | 'high' | 'medium' | 'low';
export type Source = 'widget' | 'email' | 'api';

export interface Contact {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  location?: string;
  firstSeen: string;
  isOnline: boolean;
}

export interface Reaction {
  emoji: string;
  count: number;
  users: string[];
}

export interface Message {
  id: string;
  content: string;
  type: 'text' | 'image' | 'file' | 'system';
  sender: 'user' | 'bot' | 'agent' | 'system';
  senderName: string;
  isPrivateNote: boolean;
  createdAt: Date;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  reactions?: Reaction[];
  attachment?: {
    url: string;
    name: string;
    size: string;
  };
}

export interface Agent {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface Conversation {
  id: string;
  contact: Contact;
  status: ConversationStatus;
  priority: Priority;
  tags: string[];
  assignedTo: Agent | null;
  messages: Message[];
  lastMessage: string;
  csatScore: number | null;
  createdAt: Date;
  updatedAt: Date;
  source: Source;
  isRead: boolean;
  autoReplyEnabled: boolean;
}
