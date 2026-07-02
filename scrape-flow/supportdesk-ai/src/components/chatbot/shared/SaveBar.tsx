"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, RefreshCw, Check, Undo } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SaveBarProps {
  isDirty: boolean;
  isSaving: boolean;
  saveSuccess: boolean;
  autoSaveEnabled?: boolean;
  onSave: () => void;
  onDiscard: () => void;
  onToggleAutoSave?: () => void;
}

const saveBarVariants = {
  hidden: { y: 80, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1, 
    transition: { type: 'spring' as const, stiffness: 400, damping: 30 } 
  },
  exit: { 
    y: 80, 
    opacity: 0, 
    transition: { duration: 0.2 } 
  }
};

export function SaveBar({
  isDirty,
  isSaving,
  saveSuccess,
  autoSaveEnabled = false,
  onSave,
  onDiscard,
  onToggleAutoSave
}: SaveBarProps) {
  return (
    <AnimatePresence>
      {isDirty && (
        <motion.div
          variants={saveBarVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-4 pointer-events-none"
        >
          <div className="bg-slate-900 border border-slate-800 text-white rounded-xl shadow-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 pointer-events-auto">
            {/* Left warning */}
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500">
                <AlertTriangle className="h-4.5 w-4.5 animate-pulse" />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-slate-100">Unsaved configuration changes</p>
                <p className="text-[11px] text-slate-400">Save your changes to update the live widget config.</p>
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              {/* Optional Auto-Save Indicator */}
              {onToggleAutoSave && (
                <button
                  onClick={onToggleAutoSave}
                  className={cn(
                    "text-[10px] uppercase font-bold tracking-wider px-2 py-1.5 rounded border transition-all mr-2 hidden md:inline-block",
                    autoSaveEnabled 
                      ? "bg-indigo-500/20 text-indigo-400 border-indigo-500/30" 
                      : "bg-slate-800 text-slate-500 border-slate-700 hover:text-slate-400"
                  )}
                >
                  Auto-Save: {autoSaveEnabled ? "ON" : "OFF"}
                </button>
              )}

              <Button
                variant="ghost"
                size="sm"
                onClick={onDiscard}
                disabled={isSaving}
                className="text-xs hover:bg-slate-800 text-slate-300 hover:text-white h-9"
              >
                <Undo className="h-3.5 w-3.5 mr-1.5" />
                Discard
              </Button>

              <Button
                size="sm"
                onClick={onSave}
                disabled={isSaving}
                className={cn(
                  "text-xs font-medium h-9 px-4 text-white shadow transition-all duration-150",
                  saveSuccess 
                    ? "bg-green-600 hover:bg-green-700" 
                    : "bg-indigo-600 hover:bg-indigo-700"
                )}
              >
                {isSaving ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                    Saving...
                  </>
                ) : saveSuccess ? (
                  <>
                    <Check className="h-3.5 w-3.5 mr-1.5 text-white" />
                    Saved!
                  </>
                ) : (
                  <>
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
