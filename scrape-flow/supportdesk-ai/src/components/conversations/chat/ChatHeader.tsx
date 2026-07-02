"use client";

import { Conversation } from "@/types/conversations";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Plus, BellOff, CheckCircle, RefreshCw, MoreHorizontal, SidebarOpen, ChevronDown, Bot } from "lucide-react";
import { useConversationActions } from "@/hooks/conversations/useConversationActions";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface ChatHeaderProps {
  conversation: Conversation;
  onToggleInfo: () => void;
  infoOpen: boolean;
}

export function ChatHeader({ conversation, onToggleInfo, infoOpen }: ChatHeaderProps) {
  const { toggleAutoReply } = useConversationActions(conversation.id);
  
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/10 shrink-0 min-h-[60px]">
      <Avatar className="h-9 w-9 shrink-0 border border-border">
        <AvatarFallback className="bg-slate-200 text-slate-700 text-xs font-semibold uppercase">
          {conversation.contact.name.split(" ").map(n => n[0]).join("")}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="text-[14px] font-medium text-foreground truncate">
            {conversation.contact.name}
          </h3>
          {conversation.contact.isOnline && <span className="w-2 h-2 rounded-full bg-green-500" />}
        </div>
        <p className="text-[11px] text-muted-foreground truncate">
          {conversation.contact.email}
          {conversation.contact.location && ` · ${conversation.contact.location}`}
        </p>
      </div>

      <div className="hidden md:flex items-center gap-1.5 shrink-0 max-w-[200px] overflow-hidden">
        {conversation.tags.slice(0, 2).map(tag => (
          <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full border border-border text-muted-foreground whitespace-nowrap">
            #{tag}
          </span>
        ))}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger className="text-[11px] text-muted-foreground hover:text-foreground">
              <Plus size={11} />
            </TooltipTrigger>
            <TooltipContent>Add tag</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      <div className="flex items-center gap-1 shrink-0 ml-2">
        <Button variant="outline" size="sm" className="hidden lg:flex text-xs h-7 px-2.5 bg-background">
          {conversation.assignedTo?.name.split(" ")[0] || "Assign"} <ChevronDown size={14} className="ml-1" />
        </Button>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger
              onClick={() => toggleAutoReply(!conversation.autoReplyEnabled)}
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12px] font-medium transition-colors h-7',
                conversation.autoReplyEnabled
                  ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-500 hover:bg-indigo-500/20'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              <Bot size={13} /> {conversation.autoReplyEnabled ? 'Bot Active' : 'Bot Paused'}
            </TooltipTrigger>
            <TooltipContent>
              {conversation.autoReplyEnabled ? 'Pause Auto-Reply' : 'Enable Auto-Reply'}
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors">
              <BellOff size={15} />
            </TooltipTrigger>
            <TooltipContent>Snooze</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12px] font-medium transition-colors h-7',
                conversation.status === 'open' || conversation.status === 'pending'
                  ? 'bg-green-500/10 text-green-600 dark:text-green-500 hover:bg-green-500/20'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              {conversation.status === 'resolved'
                ? <><RefreshCw size={13} /> Reopen</>
                : <><CheckCircle size={13} /> Resolve</>
              }
            </TooltipTrigger>
            <TooltipContent>{conversation.status === 'resolved' ? 'Reopen' : 'Resolve'}</TooltipContent>
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors">
              <MoreHorizontal size={15} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Mark as spam</DropdownMenuItem>
              <DropdownMenuItem>Export transcript</DropdownMenuItem>
              <DropdownMenuItem>Copy link</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">Delete conversation</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Tooltip>
            <TooltipTrigger
              onClick={onToggleInfo}
              className={cn(
                'p-1.5 rounded transition-colors hidden md:block',
                infoOpen ? 'bg-indigo-500/10 text-indigo-500 dark:text-indigo-400' : 'hover:bg-muted text-muted-foreground hover:text-foreground'
              )}
            >
              <SidebarOpen size={15} className={infoOpen ? 'rotate-180' : ''} />
            </TooltipTrigger>
            <TooltipContent>{infoOpen ? 'Hide details' : 'Show details'}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
}
