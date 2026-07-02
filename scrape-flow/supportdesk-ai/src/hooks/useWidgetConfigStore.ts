import { create } from 'zustand';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { WidgetConfig } from '@/types/chatbot-config';

export const defaultConfig: WidgetConfig = {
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
  language: 'en',
  multiLanguage: false,

  aiModel: 'groq',
  temperature: 0.7,
  maxTokens: 500,
  systemPrompt: "You are a customer support assistant for {{company}}. Be helpful, concise, and professional. If unsure, say so and offer to connect with a human.",
  contextMemory: 10,

  escalateOnKeywords: ["angry", "lawsuit", "cancel", "refund"],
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
  outsideHoursMsg: "We're currently closed. We'll reply within 4 hours on our next business day.",

  collectLeads: true,
  leadTiming: 'before',
  leadFields: [
    { id: "name", label: "Full Name", type: 'text', required: true },
    { id: "email", label: "Email Address", type: 'email', required: true },
    { id: "company", label: "Company Name", type: 'text', required: false }
  ]
};

function mapApiScheduleToWidget(schedule: any[]): WidgetConfig['schedule'] {
  const days: WidgetConfig['schedule'] = {
    monday: { open: true, from: "09:00", to: "18:00" },
    tuesday: { open: true, from: "09:00", to: "18:00" },
    wednesday: { open: true, from: "09:00", to: "18:00" },
    thursday: { open: true, from: "09:00", to: "18:00" },
    friday: { open: true, from: "09:00", to: "18:00" },
    saturday: { open: false, from: "10:00", to: "14:00" },
    sunday: { open: false, from: "10:00", to: "14:00" }
  };
  if (!Array.isArray(schedule)) return days;
  for (const entry of schedule) {
    const day = entry.day?.toLowerCase();
    if (day && days[day as keyof WidgetConfig['schedule']]) {
      days[day as keyof WidgetConfig['schedule']] = {
        open: entry.enabled ?? true,
        from: entry.start || "09:00",
        to: entry.end || "18:00"
      };
    }
  }
  return days;
}

function mapWidgetScheduleToApi(schedule: WidgetConfig['schedule']): any[] {
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  return days.map(day => {
    const s = schedule[day as keyof WidgetConfig['schedule']];
    return {
      day,
      start: s.from,
      end: s.to,
      enabled: s.open
    };
  });
}

