"use client";

import { memo } from "react";
import { List } from "react-window";
import { AutoSizer } from "react-virtualized-auto-sizer";
import { useConversations } from "@/hooks/conversations/useConversations";
import { ConversationItem } from "./ConversationItem";
import { InboxIcon } from "lucide-react";
import { Conversation } from "@/types/conversations";

function ConversationRow({ index, style, conversations, selectedId, selectConversation }: {
  index: number;
  style: React.CSSProperties;
  conversations: Conversation[];
  selectedId: string | null;
  selectConversation: (id: string) => void;
}) {
  const conv = conversations[index];

  return (
    <div style={style}>
      <ConversationItem
        conversation={conv}
        isSelected={selectedId === conv.id}
        onClick={() => selectConversation(conv.id)}
      />
    </div>
  );
}

const ConversationRowMemo = memo(ConversationRow);

export function ConversationList() {
  const { conversations, selectedId, selectConversation } = useConversations();

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-6 bg-card">
        <InboxIcon size={40} className="text-muted-foreground mb-4 opacity-40" />
        <h3 className="font-heading font-medium text-sm text-foreground">No conversations found</h3>
        <p className="text-xs text-muted-foreground mt-1 mb-4">Try adjusting your filters or search query.</p>
        <button className="text-xs text-indigo-500 hover:text-indigo-600 font-medium">Clear filters</button>
      </div>
    );
  }

  return (
    <div className="flex-1 h-full bg-card">
      <AutoSizer
        renderProp={({ height, width }) =>
          height != null && width != null ? (
            <List
              style={{ height, width }}
              rowCount={conversations.length}
              rowHeight={88}
              rowComponent={ConversationRowMemo as any}
              rowProps={{ conversations, selectedId, selectConversation }}
            />
          ) : null
        }
      />
    </div>
  );
}
