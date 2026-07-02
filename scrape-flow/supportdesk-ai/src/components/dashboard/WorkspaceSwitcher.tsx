"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  ChevronsUpDown, Check, Plus, Settings, Search, X, Loader2, Sparkles, Building2
} from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  color: string;
  initials: string;
  plan: 'starter' | 'pro' | 'enterprise';
  role: string;
  memberEmail?: string;
  isOwned: boolean;
  membersCount: number;
}

interface WorkspaceSwitcherProps {
  workspaces: Workspace[];
  currentWorkspaceId: string;
  onSwitch: (workspaceId: string) => void;
  onCreate?: (name: string) => Promise<Workspace | null>;
  collapsed?: boolean;
}

export function getWorkspaceColor(name: string): string {
  const colors = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899']
  const index = name.charCodeAt(0) % colors.length
  return colors[index]
}

const planBadgeDetails = {
  starter: { label: 'Free', bg: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.4)' },
  pro: { label: 'Pro', bg: 'rgba(99,102,241,0.15)', color: '#818cf8' },
  enterprise: { label: 'Enterprise', bg: 'rgba(245,158,11,0.15)', color: '#fbbf24' },
}

export function WorkspaceSwitcher({
  workspaces,
  currentWorkspaceId,
  onSwitch,
  onCreate,
  collapsed = false
}: WorkspaceSwitcherProps) {
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => { setMounted(true) }, [])
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState('')
  const [switchingId, setSwitchingId] = React.useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [toastMessage, setToastMessage] = React.useState<string | null>(null)

  // Create Workspace Form States
  const [newWsName, setNewWsName] = React.useState("")
  const [newWsSlug, setNewWsSlug] = React.useState("")
  const [newWsColor, setNewWsColor] = React.useState("#6366f1")

  // Keyboard navigation focus index
  const [focusIndex, setFocusIndex] = React.useState(0)

  const queryClient = useQueryClient()
  const router = useRouter()
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const dropdownRef = React.useRef<HTMLDivElement>(null)
  const searchInputRef = React.useRef<HTMLInputElement>(null)

  const currentWorkspace = workspaces.find(w => w.id === currentWorkspaceId) || workspaces[0]
  const ownedWorkspaces = workspaces.filter(w => w.isOwned)
  const invitedWorkspaces = workspaces.filter(w => !w.isOwned)
  const showSearch = workspaces.length > 3

  const filteredOwned = ownedWorkspaces.filter(w =>
    w.name.toLowerCase().includes(search.toLowerCase())
  )
  const filteredInvited = invitedWorkspaces.filter(w =>
    w.name.toLowerCase().includes(search.toLowerCase())
  )

  const allFilteredItems = [...filteredOwned, ...filteredInvited]

  // Slug generator
  React.useEffect(() => {
    setNewWsSlug(newWsName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""))
  }, [newWsName])

  // Handle switching
  const handleSwitch = async (workspaceId: string, workspaceObj?: Workspace) => {
    const ws = workspaceObj || workspaces.find(w => w.id === workspaceId)
    if (!ws) return
    setSwitchingId(workspaceId)
    setToastMessage(`Switching to ${ws.name}...`)

    localStorage.setItem('currentWorkspaceId', workspaceId)

    // Invalidate query cache
    try {
      await queryClient.cancelQueries()
      queryClient.clear()
    } catch (err) {
      console.warn("Query client clear failed", err)
    }

    setTimeout(() => {
      onSwitch(workspaceId)
      setSwitchingId(null)
      setToastMessage(`Switched to ${ws.name}`)
      setOpen(false)
      router.push('/overview')
      setTimeout(() => setToastMessage(null), 2500)
    }, 1200)
  }

  // Create workspace handler
  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newWsName.trim() || !onCreate) return

    setIsModalOpen(false)
    const name = newWsName.trim()
    setNewWsName("")
    const newWs = await onCreate(name)
    if (newWs) {
      handleSwitch(newWs.id, newWs)
    }
  }

  // Keyboard controls listener
  React.useEffect(() => {
    if (!open) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
      } else if (e.key === "ArrowDown") {
        e.preventDefault()
        setFocusIndex(prev => (prev + 1) % (allFilteredItems.length + 2)) // +2 for Create and Manage items
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setFocusIndex(prev => (prev - 1 + allFilteredItems.length + 2) % (allFilteredItems.length + 2))
      } else if (e.key === "Enter") {
        e.preventDefault()
        if (focusIndex < allFilteredItems.length) {
          handleSwitch(allFilteredItems[focusIndex].id)
        } else if (focusIndex === allFilteredItems.length) {
          setIsModalOpen(true)
        } else {
          router.push('/workspaces')
          setOpen(false)
        }
      } else if (e.key === "/") {
        if (document.activeElement !== searchInputRef.current) {
          e.preventDefault()
          searchInputRef.current?.focus()
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open, focusIndex, allFilteredItems])

  // Click outside listener
  React.useEffect(() => {
    const clickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current && 
        !dropdownRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", clickOutside)
    return () => document.removeEventListener("mousedown", clickOutside)
  }, [])

  if (!mounted || workspaces.length === 0) {
    return (
      <div className="w-full">
        <div className="flex w-full items-center justify-between px-3 py-2 bg-white/[0.03] border-b border-white/[0.06] h-[52px]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-indigo-500/50 animate-pulse shrink-0" />
            {!collapsed && (
              <div className="flex flex-col gap-1.5">
                <div className="h-3 w-24 bg-white/10 rounded animate-pulse" />
                <div className="h-2 w-14 bg-white/5 rounded animate-pulse" />
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full">
      {/* Switcher Trigger Button */}
      <button
        ref={triggerRef}
        onClick={() => setOpen(!open)}
        className={cn(
          "flex w-full items-center justify-between px-3 py-2 bg-white/[0.03] border-b border-white/[0.06] hover:bg-white/[0.07] transition-all cursor-pointer h-[52px]",
          open && "bg-white/[0.12]",
          collapsed && "justify-center px-0"
        )}
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          {mounted ? (
            <>
              <div 
                className="h-8 w-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shrink-0 select-none"
                style={{ backgroundColor: currentWorkspace.color || getWorkspaceColor(currentWorkspace.name) }}
              >
                {currentWorkspace.initials}
              </div>
              {!collapsed && (
                <div className="text-left flex flex-col items-start overflow-hidden">
                  <span className="text-xs font-semibold text-white truncate max-w-[130px]">
                    {currentWorkspace.name}
                  </span>
                  <span className="text-[10px] text-white/40 uppercase font-bold tracking-wider">
                    {currentWorkspace.plan} Plan
                  </span>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="h-8 w-8 rounded-lg bg-indigo-500/50 animate-pulse shrink-0" />
              {!collapsed && (
                <div className="flex flex-col gap-1.5">
                  <div className="h-3 w-24 bg-white/10 rounded animate-pulse" />
                  <div className="h-2 w-14 bg-white/5 rounded animate-pulse" />
                </div>
              )}
            </>
          )}
        </div>
        {!collapsed && (
          <div className="flex items-center gap-1 text-white/40">
            {switchingId ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <ChevronsUpDown size={14} />
            )}
          </div>
        )}
      </button>

      {/* Switcher Dropdown Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={dropdownRef}
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className={cn(
              "absolute left-2 w-[280px] bg-[#0d0d14] border border-white/10 rounded-xl p-1 shadow-[0_10px_30px_rgba(0,0,0,0.5)] z-[100] mt-1",
              collapsed ? "fixed left-[72px] top-2" : "top-full"
            )}
          >
            {/* Search workspaces */}
            {showSearch && (
              <div className="relative p-1 mb-1 border-b border-white/5 flex items-center gap-1.5">
                <Search size={12} className="absolute left-3 text-white/30" />
                <input
                  ref={searchInputRef}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setFocusIndex(0)
                  }}
                  placeholder="Search workspaces..."
                  className="w-full bg-[#050508] border border-white/5 rounded-md pl-7 pr-3 py-1 text-xs text-white focus:outline-none focus:border-indigo-500/50"
                />
              </div>
            )}

            {/* Workspaces Scroll Area */}
            <div className="max-h-[220px] overflow-y-auto py-1 flex flex-col gap-0.5">
              {/* Owned Workspaces */}
              {filteredOwned.length > 0 && (
                <>
                  <div className="text-[10px] uppercase tracking-wider font-bold text-white/35 px-2.5 py-1 text-left">
                    Your Workspaces
                  </div>
                  {filteredOwned.map((ws, index) => {
                    const isActive = ws.id === currentWorkspaceId
                    const isFocused = index === focusIndex
                    const badge = planBadgeDetails[ws.plan]
                    return (
                      <button
                        key={ws.id}
                        onClick={() => handleSwitch(ws.id)}
                        className={cn(
                          "w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left cursor-pointer transition-colors text-xs gap-2",
                          isActive ? "bg-indigo-500/12 text-white" : "text-white/70 hover:bg-white/5",
                          isFocused && "bg-white/[0.08]"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <div 
                            className="h-6 w-6 rounded text-white font-bold text-[10px] flex items-center justify-center"
                            style={{ backgroundColor: ws.color || getWorkspaceColor(ws.name) }}
                          >
                            {ws.initials}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-semibold">{ws.name}</span>
                            <span className="text-[9px] text-white/40">{ws.memberEmail}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isActive && <Check size={12} className="text-indigo-400" />}
                          <span 
                            className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase shrink-0" 
                            style={{ backgroundColor: badge.bg, color: badge.color }}
                          >
                            {badge.label}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </>
              )}

              {/* Invited Workspaces */}
              {filteredInvited.length > 0 && (
                <>
                  <div className="text-[10px] uppercase tracking-wider font-bold text-white/35 px-2.5 py-1 text-left mt-2">
                    Invited To
                  </div>
                  {filteredInvited.map((ws, index) => {
                    const globalIdx = filteredOwned.length + index
                    const isActive = ws.id === currentWorkspaceId
                    const isFocused = globalIdx === focusIndex
                    const badge = planBadgeDetails[ws.plan]
                    return (
                      <button
                        key={ws.id}
                        onClick={() => handleSwitch(ws.id)}
                        className={cn(
                          "w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left cursor-pointer transition-colors text-xs gap-2",
                          isActive ? "bg-indigo-500/12 text-white" : "text-white/70 hover:bg-white/5",
                          isFocused && "bg-white/[0.08]"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <div 
                            className="h-6 w-6 rounded text-white font-bold text-[10px] flex items-center justify-center"
                            style={{ backgroundColor: ws.color || getWorkspaceColor(ws.name) }}
                          >
                            {ws.initials}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-semibold">{ws.name}</span>
                            <span className="text-[9px] text-white/40">invited by partner</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isActive && <Check size={12} className="text-indigo-400" />}
                          <span 
                            className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase shrink-0" 
                            style={{ backgroundColor: badge.bg, color: badge.color }}
                          >
                            {badge.label}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </>
              )}

              {allFilteredItems.length === 0 && (
                <div className="p-3 text-[10px] text-white/40 text-center">
                  No workspaces found
                </div>
              )}
            </div>

            {/* Bottom Actions inside switcher */}
            <div className="border-t border-white/5 mt-1 pt-1 flex flex-col gap-0.5">
              <button
                onClick={() => {
                  setOpen(false)
                  setIsModalOpen(true)
                }}
                className={cn(
                  "w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs text-white/80 hover:bg-white/5 cursor-pointer font-medium",
                  focusIndex === allFilteredItems.length && "bg-white/[0.08]"
                )}
              >
                <Plus size={12} /> Create new workspace
              </button>
              <button
                onClick={() => {
                  setOpen(false)
                  router.push('/workspaces')
                }}
                className={cn(
                  "w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs text-white/80 hover:bg-white/5 cursor-pointer font-medium",
                  focusIndex === allFilteredItems.length + 1 && "bg-white/[0.08]"
                )}
              >
                <Settings size={12} /> Manage workspaces
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Switcher Toast Overlay */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 bg-[#0d0d14] border border-white/10 rounded-xl px-4 py-2.5 shadow-2xl flex items-center gap-2.5 z-[100] text-xs">
          <Loader2 size={14} className="animate-spin text-indigo-400 shrink-0" />
          <span className="text-white font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Create Workspace Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl p-6 bg-background border border-border">
          <DialogHeader className="text-left mb-4 flex justify-between items-start">
            <DialogTitle className="font-heading text-lg font-bold flex items-center gap-2 text-foreground">
              <Building2 size={18} className="text-indigo-500" /> Create new workspace
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateWorkspace} className="space-y-5">
            {/* Name input */}
            <div className="space-y-2 text-left">
              <label className="text-xs text-muted-foreground font-semibold">Workspace Name</label>
              <Input
                value={newWsName}
                onChange={(e) => setNewWsName(e.target.value)}
                placeholder="e.g. Acme Corp Support"
                className="bg-transparent border-input text-foreground focus:border-indigo-500 rounded-lg"
                autoFocus
              />
            </div>

            {/* Slug URL view */}
            <div className="space-y-2 text-left">
              <label className="text-xs text-muted-foreground font-semibold">Workspace URL</label>
              <div className="flex items-center gap-1.5 p-2 bg-muted/50 border border-border rounded-lg text-xs text-muted-foreground">
                <span>app.supportley.ai/</span>
                <span className="text-foreground font-semibold">{newWsSlug || "slug-url"}</span>
                {newWsSlug && (
                  <span className="ml-auto text-[10px] text-emerald-500 font-bold flex items-center gap-0.5">
                    ✓ Available
                  </span>
                )}
              </div>
            </div>

            {/* Color Swatch Selection */}
            <div className="space-y-2 text-left">
              <label className="text-xs text-muted-foreground font-semibold">Color Theme</label>
              <div className="flex items-center gap-2.5 flex-wrap">
                {['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899'].map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setNewWsColor(col)}
                    className={cn(
                      "h-7 w-7 rounded-lg border-2 transition-all cursor-pointer",
                      newWsColor === col ? "border-foreground scale-110" : "border-transparent"
                    )}
                    style={{ backgroundColor: col }}
                  />
                ))}
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end gap-2.5 pt-4 border-t border-border">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => setIsModalOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-indigo-500 text-white hover:bg-indigo-600 shadow-md shadow-indigo-500/20 rounded-lg"
              >
                Create Workspace →
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
