"use client";

import { Message } from "@/types/conversations";
import { useRef, useEffect, Fragment } from "react";
import { differenceInMinutes, format } from "date-fns";
import { MessageBubble } from "./MessageBubble";
import { Loader2 } from "lucide-react";

interface MessageThreadProps {
  messages: Message[];
  isLoading: boolean;
  conversationId: string;
  isTyping?: boolean;
}

export function MessageThread({ messages, isLoading, conversationId, isTyping }: MessageThreadProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, conversationId]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div
      ref={scrollContainerRef}
      className="flex-1 overflow-y-auto px-4 py-4 space-y-2 bg-[var(--surface-overlay)] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
    >
      <div className="flex justify-center my-4">
        <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground/60 bg-muted/50 px-2 py-0.5 rounded-full">
          {messages[0] ? format(messages[0].createdAt, 'MMMM d, yyyy') : 'No messages'}
        </span>
      </div>

      {messages.map((message, index) => {
        const prevMessage = messages[index - 1];
        const showAvatar = !prevMessage || prevMessage.sender !== message.sender;
        const showTimestamp = !prevMessage || differenceInMinutes(message.createdAt, prevMessage.createdAt) > 10;

        return (
          <Fragment key={message.id}>
            {showTimestamp && index > 0 && (
              <div className="flex justify-center my-4">
                <span className="text-[10px] text-muted-foreground/40 px-2">
                  {format(message.createdAt, 'h:mm a')}
                </span>
              </div>
            )}
            <MessageBubble message={message} showAvatar={showAvatar} />
          </Fragment>
        );
      })}

      {isTyping && (
        <div className="flex justify-start my-2 items-center gap-2">
          <div className="w-7 shrink-0" />
          <div className="bg-muted px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1 min-w-[50px]">
            <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce"></span>
          </div>
        </div>
      )}

      <div ref={bottomRef} className="h-1" />
    </div>
  );
}