function apiChatbotToWidgetConfig(data: any): WidgetConfig {
  const a = data.appearance || {};
  const b = data.behavior || {};
  return {
    botName: a.botName ?? defaultConfig.botName,
    botAvatar: a.botAvatar ?? defaultConfig.botAvatar,
    onlineStatus: a.onlineStatus ?? defaultConfig.onlineStatus,
    theme: a.theme ?? defaultConfig.theme,

    primaryColor: a.primaryColor ?? defaultConfig.primaryColor,
    accentColor: a.accentColor ?? defaultConfig.accentColor,
    bgColor: a.bgColor ?? defaultConfig.bgColor,
    textColor: a.textColor ?? defaultConfig.textColor,
    userBubbleColor: a.userBubbleColor ?? defaultConfig.userBubbleColor,
    userBubbleTextColor: a.userBubbleTextColor ?? defaultConfig.userBubbleTextColor,
    botBubbleColor: a.botBubbleColor ?? defaultConfig.botBubbleColor,
    headerBgColor: a.headerBgColor ?? defaultConfig.headerBgColor,
    headerTextColor: a.headerTextColor ?? defaultConfig.headerTextColor,
    launcherIconColor: a.launcherIconColor || defaultConfig.launcherIconColor,
    messagesBgColor: a.messagesBgColor || defaultConfig.messagesBgColor,
    inputBgColor: a.inputBgColor || defaultConfig.inputBgColor,
    inputBorderColor: a.inputBorderColor || defaultConfig.inputBorderColor,
    inputPlaceholderColor: a.inputPlaceholderColor || defaultConfig.inputPlaceholderColor,
    sendBtnIconColor: a.sendBtnIconColor || defaultConfig.sendBtnIconColor,
    footerBorderColor: a.footerBorderColor || defaultConfig.footerBorderColor,
    poweredByTextColor: a.poweredByTextColor || defaultConfig.poweredByTextColor,
    typingIndicatorColor: a.typingIndicatorColor || defaultConfig.typingIndicatorColor,
    scrollbarColor: a.scrollbarColor || defaultConfig.scrollbarColor,

    shape: a.shape || defaultConfig.shape,
    launcherSize: a.launcherSize ?? defaultConfig.launcherSize,
    windowWidth: a.windowWidth ?? defaultConfig.windowWidth,
    windowHeight: a.windowHeight ?? defaultConfig.windowHeight,
    messageRadius: a.messageRadius ?? defaultConfig.messageRadius,

    fontFamily: a.fontFamily || defaultConfig.fontFamily,
    fontSize: a.fontSize ?? defaultConfig.fontSize,

    position: a.position || defaultConfig.position,
    offsetX: a.offsetX ?? defaultConfig.offsetX,
    offsetY: a.offsetY ?? defaultConfig.offsetY,
    zIndex: a.zIndex ?? defaultConfig.zIndex,

    welcomeMessage: a.welcomeMessage || defaultConfig.welcomeMessage,
    showWelcome: a.showWelcome ?? defaultConfig.showWelcome,
    showBeforeFirstMessage: a.showBeforeFirstMessage ?? defaultConfig.showBeforeFirstMessage,
    suggestedPrompts: a.suggestedPrompts || defaultConfig.suggestedPrompts,

    showBranding: a.showBranding ?? defaultConfig.showBranding,
    pulseAnimation: a.pulseAnimation ?? defaultConfig.pulseAnimation,

    tone: (b.tone as WidgetConfig['tone']) || defaultConfig.tone,
    customPersona: b.customPersona || defaultConfig.customPersona,
    language: b.language || defaultConfig.language,
    multiLanguage: b.multiLanguage ?? defaultConfig.multiLanguage,

    aiModel: (b.aiModel as WidgetConfig['aiModel']) || defaultConfig.aiModel,
    temperature: b.temperature ?? defaultConfig.temperature,
    maxTokens: b.maxResponseTokens ?? defaultConfig.maxTokens,
    systemPrompt: b.systemPrompt || defaultConfig.systemPrompt,
    contextMemory: b.contextMemory ?? defaultConfig.contextMemory,

    escalateOnKeywords: b.escalateOnKeywords || defaultConfig.escalateOnKeywords,
    escalateAfterMsgs: b.escalateAfterMsgs ?? defaultConfig.escalateAfterMsgs,
    escalateOnConfidence: b.confidenceThreshold != null
      ? Math.round(b.confidenceThreshold * 100)
      : defaultConfig.escalateOnConfidence,

    timezone: b.timezone || defaultConfig.timezone,
    schedule: mapApiScheduleToWidget(b.schedule),
    outsideHoursMsg: b.outsideHoursMessage || b.offlineMessage || defaultConfig.outsideHoursMsg,

    collectLeads: b.collectLeads ?? defaultConfig.collectLeads,
    leadTiming: (b.leadTiming as WidgetConfig['leadTiming']) || defaultConfig.leadTiming,
    leadFields: (b.leadFields || defaultConfig.leadFields).map((f: any, i: number) => ({
      id: f.id || f.key || `field_${i}`,
      label: f.label || f.key || "Field",
      type: f.type || 'text',
      required: f.required ?? false,
      options: f.options
    })),
  };
}

function widgetConfigToAppearance(config: WidgetConfig) {
  return {
    primaryColor: config.primaryColor,
    accentColor: config.accentColor,
    bgColor: config.bgColor,
    textColor: config.textColor,
    userBubbleColor: config.userBubbleColor,
    userBubbleTextColor: config.userBubbleTextColor,
    botBubbleColor: config.botBubbleColor,
    headerBgColor: config.headerBgColor,
    headerTextColor: config.headerTextColor,
    launcherIconColor: config.launcherIconColor,
    messagesBgColor: config.messagesBgColor,
    inputBgColor: config.inputBgColor,
    inputBorderColor: config.inputBorderColor,
    inputPlaceholderColor: config.inputPlaceholderColor,
    sendBtnIconColor: config.sendBtnIconColor,
    footerBorderColor: config.footerBorderColor,
    poweredByTextColor: config.poweredByTextColor,
    typingIndicatorColor: config.typingIndicatorColor,
    scrollbarColor: config.scrollbarColor,
    shape: config.shape,
    launcherSize: config.launcherSize,
    windowWidth: config.windowWidth,
    windowHeight: config.windowHeight,
    messageRadius: config.messageRadius,
    fontFamily: config.fontFamily,
    fontSize: config.fontSize,
    position: config.position,
    offsetX: config.offsetX,
    offsetY: config.offsetY,
    zIndex: config.zIndex,
    botName: config.botName,
    botAvatar: config.botAvatar,
    onlineStatus: config.onlineStatus,
    theme: config.theme,
    welcomeMessage: config.welcomeMessage,
    showWelcome: config.showWelcome,
    showBeforeFirstMessage: config.showBeforeFirstMessage,
    suggestedPrompts: config.suggestedPrompts,
    showBranding: config.showBranding,
    pulseAnimation: config.pulseAnimation,
  };
}

