"use client"

import * as React from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { useTheme } from "next-themes"
import { 
  User, Settings, CreditCard, Building2, HelpCircle, 
  Sparkles, ExternalLink, Sun, Moon, LogOut, ChevronDown 
} from "lucide-react"
import { useClickOutside } from "@/lib/useClickOutside"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"

export interface ProfileDropdownProps {
  user: {
    name: string;
    email: string;
    avatar?: string;
    plan: 'starter' | 'pro' | 'enterprise';
    initials: string;
  };
}

export function ProfileDropdown({ user }: ProfileDropdownProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [showSignOutConfirm, setShowSignOutConfirm] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const { theme, setTheme } = useTheme()

  useClickOutside(containerRef, () => {
    setIsOpen(false)
    setShowSignOutConfirm(false)
  })

  // Close dropdown on Escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false)
        setShowSignOutConfirm(false)
        triggerRef.current?.focus()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen])

  const toggleDropdown = () => {
    setIsOpen(!isOpen)
    setShowSignOutConfirm(false)
  }

  // Handle menu accessibility keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      toggleDropdown()
    }
  }

  const handleSignOut = () => {
    if (showSignOutConfirm) {
      alert("Sign out initiated...")
      setIsOpen(false)
      setShowSignOutConfirm(false)
    } else {
      setShowSignOutConfirm(true)
    }
  }

  // Get plan badge styling
  const getPlanBadge = () => {
    switch (user.plan) {
      case 'pro':
        return {
          bg: "bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300",
          text: "Pro"
        }
      case 'enterprise':
        return {
          bg: "bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300",
          text: "Enterprise"
        }
      default:
        return {
          bg: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300",
          text: "Starter"
        }
    }
  }

  const badge = getPlanBadge()

  return (
    <div className="relative" ref={containerRef}>
      {/* Trigger Button */}
      <button
        ref={triggerRef}
        onClick={toggleDropdown}
        onKeyDown={handleKeyDown}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="User menu"
        className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-muted/50 transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] cursor-pointer"
      >
        <Avatar className="h-8 w-8">
          {user.avatar && <AvatarImage src={user.avatar} className="object-cover" />}
          <AvatarFallback className="bg-[var(--brand-primary)] text-white text-xs font-bold font-heading">
            {user.initials}
          </AvatarFallback>
        </Avatar>
        <span className="hidden md:inline text-sm font-medium text-foreground select-none">
          {user.name}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown size={14} className="text-muted-foreground" />
        </motion.div>
      </button>

      {/* Dropdown Menu Popup */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 } as any}
            role="menu"
            className="absolute top-[calc(100%+8px)] right-0 w-[280px] z-[200] bg-background border border-border rounded-xl shadow-lg overflow-hidden py-1"
          >
            {/* Header info */}
            <div className="p-4 flex items-center gap-3 relative">
              <Avatar className="h-10 w-10">
                {user.avatar && <AvatarImage src={user.avatar} className="object-cover" />}
                <AvatarFallback className="bg-[var(--brand-primary)] text-white text-xs font-bold font-heading">
                  {user.initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 pr-8">
                <span className="block text-xs font-semibold text-foreground truncate">{user.name}</span>
                <span className="block text-[11px] text-muted-foreground truncate">{user.email}</span>
              </div>
              <span className={cn("absolute top-3.5 right-4 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full", badge.bg)}>
                {badge.text}
              </span>
            </div>

            <Separator className="my-1" />

            {/* SECTION 1: Account */}
            <div className="py-1">
              <span className="block text-[9px] font-bold tracking-widest text-muted-foreground uppercase px-4 py-1.5">Account</span>
              
              <Link href="/settings" onClick={() => setIsOpen(false)} role="menuitem" className="flex items-center gap-2.5 mx-1.5 px-3 py-2 rounded-lg text-xs text-foreground hover:bg-accent hover:text-accent-foreground transition-all cursor-pointer font-medium">
                <User size={14} className="text-muted-foreground" />
                Profile Settings
              </Link>
              
              <Link href="/settings" onClick={() => setIsOpen(false)} role="menuitem" className="flex items-center gap-2.5 mx-1.5 px-3 py-2 rounded-lg text-xs text-foreground hover:bg-accent hover:text-accent-foreground transition-all cursor-pointer font-medium">
                <Settings size={14} className="text-muted-foreground" />
                Workspace Settings
              </Link>

              <Link href="/billing" onClick={() => setIsOpen(false)} role="menuitem" className="flex items-center gap-2.5 mx-1.5 px-3 py-2 rounded-lg text-xs text-foreground hover:bg-accent hover:text-accent-foreground transition-all cursor-pointer font-medium">
                <CreditCard size={14} className="text-muted-foreground" />
                Billing & Plan
                <span className={cn("ml-auto text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded", badge.bg)}>
                  {badge.text}
                </span>
              </Link>
            </div>

            <Separator className="my-1" />

            {/* SECTION 2: Support */}
            <div className="py-1">
              <span className="block text-[9px] font-bold tracking-widest text-muted-foreground uppercase px-4 py-1.5">Support</span>
              
              <a href="https://docs.yourdomain.com" target="_blank" rel="noopener noreferrer" onClick={() => setIsOpen(false)} role="menuitem" className="flex items-center gap-2.5 mx-1.5 px-3 py-2 rounded-lg text-xs text-foreground hover:bg-accent hover:text-accent-foreground transition-all cursor-pointer font-medium">
                <HelpCircle size={14} className="text-muted-foreground" />
                Documentation
                <ExternalLink size={11} className="ml-auto text-muted-foreground" />
              </a>

              <a href="https://changelog.yourdomain.com" target="_blank" rel="noopener noreferrer" onClick={() => setIsOpen(false)} role="menuitem" className="flex items-center gap-2.5 mx-1.5 px-3 py-2 rounded-lg text-xs text-foreground hover:bg-accent hover:text-accent-foreground transition-all cursor-pointer font-medium">
                <Sparkles size={14} className="text-muted-foreground" />
                What's New
                <span className="ml-auto bg-green-500/10 text-green-700 dark:text-green-400 text-[9px] font-bold px-1.5 py-0.5 rounded">3 new</span>
              </a>

              <a href="https://status.yourdomain.com" target="_blank" rel="noopener noreferrer" onClick={() => setIsOpen(false)} role="menuitem" className="flex items-center gap-2.5 mx-1.5 px-3 py-2 rounded-lg text-xs text-foreground hover:bg-accent hover:text-accent-foreground transition-all cursor-pointer font-medium">
                <Building2 size={14} className="text-muted-foreground" />
                System Status
                <span className="ml-auto text-[9px] text-green-600 dark:text-green-400 font-bold flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500" /> Operational
                </span>
              </a>
            </div>

            <Separator className="my-1" />

            {/* SECTION 3: Misc */}
            <div className="py-1">
              <button
                onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                role="menuitem"
                className="w-[calc(100%-12px)] flex items-center gap-2.5 mx-1.5 px-3 py-2 rounded-lg text-xs text-foreground hover:bg-accent hover:text-accent-foreground transition-all cursor-pointer text-left font-medium"
              >
                {theme === "dark" ? (
                  <>
                    <Sun size={14} className="text-muted-foreground" />
                    Light Mode
                  </>
                ) : (
                  <>
                    <Moon size={14} className="text-muted-foreground" />
                    Dark Mode
                  </>
                )}
              </button>

              <button
                onClick={handleSignOut}
                role="menuitem"
                className="w-[calc(100%-12px)] flex items-center gap-2.5 mx-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-500 hover:bg-red-500/10 transition-all cursor-pointer text-left"
              >
                <LogOut size={14} className="text-red-500" />
                {showSignOutConfirm ? "Are you sure?" : "Sign Out"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
