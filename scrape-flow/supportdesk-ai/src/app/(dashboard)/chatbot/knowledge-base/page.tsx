"use client";

import * as React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Globe, FileText, PenLine, Link2, FileCode2, Webhook,
  Search, Plus, RefreshCw, Trash2, X, Sparkles, Database,
  ArrowLeft, Check, Upload, HelpCircle, Eye, AlertCircle,
  Menu, Info, Filter, ArrowRight, Settings, Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { useWidgetConfigStore } from "@/hooks/useWidgetConfigStore";
import { useWorkspaces } from "@/context/WorkspaceContext";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useBreakpoint } from "@/hooks/useBreakpoint";

interface Source {
  _id: string;
  id: string;
  type: "website" | "pdf" | "docx" | "txt" | "csv" | "md" | "article" | "api" | "notion" | "googleDoc";
  name: string;
  url?: string;
  size: string;
  tokens: number;
  status: "active" | "processing" | "pending" | "error" | "draft";
  updated: string;
  details?: string;
  pages?: number;
  chunksCount?: number;
  sizeBytes?: number;
  lastSyncedAt?: string;
}

const LABEL_MAP: Record<string, string> = {
  website: "web",
  pdf: "file",
  docx: "file",
  txt: "file",
  csv: "file",
  md: "file",
  article: "article",
  api: "api",
  notion: "notion",
  googleDoc: "gdoc",
};

const STATUS_MAP: Record<string, Source["status"]> = {
  active: "active",
  synced: "active",
  processing: "processing",
  pending: "pending",
  crawling: "processing",
  error: "error",
  draft: "draft",
};

function mapSource(d: any): Source {
  const type = (d.type || "website").toLowerCase();
  return {
    _id: d._id,
    id: d._id || d.id,
    type,
    name: d.name || d.url || "Untitled",
    url: d.url,
    size: d.sizeBytes ? formatBytes(d.sizeBytes) : d.size || "-",
    tokens: d.tokenCount || d.tokens || 0,
    status: STATUS_MAP[d.status?.toLowerCase()] || "draft",
    updated: d.lastSyncedAt ? timeAgo(d.lastSyncedAt) : d.updated || "Never",
    details: d.errorMessage || `${d.chunksCount || 0} chunks indexed`,
    pages: d.pagesIndexed || d.pages,
    chunksCount: d.chunksCount,
    sizeBytes: d.sizeBytes,
    lastSyncedAt: d.lastSyncedAt,
  };
}

