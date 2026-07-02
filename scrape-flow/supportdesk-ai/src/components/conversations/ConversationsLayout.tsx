"use client";

import { useState, useEffect } from "react";
import { usePanelResize } from "@/hooks/conversations/usePanelResize";
import { useConversations } from "@/hooks/conversations/useConversations";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { Panel as PanelOrig, Group, Separator } from "react-resizable-panels";
const Panel = PanelOrig as any;
const PanelGroup = Group as any;
const PanelResizeHandle = Separator as any;
import { ResizeHandle } from "./shared/ResizeHandle";
import { ConversationsToolbar } from "./ConversationsToolbar";
import { FilterPanel } from "./panels/FilterPanel";
import { ChatPanel } from "./panels/ChatPanel";
import { InfoPanel } from "./panels/InfoPanel";
import { EmptyChat } from "./chat/EmptyChat";
import { ChevronLeft, Info } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";

function MobileLayout() {
  const [view, setView] = useState<'list' | 'chat' | 'info'>('list');
  const { selectedId, selectConversation } = useConversations();

  useEffect(() => {
    if (selectedId && view === 'list') {
      setView('chat');
    }
  }, [selectedId, view]);

  function goBack() {
    const nextView = view === 'info' ? 'chat' : 'list';
    if (nextView === 'list') {
      selectConversation(null);
    }
    setView(nextView);
  }

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="flex items-center gap-3 px-4 py-3 border-b shrink-0">
        {view !== 'list' && (
          <button onClick={goBack} className="p-1 -ml-1 text-foreground hover:text-muted-foreground transition-colors rounded-md hover:bg-muted" aria-label="Go back">
            <ChevronLeft size={22} />
          </button>
        )}
        <h1 className="font-medium text-[15px] flex-1">
          {view === 'list' ? 'Conversations' : view === 'chat' ? 'Chat' : 'Details'}
        </h1>
        {view === 'chat' && selectedId && (
          <button className="p-1 text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted" onClick={() => setView('info')} aria-label="Show details">
            <Info size={18} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-hidden">
        {view === 'list' && <FilterPanel />}
        {view === 'chat' && selectedId && <ChatPanel conversationId={selectedId} />}
        {view === 'chat' && !selectedId && <EmptyChat />}
        {view === 'info' && selectedId && <InfoPanel conversationId={selectedId} />}
      </div>
    </div>
  );
}

function TabletLayout() {
  const { layout, saveLayout } = usePanelResize('conversations');
  const { selectedId, showInfoPanel, toggleInfoPanel, selectConversation } = useConversations();
  const { width } = useBreakpoint();
  const [showList, setShowList] = useState(true);

  // On narrower tablets (< 900px), show either the list or the chat, not both
  const isNarrow = width < 900;

  // When a conversation is selected on narrow tablet, hide the list panel
  useEffect(() => {
    if (isNarrow && selectedId) {
      setShowList(false);
    }
  }, [isNarrow, selectedId]);

  if (isNarrow) {
    return (
      <div className="h-full flex flex-col bg-background">
        {/* Narrow tablet layout: stacked views like mobile */}
        {selectedId && !showList ? (
          <>
            <div className="flex items-center gap-3 px-4 py-3 border-b shrink-0 bg-background">
              <button
                onClick={() => { selectConversation(null); setShowList(true); }}
                className="p-1 -ml-1 text-foreground hover:text-muted-foreground transition-colors rounded-md hover:bg-muted"
                aria-label="Back to conversations"
              >
                <ChevronLeft size={22} />
              </button>
              <h1 className="font-medium text-[15px] flex-1">Chat</h1>
              <button
                onClick={() => toggleInfoPanel()}
                className="p-1 text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted"
                aria-label="Show details"
              >
                <Info size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <ChatPanel conversationId={selectedId} />
            </div>
          </>
        ) : (
          <>
            <ConversationsToolbar />
            <FilterPanel />
          </>
        )}

        <Sheet open={showInfoPanel && !!selectedId} onOpenChange={toggleInfoPanel}>
          <SheetContent className="w-[400px] sm:w-[540px] p-0 border-l border-border">
            {selectedId && <InfoPanel conversationId={selectedId} />}
          </SheetContent>
        </Sheet>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      <ConversationsToolbar />
      <PanelGroup direction="horizontal" className="flex-1">
        <Panel defaultSize={35} minSize={15}>
          <FilterPanel />
        </Panel>
        <ResizeHandle orientation="vertical" />
        <Panel defaultSize={65} minSize={20}>
          {selectedId ? <ChatPanel conversationId={selectedId} /> : <EmptyChat />}
        </Panel>
      </PanelGroup>

      {/* Info Panel as a Sheet Overlay for tablet */}
      <Sheet open={showInfoPanel && !!selectedId} onOpenChange={toggleInfoPanel}>
        <SheetContent className="w-[400px] sm:w-[540px] p-0 border-l border-border">
          {selectedId && <InfoPanel conversationId={selectedId} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function DesktopLayout() {
  const { layout, saveLayout } = usePanelResize('conversations');
  const { selectedId, showInfoPanel, toggleInfoPanel } = useConversations();
  const { width } = useBreakpoint();

  // Auto-collapse right panel if viewport shrinks below 900px while in desktop mode
  useEffect(() => {
    if (width < 900 && showInfoPanel) {
      toggleInfoPanel(false);
    }
  }, [width, showInfoPanel, toggleInfoPanel]);

  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      <ConversationsToolbar />
      <PanelGroup direction="horizontal" className="flex-1">
        <Panel id="filter-panel" defaultSize={layout?.left ?? 32} minSize={15}>
          <FilterPanel />
        </Panel>
        
        <ResizeHandle id="resize-1" orientation="vertical" />
        
        <Panel id="chat-panel" defaultSize={layout?.center ?? (showInfoPanel ? 36 : 68)} minSize={20}>
          {selectedId ? <ChatPanel conversationId={selectedId} /> : <EmptyChat />}
        </Panel>

        {showInfoPanel && selectedId && (
          <>
            <ResizeHandle id="resize-2" orientation="vertical" />
            <Panel id="info-panel" defaultSize={layout?.right ?? 32} minSize={15} collapsible onCollapse={() => toggleInfoPanel(false)}>
              <InfoPanel conversationId={selectedId} />
            </Panel>
          </>
        )}
      </PanelGroup>
    </div>
  );
}

export function ConversationsLayout() {
  const { isMobile, isTablet } = useBreakpoint();

  // Prevent hydration mismatch by initially rendering a simple container
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="h-full bg-background border border-border rounded-xl" />;

  return (
    <div className="h-[calc(100dvh-100px)] -mx-4 md:-mx-8 -my-4 md:-my-8 bg-background overflow-hidden border-0 md:border md:border-border rounded-none md:rounded-xl">
      {isMobile ? <MobileLayout /> : isTablet ? <TabletLayout /> : <DesktopLayout />}
    </div>
  );
}
