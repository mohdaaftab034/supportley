"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ShoppingCart, Cpu, HeartPulse, ShieldAlert, Award, School, ChevronRight, CheckCircle2 } from "lucide-react"

interface UseCaseData {
  id: string;
  name: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  headline: string;
  points: string[];
  metric: string;
  company: string;
  visualBg: string;
  mockContent: React.ReactNode;
}

const useCases: UseCaseData[] = [
  {
    id: "ecommerce",
    name: "E-commerce",
    icon: ShoppingCart,
    headline: "Automate returns, order status updates, and product recommendations.",
    points: [
      "Instantly track parcels and trigger returns workflows via Shopify integration.",
      "Deflect size, color, and fit questions using conversational filters.",
      "Recommend matching cart accessories directly inside the chat interface."
    ],
    metric: "Reduced returns queries by 61%",
    company: "ShopTrend",
    visualBg: "from-blue-500/10 to-indigo-500/5",
    mockContent: (
      <div className="flex flex-col gap-3 p-4 bg-[#0a0a0f] border border-white/5 rounded-xl w-full max-w-[300px]">
        <div className="text-[11px] text-white/40">ShopTrend Assistant</div>
        <div className="p-3 bg-white/5 border border-white/5 rounded-lg flex flex-col gap-2">
          <div className="text-[11px] text-white font-semibold">Where is my order?</div>
          <div className="h-[1px] bg-white/5" />
          <div className="text-[10px] text-indigo-400 font-medium">Status: Out for Delivery</div>
          <div className="text-[9px] text-white/50">Estimated arrival: Today by 5 PM</div>
        </div>
      </div>
    )
  },
  {
    id: "saas",
    name: "SaaS",
    icon: Cpu,
    headline: "Deflect developer API and billing questions around the clock.",
    points: [
      "Answer syntax and configuration questions using technical documentation.",
      "Integrate Stripe billing inquiries and subscription modifications.",
      "Auto-escalate bugs and service downtime alerts directly to PagerDuty."
    ],
    metric: "Decreased SLA breaches by 45%",
    company: "SyncBase",
    visualBg: "from-purple-500/10 to-violet-500/5",
    mockContent: (
      <div className="flex flex-col gap-3 p-4 bg-[#0a0a0f] border border-white/5 rounded-xl w-full max-w-[300px]">
        <div className="text-[11px] text-white/40">SyncBase AI Support</div>
        <div className="p-3 bg-white/5 border border-white/5 rounded-lg flex flex-col gap-2">
          <div className="text-[10px] text-white/80 font-mono">GET /v1/auth_tokens</div>
          <div className="text-[9px] text-emerald-400 font-mono">200 OK • Response time 4ms</div>
          <div className="w-full bg-white/5 h-2 rounded" />
        </div>
      </div>
    )
  },
  {
    id: "healthcare",
    name: "Healthcare",
    icon: HeartPulse,
    headline: "Triaged patient scheduling and HIPAA compliant operations.",
    points: [
      "Automate booking revisions and appointment cancellations securely.",
      "Provide immediate answers to general insurance and facility questions.",
      "Auto-route medical cases to active physicians and support reps."
    ],
    metric: "Saved 18 hours/week in manual scheduling",
    company: "CareClinic",
    visualBg: "from-emerald-500/10 to-teal-500/5",
    mockContent: (
      <div className="flex flex-col gap-3 p-4 bg-[#0a0a0f] border border-white/5 rounded-xl w-full max-w-[300px]">
        <div className="text-[11px] text-white/40">CareClinic Triage</div>
        <div className="p-2.5 bg-white/5 border border-white/5 rounded-lg flex items-center justify-between">
          <div>
            <div className="text-[10px] text-white font-semibold">Dr. Sarah Thompson</div>
            <div className="text-[8px] text-white/40">Cardiology • Monday 10:00 AM</div>
          </div>
          <button className="bg-emerald-500 text-white font-bold text-[9px] px-2 py-1 rounded">Confirmed</button>
        </div>
      </div>
    )
  },
  {
    id: "finance",
    name: "Finance",
    icon: ShieldAlert,
    headline: "Secure, verified account balance and compliance lookup.",
    points: [
      "Secure integrations for checking account status and statement requests.",
      "Instant answers regarding wire instructions, routing numbers, and rates.",
      "High-grade encryption conforming to SOC2 and financial guidelines."
    ],
    metric: "Resolved 68% of balance queries instantly",
    company: "Apex Capital",
    visualBg: "from-amber-500/10 to-orange-500/5",
    mockContent: (
      <div className="flex flex-col gap-3 p-4 bg-[#0a0a0f] border border-white/5 rounded-xl w-full max-w-[300px]">
        <div className="text-[11px] text-white/40">Apex Secure Assistant</div>
        <div className="p-3 bg-white/5 border border-white/5 rounded-lg flex flex-col gap-1.5">
          <div className="text-[9px] text-white/40">Available Balance</div>
          <div className="text-sm font-semibold text-white">$14,890.50</div>
          <div className="text-[8px] text-emerald-400">✓ Transactions verified</div>
        </div>
      </div>
    )
  },
  {
    id: "agencies",
    name: "Agencies",
    icon: Award,
    headline: "White-label customer support across multi-client desks.",
    points: [
      "Manage separate workspaces for distinct clients inside one dashboard.",
      "Customize colors, widget logo branding, and greetings per brand.",
      "Share transparent chat logs and resolution metrics reports with stakeholders."
    ],
    metric: "98% CSAT across all managed client sites",
    company: "ScaleFlow",
    visualBg: "from-cyan-500/10 to-blue-500/5",
    mockContent: (
      <div className="flex flex-col gap-3 p-4 bg-[#0a0a0f] border border-white/5 rounded-xl w-full max-w-[300px]">
        <div className="text-[11px] text-white/40">ScaleFlow Client Switcher</div>
        <div className="flex gap-2">
          <div className="h-6 w-16 rounded border border-white/10 bg-white/5 text-[9px] flex items-center justify-center text-white">Brand A</div>
          <div className="h-6 w-16 rounded border border-indigo-500/30 bg-indigo-500/10 text-[9px] flex items-center justify-center text-indigo-400 font-bold">Brand B</div>
          <div className="h-6 w-16 rounded border border-white/10 bg-white/5 text-[9px] flex items-center justify-center text-white">Brand C</div>
        </div>
      </div>
    )
  },
  {
    id: "education",
    name: "Education",
    icon: School,
    headline: "Instant support for course curriculum and enrollments.",
    points: [
      "Instantly answer student queries regarding deadlines, fees, and links.",
      "Automate course registration guides and syllabus downloads.",
      "Intelligently escalate registration failures to student advisors."
    ],
    metric: "Reduced admin support email volume by 52%",
    company: "EduSphere",
    visualBg: "from-rose-500/10 to-pink-500/5",
    mockContent: (
      <div className="flex flex-col gap-3 p-4 bg-[#0a0a0f] border border-white/5 rounded-xl w-full max-w-[300px]">
        <div className="text-[11px] text-white/40">EduSphere Student Bot</div>
        <div className="p-3 bg-white/5 border border-white/5 rounded-lg flex flex-col gap-1">
          <div className="text-[10px] text-white">Introduction to Computer Science</div>
          <div className="text-[8px] text-indigo-400">Class starts: Sept 12th</div>
          <div className="text-[8px] text-white/50">Required material: Syllabus.pdf</div>
        </div>
      </div>
    )
  }
]