function formatBytes(bytes: number): string {
  if (!bytes) return "-";
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function KnowledgeBasePage() {
  const { workspaceId } = useWidgetConfigStore();
  const { currentWorkspaceId } = useWorkspaces();
  const wsId = workspaceId || currentWorkspaceId;
  const { chatbotId } = useWidgetConfigStore();
  const [sources, setSources] = React.useState<Source[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");
  const [selectedSourceId, setSelectedSourceId] = React.useState<string | null>(null);

  const [selectedRows, setSelectedRows] = React.useState<string[]>([]);
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(true);
  const [showAiTest, setShowAiTest] = React.useState(false);
  const { isMobile } = useBreakpoint();

  const [addPopoverOpen, setAddPopoverOpen] = React.useState(false);

  const [showEditor, setShowEditor] = React.useState(false);
  const [editorTitle, setEditorTitle] = React.useState("");
  const [editorCategory, setEditorCategory] = React.useState("Account");
  const [editorTags, setEditorTags] = React.useState<string[]>(["faq"]);
  const [newTag, setNewTag] = React.useState("");

  const [showUrlModal, setShowUrlModal] = React.useState(false);
  const [urlInput, setUrlInput] = React.useState("");
  const [urlError, setUrlError] = React.useState("");

  const [showFileModal, setShowFileModal] = React.useState(false);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);

  const [showNotionModal, setShowNotionModal] = React.useState(false);
  const [notionToken, setNotionToken] = React.useState("");
  const [notionPageIds, setNotionPageIds] = React.useState("");

  const [showGdocModal, setShowGdocModal] = React.useState(false);
  const [gdocUrl, setGdocUrl] = React.useState("");

  const [showApiModal, setShowApiModal] = React.useState(false);
  const [apiMethod, setApiMethod] = React.useState<"GET" | "POST">("GET");
  const [apiUrl, setApiUrl] = React.useState("");
  const [apiHeaders, setApiHeaders] = React.useState("");
  const [apiResponsePath, setApiResponsePath] = React.useState("");

  const [articleError, setArticleError] = React.useState("");

  const [crawlUrl, setCrawlUrl] = React.useState("");
  const [crawlDepth, setCrawlDepth] = React.useState(3);

  const [aiTestQuery, setAiTestQuery] = React.useState("");
  const [aiTestResult, setAiTestResult] = React.useState<{ answer: string, responseTime: string, sourcesUsed: Array<{ name: string, score: number }> } | null>(null);
  const [aiTesting, setAiTesting] = React.useState(false);
  const [aiTestError, setAiTestError] = React.useState("");

  const editor = useEditor({
    extensions: [StarterKit],
    content: `<h1>Article Title</h1><p>Type your reference documentation here.</p>`,
    editorProps: {
      attributes: {
        class: "focus:outline-none min-h-[200px] text-xs font-sans leading-relaxed text-foreground"
      }
    }
  });

  const sourceTypes = [
    { icon: Globe, label: "Website URL", desc: "Crawl any website automatically", action: "url" },
    { icon: FileText, label: "Upload File", desc: "PDF, DOCX, TXT, CSV, MD", action: "upload" },
    { icon: PenLine, label: "Write Article", desc: "Create content manually", action: "article" },
    { icon: Link2, label: "Notion Page", desc: "Import from Notion workspace", action: "notion" },
    { icon: FileCode2, label: "Google Doc", desc: "Sync from Google Drive", action: "gdoc" },
    { icon: Webhook, label: "API Endpoint", desc: "Fetch from JSON/REST API", action: "api" },
  ];

  const fetchSources = React.useCallback(async () => {
    if (!wsId || !chatbotId) return;
    setLoading(true);
    try {
      const res = await api.get<any[]>(`/workspaces/${wsId}/chatbots/${chatbotId}/knowledge`);
      if (res.success && res.data) {
        setSources(res.data.map(mapSource));
      }
    } catch {
      toast.error("Failed to load knowledge sources");
    }
    setLoading(false);
  }, [wsId, chatbotId]);

  React.useEffect(() => {
    fetchSources();
  }, [fetchSources]);

  const getFilteredSources = () => {
    let result = sources;
    if (selectedCategory !== "all") {
      result = result.filter(s => {
        if (selectedCategory === "websites") return s.type === "website";
        if (selectedCategory === "documents") return ["pdf", "docx", "txt"].includes(s.type);
        if (selectedCategory === "articles") return s.type === "article";
        if (selectedCategory === "apis") return s.type === "api";
        return true;
      });
    }
    if (searchQuery.trim()) {
      result = result.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return result;
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(getFilteredSources().map(s => s.id));
    } else {
      setSelectedRows([]);
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedRows([...selectedRows, id]);
    } else {
      setSelectedRows(selectedRows.filter(rId => rId !== id));
    }
  };

  const handleDeleteSource = async (id: string) => {
    if (!wsId || !chatbotId) return;
    try {
      await api.delete(`/workspaces/${wsId}/chatbots/${chatbotId}/knowledge/${id}`);
      setSources(prev => prev.filter(s => s.id !== id));
      setSelectedRows(prev => prev.filter(rId => rId !== id));
      if (selectedSourceId === id) setSelectedSourceId(null);
    } catch {
      toast.error("Failed to delete source");
    }
  };

  const handleBulkDelete = async () => {
    if (!wsId || !chatbotId) return;
    for (const id of selectedRows) {
      try {
        await api.delete(`/workspaces/${wsId}/chatbots/${chatbotId}/knowledge/${id}`);
      } catch {
        toast.error(`Failed to delete ${id}`);
      }
    }
    setSources(prev => prev.filter(s => !selectedRows.includes(s.id)));
    setSelectedRows([]);
    setSelectedSourceId(null);
  };

  const handleAddSourceAction = (action: string) => {
    setAddPopoverOpen(false);
    if (action === "article") {
      setShowEditor(true);
    } else if (action === "url") {
      setUrlInput("");
      setUrlError("");
      setShowUrlModal(true);
    } else if (action === "upload") {
      setSelectedFile(null);
      setShowFileModal(true);
    } else if (action === "notion") {
      setNotionToken("");
      setNotionPageIds("");
      setShowNotionModal(true);
    } else if (action === "gdoc") {
      setGdocUrl("");
      setShowGdocModal(true);
    } else if (action === "api") {
      setApiMethod("GET");
      setApiUrl("");
      setApiHeaders("");
      setApiResponsePath("");
      setShowApiModal(true);
    }
  };

  const handleSubmitUrl = async () => {
    const trimmed = urlInput.trim();
    if (!trimmed) { setUrlError("Please enter a URL"); return; }
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
      setUrlError("URL must start with http:// or https://");
      return;
    }
    if (!wsId || !chatbotId) return;

    setShowUrlModal(false);
    setUrlInput("");
    try {
      const res = await api.post<any>(`/workspaces/${wsId}/chatbots/${chatbotId}/knowledge/url`, {
        name: trimmed.replace("https://", "").replace("http://", ""),
        url: trimmed,
        crawlSettings: { maxDepth: crawlDepth, includePaths: [], excludePaths: [] },
      });
      if (res.success && res.data) {
        setSources(prev => [mapSource(res.data), ...prev]);
      }
    } catch {
      toast.error("Failed to add URL source");
    }
  };

  const handleSubmitNotion = async () => {
    if (!notionToken.trim()) { toast.error("Notion integration token is required"); return; }
    if (!wsId || !chatbotId) return;

    setShowNotionModal(false);
    try {
      const pageIds = notionPageIds.split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
      const res = await api.post<any>(`/workspaces/${wsId}/chatbots/${chatbotId}/knowledge/notion`, {
        name: "Notion Import",
        integrationToken: notionToken.trim(),
        pageIds,
      });
      if (res.success && res.data) {
        setSources(prev => [mapSource(res.data), ...prev]);
        toast.success("Notion source added");
      } else {
        toast.error(res.error || "Failed to add Notion source");
      }
    } catch {
      toast.error("Failed to add Notion source");
    }
  };

  const handleSubmitGdoc = async () => {
    const trimmed = gdocUrl.trim();
    if (!trimmed) { toast.error("Google Doc URL or ID is required"); return; }
    if (!wsId || !chatbotId) return;

    setShowGdocModal(false);
    let docId = trimmed;
    const match = trimmed.match(/\/document\/d\/([a-zA-Z0-9_-]+)/);
    if (match) docId = match[1];

    try {
      const res = await api.post<any>(`/workspaces/${wsId}/chatbots/${chatbotId}/knowledge/gdoc`, {
        name: `Google Doc - ${docId.slice(0, 12)}`,
        docId,
      });
      if (res.success && res.data) {
        setSources(prev => [mapSource(res.data), ...prev]);
        toast.success("Google Doc source added");
      } else {
        toast.error(res.error || "Failed to add Google Doc");
      }
    } catch {
      toast.error("Failed to add Google Doc");
    }
  };

  const handleSubmitApiEndpoint = async () => {
    const trimmedUrl = apiUrl.trim();
    if (!trimmedUrl) { toast.error("API endpoint URL is required"); return; }
    if (!wsId || !chatbotId) return;

    setShowApiModal(false);
    let headers: Record<string, string> | undefined;
    if (apiHeaders.trim()) {
      try {
        headers = JSON.parse(apiHeaders.trim());
      } catch {
        toast.error("Headers must be valid JSON");
        return;
      }
    }

    try {
      const res = await api.post<any>(`/workspaces/${wsId}/chatbots/${chatbotId}/knowledge/api-endpoint`, {
        name: `API - ${trimmedUrl.slice(0, 40)}`,
        method: apiMethod,
        url: trimmedUrl,
        headers,
        responseJsonPath: apiResponsePath.trim() || undefined,
        syncIntervalMinutes: 60,
      });
      if (res.success && res.data) {
        setSources(prev => [mapSource(res.data), ...prev]);
        toast.success("API endpoint source added");
      } else {
        toast.error(res.error || "Failed to add API endpoint");
      }
    } catch {
      toast.error("Failed to add API endpoint");
    }
  };

  const handleSubmitFile = async () => {
    if (!selectedFile) { toast.error("Please select a file to upload"); return; }
    if (!wsId || !chatbotId) return;

    setShowFileModal(false);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const res = await api.post<any>(`/workspaces/${wsId}/chatbots/${chatbotId}/knowledge/upload`, formData);
      if (res.success && res.data) {
        setSources(prev => [mapSource(res.data), ...prev]);
        toast.success(`"${selectedFile.name}" uploaded and indexed`);
      } else {
        toast.error(res.error || "Upload failed");
      }
    } catch {
      toast.error("Failed to upload file");
    }
  };

  const handlePublishArticle = async () => {
    if (!editorTitle.trim()) { setArticleError("Please enter a title"); return; }
    if (!wsId || !chatbotId) return;

    const contentText = editor ? editor.getText() : "";
    try {
      const res = await api.post<any>(`/workspaces/${wsId}/chatbots/${chatbotId}/knowledge/article`, {
        title: editorTitle.trim(),
        content: contentText || "Article content",
      });
      if (res.success && res.data) {
        setSources(prev => [mapSource(res.data), ...prev]);
      }
    } catch {
      toast.error("Failed to publish article");
    }
    setShowEditor(false);
    setEditorTitle("");
    setArticleError("");
  };

  const handleTestAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTestQuery.trim() || !wsId || !chatbotId) return;
    setAiTesting(true);
    setAiTestResult(null);
    setAiTestError("");
    try {
      const res = await api.post<any>(`/workspaces/${wsId}/chatbots/${chatbotId}/knowledge/test`, { query: aiTestQuery });
      if (res.success && res.data) {
        setAiTestResult({
          answer: res.data.answer || "No relevant knowledge found for your query.",
          responseTime: "~1s",
          sourcesUsed: (res.data.sourcesUsed || []).map((s: any) => ({
            name: s.name || "Unknown Source",
            score: Math.min(Math.round(s.score ?? 0), 100),
          })),
        });
      } else {
        setAiTestError(res.error || "Test failed");
      }
    } catch {
      setAiTestError("Failed to query knowledge base");
      toast.error("AI test query failed");
    }
    setAiTesting(false);
  };

  const activeSource = sources.find(s => s.id === selectedSourceId);
  const filteredList = getFilteredSources();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 size={24} className="animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="knowledge-base-page h-[calc(100vh-120px)] flex flex-row overflow-hidden relative font-sans">

      {/* 1. LEFT SIDEBAR: Categories Filter (Collapsible) */}
      <AnimatePresence>
        {!sidebarCollapsed && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 220, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="h-full border-r border-border/50 bg-background flex flex-col shrink-0 overflow-hidden"
          >
            <div className="p-4 border-b border-border/50 bg-muted/10 shrink-0">
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Filter className="h-3.5 w-3.5 text-indigo-500" /> Source Categories
              </span>
            </div>
            <div className="flex-1 p-3 space-y-1 overflow-y-auto">
              {[
                { id: "all", label: "All Sources", count: sources.length },
                { id: "websites", label: "Websites (URL)", count: sources.filter(s => s.type === "website").length },
                { id: "documents", label: "Uploaded Files", count: sources.filter(s => ["pdf", "docx", "txt", "csv", "md"].includes(s.type)).length },
                { id: "articles", label: "Manual Articles", count: sources.filter(s => s.type === "article").length },
                { id: "apis", label: "API & Notion", count: sources.filter(s => s.type === "api").length },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    "w-full text-left px-3 py-2 text-xs rounded-lg transition-all flex items-center justify-between outline-none cursor-pointer",
                    selectedCategory === cat.id
                      ? "bg-indigo-500/10 text-indigo-600 font-semibold"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}
                >
                  <span>{cat.label}</span>
                  <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded-full font-mono font-bold text-slate-400">
                    {cat.count}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. MAIN CENTER AREA */}
      <div className="flex-1 flex flex-col overflow-hidden bg-background">
        {sidebarCollapsed && (
          <div className="px-3 py-2 border-b border-border/50 bg-background flex gap-1.5 overflow-x-auto scrollbar-hide shrink-0">
            {[
              { id: "all", label: "All", count: sources.length },
              { id: "websites", label: "Web", count: sources.filter(s => s.type === "website").length },
              { id: "documents", label: "Files", count: sources.filter(s => ["pdf", "docx", "txt", "csv", "md"].includes(s.type)).length },
              { id: "articles", label: "Articles", count: sources.filter(s => s.type === "article").length },
              { id: "apis", label: "API", count: sources.filter(s => s.type === "api").length },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  "whitespace-nowrap text-[11px] px-2.5 py-1 rounded-full border transition-all shrink-0",
                  selectedCategory === cat.id
                    ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-600 font-semibold"
                    : "border-border/60 text-muted-foreground hover:border-slate-400"
                )}
              >
                {cat.label} ({cat.count})
              </button>
            ))}
          </div>
        )}

        <div className="p-3 md:p-4 border-b border-border/50 bg-muted/10 flex flex-col md:flex-row items-start md:items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden md:inline-flex p-1.5 rounded border border-border hover:bg-muted text-muted-foreground hover:text-foreground outline-none cursor-pointer"
              title="Toggle categories sidebar"
            >
              <Menu size={14} />
            </button>
            <div className="flex-1">
              <h2 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                Sources CMS Index
              </h2>
              <p className="text-[11px] text-muted-foreground hidden sm:block">
                {sources.length} sources · Last synced{" "}
                {sources.length > 0
                  ? sources.filter(s => s.lastSyncedAt).sort((a, b) => new Date(b.lastSyncedAt!).getTime() - new Date(a.lastSyncedAt!).getTime())[0]?.updated
                  : "N/A"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto scrollbar-hide">
            <div className="relative flex-1 md:flex-none">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="pl-8 h-9 text-xs bg-background w-full md:w-44 lg:w-56"
              />
            </div>

            <Button variant="outline" size="sm" className="h-9 text-xs hidden sm:inline-flex shrink-0" onClick={fetchSources}>
              <RefreshCw size={12} className="mr-1.5" />
              Refresh
            </Button>

            <Button
              variant={showAiTest ? "default" : "outline"}
              onClick={() => setShowAiTest(!showAiTest)}
              size="sm"
              className={cn("h-9 text-xs font-medium shrink-0", showAiTest ? "bg-indigo-600 text-white" : "")}
            >
              <Sparkles size={12} className="mr-1.5" />
              <span className="hidden sm:inline">Test AI</span>
              <span className="sm:hidden">AI</span>
            </Button>

            <Popover open={addPopoverOpen} onOpenChange={setAddPopoverOpen}>
              <PopoverTrigger className="bg-indigo-600 text-white hover:bg-indigo-700 h-9 text-xs shrink-0 rounded-lg px-3 inline-flex items-center justify-center gap-1 font-medium transition-colors cursor-pointer">
                <Plus size={14} /> <span className="hidden sm:inline">Add Source</span>
              </PopoverTrigger>
              <PopoverContent className="w-72 sm:w-80 p-2 z-40 bg-card border border-border" align="end">
                <div className="p-2 border-b border-border/50 text-xs font-semibold text-muted-foreground select-none">
                  Select Source Ingest Vector
                </div>
                <div className="grid grid-cols-2 gap-1 p-1">
                  {sourceTypes.map((st) => {
                    const Icon = st.icon;
                    return (
                      <button
                        key={st.action}
                        onClick={() => handleAddSourceAction(st.action)}
                        className="p-2 rounded-lg border border-transparent hover:border-indigo-200 hover:bg-indigo-50/20 text-left flex flex-col justify-between transition-all cursor-pointer group"
                      >
                        <div className="p-1 rounded bg-muted text-muted-foreground group-hover:text-indigo-600 shrink-0 w-7 h-7 flex items-center justify-center">
                          <Icon size={14} />
                        </div>
                        <div className="mt-2">
                          <p className="text-[11px] font-semibold text-foreground leading-tight">{st.label}</p>
                          <p className="text-[9px] text-muted-foreground mt-0.5 leading-normal">{st.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredList.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center p-12 text-muted-foreground h-full">
              <Database size={48} className="opacity-20 mb-3" />
              <p className="text-xs">No knowledge sources found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/20 text-muted-foreground font-semibold uppercase tracking-wider text-[10px] select-none">
                    <th className="p-3 w-8">
                      <input
                        type="checkbox"
                        checked={selectedRows.length === filteredList.length && filteredList.length > 0}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="h-3.5 w-3.5 accent-indigo-600 cursor-pointer"
                      />
                    </th>
                    <th className="p-3 w-10 text-center">Type</th>
                    <th className="p-3">Source Target</th>
                    <th className="p-3 w-20">Size</th>
                    <th className="p-3 w-24 text-center">Status</th>
                    <th className="p-3 w-24">Tokens</th>
                    <th className="p-3 w-20">Updated</th>
                    <th className="p-3 w-16 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredList.map((source) => {
                    const isRowSelected = selectedRows.includes(source.id);
                    const label = LABEL_MAP[source.type] || source.type;
                    return (
                      <tr
                        key={source.id}
                        onClick={() => setSelectedSourceId(source.id)}
                        className={cn(
                          "hover:bg-muted/20 cursor-pointer transition-colors duration-100",
                          selectedSourceId === source.id ? "bg-indigo-500/5" : "",
                          isRowSelected ? "bg-slate-100/40 dark:bg-zinc-800/40" : ""
                        )}
                      >
                        <td className="p-3" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isRowSelected}
                            onChange={(e) => handleSelectRow(source.id, e.target.checked)}
                            className="h-3.5 w-3.5 accent-indigo-600 cursor-pointer"
                          />
                        </td>
                        <td className="p-3 text-center shrink-0" onClick={(e) => e.stopPropagation()}>
                          {label === "web" && <Globe className="h-4 w-4 text-blue-500 mx-auto" />}
                          {label === "file" && <FileText className="h-4 w-4 text-amber-500 mx-auto" />}
                          {label === "article" && <PenLine className="h-4 w-4 text-indigo-500 mx-auto" />}
                          {label === "api" && <Webhook className="h-4 w-4 text-rose-500 mx-auto" />}
                          {label === "notion" && <Link2 className="h-4 w-4 text-purple-500 mx-auto" />}
                          {label === "gdoc" && <FileCode2 className="h-4 w-4 text-green-500 mx-auto" />}
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-foreground block truncate max-w-sm">{source.name}</span>
                          {source.pages && (
                            <span className="text-[10px] text-muted-foreground block mt-0.5">{source.pages} sub-pages indexed</span>
                          )}
                        </td>
                        <td className="p-3 text-muted-foreground font-mono">{source.size}</td>
                        <td className="p-3 text-center">
                          {source.status === "active" && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-green-500/10 border border-green-500/25 text-green-600 dark:text-green-400 capitalize">Synced</span>
                          )}
                          {source.status === "processing" && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-500/10 border border-blue-500/25 text-blue-600 dark:text-blue-400 capitalize flex items-center gap-1 w-max mx-auto animate-pulse">
                              <RefreshCw size={8} className="animate-spin" /> Indexing
                            </span>
                          )}
                          {source.status === "error" && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 capitalize">Error</span>
                          )}
                          {source.status === "draft" && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-gray-500/10 border border-gray-500/25 text-gray-600 dark:text-gray-400 capitalize">Draft</span>
                          )}
                        </td>
                        <td className="p-3 text-muted-foreground font-mono">{source.tokens.toLocaleString()}</td>
                        <td className="p-3 text-muted-foreground">{source.updated}</td>
                        <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handleDeleteSource(source.id)}
                            className="p-1 rounded text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 outline-none"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedRows.length > 0 && (
          <div className="p-3 bg-slate-900 border-t border-slate-800 text-white flex justify-between items-center z-20 shrink-0">
            <span className="text-xs font-semibold">{selectedRows.length} source items selected</span>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" className="text-xs text-slate-300 hover:text-white" onClick={() => setSelectedRows([])}>
                Cancel
              </Button>
              <Button size="sm" variant="destructive" className="text-xs h-8" onClick={handleBulkDelete}>
                <Trash2 size={12} className="mr-1" />
                Delete Selected
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* 3. SIDE PANEL: SOURCE DETAILS DRAWER & AI TEST DRAWER */}
      <AnimatePresence>
        {activeSource && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="w-full sm:w-80 border-l border-border/50 bg-background h-full flex flex-col z-35 shrink-0 shadow-2xl relative"
          >
            <div className="p-4 border-b border-border/50 bg-muted/10 flex justify-between items-center shrink-0">
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-indigo-500" /> Source Details
              </span>
              <button onClick={() => setSelectedSourceId(null)} className="p-1 text-muted-foreground hover:text-foreground outline-none">
                <X size={15} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              <div className="space-y-1.5">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Source Target</p>
                <p className="text-xs font-bold text-foreground break-all">{activeSource.name}</p>
              </div>
              <div className="divide-y divide-border/60 border border-border/50 rounded-xl overflow-hidden bg-muted/5 text-[11px]">
                <div className="p-2.5 flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge className={cn(
                    "text-[9px] uppercase font-bold",
                    activeSource.status === "active" ? "bg-green-500/10 text-green-700 border border-green-500/20" :
                    activeSource.status === "processing" ? "bg-blue-500/10 text-blue-700 border border-blue-500/20" : "bg-red-500/10 text-red-700 border border-red-500/20"
                  )}>
                    {activeSource.status}
                  </Badge>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-muted-foreground">Tokens Indexed</span>
                  <span className="font-semibold text-foreground font-mono">{activeSource.tokens.toLocaleString()}</span>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-muted-foreground">File Size</span>
                  <span className="font-semibold text-foreground font-mono">{activeSource.size}</span>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-muted-foreground">Last Synced</span>
                  <span className="font-semibold text-foreground">{activeSource.updated}</span>
                </div>
              </div>
              <div className="h-px bg-border/40" />
              {activeSource.type === "website" && (
                <div className="space-y-3">
                  <Label className="text-xs font-semibold text-foreground flex items-center gap-1">
                    <Settings className="h-3.5 w-3.5 text-indigo-500" /> Crawl Configuration
                  </Label>
                  <div className="space-y-2.5 text-xs">
                    <div>
                      <Label className="text-[10px] text-muted-foreground">Start URL</Label>
                      <Input value={activeSource.url || ""} readOnly className="h-8 text-[11px] bg-muted/20" />
                    </div>
                  </div>
                </div>
              )}
              <div className="p-3 bg-muted/20 border border-border/40 rounded-xl text-[11px] text-muted-foreground leading-normal">
                <span className="font-bold text-foreground block mb-1">Details</span>
                {activeSource.details || "No details available."}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Test Panel */}
      <AnimatePresence>
        {showAiTest && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: isMobile ? "100%" : 300, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="h-full border-l border-border/50 bg-background flex flex-col shrink-0 overflow-hidden shadow-xl"
          >
            <div className="p-4 border-b border-border/50 bg-muted/10 flex justify-between items-center shrink-0">
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-indigo-500" /> Test AI Query
              </span>
              <button onClick={() => setShowAiTest(false)} className="text-xs text-muted-foreground hover:text-foreground">✕</button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              <form onSubmit={handleTestAi} className="space-y-3">
                <div className="relative">
                  <Input
                    value={aiTestQuery}
                    onChange={(e) => setAiTestQuery(e.target.value)}
                    placeholder="Ask: e.g. How to cancel?"
                    className="text-xs bg-background pr-10"
                  />
                  <button
                    type="submit"
                    disabled={aiTesting}
                    className="absolute right-2 top-2 text-[10px] text-indigo-500 font-bold hover:underline"
                  >
                    {aiTesting ? "..." : "Ask"}
                  </button>
                </div>
              </form>
              <div className="border border-border/50 rounded-xl bg-slate-50 dark:bg-zinc-900/10 p-3 text-xs leading-normal">
                {aiTestResult ? (
                  <div className="space-y-3.5">
                    <div>
                      <span className="font-bold text-foreground block mb-1">Answer</span>
                      <p className="text-muted-foreground leading-relaxed text-[11px]">{aiTestResult.answer}</p>
                    </div>
                    <div className="h-px bg-border/40" />
                    <div className="space-y-2">
                      <span className="font-bold text-foreground block text-[10px] uppercase tracking-wider">Sources</span>
                      {aiTestResult.sourcesUsed.map((src) => (
                        <div key={src.name} className="space-y-1">
                          <div className="flex justify-between text-[10px]">
                            <span className="font-medium text-foreground">{src.name}</span>
                            <span className="font-bold text-indigo-500">{src.score}%</span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${src.score}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : aiTestError ? (
                  <p className="text-[11px] text-red-500 text-center py-6">{aiTestError}</p>
                ) : (
                  <p className="text-[11px] italic text-muted-foreground text-center py-6">
                    Enter a customer question to test the knowledge base.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Article Editor Overlay */}
      <AnimatePresence>
        {showEditor && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="fixed inset-0 z-50 bg-background flex flex-col h-full w-full"
          >
            <div className="h-14 border-b border-border/60 bg-muted/10 px-4 md:px-6 flex justify-between items-center shrink-0">
              <button
                onClick={() => setShowEditor(false)}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 outline-none"
              >
                <ArrowLeft size={14} /> Back to Knowledge Base
              </button>
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-amber-500/10 border border-amber-500/25 text-amber-600 rounded px-1.5 py-0.5 font-bold uppercase tracking-wide">
                  Draft mode
                </span>
                <Button onClick={handlePublishArticle} className="bg-indigo-600 text-white hover:bg-indigo-700 text-xs h-8 px-4">
                  Publish Article <ArrowRight size={14} className="ml-1" />
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto max-w-3xl mx-auto w-full p-4 md:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Article Title</Label>
                  <Input
                    value={editorTitle}
                    onChange={(e) => { setEditorTitle(e.target.value); setArticleError(""); }}
                    placeholder="e.g. How to upgrade payment plans"
                    className="h-9 text-xs mt-1 bg-background"
                  />
                  {articleError && (
                    <p className="text-xs text-rose-500 flex items-center gap-1 mt-1">
                      <AlertCircle size={12} /> {articleError}
                    </p>
                  )}
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Reference Category</Label>
                  <select
                    value={editorCategory}
                    onChange={(e) => setEditorCategory(e.target.value)}
                    className="w-full mt-1.5 h-9 rounded-md border border-input bg-background px-3 text-xs outline-none focus:ring-1 focus:ring-ring"
                  >
                    <option value="Account">Account Settings</option>
                    <option value="Billing">Billing & Stripe</option>
                    <option value="Integrations">API & Webhooks</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Tags (search indexes)</Label>
                <div className="flex gap-2">
                  <Input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Add search tag..."
                    className="h-8 text-xs bg-background flex-1"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newTag.trim()) {
                        setEditorTags([...editorTags, newTag.trim()]);
                        setNewTag("");
                      }
                    }}
                  />
                  <Button
                    onClick={() => {
                      if (newTag.trim()) {
                        setEditorTags([...editorTags, newTag.trim()]);
                        setNewTag("");
                      }
                    }}
                    size="sm"
                    className="h-8 text-xs px-3 shrink-0"
                  >
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1 pt-1.5">
                  {editorTags.map((t) => (
                    <span key={t} className="text-[10px] font-bold bg-muted px-2 py-0.5 rounded border flex items-center gap-1 text-foreground uppercase tracking-wide">
                      {t}
                      <button onClick={() => setEditorTags(editorTags.filter(item => item !== t))} className="text-red-500 hover:text-red-700 ml-0.5">✕</button>
                    </span>
                  ))}
                </div>
              </div>
              <div className="border border-border rounded-xl bg-card overflow-hidden">
                {editor && (
                  <div className="border-b border-border p-2 bg-muted/10 flex flex-wrap gap-1">
                    {[
                      { label: "B", action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive("bold") },
                      { label: "I", action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive("italic") },
                      { label: "H1", action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), active: editor.isActive("heading", { level: 1 }) },
                      { label: "H2", action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive("heading", { level: 2 }) },
                      { label: "Bullet List", action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive("bulletList") },
                      { label: "Code", action: () => editor.chain().focus().toggleCodeBlock().run(), active: editor.isActive("codeBlock") }
                    ].map((btn, idx) => (
                      <button key={idx} type="button" onClick={btn.action}
                        className={cn("px-2 py-1 text-[11px] font-medium border rounded transition-colors duration-150 outline-none cursor-pointer",
                          btn.active ? "bg-indigo-500 border-indigo-500 text-white" : "border-border hover:bg-muted text-muted-foreground hover:text-foreground bg-background"
                        )}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                )}
                <div className="p-3 md:p-4 bg-background">
                  <EditorContent editor={editor} />
                </div>
              </div>
              <div className="text-[10px] text-slate-400 font-mono text-right">
                Words: {editor ? editor.getText().split(/\s+/).filter(Boolean).length : 0} | Tokens: {editor ? Math.round(editor.getText().length / 4) : 0}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* URL Source Modal */}
      <Dialog open={showUrlModal} onOpenChange={setShowUrlModal}>
        <DialogContent className="sm:max-w-md rounded-2xl p-6 bg-background border border-border" showCloseButton>
          <DialogHeader className="text-left mb-4">
            <DialogTitle className="font-heading text-base font-bold flex items-center gap-2 text-foreground">
              <Globe size={16} className="text-indigo-500" /> Add Website URL
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); handleSubmitUrl(); }} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground">Website URL</label>
              <input
                value={urlInput}
                onChange={(e) => { setUrlInput(e.target.value); setUrlError(""); }}
                placeholder="https://example.com"
                className="w-full h-9 px-3 rounded-lg border border-border bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-indigo-500 transition-colors"
                autoFocus
              />
              {urlError && (
                <p className="text-xs text-rose-500 flex items-center gap-1 mt-1"><AlertCircle size={12} /> {urlError}</p>
              )}
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button type="button" onClick={() => setShowUrlModal(false)}
                className="flex-1 h-9 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="submit"
                className="flex-1 h-9 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 cursor-pointer">
                Add Source
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* File Upload Modal */}
      <Dialog open={showFileModal} onOpenChange={setShowFileModal}>
        <DialogContent className="sm:max-w-md rounded-2xl p-6 bg-background border border-border" showCloseButton>
          <DialogHeader className="text-left mb-4">
            <DialogTitle className="font-heading text-base font-bold flex items-center gap-2 text-foreground">
              <FileText size={16} className="text-indigo-500" /> Upload File
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); handleSubmitFile(); }} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground">Select File</label>
              <div className="border-2 border-dashed border-border rounded-xl p-6 text-center cursor-pointer hover:border-indigo-400 transition-colors"
                onClick={() => document.getElementById("file-input")?.click()}
              >
                {selectedFile ? (
                  <div className="space-y-1">
                    <FileText size={24} className="mx-auto text-indigo-500" />
                    <p className="text-xs font-semibold text-foreground">{selectedFile.name}</p>
                    <p className="text-[10px] text-muted-foreground">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <Upload size={24} className="mx-auto text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Click to select a file</p>
                    <p className="text-[10px] text-muted-foreground">PDF, DOCX, TXT, CSV, MD</p>
                  </div>
                )}
              </div>
              <input
                id="file-input"
                type="file"
                accept=".pdf,.docx,.txt,.csv,.md"
                className="hidden"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              />
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button type="button" onClick={() => setShowFileModal(false)}
                className="flex-1 h-9 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="submit" disabled={!selectedFile}
                className="flex-1 h-9 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 cursor-pointer disabled:opacity-50">
                Upload
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Notion Source Modal */}
      <Dialog open={showNotionModal} onOpenChange={setShowNotionModal}>
        <DialogContent className="sm:max-w-md rounded-2xl p-6 bg-background border border-border" showCloseButton>
          <DialogHeader className="text-left mb-4">
            <DialogTitle className="font-heading text-base font-bold flex items-center gap-2 text-foreground">
              <Link2 size={16} className="text-purple-500" /> Connect Notion Workspace
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); handleSubmitNotion(); }} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground">Notion Integration Token</label>
              <input
                value={notionToken}
                onChange={(e) => setNotionToken(e.target.value)}
                placeholder="secret_xxxxxxxxxxxxxxxxxx"
                className="w-full h-9 px-3 rounded-lg border border-border bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-indigo-500 transition-colors font-mono"
                autoFocus
              />
              <p className="text-[10px] text-muted-foreground">Create an integration at <span className="font-mono">notion.so/my-integrations</span></p>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground">Page IDs (one per line, or comma-separated)</label>
              <textarea
                value={notionPageIds}
                onChange={(e) => setNotionPageIds(e.target.value)}
                placeholder="abc123def456...&#10;ghi789jkl012..."
                className="w-full h-20 px-3 py-2 rounded-lg border border-border bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-indigo-500 transition-colors font-mono resize-none"
              />
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button type="button" onClick={() => setShowNotionModal(false)}
                className="flex-1 h-9 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="submit"
                className="flex-1 h-9 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 cursor-pointer">
                Connect & Import
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Google Doc Modal */}
      <Dialog open={showGdocModal} onOpenChange={setShowGdocModal}>
        <DialogContent className="sm:max-w-md rounded-2xl p-6 bg-background border border-border" showCloseButton>
          <DialogHeader className="text-left mb-4">
            <DialogTitle className="font-heading text-base font-bold flex items-center gap-2 text-foreground">
              <FileCode2 size={16} className="text-green-500" /> Import Google Doc
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); handleSubmitGdoc(); }} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground">Google Doc URL or ID</label>
              <input
                value={gdocUrl}
                onChange={(e) => setGdocUrl(e.target.value)}
                placeholder="https://docs.google.com/document/d/..."
                className="w-full h-9 px-3 rounded-lg border border-border bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-indigo-500 transition-colors"
                autoFocus
              />
              <p className="text-[10px] text-muted-foreground">Must be a publicly accessible document, or provide an access token</p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button type="button" onClick={() => setShowGdocModal(false)}
                className="flex-1 h-9 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="submit"
                className="flex-1 h-9 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 cursor-pointer">
                Import
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* API Endpoint Modal */}
      <Dialog open={showApiModal} onOpenChange={setShowApiModal}>
        <DialogContent className="sm:max-w-md rounded-2xl p-6 bg-background border border-border" showCloseButton>
          <DialogHeader className="text-left mb-4">
            <DialogTitle className="font-heading text-base font-bold flex items-center gap-2 text-foreground">
              <Webhook size={16} className="text-rose-500" /> Add API Endpoint
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); handleSubmitApiEndpoint(); }} className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Method</label>
                <select
                  value={apiMethod}
                  onChange={(e) => setApiMethod(e.target.value as "GET" | "POST")}
                  className="w-full h-9 px-2 rounded-lg border border-border bg-transparent text-xs text-foreground outline-none focus:border-indigo-500"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-xs font-semibold text-muted-foreground block mb-1">API URL</label>
                <input
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  placeholder="https://api.example.com/data"
                  className="w-full h-9 px-3 rounded-lg border border-border bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-indigo-500 transition-colors"
                  autoFocus
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground">Headers (JSON, optional)</label>
              <textarea
                value={apiHeaders}
                onChange={(e) => setApiHeaders(e.target.value)}
                placeholder='{"Authorization": "Bearer token"}'
                className="w-full h-16 px-3 py-2 rounded-lg border border-border bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-indigo-500 transition-colors font-mono resize-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground">Response JSON Path (optional)</label>
              <input
                value={apiResponsePath}
                onChange={(e) => setApiResponsePath(e.target.value)}
                placeholder="data.results or leave empty for full response"
                className="w-full h-9 px-3 rounded-lg border border-border bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-indigo-500 transition-colors"
              />
              <p className="text-[10px] text-muted-foreground">Dot-notation path to extract from response, e.g. <span className="font-mono">data.items</span></p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button type="button" onClick={() => setShowApiModal(false)}
                className="flex-1 h-9 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="submit"
                className="flex-1 h-9 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 cursor-pointer">
                Add API Endpoint
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

    </div>
  );
}
