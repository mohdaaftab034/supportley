"use client"

import * as React from "react"
import { MessageSquare, CheckCircle2, AlertTriangle, Zap, UserPlus } from "lucide-react"
import { activityTimeline } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

export function ActivityTimeline() {
  const getIconConfig = (type: string) => {
    switch (type) {
      case "new_convo":
        return { icon: MessageSquare, color: "text-blue-500", bg: "bg-blue-500/10" }
      case "resolved":
        return { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-500/10" }
      case "escalation":
        return { icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-500/10" }
      case "ai_reply":
        return { icon: Zap, color: "text-[var(--brand-primary)]", bg: "bg-[var(--brand-primary)]/10" }
      case "new_user":
        return { icon: UserPlus, color: "text-purple-500", bg: "bg-purple-500/10" }
      default:
        return { icon: MessageSquare, color: "text-muted-foreground", bg: "bg-muted" }
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 h-full flex flex-col">
      <h3 className="font-heading font-semibold text-lg mb-6">Activity Feed</h3>
      
      <div className="relative flex-1">
        {/* Vertical line connecting timeline items */}
        <div className="absolute left-5 top-2 bottom-2 w-px bg-border z-0" />
        
        <div className="flex flex-col gap-6 relative z-10">
          {activityTimeline.map((item, index) => {
            const { icon: Icon, color, bg } = getIconConfig(item.type)
            return (
              <div key={index} className="flex gap-4">
                <div className={cn("h-10 w-10 rounded-full flex items-center justify-center shrink-0 border border-background shadow-sm", bg, color)}>
                  <Icon size={18} />
                </div>
                <div className="flex flex-col pt-1 space-y-1">
                  <p className="text-sm font-medium leading-none">{item.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.user} <span className="mx-1">•</span> {item.time}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
