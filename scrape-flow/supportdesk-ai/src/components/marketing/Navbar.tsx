"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, Menu, X, ArrowRight, MessageSquare, BarChart3, Inbox, BookOpen } from "lucide-react"
import { cn } from "@/lib/utils"

export function Navbar() {
  const [isScrolled, setIsScrolled] = React.useState(false)
  const [activeDropdown, setActiveDropdown] = React.useState<"product" | "solutions" | null>(null)
  const [isMobileOpen, setIsMobileOpen] = React.useState(false)

  React.useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const dropdownVariants = {
    hidden: { opacity: 0, y: 10, scale: 0.96 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { type: "spring" as const, stiffness: 300, damping: 24 }
    },
    exit: { opacity: 0, y: 8, scale: 0.96, transition: { duration: 0.15 } }
  }

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 h-[60px] z-50 transition-all duration-300 flex items-center border-b",
        isScrolled 
          ? "bg-[#050508]/85 backdrop-blur-md border-white/[0.06]" 
          : "bg-transparent border-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto w-full px-6 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center relative z-50">
          <Image src="/logo.png" alt="SupportLey" width={140} height={32} className="h-8 w-auto object-contain brightness-0 invert" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/70">
          {/* Product Dropdown Trigger */}
          <div 
            className="relative"
            onMouseEnter={() => setActiveDropdown("product")}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button className="flex items-center gap-1 hover:text-white transition-colors h-10 px-2 cursor-pointer">
              Product <ChevronDown size={14} className={cn("transition-transform duration-200", activeDropdown === "product" && "rotate-180")} />
            </button>

            <AnimatePresence>
              {activeDropdown === "product" && (
                <motion.div
                  variants={dropdownVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="absolute top-10 left-1/2 -translate-x-1/2 w-[380px] bg-[#0d0d14] border border-white/10 rounded-xl p-4 shadow-[0_10px_40px_rgba(0,0,0,0.5)] overflow-hidden"
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-white/40 mb-2 px-2">
                    Platform
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Link href="/workspaces" className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-white/5 transition-colors">
                      <MessageSquare size={16} className="text-indigo-400 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-white text-xs font-semibold">AI Chatbot</div>
                        <div className="text-[10px] text-white/50 mt-0.5">Deploy in mins</div>
                      </div>
                    </Link>
                    <Link href="/workspaces" className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-white/5 transition-colors">
                      <BarChart3 size={16} className="text-indigo-400 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-white text-xs font-semibold">Analytics</div>
                        <div className="text-[10px] text-white/50 mt-0.5">Real-time data</div>
                      </div>
                    </Link>
                    <Link href="/workspaces" className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-white/5 transition-colors">
                      <Inbox size={16} className="text-indigo-400 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-white text-xs font-semibold">Inbox</div>
                        <div className="text-[10px] text-white/50 mt-0.5">Team inbox</div>
                      </div>
                    </Link>
                    <Link href="/workspaces" className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-white/5 transition-colors">
                      <BookOpen size={16} className="text-indigo-400 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-white text-xs font-semibold">Knowledge</div>
                        <div className="text-[10px] text-white/50 mt-0.5">Base docs</div>
                      </div>
                    </Link>
                  </div>
                  <div className="mt-3 pt-3 border-t border-white/5 px-2 flex justify-between items-center text-[11px] text-indigo-400 font-semibold hover:text-indigo-300 transition-colors">
                    <Link href="/workspaces">🆕 What&apos;s New in v2.4 →</Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Solutions Dropdown Trigger */}
          <div 
            className="relative"
            onMouseEnter={() => setActiveDropdown("solutions")}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button className="flex items-center gap-1 hover:text-white transition-colors h-10 px-2 cursor-pointer">
              Solutions <ChevronDown size={14} className={cn("transition-transform duration-200", activeDropdown === "solutions" && "rotate-180")} />
            </button>

            <AnimatePresence>
              {activeDropdown === "solutions" && (
                <motion.div
                  variants={dropdownVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="absolute top-10 left-1/2 -translate-x-1/2 w-[280px] bg-[#0d0d14] border border-white/10 rounded-xl p-3 shadow-[0_10px_40px_rgba(0,0,0,0.5)] overflow-hidden"
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-white/40 mb-1 px-2">
                    Industries
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {["E-commerce", "SaaS", "Healthcare", "Finance", "Education", "Agencies"].map((sol) => (
                      <Link 
                        key={sol} 
                        href="/workspaces" 
                        className="px-2 py-1.5 rounded-md hover:bg-white/5 text-xs text-white hover:text-indigo-400 transition-all"
                      >
                        {sol}
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link href="#pricing" className="hover:text-white transition-colors px-2">Pricing</Link>
          <Link href="/workspaces" className="hover:text-white transition-colors px-2">Docs</Link>
          <Link href="/workspaces" className="hover:text-white transition-colors px-2">Changelog</Link>
        </nav>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-4">
          <Link href="/workspaces" className="text-sm font-medium text-white/80 hover:text-white transition-colors">
            Login
          </Link>
          <Link href="/workspaces">
            <button className="bg-indigo-500 hover:bg-indigo-400 text-white px-4 py-2 rounded-lg font-medium text-[13px] transition-all hover:shadow-[0_0_15px_rgba(99,102,241,0.5)] flex items-center gap-1">
              Start Free <ArrowRight size={14} />
            </button>
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button 
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="md:hidden text-white/80 hover:text-white p-1 relative z-50 cursor-pointer"
        >
          {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-[#050508] z-40 pt-[80px] px-6 flex flex-col gap-6"
          >
            <nav className="flex flex-col gap-4 text-lg font-medium text-white/80">
              <div className="border-b border-white/5 pb-2">
                <span className="text-xs uppercase tracking-wider text-white/40 block mb-2">Platform</span>
                <div className="grid grid-cols-2 gap-2 pl-2">
                  <Link href="/workspaces" onClick={() => setIsMobileOpen(false)} className="text-sm text-white">💬 AI Chatbot</Link>
                  <Link href="/workspaces" onClick={() => setIsMobileOpen(false)} className="text-sm text-white">📊 Analytics</Link>
                  <Link href="/workspaces" onClick={() => setIsMobileOpen(false)} className="text-sm text-white">📥 Inbox</Link>
                  <Link href="/workspaces" onClick={() => setIsMobileOpen(false)} className="text-sm text-white">🧠 Knowledge Base</Link>
                </div>
              </div>
              <div className="border-b border-white/5 pb-2">
                <span className="text-xs uppercase tracking-wider text-white/40 block mb-2">Solutions</span>
                <div className="grid grid-cols-2 gap-2 pl-2">
                  {["E-commerce", "SaaS", "Healthcare", "Finance", "Education", "Agencies"].map((sol) => (
                    <Link key={sol} href="/workspaces" onClick={() => setIsMobileOpen(false)} className="text-sm text-white">
                      {sol}
                    </Link>
                  ))}
                </div>
              </div>
              <Link href="#pricing" onClick={() => setIsMobileOpen(false)} className="hover:text-white">Pricing</Link>
              <Link href="/workspaces" onClick={() => setIsMobileOpen(false)} className="hover:text-white">Docs</Link>
              <Link href="/workspaces" onClick={() => setIsMobileOpen(false)} className="hover:text-white">Changelog</Link>
            </nav>

            <div className="flex flex-col gap-3 mt-auto mb-10">
              <Link href="/workspaces" onClick={() => setIsMobileOpen(false)}>
                <button className="w-full border border-white/10 text-white hover:bg-white/5 py-3 rounded-lg font-medium text-[15px]">
                  Login
                </button>
              </Link>
              <Link href="/workspaces" onClick={() => setIsMobileOpen(false)}>
                <button className="w-full bg-indigo-500 hover:bg-indigo-400 text-white py-3 rounded-lg font-medium text-[15px] shadow-[0_0_20px_rgba(99,102,241,0.4)]">
                  Start Free — No card required
                </button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
