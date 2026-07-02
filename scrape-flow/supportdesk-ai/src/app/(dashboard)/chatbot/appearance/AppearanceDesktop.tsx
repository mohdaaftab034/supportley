"use client";

import { AppearanceConfigPanel } from "@/components/chatbot/shared/AppearanceConfigPanel";
import { LivePreviewPanel } from "@/components/chatbot/shared/LivePreviewPanel";

export function AppearanceDesktop() {
  return (
    <div className="appearance-desktop flex flex-row overflow-hidden h-full">
      <div className="w-[42%] min-w-[360px] max-w-[55%] h-full overflow-y-auto border-r border-border/40 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
        <AppearanceConfigPanel />
      </div>
      <div className="flex-1 h-full overflow-hidden bg-muted/30">
        <LivePreviewPanel />
      </div>
    </div>
  );
}
