"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  LayoutDashboard,
  MessageSquare,
  BarChart3,
  Bot,
  Users,
  CreditCard,
  Settings,
  Menu,
  ChevronLeft,
  ChevronDown,
  Palette,
  Zap,
  BookOpen,
  Code2,
  X,
  User,
  LogOut
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { WorkspaceSwitcher } from "./WorkspaceSwitcher"
import { useWorkspaces } from "@/context/WorkspaceContext"
import { useBreakpoint } from "@/hooks/useBreakpoint"
import { useClickOutside } from "@/lib/useClickOutside"
import { useAuth } from "@/context/AuthContext"

interface SidebarProps {
  isCollapsed: boolean
  setIsCollapsed: (value: boolean) => void
  isMobileOpen?: boolean
  onMobileToggle?: () => void
}

interface NavSubItem {
  name: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  href: string
}

interface NavItem {
  name: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  href: string
  subItems?: NavSubItem[]
}

interface NavGroup {
  label: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    label: "Main",
    items: [
      { name: "Overview", icon: LayoutDashboard, href: "/overview" },
      { name: "Conversations", icon: MessageSquare, href: "/conversations" },
      { name: "Analytics", icon: BarChart3, href: "/analytics" },
    ]
  },
  {
    label: "Chatbot",
    items: [
      { 
        name: "Configuration", 
        icon: Bot, 
        href: "/chatbot",
        subItems: [
          { name: "Appearance", icon: Palette, href: "/chatbot/appearance" },
          { name: "Behavior", icon: Zap, href: "/chatbot/behavior" },
          { name: "Knowledge Base", icon: BookOpen, href: "/chatbot/knowledge-base" },
          { name: "Installation", icon: Code2, href: "/chatbot/installation" },
        ]
      },
    ]
  },
  {
    label: "Organization",
    items: [
      { name: "Team", icon: Users, href: "/team" },
      { name: "Billing", icon: CreditCard, href: "/billing" },
      { name: "Settings", icon: Settings, href: "/settings" },
    ]
  }
]

