"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { MessageSquare, Clock, Star, Users, Plus, BarChart, Settings, Code } from "lucide-react"

import { MetricCard } from "@/components/analytics/MetricCard"
import { ConversationChart } from "@/components/analytics/ConversationChart"
import { ChannelBreakdown } from "@/components/analytics/ChannelBreakdown"
import { RecentConversationsTable } from "@/components/analytics/RecentConversationsTable"
import { ActivityTimeline } from "@/components/dashboard/ActivityTimeline"
import { Button } from "@/components/ui/button"

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 }
}
const pageTransition = { duration: 0.2, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] }

export default function OverviewPage() {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={pageTransition}
      className="flex flex-col gap-6 pb-10"
    >
      {/* Section 1: Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Total Convos" 
          value={12482} 
          trend={12.4} 
          icon={MessageSquare} 
        />
        <MetricCard 
          title="Avg Response" 
          value={1.8} 
          trend={-0.3} 
          icon={Clock} 
          formatOptions={{ suffix: "m" }}
        />
        <MetricCard 
          title="CSAT Score" 
          value={94.2} 
          trend={2.1} 
          icon={Star} 
          formatOptions={{ suffix: "%" }}
        />
        <MetricCard 
          title="Active Users" 
          value={247} 
          trend={18} 
          icon={Users} 
        />
      </div>

      {/* Section 2: Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <ConversationChart />
        </div>
        <div className="lg:col-span-4">
          <ChannelBreakdown />
        </div>
      </div>

      {/* Section 3: Activity + Conversations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <RecentConversationsTable />
        </div>
        <div className="lg:col-span-5">
          <ActivityTimeline />
        </div>
      </div>

      {/* Section 4: Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h3 className="font-heading font-semibold text-lg mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline" className="h-auto py-4 flex flex-col items-center justify-center gap-2 hover:bg-[var(--brand-primary)]/5 hover:text-[var(--brand-primary)] hover:border-[var(--brand-primary)]/50 transition-all">
              <Plus size={24} />
              <span>New Chatbot</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col items-center justify-center gap-2 hover:bg-[var(--brand-primary)]/5 hover:text-[var(--brand-primary)] hover:border-[var(--brand-primary)]/50 transition-all">
              <BarChart size={24} />
              <span>View Analytics</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col items-center justify-center gap-2 hover:bg-[var(--brand-primary)]/5 hover:text-[var(--brand-primary)] hover:border-[var(--brand-primary)]/50 transition-all">
              <Settings size={24} />
              <span>Manage Team</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col items-center justify-center gap-2 hover:bg-[var(--brand-primary)]/5 hover:text-[var(--brand-primary)] hover:border-[var(--brand-primary)]/50 transition-all">
              <Code size={24} />
              <span>Embed Widget</span>
            </Button>
          </div>
        </div>

        {/* Performance Insights */}
        <div className="rounded-xl border border-border bg-gradient-to-br from-[var(--brand-primary)]/10 to-transparent p-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <Star size={100} />
          </div>
          <h3 className="font-heading font-semibold text-lg mb-4 relative z-10 text-[var(--brand-primary)]">AI Performance Insights</h3>
          <div className="space-y-4 relative z-10">
            <p className="text-foreground leading-relaxed">
              Your AI agent has handled <strong className="font-semibold text-[var(--brand-primary)]">34% more conversations</strong> this week without any degradation in CSAT score. 
            </p>
            <p className="text-muted-foreground text-sm">
              The primary driver of the increased volume is queries related to "API Integration". We recommend adding a specific knowledge base article to address this.
            </p>
            <Button className="mt-2 bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-secondary)]">
              View Detailed Report
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
