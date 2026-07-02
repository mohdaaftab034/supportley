"use client"

import * as React from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { useScrollReveal } from "@/lib/animations"
import { ArrowRight, Sparkles } from "lucide-react"

export default function FinalCTA() {
  const { ref, isInView } = useScrollReveal()

  return (
    <section ref={ref} className="bg-[#050508] py-28 px-6 relative z-10 flex flex-col items-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-5xl rounded-3xl border border-indigo-500/20 bg-indigo-500/[0.03] py-20 px-8 md:px-16 overflow-hidden flex flex-col items-center text-center shadow-[0_0_50px_rgba(99,102,241,0.08)]"
      >
        {/* Glow Fields */}
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-[150px] -left-[150px] w-[350px] h-[350px] bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" 
        />
        <motion.div 
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -bottom-[150px] -right-[150px] w-[350px] h-[350px] bg-purple-500/10 rounded-full blur-[80px] pointer-events-none" 
        />

        {/* Repeating Particle Dots Pattern inside box */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-30" 
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)",
            backgroundSize: "24px 24px"
          }}
        />

        <div className="relative z-10 flex flex-col items-center max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-xs text-indigo-400 font-semibold mb-6">
            <Sparkles size={12} /> Get Started Now
          </div>

          <h2 className="font-heading text-3xl md:text-5xl font-bold tracking-tight text-white mb-6 leading-tight">
            Ready to transform your customer support?
          </h2>

          <p className="text-white/60 text-xs md:text-sm leading-relaxed mb-10 max-w-md">
            Join 2,400+ companies delivering exceptional customer experiences with SupportLey.
          </p>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4 mb-8">
            <Link href="/workspaces">
              <button className="bg-indigo-500 hover:bg-indigo-400 text-white px-7 py-3.5 rounded-lg font-medium text-[13px] md:text-sm shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-all flex items-center gap-1 cursor-pointer">
                Start Free — No credit card <ArrowRight size={16} />
              </button>
            </Link>
            <Link href="/workspaces">
              <button className="border border-white/10 hover:border-white/20 text-white/80 hover:text-white bg-white/2 hover:bg-white/5 px-7 py-3.5 rounded-lg font-medium text-[13px] md:text-sm transition-all cursor-pointer">
                Book a demo
              </button>
            </Link>
          </div>

          {/* Subtext info */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10px] md:text-xs text-white/40 font-medium">
            <span>Setup in 5 minutes</span>
            <span>•</span>
            <span>Cancel anytime</span>
            <span>•</span>
            <span>SOC 2 certified</span>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
