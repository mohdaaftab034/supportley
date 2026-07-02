"use client";

import { Message } from "@/types/conversations";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { motion } from "framer-motion";
import { Lock, Sparkles, Check, CheckCheck } from "lucide-react";

interface MessageBubbleProps {
  message: Message;
  showAvatar: boolean;
}

export function MessageBubble({ message, showAvatar }: MessageBubbleProps) {
  const isUser = message.sender === 'user';
  const isAgent = message.sender === 'agent';
  const isBot = message.sender === 'bot';
  const isSystem = message.sender === 'system';

  if (isSystem) {
    return (
      <div className="flex items-center justify-center gap-3 py-2">
        <div className="flex-1 h-px bg-border/40" />
        <span className="text-[11px] text-muted-foreground italic px-2">
          {message.content}
        </span>
        <div className="flex-1 h-px bg-border/40" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex gap-2.5 max-w-[85%]',
        isUser ? 'mr-auto flex-row' : 'ml-auto flex-row-reverse',
        message.isPrivateNote && 'max-w-[95%] w-full flex-row mx-auto',
        showAvatar ? 'mt-3' : 'mt-0.5'
      )}
    >
      {!message.isPrivateNote && showAvatar && (
        <Avatar className="h-7 w-7 shrink-0 border border-border mt-1">
          <AvatarFallback className={cn("text-[10px] font-semibold", isBot ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300" : "bg-slate-200 text-slate-700")}>
            {isBot ? <Sparkles size={12} /> : message.senderName.split(" ").map(n => n[0]).join("")}
          </AvatarFallback>
        </Avatar>
      )}

      {(!showAvatar || message.isPrivateNote) && !message.isPrivateNote && <div className="w-7 shrink-0" />}

      <div className={cn('flex flex-col', isUser ? 'items-start' : 'items-end', message.isPrivateNote && 'items-start w-full')}>
        {!message.isPrivateNote && showAvatar && (
          <span className="text-[10px] font-medium text-muted-foreground mb-1 block px-1">
            {isBot ? '✦ AI Assistant' : message.senderName}
          </span>
        )}

        <div
          className={cn(
            'px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm relative',
            isUser
              ? 'bg-background border border-border text-foreground rounded-2xl rounded-tl-sm'
              : message.isPrivateNote
              ? 'bg-amber-500/10 border border-amber-500/20 text-foreground rounded-xl w-full'
              : 'bg-indigo-500 text-white rounded-2xl rounded-tr-sm'
          )}
        >
          {message.isPrivateNote && (
            <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider text-amber-600 dark:text-amber-500 mb-1">
              <Lock size={10} /> Private Note • {message.senderName}
            </div>
          )}
          
          {isBot && !message.isPrivateNote && (
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-indigo-500 rounded-full flex items-center justify-center text-white border border-white dark:border-[#0d0d14]">
              <Sparkles size={8} />
            </span>
          )}

          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>

        <div className={cn(
          'flex items-center gap-1.5 mt-1 px-1',
          isUser ? 'justify-start' : 'justify-end'
        )}>
          <span className="text-[9px] text-muted-foreground/60">
            {format(message.createdAt, 'h:mm a')}
          </span>
          {(isAgent || isBot) && !message.isPrivateNote && (
            <span className="text-muted-foreground/40">
              {message.status === 'read' ? <CheckCheck size={12} /> : <Check size={12} />}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
