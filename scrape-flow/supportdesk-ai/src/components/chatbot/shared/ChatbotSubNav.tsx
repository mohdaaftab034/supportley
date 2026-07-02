"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Palette, Brain, BookOpen, Code2, FlaskConical, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useScreenSize } from "@/hooks/useScreenSize";

const tabs = [
  { label: 'Appearance',     shortLabel: 'Appear',  href: '/chatbot/appearance',       icon: Palette      },
  { label: 'Behavior',       shortLabel: 'Behave',  href: '/chatbot/behavior',         icon: Brain        },
  { label: 'Knowledge Base', shortLabel: 'KB',      href: '/chatbot/knowledge-base',   icon: BookOpen     },
  { label: 'Installation',   shortLabel: 'Install', href: '/chatbot/installation',     icon: Code2        },
  { label: 'Test Widget',    shortLabel: 'Test',    href: '/chatbot/installation/test', icon: FlaskConical },
];

export function ChatbotSubNav() {
  const pathname = usePathname();
  const screen = useScreenSize();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const isMobile = screen === "mobile" || screen === "tablet";

  const currentTab = tabs.find(t => pathname === t.href) ?? tabs[0];

  if (isMobile) {
    return (
      <nav className="sticky top-0 z-40 border-b border-border/50 bg-background shrink-0">
        <div className="flex items-center justify-between px-3 py-2.5">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <currentTab.icon size={16} className="text-indigo-500" />
            <span>{currentTab.label}</span>
          </div>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden border-t border-border/40"
            >
              <div className="flex flex-col px-2 pb-2 pt-1 gap-0.5">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = pathname === tab.href;
                  return (
                    <Link
                      key={tab.href}
                      href={tab.href}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] transition-all",
                        isActive
                          ? "bg-indigo-500/10 text-indigo-600 font-medium"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      )}
                    >
                      <Icon size={16} className={isActive ? "text-indigo-500" : ""} />
                      <span>{tab.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    );
  }

  return (
    <nav className="sticky top-0 z-40 border-b border-border/50 bg-background overflow-x-auto scrollbar-hide shrink-0">
      <div className="flex min-w-max px-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex items-center gap-2 px-4 py-3 text-[13px] border-b-2 transition-all duration-150 outline-none whitespace-nowrap flex-shrink-0",
                isActive
                  ? "border-indigo-500 text-indigo-500 font-medium"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-[15px] w-[15px]" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