function widgetConfigToBehavior(config: WidgetConfig) {
  return {
    tone: config.tone,
    customPersona: config.customPersona,
    language: config.language,
    multiLanguage: config.multiLanguage,
    aiModel: config.aiModel,
    temperature: config.temperature,
    maxResponseTokens: config.maxTokens,
    systemPrompt: config.systemPrompt,
    contextMemory: config.contextMemory,
    escalateOnKeywords: config.escalateOnKeywords,
    escalateAfterMsgs: config.escalateAfterMsgs,
    escalateOnLowConfidence: true,
    confidenceThreshold: config.escalateOnConfidence / 100,
    escalationMessage: defaultConfig.outsideHoursMsg,
    timezone: config.timezone,
    schedule: mapWidgetScheduleToApi(config.schedule),
    outsideHoursMessage: config.outsideHoursMsg,
    offlineMessage: config.outsideHoursMsg,
    allowAIOutsideHours: true,
    collectLeads: config.collectLeads,
    leadTiming: config.leadTiming,
    leadFields: config.leadFields.map(f => ({
      key: f.id,
      label: f.label,
      type: f.type,
      required: f.required,
      options: f.options
    })),
  };
}

interface WidgetConfigState {
  config: WidgetConfig;
  lastSaved: WidgetConfig;
  isDirty: boolean;
  isSaving: boolean;
  saveSuccess: boolean;
  autoSaveEnabled: boolean;
  isLoading: boolean;
  chatbotId: string | null;
  workspaceId: string | null;
  embedCode: string;
  chatbotName: string;

  updateConfig: (partial: Partial<WidgetConfig>) => void;
  saveConfig: () => Promise<void>;
  discardChanges: () => void;
  toggleAutoSave: () => void;
  initChatbot: (workspaceId: string, chatbotId: string) => Promise<void>;
}

const isConfigEqual = (a: any, b: any): boolean => {
  return JSON.stringify(a) === JSON.stringify(b);
};

export const useWidgetConfigStore = create<WidgetConfigState>((set, get) => ({
  config: { ...defaultConfig },
  lastSaved: { ...defaultConfig },
  isDirty: false,
  isSaving: false,
  saveSuccess: false,
  autoSaveEnabled: false,
  isLoading: false,
  chatbotId: null,
  workspaceId: null,
  embedCode: '',
  chatbotName: '',

  updateConfig: (partial) => {
    set((state) => {
      const newConfig = { ...state.config, ...partial };
      return {
        config: newConfig,
        isDirty: !isConfigEqual(newConfig, state.lastSaved),
      };
    });
  },

  initChatbot: async (workspaceId, chatbotId) => {
    set({ isLoading: true });
    try {
      const res = await api.get<any>(`/workspaces/${workspaceId}/chatbots/${chatbotId}`);
      if (res.success && res.data) {
        const config = apiChatbotToWidgetConfig(res.data);
        set({
          config: { ...config },
          lastSaved: { ...config },
          isDirty: false,
          isLoading: false,
          chatbotId,
          workspaceId,
          embedCode: res.data.embedCode || '',
          chatbotName: res.data.name || config.botName,
        });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
      toast.error("Failed to load chatbot configuration");
    }
  },

  saveConfig: async () => {
    const { config, isSaving, workspaceId, chatbotId } = get();
    if (isSaving) return;
    if (!workspaceId || !chatbotId) {
      toast.error("No workspace or chatbot selected");
      return;
    }
    set({ isSaving: true, saveSuccess: false });

    try {
      const appearanceData = widgetConfigToAppearance(config);
      const behaviorData = widgetConfigToBehavior(config);

      const [appearanceRes, behaviorRes] = await Promise.all([
        api.put(`/workspaces/${workspaceId}/chatbots/${chatbotId}/appearance`, appearanceData),
        api.put(`/workspaces/${workspaceId}/chatbots/${chatbotId}/behavior`, behaviorData),
      ]);

      if (!appearanceRes.success || !behaviorRes.success) {
        set({ isSaving: false });
        toast.error(appearanceRes.error || behaviorRes.error || "Failed to save changes");
        return;
      }

      set((state) => {
        const serverConfig = appearanceRes.data
          ? apiChatbotToWidgetConfig(appearanceRes.data)
          : state.config;
        return {
          lastSaved: serverConfig,
          config: serverConfig,
          isDirty: false,
          isSaving: false,
          saveSuccess: true,
        };
      });
    } catch (err) {
      set({ isSaving: false });
      toast.error("Failed to save changes. Please try again.");
    }

    setTimeout(() => {
      set({ saveSuccess: false });
    }, 2000);
  },

  discardChanges: () => {
    set((state) => ({
      config: { ...state.lastSaved },
      isDirty: false,
    }));
  },

  toggleAutoSave: () => {
    set((state) => ({
      autoSaveEnabled: !state.autoSaveEnabled,
    }));
  }
}));
