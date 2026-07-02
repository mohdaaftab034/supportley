"use client";

import { MessageCircle } from "lucide-react";

export function EmptyChat() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-background">
      <MessageCircle size={48} className="text-muted-foreground mb-4 opacity-40 animate-pulse" />
      <h3 className="font-heading font-semibold text-lg text-foreground">Select a conversation</h3>
      <p className="text-xs text-muted-foreground mt-1 max-w-xs">
        Choose from the list on the left to start viewing
      </p>
    </div>
  );
}
