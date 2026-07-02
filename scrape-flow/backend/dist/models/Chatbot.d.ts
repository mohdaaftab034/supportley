import mongoose, { Document, Types } from "mongoose";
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
declare const _default: mongoose.Model<IChatbot, {}, {}, {}, mongoose.Document<unknown, {}, IChatbot, {}, {}> & IChatbot & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Chatbot.d.ts.map