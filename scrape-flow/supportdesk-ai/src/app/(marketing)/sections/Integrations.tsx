"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Layers, Search, ArrowRight, Sparkles } from "lucide-react"

interface Integration {
  name: string;
  category: 'crm' | 'helpdesk' | 'ecommerce' | 'communication';
  description: string;
  color: string;
}

const integrationsList: Integration[] = [
  { name: "Slack", category: "communication", description: "Receive instant bot updates & route user chats.", color: "#4a154b" },
  { name: "HubSpot", category: "crm", description: "Sync contacts, leads, and customer transcripts.", color: "#ff7a59" },
  { name: "Salesforce", category: "crm", description: "Push conversation logs directly to your records.", color: "#00a1e0" },
  { name: "Notion", category: "communication", description: "Train your AI directly on knowledge databases.", color: "#000000" },
  { name: "Zapier", category: "crm", description: "Trigger events across 5,000+ support services.", color: "#ff4a00" },
  { name: "Shopify", category: "ecommerce", description: "Automate return processing and shipping status.", color: "#95bf47" },
  { name: "Intercom", category: "helpdesk", description: "Pass technical discussions back to help desks.", color: "#0057ff" },
  { name: "Gmail", category: "communication", description: "Follow up with ticket details via email alerts.", color: "#ea4335" },
  { name: "Stripe", category: "ecommerce", description: "Check client subscriptions and billing logs.", color: "#635bff" },
  { name: "Zendesk", category: "helpdesk", description: "Sync ticket status queues and priority labels.", color: "#03363d" },
  { name: "Pipedrive", category: "crm", description: "Manage B2B lead generation inside conversations.", color: "#222222" },
  { name: "Airtable", category: "crm", description: "Export feedback surveys into structured grids.", color: "#18ba5c" },
  { name: "Discord", category: "communication", description: "Moderate student/community support channels.", color: "#5865f2" },
  { name: "Twilio", category: "communication", description: "Dispatch SMS updates regarding shipping alerts.", color: "#f22f46" },
  { name: "WhatsApp", category: "communication", description: "Automate messaging support over business lines.", color: "#25d366" },
  { name: "Jira", category: "helpdesk", description: "Create development issues from chatbot bug logs.", color: "#0052cc" },
  { name: "Linear", category: "helpdesk", description: "Sync ticket logs to active engineering queues.", color: "#5e6ad2" },
  { name: "GitHub", category: "helpdesk", description: "Reference codebase updates for technical answers.", color: "#24292e" }
]

export default function Integrations() {
  const [activeCategory, setActiveCategory] = React.useState<string>("all")

  const filteredIntegrations = integrationsList.filter(item => 
    activeCategory === "all" ? true : item.category === activeCategory
  )

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.05
      }
    }
  }

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { type: "spring", stiffness: 300, damping: 20 }
    }
  }

  return (
    <section id="integrations" className="bg-[#050508] py-28 px-6 relative z-10 overflow-hidden">
      <div className="max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-heading text-3xl md:text-5xl font-bold tracking-tight text-white mb-4">
            Connects with your entire stack.
          </h2>
          <p className="text-white/55 text-sm md:text-[16px] leading-relaxed">
            100+ integrations, zero friction.
          </p>
        </div>

        {/* Categories Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {[
            { id: "all", label: "All Integrations" },
            { id: "crm", label: "CRM" },
            { id: "helpdesk", label: "Helpdesk" },
            { id: "ecommerce", label: "E-commerce" },
            { id: "communication", label: "Communication" }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4.5 py-2 rounded-lg text-xs font-semibold tracking-wide border transition-all cursor-pointer ${
                activeCategory === cat.id 
                  ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400" 
                  : "bg-white/[0.02] border-white/5 text-white/50 hover:text-white hover:border-white/10"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Grid Container */}
        <motion.div 
          layout
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-16"
        >
          <AnimatePresence mode="popLayout">
            {filteredIntegrations.map((item) => (
              <motion.div
                layout
                key={item.name}
                variants={cardVariants}
                whileHover={{ scale: 1.05, borderColor: item.color }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.25 } }}
                className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-5 flex flex-col items-start text-left transition-colors duration-300 relative group cursor-pointer"
              >
                {/* Logo SVG indicator */}
                <div 
                  className="h-10 w-10 rounded-lg flex items-center justify-center text-white font-bold text-sm mb-4 border border-white/5 transition-transform duration-300 group-hover:scale-105"
                  style={{ backgroundColor: `${item.color}20`, borderColor: `${item.color}40`, color: item.color }}
                >
                  {item.name[0]}
                </div>
                <h3 className="font-heading text-sm font-semibold text-white mb-1">{item.name}</h3>
                <span className="text-[9px] uppercase tracking-wider text-indigo-400 font-bold mb-3">{item.category}</span>
                <p className="text-white/40 text-[11px] leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Bottom CTA */}
        <div className="text-center">
          <p className="text-white/40 text-xs md:text-sm">
            Don&apos;t see your tool? We have a REST API and Zapier integration that works with 5,000+ apps.
          </p>
          <button className="mt-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 mx-auto transition-colors cursor-pointer">
            View all integrations <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </section>
  )
}