export default function UseCases() {
  const [activeTab, setActiveTab] = React.useState<string>("ecommerce")
  const currentUseCase = useCases.find(uc => uc.id === activeTab) || useCases[0]

  return (
    <section id="use-cases" className="bg-[#050508] py-28 px-6 relative z-10 border-t border-white/[0.03]">
      <div className="max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-heading text-3xl md:text-5xl font-bold tracking-tight text-white mb-4">
            Built for every team that talks to customers.
          </h2>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-16">
          {useCases.map((uc) => {
            const Icon = uc.icon
            const isActive = uc.id === activeTab
            return (
              <button
                key={uc.id}
                onClick={() => setActiveTab(uc.id)}
                className={`relative flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold tracking-wide transition-colors duration-300 cursor-pointer ${
                  isActive ? "text-white" : "text-white/60 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute inset-0 bg-indigo-500/10 border border-indigo-500/40 rounded-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Icon size={14} className={isActive ? "text-indigo-400" : ""} />
                  <span>{uc.name}</span>
                </span>
              </button>
            )
          })}
        </div>

        {/* Tab Content Display */}
        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
            >
              {/* Left Column (prose) */}
              <div className="lg:col-span-5 flex flex-col items-start text-left">
                <div className="h-12 w-12 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mb-6">
                  <currentUseCase.icon size={22} />
                </div>

                <h3 className="font-heading text-xl md:text-2xl font-bold text-white mb-6 leading-snug">
                  {currentUseCase.headline}
                </h3>

                <ul className="flex flex-col gap-4 mb-8">
                  {currentUseCase.points.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-xs md:text-sm text-white/50 leading-relaxed">
                      <CheckCircle2 size={16} className="text-indigo-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className="p-4 rounded-xl border border-indigo-500/20 bg-indigo-500/5 flex flex-col gap-1 w-full max-w-sm">
                  <div className="text-[11px] uppercase tracking-wider text-indigo-400 font-bold">Key metric</div>
                  <div className="text-white text-sm font-semibold">&ldquo;{currentUseCase.metric}&rdquo;</div>
                  <div className="text-white/40 text-[10px]">— {currentUseCase.company}</div>
                </div>
              </div>

              {/* Right Column (visual mockup) */}
              <div className="lg:col-span-7 flex items-center justify-center h-[320px] rounded-2xl border border-white/[0.06] bg-gradient-to-tr p-8 relative overflow-hidden w-full select-none"
                   style={{ backgroundImage: `linear-gradient(to top right, var(--tw-gradient-stops))` }}
              >
                <div className="absolute inset-0 bg-[#050508]/40 backdrop-blur-[1px] z-0" />
                <div className="relative z-10 w-full flex justify-center">
                  {currentUseCase.mockContent}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
