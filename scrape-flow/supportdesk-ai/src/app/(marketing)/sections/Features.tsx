"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Bot, BarChart3, Inbox, BookOpen, Layers, MessageSquare, Check, Sparkles, FileText, Globe, Link2 } from "lucide-react"
import { AreaChart, Area, ResponsiveContainer } from "recharts"

const chartData = [
  { val: 24 }, { val: 40 }, { val: 35 }, { val: 55 }, { val: 49 }, { val: 70 }, { val: 65 }, { val: 82 }
]

export default function Features() {
  const [activeTab, setActiveTab] = React.useState(0)
  
  // Custom states for interactive elements in bento cards
  const [chatMessages, setChatMessages] = React.useState<{sender: 'user' | 'bot', text: string}[]>([
    { sender: 'user', text: "How do I update my billing email?" }
  ])
  const [typing, setTyping] = React.useState(true)

  // Simulation loop for AI chatbot card
  React.useEffect(() => {
    const interval = setInterval(() => {
      setChatMessages([{ sender: 'user', text: "How do I update my billing email?" }])
      setTyping(true)

      const timer = setTimeout(() => {
        setTyping(false)
        setChatMessages(prev => [
          ...prev, 
          { sender: 'bot', text: "Go to Settings > Billing, edit the email field, and click Save." }
        ])
      }, 2000)

      return () => clearTimeout(timer)
    }, 6000)

    return () => clearInterval(interval)
  }, [])

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" }
    }
  }

  return (
    <section id="features" className="bg-[#050508] py-28 px-6 relative z-10">
      <div className="max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-20">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-xs text-indigo-400 font-medium mb-4">
            <Sparkles size={12} /> Features
          </div>
          <h2 className="font-heading text-3xl md:text-5xl font-bold tracking-tight text-white mb-4">
            Everything your support team needs.
          </h2>
          <p className="text-white/55 text-sm md:text-[16px] leading-relaxed">
            One platform. Zero complexity.
          </p>
        </div>

        {/* Bento Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          
          {/* Card 1: AI Chatbot (2 cols x 1 row) */}
          <motion.div 
            variants={cardVariants}
            whileHover={{ y: -4, boxShadow: "0 20px 40px -15px rgba(99,102,241,0.15)" }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="md:col-span-2 group relative overflow-hidden bg-white/[0.02] border border-white/[0.06] hover:border-indigo-500/40 rounded-2xl p-8 flex flex-col justify-between min-h-[360px]"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 via-transparent to-transparent pointer-events-none" />
            <div className="relative z-10">
              <div className="h-10 w-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-6 border border-indigo-500/20">
                <Bot size={20} />
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] text-emerald-400 font-semibold mb-3">
                73% resolution rate
              </div>
              <h3 className="font-heading text-xl font-bold text-white mb-2">AI that resolves, not just responds</h3>
              <p className="text-white/50 text-xs md:text-sm max-w-md">
                Train your assistant on help docs, PDFs, and website links. Deflect the majority of incoming tickets before they touch an agent.
              </p>
            </div>

            {/* Visual Panel */}
            <div className="relative mt-8 h-40 bg-[#050508]/80 rounded-xl border border-white/5 p-4 overflow-hidden flex flex-col gap-3">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`text-xs max-w-[80%] rounded-xl px-3.5 py-2.5 ${msg.sender === 'user' ? 'bg-indigo-500 text-white' : 'bg-white/5 text-white/90 border border-white/5'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/5 rounded-xl px-3.5 py-2.5 flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Card 2: Analytics (1 x 1) */}
          <motion.div 
            variants={cardVariants}
            whileHover={{ y: -4, boxShadow: "0 20px 40px -15px rgba(168,85,247,0.15)" }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="group relative overflow-hidden bg-white/[0.02] border border-white/[0.06] hover:border-indigo-500/40 rounded-2xl p-8 flex flex-col justify-between min-h-[360px]"
          >
            <div className="relative z-10">
              <div className="h-10 w-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-6 border border-purple-500/20">
                <BarChart3 size={20} />
              </div>
              <h3 className="font-heading text-lg font-bold text-white mb-2">Know what&apos;s working</h3>
              <p className="text-white/50 text-xs md:text-sm">
                Real-time conversation insights, CSAT trends, and deflection performance stats.
              </p>
            </div>

            {/* Visual Recharts area chart */}
            <div className="mt-8 h-32 w-full select-none">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="val" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorVal)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Card 3: Team Inbox (1 x 1) */}
          <motion.div 
            variants={cardVariants}
            whileHover={{ y: -4, boxShadow: "0 20px 40px -15px rgba(6,182,212,0.15)" }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="group relative overflow-hidden bg-white/[0.02] border border-white/[0.06] hover:border-indigo-500/40 rounded-2xl p-8 flex flex-col justify-between min-h-[360px]"
          >
            <div className="relative z-10">
              <div className="h-10 w-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-6 border border-cyan-500/20">
                <Inbox size={20} />
              </div>
              <h3 className="font-heading text-lg font-bold text-white mb-2">One inbox for everyone</h3>
              <p className="text-white/50 text-xs md:text-sm">
                Collaborate on tickets. Seamlessly pass chats from AI to humans with zero context loss. Track support queries efficiently across your team.
              </p>
            </div>

            {/* Simulated Stacked Inbox preview */}
            <div className="mt-8 flex flex-col gap-2 relative">
              {[
                { name: "John D.", text: "Refund status request", status: "open", time: "2m ago" },
                { name: "Alice M.", text: "Integration sync error", status: "assigned", time: "12m ago" },
                { name: "Sarah K.", text: "Upgrade option list", status: "resolved", time: "1h ago" },
              ].map((item, idx) => (
                <div key={idx} className="p-2.5 bg-[#050508]/60 border border-white/5 rounded-lg flex items-center justify-between text-[11px] hover:border-white/10 transition-colors">
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 rounded-full bg-indigo-500/15 flex items-center justify-center text-indigo-400 font-semibold uppercase">
                      {item.name[0]}
                    </div>
                    <div>
                      <div className="text-white font-semibold">{item.name}</div>
                      <div className="text-white/40 truncate w-32">{item.text}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`h-1.5 w-1.5 rounded-full ${item.status === 'open' ? 'bg-red-500' : item.status === 'assigned' ? 'bg-yellow-500' : 'bg-emerald-500'}`} />
                    <span className="text-white/30">{item.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Card 4: Knowledge Base (1 x 1) */}
          <motion.div 
            variants={cardVariants}
            whileHover={{ y: -4, boxShadow: "0 20px 40px -15px rgba(234,179,8,0.15)" }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="group relative overflow-hidden bg-white/[0.02] border border-white/[0.06] hover:border-indigo-500/40 rounded-2xl p-8 flex flex-col justify-between min-h-[360px]"
          >
            <div className="relative z-10">
              <div className="h-10 w-10 rounded-xl bg-yellow-500/10 text-yellow-400 flex items-center justify-center mb-6 border border-yellow-500/20">
                <BookOpen size={20} />
              </div>
              <h3 className="font-heading text-lg font-bold text-white mb-2">Train on your content</h3>
              <p className="text-white/50 text-xs md:text-sm">
                Upload knowledge docs, URLs, APIs or text directly and see your bot update in seconds to provide accurate AI customer support.
              </p>
            </div>

            {/* Visual File training simulator */}
            <div className="mt-8 bg-[#050508]/60 border border-white/5 rounded-xl p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2 text-white/70">
                  <FileText size={14} className="text-indigo-400" />
                  <span>API_Reference.pdf</span>
                </div>
                <span className="text-emerald-400 font-bold">✓ Complete</span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  whileInView={{ width: "100%" }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.5 }}
                  className="bg-indigo-500 h-full" 
                />
              </div>
              <div className="flex gap-2 justify-center text-[10px] text-white/40 mt-1 border-t border-white/5 pt-2">
                <span className="flex items-center gap-0.5"><Globe size={10} /> URL Sync</span>
                <span className="flex items-center gap-0.5"><Link2 size={10} /> API docs</span>
              </div>
            </div>
          </motion.div>

          {/* Card 5: Integrations (2 cols x 1 row) */}
          <motion.div 
            variants={cardVariants}
            whileHover={{ y: -4, boxShadow: "0 20px 40px -15px rgba(16,185,129,0.15)" }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="md:col-span-2 group relative overflow-hidden bg-white/[0.02] border border-white/[0.06] hover:border-indigo-500/40 rounded-2xl p-8 flex flex-col justify-between min-h-[360px]"
          >
            <div className="absolute inset-0 bg-gradient-to-tl from-purple-500/5 via-transparent to-transparent pointer-events-none" />
            <div className="relative z-10">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-6 border border-emerald-500/20">
                <Layers size={20} />
              </div>
              <h3 className="font-heading text-xl font-bold text-white mb-2">Works with your existing stack</h3>
              <p className="text-white/50 text-xs md:text-sm max-w-md">
                Deploy SupportLey across Shopify, Slack, Stripe, HubSpot, Notion, Zapier, Intercom, and custom platforms with zero friction.
              </p>
            </div>

            {/* Visual Logos pill grid */}
            <div className="mt-8 grid grid-cols-4 gap-2 relative z-10 select-none">
              {["Slack", "Shopify", "Stripe", "HubSpot", "Zapier", "Notion", "Intercom", "Linear"].map((integ, idx) => (
                <div 
                  key={idx} 
                  className="py-2.5 px-3 bg-[#050508]/80 border border-white/5 rounded-lg text-center text-xs text-white/60 hover:text-white hover:border-indigo-500/40 transition-colors font-medium flex items-center justify-center gap-1.5"
                >
                  <span className="h-2 w-2 rounded-full bg-indigo-400/50" />
                  {integ}
                </div>
              ))}
            </div>
          </motion.div>

        </motion.div>
      </div>
    </section>
  )
}
