import mongoose, { Schema, Document, Types } from "mongoose";

interface LeadFieldSchema {
  key: string;
  label: string;
  type: "text" | "email" | "phone" | "select";
  required: boolean;
  options?: string[];
}

interface WeeklyScheduleSchema {
  day: string;
  start: string;
  end: string;
  enabled: boolean;
}

export interface IChatbot extends Document {
  workspaceId: Types.ObjectId;
  name: string;
  isActive: boolean;
  appearance: {
    primaryColor: string;
    accentColor: string;
    bgColor: string;
    textColor: string;
    userBubbleColor: string;
    userBubbleTextColor: string;
    botBubbleColor: string;
    headerBgColor: string;
    headerTextColor: string;
    launcherIconColor: string;
    messagesBgColor: string;
    inputBgColor: string;
    inputBorderColor: string;
    inputPlaceholderColor: string;
    sendBtnIconColor: string;
    footerBorderColor: string;
    poweredByTextColor: string;
    typingIndicatorColor: string;
    scrollbarColor: string;
    shape: "square" | "rounded" | "pill";
    launcherSize: number;
    windowWidth: number;
    windowHeight: number;
    messageRadius: number;
    fontFamily: string;
    fontSize: number;
    position: "bottom-right" | "bottom-left";
    offsetX: number;
    offsetY: number;
    zIndex: number;
    botName: string;
    botAvatar?: string;
    welcomeMessage: string;
    showWelcome: boolean;
    showBeforeFirstMessage: boolean;
    suggestedPrompts: string[];
    showBranding: boolean;
    pulseAnimation: boolean;
    onlineStatus: string;
    theme: string;
  };
  behavior: {
    tone: string;
    customPersona?: string;
    language: string;
    multiLanguage: boolean;
    aiModel: string;
    temperature: number;
    maxResponseTokens: number;
    systemPrompt: string;
    contextMemory: number;
    escalateOnKeywords: string[];
    escalateAfterMsgs: number;
    escalateOnLowConfidence: boolean;
    confidenceThreshold: number;
    escalationMessage: string;
    escalationRouting: string;
    timezone: string;
    schedule: WeeklyScheduleSchema[];
    outsideHoursMessage: string;
    allowAIOutsideHours: boolean;
    collectLeads: boolean;
    leadTiming: string;
    leadFields: LeadFieldSchema[];
    privacyNotice: string;
  };
  allowedDomains: string[];
  embedCode: string;
  totalConversations: number;
  totalMessages: number;
  createdAt: Date;
  updatedAt: Date;
}

const chatbotSchema = new Schema<IChatbot>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
    name: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
    appearance: {
      primaryColor: { type: String, default: "#6366f1" },
      accentColor: { type: String, default: "#4f46e5" },
      bgColor: { type: String, default: "#ffffff" },
      textColor: { type: String, default: "#1e293b" },
      userBubbleColor: { type: String, default: "#6366f1" },
      userBubbleTextColor: { type: String, default: "#ffffff" },
      botBubbleColor: { type: String, default: "#f1f5f9" },
      headerBgColor: { type: String, default: "" },
      headerTextColor: { type: String, default: "" },
      launcherIconColor: { type: String, default: "#ffffff" },
      messagesBgColor: { type: String, default: "#f8fafc" },
      inputBgColor: { type: String, default: "#f8fafc" },
      inputBorderColor: { type: String, default: "#e2e8f0" },
      inputPlaceholderColor: { type: String, default: "#94a3b8" },
      sendBtnIconColor: { type: String, default: "#ffffff" },
      footerBorderColor: { type: String, default: "#f1f5f9" },
      poweredByTextColor: { type: String, default: "#cbd5e1" },
      typingIndicatorColor: { type: String, default: "#94a3b8" },
      scrollbarColor: { type: String, default: "#e2e8f0" },
      shape: { type: String, enum: ["square", "rounded", "pill"], default: "rounded" },
      launcherSize: { type: Number, default: 56 },
      windowWidth: { type: Number, default: 380 },
      windowHeight: { type: Number, default: 600 },
      fontFamily: { type: String, default: "Inter, sans-serif" },
      fontSize: { type: Number, default: 14 },
      messageRadius: { type: Number, default: 12 },
      position: { type: String, enum: ["bottom-right", "bottom-left"], default: "bottom-right" },
      offsetX: { type: Number, default: 24 },
      offsetY: { type: Number, default: 24 },
      zIndex: { type: Number, default: 9999 },
      botName: { type: String, default: "Support Bot" },
      botAvatar: { type: String },
      welcomeMessage: { type: String, default: "Hi! How can I help you today?" },
      showWelcome: { type: Boolean, default: true },
      showBeforeFirstMessage: { type: Boolean, default: true },
      suggestedPrompts: [{ type: String }],
      showBranding: { type: Boolean, default: true },
      pulseAnimation: { type: Boolean, default: true },
      onlineStatus: { type: String, default: "Online" },
      theme: { type: String, default: "light" },
    },
    behavior: {
      tone: { type: String, default: "friendly" },
      customPersona: { type: String },
      language: { type: String, default: "en" },
      multiLanguage: { type: Boolean, default: false },
      aiModel: { type: String, default: "groq" },
      temperature: { type: Number, default: 0.7 },
      maxResponseTokens: { type: Number, default: 500 },
      systemPrompt: { type: String, default: "" },
      contextMemory: { type: Number, default: 10 },
      escalateOnKeywords: [{ type: String }],
      escalateAfterMsgs: { type: Number, default: 5 },
      escalateOnLowConfidence: { type: Boolean, default: true },
      confidenceThreshold: { type: Number, default: 0.6 },
      escalationMessage: { type: String, default: "Let me connect you with a human agent." },
      escalationRouting: { type: String, default: "any" },
      timezone: { type: String, default: "UTC" },
      schedule: [
        {
          day: { type: String },
          start: { type: String },
          end: { type: String },
          enabled: { type: Boolean, default: true },
        },
      ],
      outsideHoursMessage: {
        type: String,
        default: "We're currently offline. We'll respond during business hours.",
      },
      allowAIOutsideHours: { type: Boolean, default: true },
      collectLeads: { type: Boolean, default: false },
      leadTiming: { type: String, default: "after_conversation" },
      leadFields: [
        {
          key: { type: String },
          label: { type: String },
          type: { type: String, enum: ["text", "email", "phone", "select"] },
          required: { type: Boolean },
          options: [{ type: String }],
        },
      ],
      privacyNotice: { type: String, default: "" },
    },
    allowedDomains: [{ type: String }],
    embedCode: { type: String },
    totalConversations: { type: Number, default: 0 },
    totalMessages: { type: Number, default: 0 },
  },
  { timestamps: true }
);

chatbotSchema.index({ workspaceId: 1, isActive: 1 });

export default mongoose.model<IChatbot>("Chatbot", chatbotSchema);
