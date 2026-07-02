"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { Topbar } from "@/components/dashboard/Topbar"
import { CommandPalette } from "@/components/dashboard/CommandPalette"
import { useBreakpoint } from "@/hooks/useBreakpoint"

const Sidebar = dynamic(
  () => import("@/components/dashboard/Sidebar").then(m => ({ default: m.Sidebar })),
  { ssr: false }
)

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = React.useState(false)
  const { isMobile } = useBreakpoint()
  const paddingLeft = isMobile ? 0 : (isSidebarCollapsed ? 64 : 240)

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      <Sidebar 
        isCollapsed={isSidebarCollapsed} 
        setIsCollapsed={setIsSidebarCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        onMobileToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
      />
      <div 
        className="flex flex-col flex-1 h-screen overflow-hidden transition-all duration-300 ease-in-out"
        style={{ paddingLeft }}
        suppressHydrationWarning
      >
        <Topbar onMenuClick={() => setIsMobileSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto bg-[var(--surface-overlay)]">
          <div className="container mx-auto p-4 md:p-8 max-w-[1400px]">
            {children}
          </div>
        </main>
      </div>
      <CommandPalette />
    </div>
  )
}
