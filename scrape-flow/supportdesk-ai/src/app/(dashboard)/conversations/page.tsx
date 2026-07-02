"use client";

import { ConversationsProvider } from "@/providers/ConversationsProvider";
import { ConversationsLayout } from "@/components/conversations/ConversationsLayout";

export default function ConversationsPage() {
  return (
    <ConversationsProvider>
      <ConversationsLayout />
    </ConversationsProvider>
  );
}
