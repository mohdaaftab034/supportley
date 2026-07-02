"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { ChatbotSubNav } from "@/components/chatbot/shared/ChatbotSubNav";
import { useWorkspaces } from "@/context/WorkspaceContext";
import { useWidgetConfigStore } from "@/hooks/useWidgetConfigStore";
import { api } from "@/lib/api";

const tabVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.2 } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.15 } }
};

export default function ChatbotDashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { currentWorkspaceId } = useWorkspaces();
  const { initChatbot, isLoading, chatbotId } = useWidgetConfigStore();
  const [initError, setInitError] = React.useState(false);

  React.useEffect(() => {
    if (!currentWorkspaceId) return;
    setInitError(false);

    (async () => {
      try {
        const res = await api.get<any[]>(`/workspaces/${currentWorkspaceId}/chatbots`);
        if (res.success && res.data && res.data.length > 0) {
          const bot = res.data[0];
          await initChatbot(currentWorkspaceId, bot._id);
        } else {
          // No chatbots yet — create a default one
          const createRes = await api.post<any>(`/workspaces/${currentWorkspaceId}/chatbots`, { name: "SupportLey Bot" });
          if (createRes.success && createRes.data) {
            await initChatbot(currentWorkspaceId, createRes.data._id);
          } else {
            setInitError(true);
          }
        }
      } catch {
        setInitError(true);
      }
    })();
  }, [currentWorkspaceId, initChatbot]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-80px)]">
        <Loader2 size={24} className="animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (initError || !chatbotId) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-80px)]">
        <p className="text-sm text-muted-foreground">Failed to load chatbot. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] overflow-hidden bg-background">
      {/* Shared Sub-Navigation Tabs */}
      <ChatbotSubNav />

      {/* Page Content Container */}
      <div className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            variants={tabVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
