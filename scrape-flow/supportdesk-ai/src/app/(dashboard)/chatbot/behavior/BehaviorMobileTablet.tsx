"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Settings2, Monitor,
  Brain, Zap, Sparkles, AlertTriangle, Clock, ListPlus,
  Play, Trash2, Plus, ArrowRight, RefreshCw, Layers,
  Calendar, MessageSquare, Lock, ExternalLink, Check
} from "lucide-react";
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useWidgetConfigStore } from "@/hooks/useWidgetConfigStore";
import { api } from "@/lib/api";
import { LivePreviewPanel } from "@/components/chatbot/shared/LivePreviewPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const initialNodes = [
  { id: 'start', type: 'input', data: { label: '🟢 Start (Widget Open)' }, position: { x: 250, y: 10 }, style: { background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', fontSize: '11px', fontWeight: 'bold', borderRadius: '8px' } },
  { id: 'welcome', data: { label: '💬 Send Welcome Greeting' }, position: { x: 250, y: 90 }, style: { background: '#fff', border: '1px solid #e2e8f0', color: '#1e293b', fontSize: '11px', borderRadius: '8px' } },
  { id: 'intent', data: { label: '🤖 AI Intent Matcher' }, position: { x: 250, y: 170 }, style: { background: '#f5f3ff', border: '1px solid #ddd6fe', color: '#5b21b6', fontSize: '11px', fontWeight: 'semibold', borderRadius: '8px' } },
  { id: 'billing', data: { label: '💳 Billing Intent Path' }, position: { x: 60, y: 270 }, style: { background: '#fff', border: '1px solid #e2e8f0', color: '#1e293b', fontSize: '11px', borderRadius: '8px' } },
  { id: 'tech', data: { label: '💻 Technical FAQ Path' }, position: { x: 250, y: 270 }, style: { background: '#fff', border: '1px solid #e2e8f0', color: '#1e293b', fontSize: '11px', borderRadius: '8px' } },
  { id: 'handoff', data: { label: '👤 Route to Human' }, position: { x: 440, y: 270 }, style: { background: '#fffef2', border: '1px solid #fef08a', color: '#854d0e', fontSize: '11px', borderRadius: '8px' } }
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: 'start', target: 'welcome', animated: true },
  { id: 'e2-3', source: 'welcome', target: 'intent' },
  { id: 'e3-4', source: 'intent', target: 'billing', label: 'Billing trigger', labelStyle: { fontSize: '8px' } },
  { id: 'e3-5', source: 'intent', target: 'tech', label: 'Tech trigger', labelStyle: { fontSize: '8px' } },
  { id: 'e3-6', source: 'intent', target: 'handoff', label: 'Escalate', labelStyle: { fontSize: '8px' } }
];

interface Props {
  isMobile: boolean;
}

