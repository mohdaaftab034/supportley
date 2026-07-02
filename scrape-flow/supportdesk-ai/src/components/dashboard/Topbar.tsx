"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { Search, Bell, Sun, Moon, Menu } from "lucide-react"
import { useTheme } from "next-themes"

import { NotificationPanel } from "./NotificationPanel"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ProfileDropdown } from "./ProfileDropdown"
import { useBreakpoint } from "@/hooks/useBreakpoint"
import { useAuth } from "@/context/AuthContext"

interface TopbarProps {
  onMenuClick?: () => void
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const { isMobile } = useBreakpoint()
  const { user } = useAuth()

  const initials = user?.name ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) : ""
  
  // Create breadcrumb from pathname
  const pathSegments = pathname.split('/').filter(Boolean)
  const title = pathSegments.length > 0 
    ? pathSegments[0].charAt(0).toUpperCase() + pathSegments[0].slice(1).replace(/-/g, ' ')
    : 'Overview'

  return (
    <header className="sticky top-0 z-50 flex h-[56px] md:h-[60px] w-full items-center justify-between border-b border-border bg-background/80 px-3 md:px-6 backdrop-blur-md gap-2">
      {/* Left side - Breadcrumbs */}
      <div className="flex items-center gap-2 min-w-0">
        {isMobile && (
          <button
            onClick={onMenuClick}
            className="text-muted-foreground hover:text-foreground p-1 shrink-0 cursor-pointer"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
        )}
        <span className="text-base md:text-lg font-heading font-semibold text-foreground truncate">
          {title}
        </span>
        {pathSegments.length > 1 && (
          <>
            <span className="text-muted-foreground hidden sm:inline">/</span>
            <span className="text-sm font-medium text-muted-foreground capitalize hidden sm:inline truncate">
              {pathSegments[1].replace(/-/g, ' ')}
            </span>
          </>
        )}
      </div>

      {/* Right side - Actions */}
      <div className="flex items-center gap-1 md:gap-3 shrink-0">
        {/* Search Command Trigger */}
        {!isMobile && (
          <div className="relative md:w-40 lg:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <button
              onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
              className="w-full pl-9 pr-12 h-9 rounded-md border border-input bg-background text-sm text-muted-foreground text-left flex items-center hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
            >
              <span className="hidden lg:inline">Search...</span>
              <span className="inline lg:hidden">Search...</span>
            </button>
            <kbd className="absolute right-2 top-1/2 -translate-y-1/2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex pointer-events-none">
              <span className="text-xs">⌘</span>K
            </kbd>
          </div>
        )}

        {/* Notifications */}
        <NotificationPanel />

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        >
          <Sun className="h-4 w-4 md:h-5 md:w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-muted-foreground" />
          <Moon className="absolute h-4 w-4 md:h-5 md:w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-muted-foreground" />
          <span className="sr-only">Toggle theme</span>
        </Button>

        {/* Separator vertical */}
        <Separator orientation="vertical" className="h-5 md:h-6 mx-0.5 md:mx-1 bg-border" />

        {/* User Profile Dropdown */}
        <ProfileDropdown 
          user={{
            name: user?.name || "",
            email: user?.email || "",
            plan: "pro",
            initials
          }} 
        />
      </div>
    </header>
  )
}
