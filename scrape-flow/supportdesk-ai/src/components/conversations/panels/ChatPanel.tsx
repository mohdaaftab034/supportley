"use client";

import { useConversation } from "@/hooks/conversations/useConversation";
import { useConversations } from "@/hooks/conversations/useConversations";
import { ChatHeader } from "../chat/ChatHeader";
import { MessageThread } from "../chat/MessageThread";
import { ReplyBar } from "../chat/ReplyBar";
import { EmptyChat } from "../chat/EmptyChat";

export function ChatPanel({ conversationId }: { conversationId: string }) {
  const { conversation, messages, isLoading, isTyping } = useConversation(conversationId);
  const { showInfoPanel, toggleInfoPanel } = useConversations();

  if (isLoading || !conversation) return <EmptyChat />;

  return (
    <div className="flex flex-col h-full bg-[var(--surface-overlay)] overflow-hidden">
      <ChatHeader
        conversation={conversation}
        onToggleInfo={() => toggleInfoPanel()}
        infoOpen={showInfoPanel}
      />

      <MessageThread
        messages={messages}
        isLoading={isLoading}
        conversationId={conversationId}
        isTyping={isTyping}
      />

      <ReplyBar conversationId={conversationId} />
    </div>
  );
}
