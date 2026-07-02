"use client";

import { useState } from "react";
import { useConversations } from "@/hooks/conversations/useConversations";
import { ConversationList } from "../conversation-list/ConversationList";
import { SlidersHorizontal, Pencil, Search, X } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";

const STATUS_FILTERS = [
  { label: 'All', value: 'All', count: 50 },
  { label: 'Open', value: 'open', count: 12 },
  { label: 'Resolved', value: 'resolved', count: 28 },
  { label: 'Pending', value: 'pending', count: 8 },
  { label: 'Spam', value: 'spam', count: 2 }
];

export function FilterPanel() {
  const { filter, setFilter, searchQuery, setSearchQuery, totalCount } = useConversations();
  const [expandedFilters, setExpandedFilters] = useState(false);

  return (
    <div className="flex flex-col h-full bg-card overflow-hidden">
      {/* Top bar */}
      <div className="px-3 py-3 flex items-center gap-2 border-b border-border/40 shrink-0">
        <h2 className="text-[13px] font-medium text-foreground flex-1">
          Conversations
        </h2>
        <span className="text-[11px] text-muted-foreground bg-muted rounded-full px-2 py-0.5">
          {totalCount}
        </span>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger
              onClick={() => setExpandedFilters(!expandedFilters)}
              className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors"
            >
              <SlidersHorizontal size={15} />
            </TooltipTrigger>
            <TooltipContent>Filter options</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors">
              <Pencil size={15} />
            </TooltipTrigger>
            <TooltipContent>Compose new</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Search */}
      <div className="px-3 py-2 shrink-0 bg-card">
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-7 pr-7 py-1.5 text-[13px] bg-muted/50 border border-border/40
                       rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500/40
                       focus:border-indigo-500/40 placeholder:text-muted-foreground/60 text-foreground"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Quick status tabs */}
      <div className="px-3 pb-2 flex gap-1 shrink-0 overflow-x-auto scrollbar-none border-b border-border/40">
        {STATUS_FILTERS.map(s => (
          <button
            key={s.value}
            onClick={() => setFilter(f => ({ ...f, status: s.value }))}
            className={cn(
              'text-[12px] px-2.5 py-1 rounded-md whitespace-nowrap transition-colors flex items-center gap-1.5',
              filter.status === s.value
                ? 'bg-indigo-500/15 text-indigo-500 dark:text-indigo-400 font-medium'
                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Collapsible advanced filters */}
      <AnimatePresence>
        {expandedFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden shrink-0 border-b border-border/40 bg-muted/20"
          >
            <div className="p-3 space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-2">Assigned To</span>
                <select 
                  value={filter.assignee}
                  onChange={(e) => setFilter(f => ({...f, assignee: e.target.value}))}
                  className="w-full text-xs p-1.5 bg-background border border-border rounded"
                >
                  <option value="All">All Assignees</option>
                  <option value="Assigned to Me">Assigned to Me</option>
                  <option value="Unassigned">Unassigned</option>
                </select>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-2">Tags</span>
                <div className="flex flex-wrap gap-1">
                  {['#billing', '#support', '#urgent'].map(tag => (
                    <button
                      key={tag}
                      onClick={() => setFilter(f => ({
                        ...f, 
                        tags: f.tags.includes(tag) ? f.tags.filter(t => t !== tag) : [...f.tags, tag]
                      }))}
                      className={cn(
                        "text-[10px] px-2 py-0.5 rounded border transition-colors",
                        filter.tags.includes(tag) 
                          ? "bg-indigo-500 text-white border-indigo-500" 
                          : "bg-background text-muted-foreground border-border hover:border-foreground"
                      )}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List */}
      <ConversationList />

      {/* Sort bar footer */}
      <div className="px-3 py-2 border-t border-border/40 flex items-center gap-2 shrink-0 bg-card">
        <span className="text-[11px] text-muted-foreground">Sort:</span>
        <select className="text-[11px] bg-transparent text-muted-foreground border-none focus:outline-none cursor-pointer">
          <option>Newest first</option>
          <option>Oldest first</option>
          <option>Last activity</option>
          <option>Response time</option>
        </select>
      </div>
    </div>
  );
}
