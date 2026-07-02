"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts"
import { 
  Calendar, MessageSquare, Star, Clock, ShieldCheck, ArrowUpRight, ArrowDownRight,
  TrendingUp, Download, Eye, ChevronDown, CheckCircle
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

// Recharts chart config style
const chartConfig = {
  colors: {
    primary: '#6366f1',
    secondary: '#8b5cf6',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    muted: '#94a3b8',
  },
  grid: {
    stroke: 'rgba(148, 163, 184, 0.1)',
    strokeDasharray: '3 3',
  }
}

// 1. Conversation Volume Chart Data
const volumeData = [
  { day: "Mon", total: 420, resolved: 320, escalated: 60 },
  { day: "Tue", total: 480, resolved: 390, escalated: 50 },
  { day: "Wed", total: 550, resolved: 410, escalated: 80 },
  { day: "Thu", total: 610, resolved: 490, escalated: 70 },
  { day: "Fri", total: 580, resolved: 450, escalated: 90 },
  { day: "Sat", total: 320, resolved: 280, escalated: 30 },
  { day: "Sun", total: 290, resolved: 240, escalated: 20 },
]

// 2. Response Time Distribution
const responseTimeData = [
  { hour: "00:00", time: 90 },
  { hour: "03:00", time: 120 },
  { hour: "06:00", time: 180 },
  { hour: "09:00", time: 80 },
  { hour: "12:00", time: 60 },
  { hour: "15:00", time: 70 },
  { hour: "18:00", time: 110 },
  { hour: "21:00", time: 100 },
]

// 3. Channel Breakdown Data
const channelData = [
  { name: "Widget", value: 7820, color: "#6366f1" },
  { name: "Email", value: 3102, color: "#8b5cf6" },
  { name: "API Integration", value: 1240, color: "#10b981" },
  { name: "Mobile App", value: 320, color: "#f59e0b" },
]

// 4. CSAT Trend
const csatData = [
  { date: "06/01", score: 92 },
  { date: "06/02", score: 93 },
  { date: "06/03", score: 95 },
  { date: "06/04", score: 94 },
  { date: "06/05", score: 96 },
]

// 5. Agent Performance
const agentPerformance = [
  { name: "Aaftab Jafri", resolved: 284, csat: 4.8, response: "1.2m" },
  { name: "Sneha Mehta", resolved: 210, csat: 4.7, response: "1.5m" },
  { name: "Rahul Kumar", resolved: 180, csat: 4.5, response: "2.1m" },
  { name: "Priya Verma", resolved: 90, csat: 4.9, response: "0.8m" },
]

// 6. AI Performance Radar
const radarData = [
  { subject: 'Accuracy', A: 90, B: 80, fullMark: 100 },
  { subject: 'Speed', A: 98, B: 85, fullMark: 100 },
  { subject: 'Resolution Rate', A: 86, B: 70, fullMark: 100 },
  { subject: 'Satisfaction', A: 94, B: 88, fullMark: 100 },
  { subject: 'Engagement', A: 92, B: 82, fullMark: 100 },
  { subject: 'Deflection', A: 88, B: 75, fullMark: 100 },
]

export default function AnalyticsPage() {
  const [compareMode, setCompareMode] = React.useState(false)

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Top Controls Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-card border border-border p-3 md:p-4 rounded-xl shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5 md:gap-2 text-xs">
          <Button variant="outline" size="sm" className="h-7 md:h-8 text-[10px] md:text-xs">
            <Calendar className="mr-1 h-3 w-3 md:mr-1.5 md:h-3.5 md:w-3.5" /> <span className="hidden sm:inline">Last 30 days</span><span className="sm:hidden">30d</span>
          </Button>
          <Button variant="outline" size="sm" className="h-7 md:h-8 text-[10px] md:text-xs">
            <span className="hidden sm:inline">All Channels</span><span className="sm:hidden">Channel</span> <ChevronDown className="ml-0.5 md:ml-1.5 h-3 w-3 md:h-3.5 md:w-3.5" />
          </Button>
          <Button variant="outline" size="sm" className="h-7 md:h-8 text-[10px] md:text-xs">
            <span className="hidden sm:inline">All Agents</span><span className="sm:hidden">Agent</span> <ChevronDown className="ml-0.5 md:ml-1.5 h-3 w-3 md:h-3.5 md:w-3.5" />
          </Button>
          <Button 
            variant={compareMode ? "default" : "outline"} 
            size="sm" 
            className={cn("h-7 md:h-8 text-[10px] md:text-xs", compareMode ? "bg-[var(--brand-primary)] text-white" : "")}
            onClick={() => setCompareMode(!compareMode)}
          >
            <span className="hidden sm:inline">Compare Period</span><span className="sm:hidden">Compare</span>
          </Button>
        </div>

        <Button variant="outline" size="sm" className="h-7 md:h-8 text-[10px] md:text-xs shrink-0">
          <Download className="mr-1 md:mr-1.5 h-3 w-3 md:h-3.5 md:w-3.5" /> <span className="hidden sm:inline">Export PDF</span><span className="sm:hidden">PDF</span>
        </Button>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { title: "Sessions", value: "48,291", change: "+12.4%", up: true },
          { title: "Conversations", value: "12,482", change: "+8.1%", up: true },
          { title: "CSAT Score", value: "94.2%", change: "+2.1%", up: true },
          { title: "Avg Resp Time", value: "1m 48s", change: "-12%", up: false },
          { title: "Resolution Rate", value: "87.3%", change: "+4.3%", up: true },
          { title: "Bot Deflection", value: "73.1%", change: "+9.2%", up: true }
        ].map((kpi, idx) => (
          <div key={idx} className="bg-card border border-border p-4 rounded-xl shadow-sm flex flex-col justify-between">
            <span className="text-xs text-muted-foreground font-medium">{kpi.title}</span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-lg font-bold text-foreground">{kpi.value}</span>
              <span className={`text-[10px] font-bold flex items-center ${kpi.up ? 'text-green-500' : 'text-amber-500'}`}>
                {kpi.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Row 1: Area Chart */}
        <div className="lg:col-span-12 bg-card border border-border rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-heading font-semibold text-sm text-foreground">Conversation Volume</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Overview of customer interactions, resolutions, and escalations.</p>
            </div>
          </div>
          <div className="h-[320px] w-full min-h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartConfig.colors.primary} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={chartConfig.colors.primary} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartConfig.grid.stroke} />
                <XAxis dataKey="day" tick={{ fill: chartConfig.colors.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: chartConfig.colors.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', color: 'var(--foreground)' }} />
                <Legend verticalAlign="top" height={36} />
                <Area name="Total Interactions" type="monotone" dataKey="total" stroke={chartConfig.colors.primary} fillOpacity={1} fill="url(#colorTotal)" strokeWidth={2} />
                <Area name="Resolved by AI" type="monotone" dataKey="resolved" stroke={chartConfig.colors.success} fill="transparent" strokeWidth={2} />
                <Area name="Escalated to Agent" type="monotone" dataKey="escalated" stroke={chartConfig.colors.warning} fill="transparent" strokeWidth={1.5} strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Row 2: Response Distribution + Channel Breakdown */}
        <div className="lg:col-span-7 bg-card border border-border rounded-xl p-6 shadow-sm">
          <div className="mb-6">
            <h3 className="font-heading font-semibold text-sm text-foreground">Response Time Distribution</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Average reply latency (in seconds) by time of day.</p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={responseTimeData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartConfig.grid.stroke} />
                <XAxis dataKey="hour" tick={{ fill: chartConfig.colors.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: chartConfig.colors.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)' }} />
                <Bar name="Latency (secs)" dataKey="time" radius={[4, 4, 0, 0]}>
                  {responseTimeData.map((entry, idx) => {
                    const color = entry.time > 100 ? chartConfig.colors.error : entry.time > 75 ? chartConfig.colors.warning : chartConfig.colors.success
                    return <Cell key={`cell-${idx}`} fill={color} />
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-card border border-border rounded-xl p-6 shadow-sm">
          <div className="mb-6">
            <h3 className="font-heading font-semibold text-sm text-foreground">Channel Breakdown</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Comparing entrypoints for customer chat queries.</p>
          </div>
          <div className="h-[220px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={channelData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {channelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-2 text-xs">
            {channelData.map((c, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                <span className="text-muted-foreground truncate">{c.name}: {c.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Row 3: CSAT Trend + Agent Performance + AI Radar */}
        <div className="lg:col-span-4 bg-card border border-border rounded-xl p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="font-heading font-semibold text-sm text-foreground">CSAT Score Trend</h3>
            <p className="text-xs text-muted-foreground mt-0.5">SLA reference line is set to 80% satisfaction.</p>
          </div>
          <div className="h-[180px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={csatData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartConfig.grid.stroke} />
                <XAxis dataKey="date" tick={{ fill: chartConfig.colors.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[80, 100]} tick={{ fill: chartConfig.colors.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="score" stroke={chartConfig.colors.success} fill="rgba(16, 185, 129, 0.1)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-card border border-border rounded-xl p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="font-heading font-semibold text-sm text-foreground">Agent Performance</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Comparison of active agent workload & scoring.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2">Agent</th>
                  <th className="py-2 text-right">Resolved</th>
                  <th className="py-2 text-right">Avg CSAT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {agentPerformance.map((a, i) => (
                  <tr key={i} className="hover:bg-muted/10">
                    <td className="py-2 font-medium">{a.name}</td>
                    <td className="py-2 text-right text-muted-foreground">{a.resolved}</td>
                    <td className="py-2 text-right font-semibold text-[var(--brand-primary)]">★ {a.csat}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 bg-card border border-border rounded-xl p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="font-heading font-semibold text-sm text-foreground">AI Engine Breakdown</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Accuracy, speed, Deflection vs previous period.</p>
          </div>
          <div className="h-[180px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke={chartConfig.grid.stroke} />
                <PolarAngleAxis dataKey="subject" tick={{ fill: chartConfig.colors.muted, fontSize: 9 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: chartConfig.colors.muted, fontSize: 8 }} />
                <Radar name="This Period" dataKey="A" stroke={chartConfig.colors.primary} fill={chartConfig.colors.primary} fillOpacity={0.2} />
                <Radar name="Last Period" dataKey="B" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.1} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
