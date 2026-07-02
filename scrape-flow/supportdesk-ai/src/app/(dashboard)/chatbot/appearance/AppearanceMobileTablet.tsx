"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Settings2, Monitor } from "lucide-react";
import { AppearanceConfigPanel } from "@/components/chatbot/shared/AppearanceConfigPanel";
import { LivePreviewPanel } from "@/components/chatbot/shared/LivePreviewPanel";
import { cn } from "@/lib/utils";

interface Props {
  isMobile: boolean;
}

export function AppearanceMobileTablet({ isMobile }: Props) {
  const [activeTab, setActiveTab] = useState<"config" | "preview">("config");

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-shrink-0 flex border-b border-border/50 bg-background">
        {[
          { id: "config" as const,  label: "Customize", icon: Settings2 },
          { id: "preview" as const, label: "Preview",   icon: Monitor   },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-3 text-[13px] font-medium border-b-2 transition-all duration-150 flex-1 justify-center",
              activeTab === tab.id
                ? "border-indigo-500 text-indigo-500"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <tab.icon size={15} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activeTab === "config" ? (
            <motion.div
              key="config"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-0 overflow-y-auto"
            >
              <div className={isMobile ? "px-3 py-4" : "px-5 py-5"}>
                <AppearanceConfigPanel compact={isMobile} />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="preview"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-0 overflow-hidden bg-muted/30"
            >
              <LivePreviewPanel compact={isMobile} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
