"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Paperclip, Minimize2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { WidgetConfig, LeadField } from "@/types/chatbot-config";
import { api } from "@/lib/api";
import { io, Socket } from "socket.io-client";

// Default fallback configuration matching our Zustand store defaults
const defaultConfig: WidgetConfig = {
  botName: "SupportLey AI",
  botAvatar: "🤖",
  onlineStatus: 'online',
  theme: 'modern',
  
  primaryColor: "#6366f1",
  accentColor: "#4f46e5",
  bgColor: "#ffffff",
  textColor: "#111827",
  userBubbleColor: "#6366f1",
  userBubbleTextColor: "#ffffff",
  botBubbleColor: "#f3f4f6",
  headerBgColor: "",
  headerTextColor: "",
  launcherIconColor: "#ffffff",
  messagesBgColor: "#f8fafc",
  inputBgColor: "#f8fafc",
  inputBorderColor: "#e2e8f0",
  inputPlaceholderColor: "#94a3b8",
  sendBtnIconColor: "#ffffff",
  footerBorderColor: "#f1f5f9",
  poweredByTextColor: "#cbd5e1",
  typingIndicatorColor: "#94a3b8",
  scrollbarColor: "#e2e8f0",

  shape: 'rounded',
  launcherSize: 52,
  windowWidth: 360,
  windowHeight: 520,
  messageRadius: 12,

  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  fontSize: 14,

  position: 'bottom-right',
  offsetX: 20,
  offsetY: 20,
  zIndex: 9999,

  welcomeMessage: "Hi there! 👋 How can I help you today?",
  showWelcome: true,
  showBeforeFirstMessage: true,
  suggestedPrompts: [
    "How do I get started?",
    "What's included in my plan?",
    "Talk to a human agent"
  ],

  showBranding: true,
  pulseAnimation: true,

  tone: 'friendly',
  customPersona: '',
  language: 'en',
  multiLanguage: false,

  aiModel: 'groq',
  temperature: 0.7,
  maxTokens: 500,
  systemPrompt: "",
  contextMemory: 10,

  escalateOnKeywords: [],
  escalateAfterMsgs: 5,
  escalateOnConfidence: 70,

  timezone: "UTC",
  schedule: {
    monday: { open: true, from: "09:00", to: "18:00" },
    tuesday: { open: true, from: "09:00", to: "18:00" },
    wednesday: { open: true, from: "09:00", to: "18:00" },
    thursday: { open: true, from: "09:00", to: "18:00" },
    friday: { open: true, from: "09:00", to: "18:00" },
    saturday: { open: false, from: "10:00", to: "14:00" },
    sunday: { open: false, from: "10:00", to: "14:00" }
  },
  outsideHoursMsg: "",

  collectLeads: false,
  leadTiming: 'never',
  leadFields: []
};

interface ChatWidgetProps {
  config?: Partial<WidgetConfig>;
  isPreview?: boolean;
  chatbotId?: string;
}

