"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, ArrowRight, HelpCircle, ChevronDown, ChevronUp } from "lucide-react"

export default function Pricing() {
  const [annual, setAnnual] = React.useState(false)
  const [showTable, setShowTable] = React.useState(false)

  const proPrice = annual ? Math.round(49 * 0.8) : 49

  return (
    <section id="pricing" className="bg-[#050508] py-28 px-6 relative z-10 border-t border-white/[0.03]">
      <div className="max-w-6xl mx-auto w-full text-center">
        {/* Header */}
        <div className="max-w-2xl mx-auto mb-12">
          <h2 className="font-heading text-3xl md:text-5xl font-bold tracking-tight text-white mb-4">
            Simple pricing. No surprises.
          </h2>
          <p className="text-white/55 text-sm md:text-[16px] leading-relaxed">
            Start free, scale as you grow.
          </p>
        </div>

        {/* Toggle */}
        <div className="flex items-center justify-center gap-3 mb-16">
          <span className={`text-xs font-semibold ${!annual ? 'text-white' : 'text-white/50'}`}>Monthly</span>
          <button 
            onClick={() => setAnnual(!annual)}
            className="w-12 h-6.5 rounded-full bg-white/10 p-1 flex items-center cursor-pointer relative"
          >
            <motion.div 
              layout 
              className="w-4.5 h-4.5 rounded-full bg-indigo-500" 
              animate={{ x: annual ? 22 : 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
          </button>
          <span className={`text-xs font-semibold flex items-center gap-1.5 ${annual ? 'text-white' : 'text-white/50'}`}>
            Annual 
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-[9px] font-bold text-indigo-400">
              -20%
            </span>
          </span>
        </div>

        {/* 3-Tier Cards Grid */}
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={{
            hidden: { opacity: 0 },
            visible: { transition: { staggerChildren: 0.15 } }
          }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch mb-16 text-left max-w-5xl mx-auto"
        >
          {/* Starter */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, y: 30 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
            }}
            whileHover={{ scale: 1.02 }}
            className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-8 flex flex-col justify-between transition-all duration-300 hover:border-white/15"
          >
            <div>
              <div className="text-white font-heading text-lg font-bold mb-1">Starter</div>
              <div className="text-white/40 text-xs mb-6">Free forever, no card required</div>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="font-heading text-4xl font-extrabold text-white">$0</span>
                <span className="text-white/40 text-xs">/month</span>
              </div>
              <div className="h-[1px] bg-white/5 mb-8" />
              <ul className="flex flex-col gap-4 text-xs text-white/70">
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> 500 conversations/mo</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> 1 chatbot</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> 1 team member</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> Basic analytics</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> Community support</li>
              </ul>
            </div>
            <button className="mt-10 w-full py-3 border border-white/10 hover:border-white/20 text-white rounded-lg font-medium text-xs bg-white/2 hover:bg-white/5 transition-all cursor-pointer">
              Get Started
            </button>
          </motion.div>

          {/* Pro (featured) */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, y: 30 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
            }}
            whileHover={{ scale: 1.02 }}
            animate={{
              boxShadow: [
                "0 0 40px rgba(99,102,241,0.12)",
                "0 0 80px rgba(99,102,241,0.3)",
                "0 0 40px rgba(99,102,241,0.12)"
              ],
              borderColor: [
                "rgba(99,102,241,0.4)",
                "rgba(99,102,241,0.8)",
                "rgba(99,102,241,0.4)"
              ]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="bg-indigo-500/[0.06] border border-indigo-500/40 rounded-2xl p-8 flex flex-col justify-between hover:border-indigo-500/60 shadow-[0_0_40px_rgba(99,102,241,0.12)] relative scale-102"
          >
            {/* Most popular badge */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-indigo-500 text-white text-[9px] font-bold tracking-wider uppercase shadow-md shadow-indigo-500/30">
              Most Popular
            </div>
            <div>
              <div className="text-white font-heading text-lg font-bold mb-1">Pro</div>
              <div className="text-white/40 text-xs mb-6">For scaling support operations</div>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="font-heading text-4xl font-extrabold text-white">${proPrice}</span>
                <span className="text-white/40 text-xs">/month</span>
              </div>
              <div className="h-[1px] bg-white/5 mb-8" />
              <ul className="flex flex-col gap-4 text-xs text-white/80">
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> 10,000 conversations/mo</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> 5 chatbots</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> 10 team members</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> Advanced analytics</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> Email + chat support</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> All integrations & API access</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> Custom domain & White-label</li>
              </ul>
            </div>
            <button className="mt-10 w-full py-3 bg-indigo-500 hover:bg-indigo-400 text-white rounded-lg font-medium text-xs shadow-md shadow-indigo-500/20 transition-all flex items-center justify-center gap-1 cursor-pointer">
              Start Free Trial <ArrowRight size={14} />
            </button>
          </motion.div>

          {/* Enterprise */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, y: 30 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
            }}
            whileHover={{ scale: 1.02 }}
            className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-8 flex flex-col justify-between transition-all duration-300 hover:border-white/15"
          >
            <div>
              <div className="text-white font-heading text-lg font-bold mb-1">Enterprise</div>
              <div className="text-white/40 text-xs mb-6">For large scale enterprises</div>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="font-heading text-3xl font-extrabold text-white">Custom</span>
                <span className="text-white/40 text-xs"> pricing</span>
              </div>
              <div className="h-[1px] bg-white/5 mb-8" />
              <ul className="flex flex-col gap-4 text-xs text-white/70">
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> Unlimited conversations</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> Unlimited chatbots</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> Unlimited team members</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> Custom AI models</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> Dedicated CSM & SLA guarantee</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> SSO / SAML / SCIM integration</li>
                <li className="flex items-center gap-2.5"><Check size={14} className="text-indigo-400" /> On-premise options available</li>
              </ul>
            </div>
            <button className="mt-10 w-full py-3 border border-white/10 hover:border-white/20 text-white rounded-lg font-medium text-xs bg-white/2 hover:bg-white/5 transition-all cursor-pointer">
              Contact Sales
            </button>
          </motion.div>
        </motion.div>

        {/* Feature Comparison Table Switch */}
        <button 
          onClick={() => setShowTable(!showTable)}
          className="inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-white font-semibold cursor-pointer border border-white/5 bg-white/2 hover:bg-white/5 px-4 py-2 rounded-lg transition-all"
        >
          {showTable ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          <span>See full feature comparison</span>
        </button>

        {/* Feature Table Expandable Drawer */}
        <AnimatePresence>
          {showTable && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden mt-8 max-w-4xl mx-auto border border-white/5 rounded-xl bg-white/[0.01] text-left text-xs"
            >
              <div className="p-4 md:p-6 overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-white font-semibold">
                      <th className="py-3 pr-4 text-left w-1/3">Feature</th>
                      <th className="py-3 px-4 text-center">Starter</th>
                      <th className="py-3 px-4 text-center">Pro</th>
                      <th className="py-3 pl-4 text-center">Enterprise</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-white/60 font-medium">
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-white">Monthly Conversations</td>
                      <td className="py-3 px-4 text-center">500</td>
                      <td className="py-3 px-4 text-center">10,000</td>
                      <td className="py-3 pl-4 text-center">Unlimited</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-white">Active Chatbots</td>
                      <td className="py-3 px-4 text-center">1</td>
                      <td className="py-3 px-4 text-center">5</td>
                      <td className="py-3 pl-4 text-center">Unlimited</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-white">Inbox Members</td>
                      <td className="py-3 px-4 text-center">1</td>
                      <td className="py-3 px-4 text-center">10</td>
                      <td className="py-3 pl-4 text-center">Unlimited</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-white">Knowledge Base Source Limit</td>
                      <td className="py-3 px-4 text-center">3</td>
                      <td className="py-3 px-4 text-center">25</td>
                      <td className="py-3 pl-4 text-center">Unlimited</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-white">API Access</td>
                      <td className="py-3 px-4 text-center">—</td>
                      <td className="py-3 px-4 text-center">✓</td>
                      <td className="py-3 pl-4 text-center">Custom models</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-white">Dedicated Support</td>
                      <td className="py-3 px-4 text-center">—</td>
                      <td className="py-3 px-4 text-center">Email & Chat</td>
                      <td className="py-3 pl-4 text-center">24/7 Phone + CSM</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  )
}