export function BehaviorMobileTablet({ isMobile }: Props) {
  const [activeMainTab, setActiveMainTab] = React.useState<"settings" | "preview">("settings");
  const { config, updateConfig, chatbotId } = useWidgetConfigStore();

  const [activeSubTab, setActiveSubTab] = React.useState<'personality' | 'flow' | 'ai' | 'escalation' | 'hours' | 'lead'>('personality');
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNodeId, setSelectedNodeId] = React.useState<string | null>(null);
  const [nodeNameInput, setNodeNameInput] = React.useState("");
  const [aiTestQuery, setAiTestQuery] = React.useState("");
  const [aiTestReplies, setAiTestReplies] = React.useState<Array<{ role: 'user' | 'bot', text: string }>>([]);
  const [aiTesting, setAiTesting] = React.useState(false);
  const [newWord, setNewWord] = React.useState("");
  const [upgradeModel, setUpgradeModel] = React.useState<{ id: string; name: string } | null>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiTestReplies, aiTesting]);
  const [newFieldName, setNewFieldName] = React.useState("");
  const [newFieldType, setNewFieldType] = React.useState<'text' | 'email' | 'phone' | 'number'>('text');
  const [newFieldReq, setNewFieldReq] = React.useState(false);
  const [holidays, setHolidays] = React.useState([{ name: "Christmas Day", date: "Dec 25", status: "Closed" }]);
  const [holidayName, setHolidayName] = React.useState("");
  const [holidayDate, setHolidayDate] = React.useState("");

  const onConnect = React.useCallback((params: Connection) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const handleNodeClick = (event: React.MouseEvent, node: any) => {
    setSelectedNodeId(node.id);
    setNodeNameInput(node.data.label);
  };

  const handleUpdateNodeName = () => {
    if (!selectedNodeId) return;
    setNodes(prev => prev.map(n => {
      if (n.id === selectedNodeId) return { ...n, data: { ...n.data, label: nodeNameInput } };
      return n;
    }));
  };

  const handleAddNode = (type: string) => {
    const id = `node_${Date.now()}`;
    setNodes(prev => [...prev, {
      id, data: { label: `${type} Node` }, position: { x: Math.random() * 200 + 100, y: Math.random() * 200 + 100 },
      style: { background: '#fff', border: '1px solid #e2e8f0', color: '#1e293b', fontSize: '11px', borderRadius: '8px' }
    }]);
    setSelectedNodeId(id);
    setNodeNameInput(`${type} Node`);
  };

  const handleAddKeyword = () => {
    if (newWord.trim() && !config.escalateOnKeywords.includes(newWord.trim())) {
      updateConfig({ escalateOnKeywords: [...config.escalateOnKeywords, newWord.trim()] });
      setNewWord("");
    }
  };

  const handleRemoveKeyword = (word: string) => {
    updateConfig({ escalateOnKeywords: config.escalateOnKeywords.filter(w => w !== word) });
  };

  const handleUpdateSchedule = (day: string, field: 'open' | 'from' | 'to', value: any) => {
    const nextSchedule = { ...config.schedule } as any;
    nextSchedule[day][field] = value;
    updateConfig({ schedule: nextSchedule });
  };

  const handleAddHoliday = () => {
    if (holidayName.trim() && holidayDate.trim()) {
      setHolidays([...holidays, { name: holidayName.trim(), date: holidayDate.trim(), status: "Closed" }]);
      setHolidayName("");
      setHolidayDate("");
    }
  };

  const handleAddField = () => {
    if (newFieldName.trim()) {
      updateConfig({
        leadFields: [...config.leadFields, { id: `field_${Date.now()}`, label: newFieldName.trim(), type: newFieldType, required: newFieldReq }]
      });
      setNewFieldName("");
      setNewFieldReq(false);
    }
  };

  const handleRemoveField = (id: string) => {
    updateConfig({ leadFields: config.leadFields.filter(f => f.id !== id) });
  };

  const handleAiTestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTestQuery.trim()) return;
    const userText = aiTestQuery;
    setAiTestReplies(prev => [...prev, { role: 'user', text: userText }]);
    setAiTestQuery("");
    setAiTesting(true);

    if (chatbotId) {
      try {
        const res = await api.post<any>(`/widget/${chatbotId}/message`, {
          message: userText,
          previewBehavior: {
            aiModel: config.aiModel,
            temperature: config.temperature,
            systemPrompt: config.systemPrompt,
            maxResponseTokens: config.maxResponseTokens,
            contextMemory: config.contextMemory,
          }
        });
        if (res.success && res.data?.reply) {
          setAiTestReplies(prev => [...prev, { role: 'bot', text: res.data.reply }]);
        } else {
          setAiTestReplies(prev => [...prev, { role: 'bot', text: "AI service returned no response." }]);
        }
      } catch {
        setAiTestReplies(prev => [...prev, { role: 'bot', text: "Failed to get AI response. Please try again." }]);
      }
    } else {
      setAiTestReplies(prev => [...prev, { role: 'bot', text: "Save the chatbot first, then test." }]);
    }

    setAiTesting(false);
  };

  const subTabs = [
    { id: 'personality', label: 'Personality', icon: Sparkles },
    { id: 'flow', label: 'Flow', icon: Layers },
    { id: 'ai', label: 'AI', icon: Brain },
    { id: 'escalation', label: 'Escalation', icon: AlertTriangle },
    { id: 'hours', label: 'Hours', icon: Clock },
    { id: 'lead', label: 'Lead', icon: ListPlus },
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-shrink-0 flex border-b border-border/50 bg-background">
        {[
          { id: "settings" as const, label: "Settings", icon: Settings2 },
          { id: "preview" as const,  label: "Preview",  icon: Monitor },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveMainTab(tab.id)}
            className={cn("flex items-center gap-2 px-4 py-3 text-[13px] font-medium border-b-2 transition-all duration-150 flex-1 justify-center",
              activeMainTab === tab.id ? "border-indigo-500 text-indigo-500" : "border-transparent text-muted-foreground hover:text-foreground"
            )}>
            <tab.icon size={15} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activeMainTab === "settings" ? (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-0 flex flex-col"
            >
              <div className="flex-shrink-0 overflow-x-auto scrollbar-hide border-b border-border/40 bg-background">
                <div className="flex gap-1 px-3 py-2 min-w-max">
                  {subTabs.map((t) => {
                    const Icon = t.icon;
                    return (
                      <button key={t.id} onClick={() => setActiveSubTab(t.id as any)}
                        className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap transition-all duration-150",
                          activeSubTab === t.id ? "bg-indigo-100 text-indigo-600" : "text-muted-foreground hover:text-foreground"
                        )}>
                        <Icon size={12} />
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-24">
                {activeSubTab === 'personality' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs text-muted-foreground">Bot Display Name</Label>
                        <Input value={config.botName} onChange={(e) => updateConfig({ botName: e.target.value })} className="text-xs bg-background h-9 mt-1.5" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Fallback Language</Label>
                        <select value={config.language} onChange={(e) => updateConfig({ language: e.target.value })}
                          className="w-full mt-1.5 h-9 rounded-md border border-input bg-background px-3 text-xs outline-none focus:ring-1 focus:ring-ring">
                          <option value="en">English (US)</option>
                          <option value="es">Spanish</option>
                          <option value="fr">French</option>
                          <option value="de">German</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold text-foreground">Tone of Voice Style</Label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1.5">
                        {[
                          { id: 'friendly', name: 'Friendly 😊', desc: 'Warm, empathetic & casual' },
                          { id: 'professional', name: 'Professional 💼', desc: 'Formal, polite & informative' },
                          { id: 'concise', name: 'Concise ⚡', desc: 'Short, direct answers' },
                          { id: 'technical', name: 'Technical 🎯', desc: 'Detailed, code & precise context' },
                          { id: 'custom', name: 'Custom Persona ⚙️', desc: 'Input specific constraints' }
                        ].map((tone) => (
                          <button key={tone.id} onClick={() => updateConfig({ tone: tone.id as any })}
                            className={cn("p-3 rounded-xl border bg-card text-left transition-all duration-150 cursor-pointer",
                              config.tone === tone.id ? "border-indigo-500 ring-1 ring-indigo-500 bg-indigo-500/5" : "border-border/60 hover:border-slate-400"
                            )}>
                            <p className="text-xs font-semibold text-foreground">{tone.name}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">{tone.desc}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                    {config.tone === 'custom' && (
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Custom instructions constraint</Label>
                        <Textarea value={config.customPersona || ""} onChange={(e) => updateConfig({ customPersona: e.target.value })}
                          placeholder="e.g. Always respond as an astronaut..."
                          className="text-xs bg-background h-20 resize-none" />
                      </div>
                    )}
                    <div className="h-px bg-border/40" />
                    <div className="space-y-3 bg-muted/10 border border-border/30 p-4 rounded-xl text-xs">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">Auto-detect visitor language</p>
                          <p className="text-[10px] text-muted-foreground">Automatically switches chatbot language dynamically.</p>
                        </div>
                        <input type="checkbox" checked={config.multiLanguage} onChange={(e) => updateConfig({ multiLanguage: e.target.checked })} className="h-4 w-4 accent-indigo-600" />
                      </div>
                    </div>
                  </div>
                )}
                {activeSubTab === 'flow' && (
                  <div className="space-y-4 flex flex-col min-h-[280px] md:min-h-[400px]">
                    <div className="flex justify-between items-center text-xs">
                      <div>
                        <p className="font-semibold">Visual Conversation flow</p>
                        <p className="text-[10px] text-muted-foreground">Connect widgets and steps using drag and drop nodes.</p>
                      </div>
                      <div className="flex gap-1">
                        <Button onClick={() => handleAddNode('Message')} size="sm" variant="outline" className="text-[10px] h-7 px-2">+ Message</Button>
                        <Button onClick={() => handleAddNode('Question')} size="sm" variant="outline" className="text-[10px] h-7 px-2">+ Question</Button>
                      </div>
                    </div>
                    <div className="flex-1 min-h-[220px] border border-border rounded-xl bg-slate-50 dark:bg-zinc-950 relative overflow-hidden flex">
                      <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} onNodeClick={handleNodeClick} fitView>
                        <Background color="#cbd5e1" gap={16} size={1} />
                        <Controls className="text-zinc-800" />
                      </ReactFlow>
                      {selectedNodeId && (
                        <div className="absolute top-0 right-0 w-48 h-full bg-background/95 border-l border-border/80 p-3 z-30 flex flex-col justify-between backdrop-blur-sm shadow-xl">
                          <div className="space-y-3">
                            <div className="flex justify-between items-center border-b pb-1.5">
                              <span className="text-[11px] font-bold text-foreground">Node Inspector</span>
                              <button onClick={() => setSelectedNodeId(null)} className="text-xs text-muted-foreground hover:text-foreground">✕</button>
                            </div>
                            <div className="space-y-1">
                              <Label className="text-[9px] text-muted-foreground">Node Label</Label>
                              <Input value={nodeNameInput} onChange={(e) => setNodeNameInput(e.target.value)} className="h-8 text-xs bg-background" />
                              <Button onClick={handleUpdateNodeName} size="sm" className="h-7 text-[10px] w-full mt-2">Apply Title</Button>
                            </div>
                          </div>
                          <Button onClick={() => { setNodes(prev => prev.filter(n => n.id !== selectedNodeId)); setEdges(prev => prev.filter(e => e.source !== selectedNodeId && e.target !== selectedNodeId)); setSelectedNodeId(null); }}
                            size="sm" variant="destructive" className="h-7 text-[10px] w-full">Delete Node</Button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {activeSubTab === 'ai' && (
                  <div className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold text-foreground">AI Model</Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                      {[
                        { id: 'groq', name: 'Groq', desc: 'Fast Llama 3.1 8B via Groq', plan: 'free' as const },
                        { id: 'deepseek', name: 'DeepSeek', desc: 'DeepSeek Chat via API', plan: 'free' as const },
                        { id: 'openrouter', name: 'OpenRouter', desc: 'Free models via OpenRouter', plan: 'free' as const },
                        { id: 'chatgpt', name: 'ChatGPT', desc: 'GPT-4o via OpenAI API', plan: 'pro' as const },
                        { id: 'claude', name: 'Claude', desc: 'Claude 3.5 Sonnet via Anthropic', plan: 'pro' as const },
                        { id: 'gemini', name: 'Gemini', desc: 'Gemini 1.5 Pro via Google AI', plan: 'pro' as const },
                      ].map((model) => (
                        <button key={model.id}
                          onClick={() => {
                            if (model.plan === 'free') {
                              updateConfig({ aiModel: model.id as any });
                            } else {
                              setUpgradeModel({ id: model.id, name: model.name });
                            }
                          }}
                          className={cn("p-3 rounded-xl border bg-card text-left transition-all duration-150 cursor-pointer relative",
                            config.aiModel === model.id ? "border-indigo-500 ring-1 ring-indigo-500 bg-indigo-500/5" : "border-border/60 hover:border-slate-400"
                          )}>
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold text-foreground">{model.name}</p>
                            <Badge className={cn("text-[9px] px-1.5 py-0 font-semibold",
                              model.plan === 'free' ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            )}>
                              {model.plan === 'free' ? 'FREE' : model.plan === 'pro' ? 'PRO' : 'ENTERPRISE'}
                            </Badge>
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{model.desc}</p>
                          {model.plan !== 'free' && config.aiModel !== model.id && (
                            <div className="absolute inset-0 rounded-xl bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                              <div className="flex items-center gap-1 text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                <Lock className="h-3 w-3" /> Upgrade to Pro
                              </div>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs"><span className="text-muted-foreground">Creativity (Temp)</span><span className="font-semibold text-foreground">{config.temperature}</span></div>
                        <input type="range" min="0" max="1.2" step="0.1" value={config.temperature} onChange={(e) => updateConfig({ temperature: parseFloat(e.target.value) })} className="w-full h-1 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600 mt-2" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs"><span className="text-muted-foreground">Context Size</span><span className="font-semibold text-foreground">{config.contextMemory} messages</span></div>
                        <input type="range" min="2" max="30" value={config.contextMemory} onChange={(e) => updateConfig({ contextMemory: parseInt(e.target.value) })} className="w-full h-1 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600 mt-2" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold text-foreground flex justify-between items-center"><span>System Prompt Instructions</span><span className="text-[9px] text-slate-400">Loads as prompt context</span></Label>
                      <Textarea value={config.systemPrompt} onChange={(e) => updateConfig({ systemPrompt: e.target.value })} placeholder="Enter system prompts..." className="text-xs bg-background h-24 resize-none" />
                      <div className="flex flex-wrap gap-1">
                        {["{{company_name}}", "{{user_name}}", "{{knowledge_base}}", "{{date}}"].map((pill) => (
                          <button key={pill} type="button" onClick={() => updateConfig({ systemPrompt: config.systemPrompt + " " + pill })}
                            className="text-[9px] bg-muted hover:bg-slate-200 dark:hover:bg-zinc-800 px-2 py-0.5 rounded text-muted-foreground cursor-pointer font-mono">{pill}</button>
                        ))}
                      </div>
                    </div>
                    <div className="border border-border/60 rounded-xl overflow-hidden bg-muted/10 p-4 space-y-3.5">
                      <span className="text-xs font-bold text-foreground block flex items-center gap-1"><Sparkles className="h-3.5 w-3.5 text-indigo-500" /> Test Response Behavior</span>
                      <div className="h-32 overflow-y-auto scrollbar-hide bg-white dark:bg-zinc-900 border border-border/40 rounded-lg p-2.5 space-y-2 text-xs flex flex-col">
                        {aiTestReplies.length === 0 ? (
                          <p className="text-[11px] italic text-muted-foreground text-center my-auto">Submit a prompt below to check current behavior outputs.</p>
                        ) : (
                          aiTestReplies.map((r, i) => (
                            <div key={i} className={cn("max-w-[85%] p-2 rounded-lg text-[11px] leading-relaxed shadow-sm", r.role === 'user' ? "bg-indigo-500 text-white ml-auto" : "bg-muted text-foreground mr-auto")}>{r.text}</div>
                          ))
                        )}
                        {aiTesting && <p className="text-[10px] text-indigo-500 animate-pulse">Thinking...</p>}
                        <div ref={messagesEndRef} />
                      </div>
                      <form onSubmit={handleAiTestSubmit} className="flex gap-2">
                        <Input value={aiTestQuery} onChange={(e) => setAiTestQuery(e.target.value)} placeholder="Type standard prompt query..." className="text-xs bg-background h-8 flex-1 min-w-0" />
                        <Button type="submit" size="sm" className="h-8 text-xs px-3 shrink-0">Send</Button>
                      </form>
                    </div>
                  </div>
                )}
                {activeSubTab === 'escalation' && (
                  <div className="space-y-6">
                    <div className="p-4 border border-amber-500/10 bg-amber-500/5 text-amber-700 dark:text-amber-400 rounded-xl space-y-2.5 text-xs">
                      <div className="flex gap-2"><AlertTriangle className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
                        <div>
                          <h4 className="font-bold">Human Escalation Routing</h4>
                          <p className="text-[10px] text-muted-foreground mt-0.5">Configure triggers to automatically connect chat sessions to human agents.</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <p className="font-medium">Escalate after continuous messages</p>
                          <p className="text-[10px] text-muted-foreground">Trigger handoff if context exceeds X messages.</p>
                        </div>
                        <Input type="number" value={config.escalateAfterMsgs} onChange={(e) => updateConfig({ escalateAfterMsgs: parseInt(e.target.value) || 5 })} className="h-8 text-xs bg-background w-16" />
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <p className="font-medium">Escalate below confidence threshold</p>
                          <p className="text-[10px] text-muted-foreground">Trigger if AI mapping index falls below %.</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Input type="number" value={config.escalateOnConfidence} onChange={(e) => updateConfig({ escalateOnConfidence: parseInt(e.target.value) || 70 })} className="h-8 text-xs bg-background w-16" />
                          <span>%</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold text-foreground">Escalate on specific keywords</Label>
                        <div className="flex gap-2 mt-1">
                          <Input value={newWord} onChange={(e) => setNewWord(e.target.value)} placeholder="e.g. angry, refund, cancel" className="text-xs bg-background h-9 flex-1 min-w-0" onKeyDown={(e) => e.key === 'Enter' && handleAddKeyword()} />
                          <Button onClick={handleAddKeyword} size="sm" className="h-9 px-3 shrink-0">Add</Button>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-1.5">
                          {config.escalateOnKeywords.length === 0 ? (
                            <span className="text-[10px] text-slate-400">No active keywords configured.</span>
                          ) : (
                            config.escalateOnKeywords.map((w) => (
                              <span key={w} className="text-[11px] bg-muted border rounded-full px-2.5 py-0.5 text-foreground flex items-center gap-1 font-medium">
                                {w}
                                <button onClick={() => handleRemoveKeyword(w)} className="text-red-500 hover:text-red-700 font-bold ml-0.5">✕</button>
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {activeSubTab === 'hours' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs text-muted-foreground">Operating Timezone</Label>
                        <select value={config.timezone} onChange={(e) => updateConfig({ timezone: e.target.value })}
                          className="w-full mt-1.5 h-9 rounded-md border border-input bg-background px-3 text-xs outline-none focus:ring-1 focus:ring-ring">
                          <option value="UTC">UTC (GMT)</option>
                          <option value="IST">IST (GMT+5:30)</option>
                          <option value="EST">EST (GMT-5)</option>
                          <option value="PST">PST (GMT-8)</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold text-foreground">Weekly Operation Hours</Label>
                      <div className="border border-border/60 rounded-xl divide-y divide-border overflow-hidden bg-background">
                        {Object.keys(config.schedule).map((day) => {
                          const sDay = (config.schedule as any)[day];
                          return (
                            <div key={day} className="p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs bg-slate-50/20">
                              <div className="flex items-center gap-2">
                                <input type="checkbox" checked={sDay.open} onChange={(e) => handleUpdateSchedule(day, 'open', e.target.checked)} className="h-4.5 w-4.5 accent-indigo-600 cursor-pointer" />
                                <span className="font-semibold capitalize w-20">{day}</span>
                              </div>
                              {sDay.open ? (
                                <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
                                  <input type="time" value={sDay.from} onChange={(e) => handleUpdateSchedule(day, 'from', e.target.value)}
                                    className="border border-border rounded px-1.5 py-0.5 text-[11px] bg-background focus:ring-1 focus:ring-ring w-full sm:w-auto" />
                                  <span className="text-[10px] text-muted-foreground shrink-0">to</span>
                                  <input type="time" value={sDay.to} onChange={(e) => handleUpdateSchedule(day, 'to', e.target.value)}
                                    className="border border-border rounded px-1.5 py-0.5 text-[11px] bg-background focus:ring-1 focus:ring-ring w-full sm:w-auto" />
                                </div>
                              ) : (
                                <span className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-muted rounded">Closed</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Outside-hours response template</Label>
                      <Textarea value={config.outsideHoursMsg} onChange={(e) => updateConfig({ outsideHoursMsg: e.target.value })}
                        placeholder="We're currently closed..." className="text-xs bg-background h-18 resize-none" />
                    </div>
                    <div className="h-px bg-border/40" />
                    <div className="space-y-3 bg-muted/10 border border-border/30 p-4 rounded-xl text-xs">
                      <Label className="text-xs font-semibold text-foreground flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-indigo-500" /> Holiday / Offdays Settings</Label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Input value={holidayName} onChange={(e) => setHolidayName(e.target.value)} placeholder="Christmas Day" className="text-xs bg-background h-8" />
                        <Input value={holidayDate} onChange={(e) => setHolidayDate(e.target.value)} placeholder="Dec 25" className="text-xs bg-background h-8 w-full sm:w-24" />
                        <Button onClick={handleAddHoliday} size="sm" className="h-8 px-3">Add</Button>
                      </div>
                      <div className="space-y-1.5 pt-2">
                        {holidays.map((h, i) => (
                          <div key={i} className="flex justify-between items-center p-2 border border-border bg-background rounded-lg">
                            <span className="font-semibold text-[11px]">{h.name} ({h.date})</span>
                            <span className="text-[10px] uppercase font-bold text-red-500">{h.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {activeSubTab === 'lead' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between text-xs bg-indigo-500/5 border border-indigo-500/10 p-4 rounded-xl">
                      <div>
                        <p className="font-bold text-foreground">Collect visitor information</p>
                        <p className="text-[10px] text-muted-foreground">Gate chat window by requiring lead details.</p>
                      </div>
                      <input type="checkbox" checked={config.collectLeads} onChange={(e) => updateConfig({ collectLeads: e.target.checked })} className="h-4.5 w-4.5 accent-indigo-600 cursor-pointer" />
                    </div>
                    {config.collectLeads && (
                      <div className="space-y-5">
                        <div className="space-y-2">
                          <Label className="text-xs text-muted-foreground">Show lead collection form</Label>
                          <select value={config.leadTiming} onChange={(e) => updateConfig({ leadTiming: e.target.value as any })}
                            className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs outline-none focus:ring-1 focus:ring-ring">
                            <option value="before">Before first message (gate the chat)</option>
                            <option value="after">After first message from user</option>
                            <option value="never">Only when AI cannot resolve</option>
                          </select>
                        </div>
                        <div className="space-y-3 bg-muted/10 border border-border/30 p-4 rounded-xl text-xs">
                          <div className="flex justify-between items-center pb-2 border-b border-border/50"><span className="font-semibold">Lead Form Fields</span></div>
                          <div className="space-y-2">
                            {config.leadFields.map((f) => (
                              <div key={f.id} className="flex justify-between items-center p-2.5 border border-border bg-background rounded-lg">
                                <div className="flex items-center gap-2"><span className="font-bold text-foreground">{f.label}</span><span className="text-[9px] text-muted-foreground uppercase">({f.type})</span></div>
                                <div className="flex items-center gap-3">
                                  <label className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                    <input type="checkbox" checked={f.required} onChange={(e) => { const next = config.leadFields.map(fld => fld.id === f.id ? { ...fld, required: e.target.checked } : fld); updateConfig({ leadFields: next }); }} className="h-3.5 w-3.5 accent-indigo-600" /> Req
                                  </label>
                                  <button onClick={() => handleRemoveField(f.id)} className="text-red-500 hover:text-red-700">✕</button>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-border/50">
                            <Input value={newFieldName} onChange={(e) => setNewFieldName(e.target.value)} placeholder="Field Label (e.g. Phone)" className="text-xs bg-background h-8" />
                            <select value={newFieldType} onChange={(e) => setNewFieldType(e.target.value as any)} className="h-8 border border-border rounded bg-background text-[11px] px-2 outline-none">
                              <option value="text">Text</option>
                              <option value="email">Email</option>
                              <option value="phone">Phone</option>
                              <option value="number">Number</option>
                            </select>
                            <Button onClick={handleAddField} size="sm" className="h-8 text-xs px-3">Add</Button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs text-muted-foreground">Export Leads & CRM Integrations</Label>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <select className="flex-1 h-9 rounded-md border border-input bg-background px-3 text-xs outline-none focus:ring-1 focus:ring-ring"><option>HubSpot (Connected)</option><option>Salesforce</option><option>Notion Leads database</option></select>
                            <Button variant="outline" className="text-xs h-9">Configure Integration</Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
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

      {upgradeModel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4" onClick={() => setUpgradeModel(null)}>
          <div className="bg-popover rounded-xl max-w-sm w-full p-5 ring-1 ring-foreground/10 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 mb-3">
              <Lock className="h-4 w-4 text-amber-500" />
              <h3 className="text-sm font-semibold">{upgradeModel.name} requires Pro Plan</h3>
            </div>
            <p className="text-xs text-muted-foreground mb-3">Upgrade to Pro to unlock premium AI models:</p>
            <div className="space-y-2.5 py-2">
              {[
                { name: 'ChatGPT (GPT-4o)', desc: "OpenAI's most advanced model" },
                { name: 'Claude 3.5 Sonnet', desc: 'Highly analytical & structured' },
                { name: 'Gemini 1.5 Pro', desc: "Google's multimodal AI" },
              ].map((m) => (
                <div key={m.name} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-muted/30">
                  <Check className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-foreground">{m.name}</p>
                    <p className="text-[10px] text-muted-foreground">{m.desc}</p>
                  </div>
                </div>
              ))}
              <div className="pt-2 text-center">
                <p className="text-[11px] font-semibold text-foreground">Pro plan: $49/month</p>
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button onClick={() => setUpgradeModel(null)}
                className="flex-1 text-xs h-8 rounded-lg border border-border bg-background hover:bg-muted transition-colors cursor-pointer">
                Cancel
              </button>
              <button onClick={() => { window.location.href = '/billing'; }}
                className="flex-1 text-xs h-8 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer flex items-center justify-center gap-1">
                <ExternalLink className="h-3 w-3" /> Upgrade to Pro
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