export function ChatWidget({ config = {}, isPreview = false, chatbotId }: ChatWidgetProps) {
  const mergedConfig = { ...defaultConfig, ...config };
  
  const [isOpen, setIsOpen] = React.useState(isPreview);
  const [isTyping, setIsTyping] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");
  const [conversationId, setConversationId] = React.useState<string | null>(null);
  const sessionIdRef = React.useRef(`browser_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`);

  const needsLead = mergedConfig.collectLeads && mergedConfig.leadTiming === 'before';
  const [leadCaptured, setLeadCaptured] = React.useState(!needsLead);
  const [leadSubmitting, setLeadSubmitting] = React.useState(false);
  const [leadError, setLeadError] = React.useState("");
  const [leadData, setLeadData] = React.useState<Record<string, string>>({});
  const inputId = React.useId();

  const [messages, setMessages] = React.useState<{ role: string; content: string }[]>([]);
  const widgetSocketRef = React.useRef<Socket | null>(null);

  // Connect to Socket.IO when we have a conversationId to receive agent replies in real-time
  React.useEffect(() => {
    if (!conversationId) return;

    const SOCKET_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace('/api', '');

    const socket = io(SOCKET_URL, {
      auth: { widgetToken: conversationId },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('[Widget] Socket connected');
    });

    socket.on('disconnect', (reason) => {
      console.log('[Widget] Socket disconnected:', reason);
    });

    socket.on('connect_error', (err) => {
      console.warn('[Widget] Socket connection error:', err.message);
    });

    socket.on('message:agent', (data: any) => {
      setIsTyping(false);
      if (data.content) {
        setMessages(prev => [...prev, { role: 'bot', content: data.content }]);
      }
    });

    socket.on('message:bot', (data: any) => {
      setIsTyping(false);
      if (data.content) {
        setMessages(prev => [...prev, { role: 'bot', content: data.content }]);
      }
    });

    socket.on('bot:paused', () => {
      // Bot was paused by agent — keep typing indicator, waiting for human agent
    });

    socket.on('agent:typing', () => {
      setIsTyping(true);
    });

    socket.on('agent:typing:stop', () => {
      setIsTyping(false);
    });

    widgetSocketRef.current = socket;

    return () => {
      socket.disconnect();
      widgetSocketRef.current = null;
    };
  }, [conversationId]);

  React.useEffect(() => {
    if (isOpen && leadCaptured && messages.length === 0 && mergedConfig.showWelcome && mergedConfig.showBeforeFirstMessage !== false) {
      setMessages([{ role: 'bot', content: mergedConfig.welcomeMessage }]);
    }
  }, [isOpen, leadCaptured]);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const isFirstRender = React.useRef(true);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    scrollToBottom();
  }, [messages, isTyping]);

  React.useEffect(() => {
    if (leadCaptured && mergedConfig.showWelcome && mergedConfig.showBeforeFirstMessage !== false) {
      setMessages([{ role: 'bot', content: mergedConfig.welcomeMessage }]);
    }
  }, [mergedConfig.welcomeMessage, leadCaptured]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userText = inputValue;
    setMessages(prev => [...prev, { role: 'user', content: userText }]);
    setInputValue("");
    setIsTyping(true);

    if (chatbotId) {
      try {
        const res = await api.post<any>(`/widget/${chatbotId}/message`, {
          message: userText,
          sessionId: sessionIdRef.current,
          ...(conversationId ? { conversationId } : {}),
          ...(isPreview ? { previewBehavior: mergedConfig } : {}),
        });

        if (res.success && res.data) {
          if (res.data.conversationId) {
            setConversationId(res.data.conversationId);
          }
          if (res.data.reply) {
            setMessages(prev => [...prev, { role: 'bot', content: res.data.reply }]);
            setIsTyping(false);
          }
          // If autoReplyDisabled: isTyping stays true (set above) and is managed by socket events
        } else {
          setMessages(prev => [...prev, { role: 'bot', content: res.data?.reply || "I'm having trouble connecting. Please try again." }]);
          setIsTyping(false);
        }
      } catch (err: any) {
        setMessages(prev => [...prev, { role: 'bot', content: err?.response?.data?.reply || err?.message || "I'm having trouble connecting. Please try again." }]);
        setIsTyping(false);
      }
      return;
    }

    // Fallback: dummy responses (preview without chatbot ID)
    setTimeout(() => {
      let reply = "I'm just a preview bot, but I look great! 💅";
      if (userText.toLowerCase().includes("billing")) {
        reply = "For billing questions, I can route you to our Stripe billing portal once integrated! 💳";
      } else if (userText.toLowerCase().includes("human") || userText.toLowerCase().includes("agent")) {
        reply = "Routing you to a human support agent. Please wait a moment... 📞";
      } else if (userText.toLowerCase().includes("help")) {
        reply = "Here's what I can do: search our knowledge base, route to human, or collect your details!";
      }
      setMessages(prev => [...prev, { role: 'bot', content: reply }]);
      setIsTyping(false);
    }, 1500);
  };

  const widgetVariants = {
    hidden: { opacity: 0, scale: 0.8, y: 30, transformOrigin: mergedConfig.position === 'bottom-right' ? 'bottom right' : 'bottom left' },
    visible: { 
      opacity: 1, 
      scale: 1, 
      y: 0, 
      transition: { type: 'spring' as const, stiffness: 300, damping: 25 }
    },
    exit: { opacity: 0, scale: 0.8, y: 30, transition: { duration: 0.15 } }
  };

  // Border radius formatting
  const getRadiusClass = (radiusType: 'window' | 'message' | 'launcher') => {
    if (mergedConfig.shape === 'square') return 'rounded-none';
    if (mergedConfig.shape === 'pill') {
      if (radiusType === 'launcher') return 'rounded-full';
      if (radiusType === 'message') return 'rounded-2xl';
      return 'rounded-3xl';
    }
    // 'rounded' theme
    if (radiusType === 'message') {
      return `rounded-[${mergedConfig.messageRadius}px]`;
    }
    return 'rounded-xl';
  };

  const radiusStyles = mergedConfig.shape === 'rounded' ? {
    borderRadius: `${mergedConfig.messageRadius}px`
  } : {};

  const windowRadiusStyles = mergedConfig.shape === 'rounded' ? {
    borderRadius: `${mergedConfig.messageRadius * 1.3}px`
  } : {};

  // Custom size configurations
  const wWidth = mergedConfig.windowWidth;
  const wHeight = mergedConfig.windowHeight;

  const positionStyles = isPreview 
    ? {
        bottom: '12px',
        ...(mergedConfig.position === 'bottom-right' ? { right: '12px' } : { left: '12px' })
      }
    : {
        bottom: `${mergedConfig.offsetY}px`,
        zIndex: mergedConfig.zIndex || 9999,
        ...(mergedConfig.position === 'bottom-right' ? { right: `${mergedConfig.offsetX}px` } : { left: `${mergedConfig.offsetX}px` })
      };

  return (
    <div 
      className={cn("font-sans flex flex-col items-end", isPreview ? "absolute" : "fixed")}
      style={{ 
        ...positionStyles, 
        fontFamily: mergedConfig.fontFamily,
        alignItems: mergedConfig.position === 'bottom-right' ? 'flex-end' : 'flex-start'
      }}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={widgetVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              "mb-3 flex flex-col overflow-hidden border shadow-2xl"
            )}
            style={{ 
              width: isPreview ? "265px" : `${wWidth}px`, 
              height: isPreview ? "350px" : `${wHeight}px`,
              borderColor: mergedConfig.theme === 'glass' ? 'rgba(255, 255, 255, 0.2)' : '#e2e8f0',
              backgroundColor: mergedConfig.theme === 'glass' ? 'rgba(255, 255, 255, 0.85)' : mergedConfig.bgColor,
              backdropFilter: mergedConfig.theme === 'glass' ? 'blur(16px)' : 'none',
              fontSize: `${mergedConfig.fontSize}px`,
              position: 'relative',
              ...windowRadiusStyles
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-3 py-2.5 shrink-0"
              style={{
                background: mergedConfig.headerBgColor || (
                  mergedConfig.theme === 'glass'
                    ? `linear-gradient(135deg, ${mergedConfig.primaryColor}, ${mergedConfig.accentColor})`
                    : mergedConfig.primaryColor
                ),
                color: mergedConfig.headerTextColor || (mergedConfig.theme === 'glass' ? mergedConfig.textColor : '#ffffff')
              }}
            >
              <div className="flex items-center gap-2">
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-md shadow-sm">
                  {mergedConfig.botAvatar && mergedConfig.botAvatar.startsWith("http") ? (
                    <img src={mergedConfig.botAvatar} alt="avatar" className="h-full w-full rounded-full object-cover" />
                  ) : (
                    <span>{mergedConfig.botAvatar || mergedConfig.botName.charAt(0).toUpperCase()}</span>
                  )}
                  {mergedConfig.onlineStatus !== 'hidden' && (
                    <span 
                      className={cn(
                        "absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border border-white",
                        mergedConfig.onlineStatus === 'online' ? "bg-green-500" :
                        mergedConfig.onlineStatus === 'away' ? "bg-amber-500" : "bg-slate-400"
                      )}
                    ></span>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold leading-tight text-xs">{mergedConfig.botName}</h3>
                  <p className="text-[9px] opacity-80">{mergedConfig.onlineStatus === 'away' ? 'Away' : mergedConfig.onlineStatus === 'offline' ? 'Offline' : 'Usually replies instantly'}</p>
                </div>
              </div>
              <div className="flex items-center gap-0.5">
                {!isPreview && (
                  <button className="rounded p-1 hover:bg-white/10 transition-colors">
                    <Minimize2 size={14} />
                  </button>
                )}
                <button onClick={() => setIsOpen(false)} className="rounded p-1 hover:bg-white/10 transition-colors">
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Lead Capture Overlay */}
            {!leadCaptured && needsLead && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 bg-white dark:bg-zinc-900 animate-in fade-in duration-200" style={{ borderRadius: 'inherit' }}>
                <h3 className="text-base font-bold mb-1" style={{ color: mergedConfig.textColor }}>Before we start</h3>
                <p className="text-xs text-muted-foreground mb-4 text-center">Please share a few details to help us assist you better.</p>
                <form className="w-full max-w-xs flex flex-col gap-3" onSubmit={async (e) => {
                  e.preventDefault();
                  const required = mergedConfig.leadFields.filter(f => f.required);
                  const missing = required.find(f => !leadData[f.id]?.trim());
                  if (missing) { setLeadError(`${missing.label} is required`); return; }
                  setLeadError("");
                  setLeadSubmitting(true);
                  try {
                    const payload: any = { conversationId };
                    payload.customFields = {};
                    mergedConfig.leadFields.forEach(f => {
                      const val = leadData[f.id];
                      if (val) payload.customFields[f.id] = val;
                    });
                    await api.post(`/widget/${chatbotId}/lead`, payload);
                    setLeadCaptured(true);
                  } catch {
                    setLeadError("Failed to submit. Please try again.");
                  }
                  setLeadSubmitting(false);
                }}>
                  {mergedConfig.leadFields.map((f, i) => (
                    <div key={f.id}>
                      <label className="text-[11px] font-semibold mb-1 block" style={{ color: mergedConfig.textColor }}>
                        {f.label}{f.required && <span className="text-red-500 ml-0.5">*</span>}
                      </label>
                      {f.type === 'dropdown' && f.options ? (
                        <select
                          value={leadData[f.id] || ''}
                          onChange={(ev) => setLeadData(d => ({ ...d, [f.id]: ev.target.value }))}
                          className="w-full h-9 text-xs rounded-lg border border-input bg-background px-3 outline-none focus:ring-1 focus:ring-ring"
                        >
                          <option value="">Select...</option>
                          {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                      ) : (
                        <input
                          type={f.type === 'email' ? 'email' : f.type === 'phone' ? 'tel' : 'text'}
                          value={leadData[f.id] || ''}
                          onChange={(ev) => setLeadData(d => ({ ...d, [f.id]: ev.target.value }))}
                          placeholder={`Enter ${f.label.toLowerCase()}`}
                          className="w-full h-9 text-xs rounded-lg border border-input bg-background px-3 outline-none focus:ring-1 focus:ring-ring"
                        />
                      )}
                    </div>
                  ))}
                  {leadError && <p className="text-[11px] text-red-500">{leadError}</p>}
                  <button
                    type="submit"
                    disabled={leadSubmitting}
                    className="w-full h-9 rounded-lg text-xs font-semibold text-white flex items-center justify-center mt-1 transition-opacity hover:opacity-90"
                    style={{ backgroundColor: mergedConfig.primaryColor }}
                  >
                    {leadSubmitting ? <Loader2 size={14} className="animate-spin" /> : 'Start Chat'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeadCaptured(true)}
                    className="text-[11px] text-muted-foreground underline mt-1"
                  >
                    Skip, I'll just browse
                  </button>
                </form>
              </div>
            )}

            {/* Message Body */}
            <div className="flex-1 overflow-y-auto min-h-0 p-3 flex flex-col gap-3 scrollbar-hide"
              style={{ backgroundColor: mergedConfig.messagesBgColor }}>
              {messages.map((msg, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i} 
                  className={cn(
                    "flex max-w-[85%]",
                    msg.role === 'user' ? "ml-auto" : "mr-auto"
                  )}
                >
                  {msg.role === 'bot' && (
                    <div className="mr-1.5 h-6 w-6 shrink-0 rounded-full bg-white flex items-center justify-center text-xs shadow-sm border border-slate-200/50 mt-auto">
                      {mergedConfig.botAvatar && mergedConfig.botAvatar.startsWith("http") ? (
                        <img src={mergedConfig.botAvatar} alt="avatar" className="h-full w-full rounded-full object-cover" />
                      ) : (
                        mergedConfig.botAvatar
                      )}
                    </div>
                  )}
                  <div 
                    className={cn(
                      "p-2.5 text-xs shadow-sm leading-relaxed transition-all duration-150",
                      msg.role === 'user' 
                        ? "text-white" 
                        : "bg-white border border-slate-200/50",
                      getRadiusClass('message')
                    )}
                    style={{
                      ...radiusStyles,
                      ...(msg.role === 'user' 
                        ? { backgroundColor: mergedConfig.userBubbleColor, color: mergedConfig.userBubbleTextColor }
                        : { backgroundColor: mergedConfig.botBubbleColor, color: mergedConfig.textColor }
                      )
                    }}
                  >
                    {msg.content}
                  </div>
                </motion.div>
              ))}
              
              {isTyping && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex max-w-[85%] mr-auto"
                >
                  <div className="mr-1.5 h-6 w-6 shrink-0 rounded-full bg-white flex items-center justify-center text-xs shadow-sm border border-slate-200/50 mt-auto">
                    {mergedConfig.botAvatar && mergedConfig.botAvatar.startsWith("http") ? (
                      <img src={mergedConfig.botAvatar} alt="avatar" className="h-full w-full rounded-full object-cover" />
                    ) : (
                      mergedConfig.botAvatar
                    )}
                  </div>
                  <div className="bg-white border border-slate-200/50 p-3 shadow-sm flex items-center gap-1 rounded-xl" style={radiusStyles}>
                    <span className="h-1.5 w-1.5 rounded-full animate-bounce [animation-delay:0ms]" style={{ backgroundColor: mergedConfig.typingIndicatorColor }}></span>
                    <span className="h-1.5 w-1.5 rounded-full animate-bounce [animation-delay:150ms]" style={{ backgroundColor: mergedConfig.typingIndicatorColor }}></span>
                    <span className="h-1.5 w-1.5 rounded-full animate-bounce [animation-delay:300ms]" style={{ backgroundColor: mergedConfig.typingIndicatorColor }}></span>
                  </div>
                </motion.div>
              )}

              {/* Suggested Prompts */}
              {messages.length === 1 && !isTyping && mergedConfig.suggestedPrompts && mergedConfig.suggestedPrompts.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="flex flex-col gap-1.5 mt-1 ml-7 items-start"
                >
                  {mergedConfig.suggestedPrompts.map((prompt, i) => (
                    <button 
                      key={i}
                      onClick={() => {
                        setInputValue(prompt);
                        setTimeout(() => {
                          handleSend();
                        }, 50);
                      }}
                      className="text-[11px] bg-white hover:bg-slate-50 border rounded-lg px-2.5 py-1 text-left transition-all duration-150 shadow-sm outline-none"
                      style={{ 
                        color: mergedConfig.primaryColor, 
                        borderColor: `${mergedConfig.primaryColor}30`,
                        ...radiusStyles
                      }}
                    >
                      {prompt}
                    </button>
                  ))}
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Footer */}
            <div className="p-2 shrink-0"
              style={{ borderTop: `1px solid ${mergedConfig.footerBorderColor}`, backgroundColor: mergedConfig.bgColor }}>
              <div className="flex items-center gap-1 rounded-lg pr-1.5 transition-all duration-150"
                style={{ border: `1px solid ${mergedConfig.inputBorderColor}`, backgroundColor: mergedConfig.inputBgColor }}>
                <button className="p-2 text-muted-foreground hover:text-foreground transition-colors outline-none">
                  <Paperclip size={14} />
                </button>
                <input 
                  type="text" 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Type a message..."
                  id={inputId}
                  className="flex-1 bg-transparent py-2 text-xs outline-none"
                  style={{ color: mergedConfig.textColor }}
                />
                <style>{`#${inputId}::placeholder{color:${mergedConfig.inputPlaceholderColor}!important}`}</style>
                <button 
                  onClick={handleSend}
                  disabled={!inputValue.trim()}
                  className={cn(
                    "p-1.5 rounded-md flex items-center justify-center transition-all outline-none",
                    inputValue.trim() ? "bg-indigo-600 text-white shadow" : "bg-transparent text-muted-foreground opacity-40"
                  )}
                  style={inputValue.trim() ? { backgroundColor: mergedConfig.primaryColor, color: mergedConfig.sendBtnIconColor } : {}}
                >
                  <Send size={12} />
                </button>
              </div>
              {mergedConfig.showBranding && (
                <div className="mt-1.5 text-center text-[9px] select-none" style={{ color: mergedConfig.poweredByTextColor }}>
                  Powered by <a href="#" className="font-semibold hover:text-indigo-500 transition-colors">SupportLey AI</a>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Launcher Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className={cn(
              "flex items-center justify-center text-white shadow-xl relative group outline-none",
              getRadiusClass('launcher')
            )}
            style={{ 
              width: `${mergedConfig.launcherSize}px`,
              height: `${mergedConfig.launcherSize}px`,
              background: mergedConfig.theme === 'bold' 
                ? `linear-gradient(135deg, ${mergedConfig.primaryColor}, ${mergedConfig.accentColor})` 
                : mergedConfig.primaryColor,
              color: mergedConfig.launcherIconColor
            }}
          >
            {/* Pulsing ring animation */}
            {mergedConfig.pulseAnimation && (
              <span 
                className="absolute inset-0 animate-ping opacity-20 rounded-full" 
                style={{ 
                  backgroundColor: mergedConfig.primaryColor,
                  borderRadius: mergedConfig.shape === 'pill' ? '9999px' : mergedConfig.shape === 'square' ? '0px' : '12px'
                }}
              ></span>
            )}
            <MessageSquare size={mergedConfig.launcherSize > 55 ? 24 : 20} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