export function Sidebar({ isCollapsed, setIsCollapsed, isMobileOpen, onMobileToggle }: SidebarProps) {
  const pathname = usePathname()
  const { user } = useAuth()
  const userInitials = user?.name ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) : ""
  const [expandedGroups, setExpandedGroups] = React.useState<Record<string, boolean>>({
    Configuration: true
  })
  const { isMobile } = useBreakpoint()

  // Profile dropdown state
  const [profileOpen, setProfileOpen] = React.useState(false)
  const [signOutConfirm, setSignOutConfirm] = React.useState(false)
  const profileRef = React.useRef<HTMLDivElement>(null)

  useClickOutside(profileRef, () => {
    setProfileOpen(false)
    setSignOutConfirm(false)
  })

  // WorkspaceSwitcher State Hook
  const { workspaces, currentWorkspaceId, currentWorkspace, switchWorkspace, createWorkspace } = useWorkspaces()

  const toggleGroup = (name: string) => {
    setExpandedGroups(prev => ({ ...prev, [name]: !prev[name] }))
  }

  const sidebarContent = (
    <>
      {/* Top of Sidebar: Workspace Switcher Header */}
      <div className={cn(
        "sidebar-top shrink-0 z-[100]",
        isMobile ? "flex items-stretch" : "border-b border-white/5 relative"
      )}>
        {isMobile ? (
          <>
            <div className="flex-1 min-w-0">
              <WorkspaceSwitcher
                workspaces={workspaces}
                currentWorkspaceId={currentWorkspaceId || ""}
                onSwitch={switchWorkspace}
                onCreate={createWorkspace}
                collapsed={false}
              />
            </div>
            <div className="flex items-center shrink-0 bg-white/[0.03] border-b border-white/[0.06]">
              <button
                onClick={onMobileToggle}
                className="text-white/50 hover:text-white p-3 cursor-pointer transition-colors hover:bg-white/[0.04] h-[52px] flex items-center justify-center"
                aria-label="Close sidebar"
              >
                <X size={18} />
              </button>
            </div>
          </>
        ) : (
          <WorkspaceSwitcher
            workspaces={workspaces}
            currentWorkspaceId={currentWorkspaceId || ""}
            onSwitch={switchWorkspace}
            onCreate={createWorkspace}
            collapsed={isCollapsed}
          />
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 py-4 flex flex-col gap-6 px-3 overflow-y-auto overflow-x-hidden scrollbar-hide">
        {navGroups.map((group, groupIdx) => (
          <div key={groupIdx} className="flex flex-col gap-1">
            {(!isCollapsed || isMobile) && (
              <span className="px-2 text-[11px] font-medium uppercase tracking-widest text-[var(--text-muted)] mb-1">
                {group.label}
              </span>
            )}
            {group.items.map((item, itemIdx) => {
              const isActive = pathname === item.href || (item.subItems && item.subItems.some(sub => pathname.startsWith(sub.href)))
              
              return (
                <div key={itemIdx}>
                  {item.subItems ? (
                    <button
                      onClick={() => (!isCollapsed || isMobile) && toggleGroup(item.name)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-md px-3 py-2 text-sm transition-colors cursor-pointer",
                        isActive 
                          ? "bg-[var(--sidebar-active)] text-white font-medium" 
                          : "hover:bg-[var(--sidebar-hover)] hover:text-white",
                        (isCollapsed && !isMobile) && "justify-center px-0"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon size={18} className="shrink-0" />
                        {(!isCollapsed || isMobile) && <span>{item.name}</span>}
                      </div>
                      {(!isCollapsed || isMobile) && (
                        <ChevronDown 
                          size={16} 
                          className={cn(
                            "transition-transform",
                            expandedGroups[item.name] ? "rotate-180" : ""
                          )} 
                        />
                      )}
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={() => isMobile && onMobileToggle?.()}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                        isActive 
                          ? "bg-[var(--sidebar-active)] text-white font-medium" 
                          : "hover:bg-[var(--sidebar-hover)] hover:text-white",
                        (isCollapsed && !isMobile) && "justify-center px-0"
                      )}
                    >
                      <item.icon size={18} className="shrink-0" />
                      {(!isCollapsed || isMobile) && <span>{item.name}</span>}
                    </Link>
                  )}

                  {/* SubItems */}
                  {(!isCollapsed || isMobile) && item.subItems && (
                    <AnimatePresence>
                      {expandedGroups[item.name] && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden mt-1 flex flex-col gap-1 pl-9"
                        >
                          {item.subItems.map((sub, subIdx) => {
                            const isSubActive = pathname === sub.href
                            return (
                              <Link
                                key={subIdx}
                                href={sub.href}
                                className={cn(
                                  "flex items-center gap-2 rounded-md py-1.5 px-2 text-sm transition-colors",
                                  isSubActive
                                    ? "text-[var(--brand-primary)] font-medium"
                                    : "text-[var(--text-muted)] hover:text-white"
                                )}
                              >
                                <sub.icon size={14} />
                                <span>{sub.name}</span>
                              </Link>
                            )
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {/* User Profile + Sidebar Collapse Toggle (Bottom) */}
      <div className="p-3 mt-auto shrink-0 border-t border-[#1e293b] flex flex-col gap-2.5 overflow-visible">
        <div className="relative" ref={profileRef}>
          <button onClick={() => setProfileOpen(!profileOpen)} className={cn(
            "flex w-full items-center gap-3 rounded-md p-2 transition-colors hover:bg-[var(--sidebar-hover)] hover:text-white cursor-pointer",
            (isCollapsed && !isMobile) && "justify-center"
          )}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-white font-bold text-sm">
              {userInitials}
            </div>
            {(!isCollapsed || isMobile) && (
              <div className="flex flex-col items-start overflow-hidden">
                <span className="text-sm font-medium text-white truncate w-full text-left font-sans">{user?.name || ""}</span>
                <span className="text-xs text-[var(--text-muted)] truncate w-full text-left">Admin</span>
              </div>
            )}
          </button>

          {/* Profile Dropdown */}
          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -8 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 } as any}
                className="absolute bottom-full left-0 mb-2 w-[220px] z-[200] bg-[#111118] border border-[#1e293b] rounded-xl shadow-2xl overflow-hidden py-1"
              >
                <div className="px-4 py-3 border-b border-[#1e293b]">
                  <p className="text-xs font-semibold text-white">{user?.name || ""}</p>
                  <p className="text-[10px] text-[var(--text-muted)]">{user?.email || ""}</p>
                </div>
                <div className="py-1">
                  <Link href="/settings" onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-white transition-colors cursor-pointer">
                    <User size={14} /> Profile Settings
                  </Link>
                  <Link href="/team" onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-white transition-colors cursor-pointer">
                    <Users size={14} /> Team Members
                  </Link>
                  <Link href="/billing" onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-white transition-colors cursor-pointer">
                    <CreditCard size={14} /> Billing & Plan
                  </Link>
                </div>
                <div className="border-t border-[#1e293b] py-1">
                  <Link href="/settings" onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-white transition-colors cursor-pointer">
                    <Settings size={14} /> Workspace Settings
                  </Link>
                </div>
                <div className="border-t border-[#1e293b] py-1">
                  <button onClick={() => {
                    if (signOutConfirm) {
                      alert("Sign out initiated...")
                      setProfileOpen(false)
                      setSignOutConfirm(false)
                    } else {
                      setSignOutConfirm(true)
                    }
                  }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer text-left">
                    <LogOut size={14} />
                    {signOutConfirm ? "Are you sure?" : "Sign Out"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Toggle Expand/Collapse Sidebar (desktop only) */}
        {!isMobile && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-white justify-center py-1.5 border border-white/5 text-[10px] rounded-lg shrink-0 cursor-pointer"
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            {isCollapsed ? <Menu size={14} /> : <div className="flex items-center gap-1.5 font-semibold"><ChevronLeft size={14} /> Collapse Panel</div>}
          </Button>
        )}
      </div>
    </>
  )

  // Mobile: render as overlay drawer
  if (isMobile) {
    return (
      <>
        {/* Backdrop */}
        {isMobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={onMobileToggle}
          />
        )}
        {/* Drawer */}
        <div
          className={cn(
            "fixed left-0 top-0 z-[60] flex h-screen flex-col border-r border-[#1e293b] bg-[var(--sidebar-bg)] text-[var(--sidebar-text)] transition-all duration-300 ease-in-out w-[280px]",
            isMobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {sidebarContent}
        </div>
      </>
    )
  }

  return (
    <motion.aside
      layout
      initial={{ width: 240 }}
      animate={{ width: isCollapsed ? 64 : 240 }}
      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
      className="fixed left-0 top-0 z-50 flex h-screen flex-col border-r border-[#1e293b] bg-[var(--sidebar-bg)] text-[var(--sidebar-text)]"
    >
      {sidebarContent}
    </motion.aside>
  )
}
