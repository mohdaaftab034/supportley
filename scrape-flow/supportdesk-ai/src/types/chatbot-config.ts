export interface ScheduleDay {
  open: boolean;
  from: string; // e.g., "09:00"
  to: string;   // e.g., "18:00"
}

export interface WeeklySchedule {
  monday: ScheduleDay;
  tuesday: ScheduleDay;
  wednesday: ScheduleDay;
  thursday: ScheduleDay;
  friday: ScheduleDay;
  saturday: ScheduleDay;
  sunday: ScheduleDay;
}

export interface LeadField {
  id: string;
  label: string;
  type: 'text' | 'email' | 'phone' | 'number' | 'dropdown' | 'checkbox' | 'date';
  required: boolean;
  options?: string[]; // for dropdown
}

export interface WidgetConfig {
  // Identity
  botName: string;
  botAvatar?: string;
  onlineStatus: 'online' | 'away' | 'offline' | 'hidden';
  theme: 'modern' | 'minimal' | 'bold' | 'glass';

  // Colors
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

  // Shape & Size
  shape: 'square' | 'rounded' | 'pill';
  launcherSize: number;     // px (e.g. 52)
  windowWidth: number;      // px (e.g. 360)
  windowHeight: number;     // px (e.g. 520)
  messageRadius: number;    // 0-20

  // Typography
  fontFamily: string;
  fontSize: number;

  // Position
  position: 'bottom-right' | 'bottom-left';
  offsetX: number;
  offsetY: number;
  zIndex?: number;

  // Welcome screen
  welcomeMessage: string;
  showWelcome: boolean;
  showBeforeFirstMessage?: boolean;
  suggestedPrompts: string[];

  // Branding
  showBranding: boolean;
  pulseAnimation: boolean;

  // Behavior
  tone: 'friendly' | 'professional' | 'concise' | 'technical' | 'custom';
  customPersona?: string;
  language: string;
  multiLanguage: boolean;

  // AI
  aiModel: 'groq' | 'deepseek' | 'openrouter' | 'chatgpt' | 'claude' | 'gemini';
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  contextMemory: number;

  // Escalation
  escalateOnKeywords: string[];
  escalateAfterMsgs: number;
  escalateOnConfidence: number;

  // Business Hours
  timezone: string;
  schedule: WeeklySchedule;
  outsideHoursMsg: string;

  // Leads
  collectLeads: boolean;
  leadTiming: 'before' | 'after' | 'never';
  leadFields: LeadField[];
}
