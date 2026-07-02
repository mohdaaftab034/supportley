"use client";

import { useState } from "react";
import { Conversation } from "@/types/conversations";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, BellOff, CheckCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDistanceToNow } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface ConversationItemProps {
  conversation: Conversation;
  isSelected: boolean;
  onClick: () => void;
}

export function ConversationItem({ conversation, isSelected, onClick }: ConversationItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'relative px-3 py-3 cursor-pointer transition-colors border-b border-border/20',
        isSelected
          ? 'bg-indigo-500/8 border-l-2 border-l-indigo-500'
          : 'border-l-2 border-l-transparent hover:bg-muted/40',
        !conversation.isRead && !isSelected && 'bg-muted/20'
      )}
    >
      {/* Unread indicator */}
      {!conversation.isRead && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-indigo-500" />
      )}

      <div className="flex items-start gap-2.5">
        <Avatar className="h-8 w-8 shrink-0 border border-border">
          <AvatarFallback className="bg-slate-200 text-slate-700 text-xs font-semibold uppercase">
            {conversation.contact.name.split(" ").map(n => n[0]).join("")}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1 mb-0.5">
            <span className={cn(
              'text-[13px] truncate',
              !conversation.isRead ? 'font-semibold text-foreground' : 'font-medium text-foreground/80'
            )}>
              {conversation.contact.name}
            </span>
            <span className="text-[11px] text-muted-foreground flex-shrink-0">
              {formatDistanceToNow(conversation.updatedAt, { addSuffix: true }).replace('about ', '')}
            </span>
          </div>

          <p className="text-[12px] text-muted-foreground truncate leading-snug mb-1.5">
            {conversation.lastMessage}
          </p>

          <div className="flex items-center gap-1.5 overflow-hidden flex-wrap">
            <Badge 
              variant="secondary" 
              className={cn(
                "text-[9px] px-1.5 py-0 h-4 leading-none uppercase",
                conversation.status === 'open' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                conversation.status === 'resolved' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
              )}
            >
              {conversation.status}
            </Badge>
            
            {conversation.priority === 'urgent' && (
              <Badge className="bg-red-500 hover:bg-red-600 text-white text-[9px] px-1.5 py-0 h-4 leading-none">
                URGENT
              </Badge>
            )}
            
            {conversation.tags.slice(0, 2).map(tag => (
              <span key={tag} className="text-[10px] px-1.5 py-0 rounded bg-muted text-muted-foreground h-4 leading-relaxed whitespace-nowrap">
                #{tag}
              </span>
            ))}
            {conversation.tags.length > 2 && (
              <span className="text-[10px] text-muted-foreground/60 h-4 leading-relaxed">+{conversation.tags.length - 2}</span>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
