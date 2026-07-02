import { format, subDays } from "date-fns"

// 30-day conversation volume
export const conversationTrend = Array.from({ length: 30 }, (_, i) => {
  const date = format(subDays(new Date(), 29 - i), "MMM dd")
  const total = Math.floor(300 + Math.sin(i / 3) * 80 + Math.random() * 50)
  return {
    date,
    total,
    resolved: Math.floor(total * 0.8),
    escalated: Math.floor(total * 0.1),
  }
})

// Channel breakdown
export const channelBreakdown = [
  { name: "Web Chat", value: 4500, color: "var(--chart-1)" },
  { name: "Email", value: 3200, color: "var(--chart-2)" },
  { name: "WhatsApp", value: 2100, color: "var(--chart-3)" },
  { name: "Slack", value: 1500, color: "var(--chart-4)" },
]

export const recentConversations = [
  {
    id: "CONV-1201",
    user: { name: "Rahul Mehta", email: "rahul@example.com", avatar: "RM" },
    issue: "My order didn't arrive and tracking hasn't updated.",
    status: "open",
    responseTime: "2m",
    assigned: "AI Agent",
    time: "2m ago",
  },
  {
    id: "CONV-1202",
    user: { name: "Sarah K.", email: "sarah@example.com", avatar: "SK" },
    issue: "Can't log into my account. Password reset link expired.",
    status: "resolved",
    responseTime: "1m",
    assigned: "Aaftab Jafri",
    time: "15m ago",
  },
  {
    id: "CONV-1203",
    user: { name: "James T.", email: "james@example.com", avatar: "JT" },
    issue: "Billing shows I was charged twice this month.",
    status: "pending",
    responseTime: "5m",
    assigned: "Support Team",
    time: "1h ago",
  },
  {
    id: "CONV-1204",
    user: { name: "Priya Singh", email: "priya@example.com", avatar: "PS" },
    issue: "How do I integrate the API with Next.js?",
    status: "resolved",
    responseTime: "30s",
    assigned: "AI Agent",
    time: "2h ago",
  },
  {
    id: "CONV-1205",
    user: { name: "David O.", email: "david@example.com", avatar: "DO" },
    issue: "The export feature is failing with a 500 error.",
    status: "open",
    responseTime: "10m",
    assigned: "Engineering",
    time: "3h ago",
  },
]

export const activityTimeline = [
  { type: "new_convo", title: "New conversation started", user: "Rahul Mehta", time: "2m ago" },
  { type: "resolved", title: "Conversation resolved", user: "Sarah K.", time: "15m ago" },
  { type: "escalation", title: "Escalated to human agent", user: "James T.", time: "1h ago" },
  { type: "ai_reply", title: "AI Agent successfully resolved issue", user: "Priya Singh", time: "2h ago" },
  { type: "new_user", title: "New user signed up", user: "Alex Wong", time: "4h ago" },
]

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  color: string;
  initials: string;
  plan: 'starter' | 'pro' | 'enterprise';
  role: 'owner' | 'admin' | 'manager' | 'agent' | 'viewer';
  memberEmail: string;
  isOwned: boolean;
  membersCount: number;
}

export const mockWorkspaces: Workspace[] = [
  {
    id: 'ws_01',
    name: 'SupportLey Demo',
    slug: 'supportley-demo',
    color: '#6366f1',
    initials: 'SD',
    plan: 'pro',
    role: 'owner',
    memberEmail: 'aaftab@email.com',
    isOwned: true,
    membersCount: 8,
  },
  {
    id: 'ws_02',
    name: 'Acme Corp',
    slug: 'acme-corp',
    color: '#06b6d4',
    initials: 'AC',
    plan: 'starter',
    role: 'owner',
    memberEmail: 'aaftab@email.com',
    isOwned: true,
    membersCount: 2,
  },
  {
    id: 'ws_03',
    name: 'MediGuard AI',
    slug: 'medigua-ai',
    color: '#10b981',
    initials: 'MG',
    plan: 'pro',
    role: 'owner',
    memberEmail: 'aaftab@email.com',
    isOwned: true,
    membersCount: 4,
  },
  {
    id: 'ws_04',
    name: 'TechCorp Support',
    slug: 'techcorp-support',
    color: '#f59e0b',
    initials: 'TC',
    plan: 'pro',
    role: 'agent',
    memberEmail: 'aaftab@email.com',
    isOwned: false,
    membersCount: 12,
  },
];

