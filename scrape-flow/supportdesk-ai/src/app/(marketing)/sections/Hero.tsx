"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { ArrowRight, PlayCircle, CheckCircle2, Zap, Star } from "lucide-react"
import { cn } from "@/lib/utils"

export default function Hero() {
  const wordString = "Resolve customer issues before they escalate."
  const words = wordString.split(" ")

  return (
    <section className="relative min-h-screen bg-[#050508] pt-28 pb-20 overflow-hidden flex flex-col items-center justify-center">
      {/* Background Gradients */}
      <div className="absolute top-0 left-[15%] w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-10 right-[10%] w-[500px] h-[500px] bg-purple-500/8 rounded-full blur-[100px] pointer-events-none" />
      
      {/* Dot Grid overlay */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-40" 
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "32px 32px"
        }}
      />

      <div className="max-w-7xl mx-auto px-6 relative z-10 text-center w-full flex flex-col items-center">
        {/* Announcement pill */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/12 text-xs text-indigo-300 font-medium mb-8 backdrop-blur-sm cursor-pointer hover:border-indigo-400/40 transition-colors"
        >
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
          </span>
          <span className="font-heading tracking-tight flex items-center gap-1.5">
            ✦ Announcement: AI Voice Support is now live <ArrowRight size={12} />
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="max-w-4xl font-heading text-4xl md:text-7xl font-extrabold tracking-tight text-white mb-6 leading-[1.15]"
        >
          {words.map((word, idx) => {
            const isGradient = word.toLowerCase() === "before" || word.toLowerCase() === "they" || word.toLowerCase() === "escalate.";
            return (
              <span
                key={idx}
                className={cn(
                  "inline-block mr-3 md:mr-4",
                  isGradient 
                    ? "bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-500" 
                    : "text-white"
                )}
              >
                {word}
              </span>
            )
          })}
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-2xl text-[16px] md:text-[18px] text-white/55 font-normal leading-relaxed mb-10 font-sans"
        >
          The AI-powered support platform that handles 73% of conversations automatically — so your team can focus on what actually matters.
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-4 mb-16"
        >
          <Link href="/workspaces">
            <button className="bg-indigo-500 hover:bg-indigo-400 text-white px-7 py-3.5 rounded-lg font-medium text-[15px] transition-all hover:shadow-[0_0_25px_rgba(99,102,241,0.5)] cursor-pointer">
              Start Free — No card required
            </button>
          </Link>
          <Link href="/overview">
            <button className="border border-white/10 text-white/80 hover:text-white hover:border-white/20 bg-white/2 hover:bg-white/5 px-7 py-3.5 rounded-lg font-medium text-[15px] flex items-center gap-2 transition-all cursor-pointer">
              <PlayCircle size={18} /> Watch 2-min demo
            </button>
          </Link>
        </motion.div>

        {/* Social Proof */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col items-center gap-4 mb-20"
        >
          <div className="flex items-center gap-3">
            {/* Overlapping Avatars */}
            <div className="flex -space-x-2.5">
              {[
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80",
                "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80",
                "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80",
                "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80",
                "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=80&q=80",
              ].map((src, i) => (
                <Image 
                  key={i} 
                  src={src} 
                  alt={`User avatar ${i + 1}`} 
                  width={32}
                  height={32}
                  priority={true}
                  className="h-8 w-8 rounded-full border-2 border-[#050508] object-cover" 
                />
              ))}
            </div>
            
            <div className="flex items-center gap-1.5 text-xs text-white/60">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => <Star key={i} size={12} className="fill-current" />)}
              </div>
              <span>&ldquo;Best support tool we&apos;ve used&rdquo;</span>
            </div>
          </div>

          <div className="text-[11px] font-semibold uppercase tracking-wider text-white/35">
            Trusted by 2,400+ teams including
          </div>

          {/* Grayscale Partner logos */}
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 opacity-40 select-none">
            {["Shopify", "Notion", "Stripe", "Linear", "Vercel"].map((logo) => (
              <span key={logo} className="text-white text-sm font-semibold tracking-wider hover:opacity-100 hover:text-indigo-400 transition-all duration-200">
                {logo}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Tilted perspective Dashboard Mockup */}
        <div className="relative w-full max-w-5xl">
          {/* Slow floating glow behind the dashboard */}
          <motion.div 
            animate={{ y: [10, -10, 10] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[60%] bg-gradient-to-r from-indigo-500/30 to-purple-500/30 blur-[100px] -z-10 rounded-full"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full rounded-2xl border border-white/[0.08] bg-[#0d0d14]/70 p-3 shadow-[0_40px_100px_-20px_rgba(99,102,241,0.25),0_0_0_1px_rgba(255,255,255,0.05)]"
            style={{
              transform: "perspective(1200px) rotateX(6deg)",
              transformStyle: "preserve-3d"
            }}
          >
            {/* Header Controls */}
            <div className="h-6 w-full flex items-center gap-1.5 px-3 mb-3 shrink-0">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/40" />
              <div className="w-2.5 h-2.5 rounded-full bg-green-500/40" />
              <div className="w-40 h-4 bg-white/5 rounded-full mx-auto" />
            </div>

            {/* Content Mock */}
            <div className="rounded-lg bg-[#050508] border border-white/5 overflow-hidden flex aspect-[16/9]">
              {/* Sidebar Mock */}
              <div className="w-[18%] border-r border-white/5 bg-[#0a0a0f] p-3 flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded bg-indigo-500 flex items-center justify-center text-white text-[10px] font-bold">SD</div>
                  <div className="h-3 w-16 bg-white/10 rounded" />
                </div>
                <div className="flex flex-col gap-2 mt-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center gap-2 py-1">
                      <div className="h-3.5 w-3.5 rounded-full bg-white/5" />
                      <div className={cn("h-2 rounded bg-white/10", i === 0 ? "w-12 bg-indigo-500/60" : "w-16")} />
                    </div>
                  ))}
                </div>
              </div>
              {/* Main Mock */}
              <div className="flex-1 p-5 flex flex-col gap-4">
                <div className="flex justify-between items-center">
                  <div className="h-5 w-28 bg-white/10 rounded" />
                  <div className="h-8 w-20 bg-indigo-500/20 border border-indigo-500/30 rounded" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="p-3 bg-white/[0.02] border border-white/5 rounded-lg flex flex-col gap-1.5">
                      <div className="h-2 w-12 bg-white/20 rounded" />
                      <div className="h-4 w-16 bg-white/10 rounded" />
                    </div>
                  ))}
                </div>
                <div className="flex-1 bg-white/[0.01] border border-white/5 rounded-lg p-3 flex flex-col gap-2">
                  <div className="h-3 w-28 bg-white/10 rounded" />
                  <div className="flex-1 flex gap-2">
                    <div className="w-[60%] border-r border-white/5 flex flex-col gap-2 pr-2">
                      <div className="h-2 w-full bg-white/5 rounded" />
                      <div className="h-2 w-[80%] bg-white/5 rounded" />
                      <div className="h-2 w-[90%] bg-white/5 rounded" />
                    </div>
                    <div className="flex-1 flex items-center justify-center">
                      <div className="h-16 w-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Badges */}
            {/* Top-Left */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -top-6 -left-6 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full px-4 py-1.5 text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md shadow-[0_10px_20px_rgba(16,185,129,0.15)]"
            >
              <CheckCircle2 size={14} className="text-emerald-400" />
              <span>✓ AI resolved</span>
            </motion.div>

            {/* Top-Right */}
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
              className="absolute -top-10 -right-6 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 rounded-full px-4 py-1.5 text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md shadow-[0_10px_20px_rgba(99,102,241,0.15)]"
            >
              <Zap size={14} className="text-indigo-400 fill-indigo-400/20" />
              <span>Response time: 1.2s</span>
            </motion.div>

            {/* Bottom-Right */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 0.5 }}
              className="absolute -bottom-4 -right-10 bg-purple-500/10 border border-purple-500/30 text-purple-300 rounded-full px-4 py-1.5 text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md shadow-[0_10px_20px_rgba(139,92,246,0.15)]"
            >
              <span className="text-purple-400">★</span>
              <span>CSAT 94.2% ↑</span>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
