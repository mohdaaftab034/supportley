"use client"

import * as React from "react"
import { Bell, MessageSquare, AlertTriangle, UserPlus, Zap, FileText, CheckCircle2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

const notifications = [
  {
    id: 1,
    title: "New conversation from Priya S.",
    description: "\"My account keeps getting...\"",
    time: "2m ago",
    icon: MessageSquare,
    iconColor: "text-blue-500",
    read: false,
  },
  {
    id: 2,
    title: "CSAT score dropped below 90%",
    description: "Week-over-week: 94.2% → 88.1%",
    time: "15m ago",
    icon: AlertTriangle,
    iconColor: "text-amber-500",
    read: false,
  },
  {
    id: 3,
    title: "New team member joined",
    description: "Rahul Kumar accepted invite",
    time: "1h ago",
    icon: UserPlus,
    iconColor: "text-green-500",
    read: true,
  },
  {
    id: 4,
    title: "AI model updated successfully",
    description: "GPT-4o integration complete",
    time: "3h ago",
    icon: Zap,
    iconColor: "text-[var(--brand-primary)]",
    read: true,
  },
  {
    id: 5,
    title: "Weekly report ready",
    description: "Download your analytics report",
    time: "1d ago",
    icon: FileText,
    iconColor: "text-purple-500",
    read: true,
  },
]

export function NotificationPanel() {
  const [unreadCount, setUnreadCount] = React.useState(
    notifications.filter((n) => !n.read).length
  )

  const markAllAsRead = () => {
    setUnreadCount(0)
    // Update local state if needed
  }

  return (
    <Sheet>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="relative" />}>
        <Bell className="h-5 w-5 text-muted-foreground" />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--brand-primary)]"></span>
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[540px] p-0 flex flex-col border-l border-border bg-background">
        <SheetHeader className="p-6 border-b border-border text-left">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-heading">
              Notifications {unreadCount > 0 && `(${unreadCount} unread)`}
            </SheetTitle>
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" onClick={markAllAsRead} className="text-xs text-[var(--brand-primary)]">
                Mark all read
              </Button>
            )}
          </div>
          <SheetDescription>
            You have {unreadCount} unread notifications.
          </SheetDescription>
        </SheetHeader>
        
        <ScrollArea className="flex-1">
          <div className="flex flex-col">
            {notifications.map((notification) => {
              const Icon = notification.icon
              const isUnread = !notification.read && unreadCount > 0
              return (
                <div 
                  key={notification.id}
                  className={cn(
                    "flex gap-4 p-5 border-b border-border transition-colors hover:bg-muted/50 cursor-pointer",
                    isUnread ? "bg-[var(--brand-primary)]/5 border-l-2 border-l-[var(--brand-primary)]" : "opacity-80"
                  )}
                >
                  <div className={cn("mt-0.5 rounded-full p-2 bg-background shadow-sm border border-border shrink-0", isUnread ? "bg-white dark:bg-zinc-900" : "")}>
                    <Icon className={cn("h-4 w-4", notification.iconColor)} />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className={cn("text-sm font-medium", isUnread ? "text-foreground" : "text-muted-foreground")}>
                        {notification.title}
                      </p>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                        {notification.time}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {notification.description}
                    </p>
                  </div>
                  {isUnread && (
                    <div className="mt-1.5 shrink-0">
                      <div className="h-2 w-2 rounded-full bg-[var(--brand-primary)]" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
