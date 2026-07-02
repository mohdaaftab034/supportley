"use client";

import * as React from "react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ChatWidget } from "@/components/widget/ChatWidget";
import { useWidgetConfigStore } from "@/hooks/useWidgetConfigStore";

interface LivePreviewPanelProps {
  compact?: boolean;
}

export function LivePreviewPanel({ compact = false }: LivePreviewPanelProps) {
  const { config, chatbotId } = useWidgetConfigStore();
  const [device, setDevice] = React.useState<'desktop' | 'mobile' | 'tablet'>('desktop');
  const containerRef = React.useRef<HTMLDivElement>(null);

  const dimensions = {
    desktop: { width: "100%", height: "100%" },
    tablet: { width: "450px", height: "90%" },
    mobile: { width: "290px", height: "85%" }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden font-sans">
      <div className={cn(
        "flex-shrink-0 flex items-center justify-between border-b border-border/40 bg-background/80 backdrop-blur-sm",
        compact ? "px-3 py-2" : "px-4 py-3"
      )}>
        <span className={cn("font-medium text-foreground", compact ? "text-[12px]" : "text-[13px]")}>
          Live Preview
        </span>
        {!compact && (
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            {(['desktop', 'tablet', 'mobile'] as const).map((d) => {
              const Icon = d === 'desktop' ? Monitor : d === 'tablet' ? Tablet : Smartphone;
              return (
                <button
                  key={d}
                  onClick={() => setDevice(d)}
                  className={cn(
                    "p-1.5 rounded-md transition-all duration-150",
                    device === d
                      ? "bg-background text-indigo-500 shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  title={d.charAt(0).toUpperCase() + d.slice(1)}
                >
                  <Icon size={14} />
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div
        ref={containerRef}
        className="flex-1 bg-muted/30 dark:bg-zinc-950 flex items-center justify-center p-6 overflow-hidden relative"
      >
        <motion.div
          animate={{
            width: dimensions[device].width,
            height: dimensions[device].height,
          }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className={cn(
            "bg-white dark:bg-zinc-900 border border-border shadow-xl rounded-xl relative overflow-hidden flex flex-col transition-colors duration-200",
            device === 'mobile' ? "rounded-3xl border-8 border-slate-800 dark:border-slate-700" : ""
          )}
        >
          <div className="h-9 border-b border-border/50 bg-muted/20 dark:bg-zinc-900 px-3 flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-green-400"></span>
            </div>
            <div className="flex-1 max-w-xs mx-auto h-5 bg-background border border-border/40 rounded px-2 text-[9px] text-muted-foreground flex items-center justify-center truncate font-mono select-none">
              https://yoursite.com
            </div>
            <div className="w-10"></div>
          </div>

          <div className="flex-1 p-6 relative overflow-hidden bg-slate-50 dark:bg-zinc-900/40 select-none pointer-events-none">
            <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] dark:bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-70"></div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex justify-between items-center mb-6">
                <div className="h-4 w-20 bg-slate-200 dark:bg-zinc-800 rounded"></div>
                <div className="flex gap-2">
                  <div className="h-3 w-8 bg-slate-200 dark:bg-zinc-800 rounded"></div>
                  <div className="h-3 w-8 bg-slate-200 dark:bg-zinc-800 rounded"></div>
                </div>
              </div>
              <div className="h-6 w-3/4 bg-slate-200/80 dark:bg-zinc-800/80 rounded mb-2"></div>
              <div className="h-4 w-1/2 bg-slate-200/60 dark:bg-zinc-800/60 rounded mb-6"></div>
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="h-20 bg-white dark:bg-zinc-800 border border-border/50 rounded-lg p-3">
                  <div className="h-2.5 w-1/2 bg-slate-200 dark:bg-zinc-700 rounded mb-2"></div>
                  <div className="h-2 w-3/4 bg-slate-100 dark:bg-zinc-800 rounded"></div>
                </div>
                <div className="h-20 bg-white dark:bg-zinc-800 border border-border/50 rounded-lg p-3">
                  <div className="h-2.5 w-1/2 bg-slate-200 dark:bg-zinc-700 rounded mb-2"></div>
                  <div className="h-2 w-3/4 bg-slate-100 dark:bg-zinc-800 rounded"></div>
                </div>
              </div>
              <div className="mt-auto mb-2 text-center">
                <span className="text-[13px] font-bold tracking-wider text-slate-300 dark:text-zinc-700 uppercase">
                  Your Website Frame
                </span>
              </div>
            </div>
            <div className="absolute inset-0 pointer-events-auto z-20">
              <ChatWidget config={config as any} isPreview={true} chatbotId={chatbotId || undefined} />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
