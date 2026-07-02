"use client";

import { usePanelResize } from "@/hooks/conversations/usePanelResize";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { LayoutPanelLeft, Keyboard, Download } from "lucide-react";

export function ConversationsToolbar() {
  const { resetLayout } = usePanelResize("conversations");

  return (
    <div className="flex items-center gap-2 px-4 py-2 border-b border-border/50 bg-background shrink-0">
      <select className="text-[13px] font-medium bg-transparent border-none focus:outline-none cursor-pointer text-foreground">
        <option>All Inboxes</option>
        <option>Widget</option>
        <option>Email</option>
        <option>API</option>
      </select>

      <div className="ml-auto flex items-center gap-1">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger
              onClick={resetLayout}
              className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              <LayoutPanelLeft size={14} />
            </TooltipTrigger>
            <TooltipContent>Reset panel layout</TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
              <Keyboard size={14} />
            </TooltipTrigger>
            <TooltipContent>Keyboard shortcuts</TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
              <Download size={14} />
            </TooltipTrigger>
            <TooltipContent>Export conversations</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
}
