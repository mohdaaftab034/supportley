"use client";

import { useState } from "react";
import { useConversation } from "@/hooks/conversations/useConversation";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Copy, ExternalLink, MapPin, Phone, Mail, Clock, ShieldCheck, Tag } from "lucide-react";

export function InfoPanel({ conversationId }: { conversationId: string }) {
  const { conversation, isLoading } = useConversation(conversationId);
  const [activeTab, setActiveTab] = useState<'contact' | 'conversation' | 'history'>('contact');

  if (isLoading || !conversation) return null;

  return (
    <div className="flex flex-col h-full bg-card overflow-hidden">
      {/* Tab header */}
      <div className="flex items-center border-b border-border/50 shrink-0 bg-muted/5">
        {['contact', 'conversation', 'history'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={cn(
              'flex-1 text-[12px] py-3.5 capitalize transition-colors border-b-2 font-medium',
              activeTab === tab
                ? 'border-indigo-500 text-indigo-500 dark:text-indigo-400'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-5">
        {activeTab === 'contact' && <ContactTab contact={conversation.contact} />}
        {activeTab === 'conversation' && <ConversationTab conversation={conversation} />}
        {activeTab === 'history' && <HistoryTab />}
      </div>
    </div>
  );
}

function ContactTab({ contact }: { contact: any }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center text-center space-y-3">
        <Avatar className="h-20 w-20 border border-border shadow-sm">
          <AvatarFallback className="bg-slate-200 text-slate-700 text-xl font-bold uppercase">
            {contact.name.split(" ").map((n: string) => n[0]).join("")}
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-heading font-semibold text-[15px] text-foreground flex items-center justify-center gap-2">
            {contact.name}
            {contact.isOnline && <span className="w-2 h-2 rounded-full bg-green-500" title="Online" />}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">{contact.email}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-7 text-[11px] px-3" onClick={() => window.location.href = `mailto:${contact.email}`}><Mail size={12} className="mr-1.5" /> Email</Button>
          <Button variant="outline" size="sm" className="h-7 text-[11px] px-3" onClick={() => alert('Edit Profile Modal (Coming Soon)')}>Edit Profile</Button>
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-border/50">
        <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">About</h4>
        <div className="space-y-3 text-xs">
          <div className="flex items-start gap-3">
            <MapPin size={14} className="text-muted-foreground shrink-0 mt-0.5" />
            <span className="text-foreground font-medium">{contact.location || "Unknown location"}</span>
          </div>
          <div className="flex items-start gap-3">
            <Phone size={14} className="text-muted-foreground shrink-0 mt-0.5" />
            <span className="text-foreground font-medium">{contact.phone || "No phone provided"}</span>
          </div>
          <div className="flex items-start gap-3">
            <Clock size={14} className="text-muted-foreground shrink-0 mt-0.5" />
            <span className="text-foreground font-medium">First seen {contact.firstSeen}</span>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck size={14} className="text-emerald-500 shrink-0 mt-0.5" />
            <span className="text-foreground font-medium">Verified customer</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ConversationTab({ conversation }: { conversation: any }) {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Details</h4>
        <div className="space-y-3 text-xs">
          <div className="flex justify-between items-center py-1">
            <span className="text-muted-foreground">Status</span>
            <Badge variant="outline" className="capitalize text-[10px] h-5">{conversation.status}</Badge>
          </div>
          <div className="flex justify-between items-center py-1">
            <span className="text-muted-foreground">Priority</span>
            <Badge variant="outline" className="capitalize text-[10px] h-5">{conversation.priority}</Badge>
          </div>
          <div className="flex justify-between items-center py-1">
            <span className="text-muted-foreground">Source</span>
            <span className="capitalize font-medium">{conversation.source}</span>
          </div>
          <div className="flex justify-between items-center py-1">
            <span className="text-muted-foreground">Created</span>
            <span className="font-medium">{format(conversation.createdAt, 'MMM d, h:mm a')}</span>
          </div>
          <div className="flex justify-between items-center py-1">
            <span className="text-muted-foreground">ID</span>
            <div className="flex items-center gap-1.5 bg-muted/50 px-2 py-0.5 rounded text-muted-foreground font-mono">
              {conversation.id} <Copy size={10} className="cursor-pointer hover:text-foreground" />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-border/50">
        <div className="flex items-center justify-between">
          <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Tags</h4>
          <button className="text-[10px] text-indigo-500 hover:text-indigo-600 font-medium">+ Add</button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {conversation.tags.map((t: string) => (
            <span key={t} className="text-[11px] px-2 py-0.5 rounded-md border border-border bg-background text-foreground flex items-center gap-1.5 group">
              <Tag size={10} className="text-muted-foreground" />
              {t}
            </span>
          ))}
          {conversation.tags.length === 0 && <span className="text-xs text-muted-foreground italic">No tags added</span>}
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-border/50">
        <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">CSAT Score</h4>
        {conversation.csatScore ? (
          <div className="flex items-center gap-1.5 text-amber-500 text-lg">
            {"★".repeat(conversation.csatScore)}{"☆".repeat(5 - conversation.csatScore)}
            <span className="text-xs text-muted-foreground font-medium ml-1">({conversation.csatScore}/5)</span>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground italic">Pending resolution</span>
        )}
      </div>
    </div>
  );
}

function HistoryTab() {
  return (
    <div className="space-y-4">
      <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-3">Previous Sessions</h4>
      <div className="space-y-3">
        <div className="p-3 border border-border rounded-lg hover:border-indigo-500/50 cursor-pointer transition-colors bg-muted/10">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold">Billing issue renewal</span>
            <Badge variant="outline" className="text-[9px] h-4 bg-green-500/10 text-green-600 border-none">RESOLVED</Badge>
          </div>
          <p className="text-[11px] text-muted-foreground truncate mb-2">Thank you, that solved my problem perfectly! Have a great day.</p>
          <div className="flex justify-between items-center text-[10px] text-muted-foreground">
            <span>Oct 12, 2023</span>
            <span className="text-amber-500 font-bold tracking-widest">★★★★★</span>
          </div>
        </div>
        <div className="p-3 border border-border rounded-lg hover:border-indigo-500/50 cursor-pointer transition-colors bg-muted/10">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold">Setup guide assistance</span>
            <Badge variant="outline" className="text-[9px] h-4 bg-green-500/10 text-green-600 border-none">RESOLVED</Badge>
          </div>
          <p className="text-[11px] text-muted-foreground truncate mb-2">How do I embed the chat widget on an Angular app?</p>
          <div className="flex justify-between items-center text-[10px] text-muted-foreground">
            <span>Sep 04, 2023</span>
            <span className="text-amber-500 font-bold tracking-widest">★★★★☆</span>
          </div>
        </div>
      </div>
      <Button variant="outline" className="w-full text-xs h-8 mt-2 text-indigo-500 dark:text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/5">
        View all history <ExternalLink size={12} className="ml-1.5" />
      </Button>
    </div>
  );
}
