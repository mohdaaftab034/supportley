"use client";

import * as React from "react";
import { HexColorPicker } from "react-colorful";
import {
  Palette, User, Layout, Type, Sliders, Settings, MessageSquare, Plus, Trash2, Globe
} from "lucide-react";
import { useWidgetConfigStore } from "@/hooks/useWidgetConfigStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { WidgetConfig } from "@/types/chatbot-config";

const presets = [
  { id: 'modern',    name: 'Modern Indigo', primaryColor: '#6366f1', accentColor: '#4f46e5', bgColor: '#ffffff', textColor: '#1f2937', userBubbleColor: '#6366f1', botBubbleColor: '#f3f4f6', theme: 'modern' as const, shape: 'rounded' as const },
  { id: 'minimal',   name: 'Minimal Dark',  primaryColor: '#111827', accentColor: '#374151', bgColor: '#f9fafb', textColor: '#111827', userBubbleColor: '#111827', botBubbleColor: '#e5e7eb', theme: 'minimal' as const, shape: 'square' as const },
  { id: 'bold',      name: 'Bold Crimson',  primaryColor: '#dc2626', accentColor: '#991b1b', bgColor: '#1f2937', textColor: '#f3f4f6', userBubbleColor: '#dc2626', botBubbleColor: '#374151', theme: 'bold' as const, shape: 'pill' as const },
  { id: 'soft',      name: 'Soft Violet',   primaryColor: '#8b5cf6', accentColor: '#7c3aed', bgColor: '#faf5ff', textColor: '#3b0764', userBubbleColor: '#8b5cf6', botBubbleColor: '#f3e8ff', theme: 'modern' as const, shape: 'rounded' as const },
  { id: 'glass',     name: 'Glass Ocean',   primaryColor: '#0ea5e9', accentColor: '#0284c7', bgColor: '#0f172a', textColor: '#f8fafc', userBubbleColor: '#0ea5e9', botBubbleColor: '#1e293b', theme: 'glass' as const, shape: 'rounded' as const },
  { id: 'corporate', name: 'Corporate Sky', primaryColor: '#0369a1', accentColor: '#075985', bgColor: '#ffffff', textColor: '#0f172a', userBubbleColor: '#0369a1', botBubbleColor: '#f0f9ff', theme: 'minimal' as const, shape: 'square' as const },
];

const fontFamilies = [
  { name: 'System Default', value: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  { name: 'Inter', value: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  { name: 'Poppins', value: '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  { name: 'DM Sans', value: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  { name: 'Nunito', value: '"Nunito", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  { name: 'Roboto', value: '"Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
];

interface Props {
  compact?: boolean;
}

export function AppearanceConfigPanel({ compact = false }: Props) {
  const {
    config,
    updateConfig,
  } = useWidgetConfigStore();

  const [newPrompt, setNewPrompt] = React.useState("");
  const [useDefaultsForPosition, setUseDefaultsForPosition] = React.useState(true);

  const handleApplyPreset = (preset: typeof presets[0]) => {
    updateConfig({
      primaryColor: preset.primaryColor,
      accentColor: preset.accentColor,
      bgColor: preset.bgColor,
      textColor: preset.textColor,
      userBubbleColor: preset.userBubbleColor,
      userBubbleTextColor: "#ffffff",
      botBubbleColor: preset.botBubbleColor,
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
      shape: preset.shape,
      theme: preset.theme
    });
  };

  const handleAddPrompt = () => {
    if (newPrompt.trim() && config.suggestedPrompts.length < 4) {
      updateConfig({
        suggestedPrompts: [...config.suggestedPrompts, newPrompt.trim()]
      });
      setNewPrompt("");
    }
  };

  const handleRemovePrompt = (idx: number) => {
    const next = [...config.suggestedPrompts];
    next.splice(idx, 1);
    updateConfig({ suggestedPrompts: next });
  };

  const ColorPicker = ({ label, value, keyName }: { label: string, value: string, keyName: keyof WidgetConfig }) => (
    <div className="flex flex-col gap-1.5 flex-1 min-w-[120px] sm:min-w-[140px]">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-2">
        <Popover>
          <PopoverTrigger
            className="w-8 h-8 rounded-lg border border-border/80 flex items-center justify-center shrink-0 shadow-sm cursor-pointer hover:scale-105 transition-transform"
            style={{ backgroundColor: value }}
          />
          <PopoverContent className="w-auto p-3 z-50">
            <HexColorPicker
              color={value}
              onChange={(color) => updateConfig({ [keyName]: color })}
            />
          </PopoverContent>
        </Popover>
        <Input
          value={value}
          onChange={(e) => updateConfig({ [keyName]: e.target.value })}
          className="h-8 px-2 py-1 text-xs font-mono uppercase w-20"
        />
      </div>
    </div>
  );

  return (
    <div className={compact ? 'space-y-5' : 'space-y-8 p-6'}>

      {!compact && (
        <div>
          <h2 className="text-base font-semibold flex items-center gap-2 text-foreground">
            <Palette className="h-4.5 w-4.5 text-indigo-500" />
            Customize Chatbot Appearance
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Design the layout, branding details, and colors to seamlessly match your platform.
          </p>
        </div>
      )}

      <div className={compact ? 'h-px bg-border/50' : 'h-px bg-border/50'} />

      <div className="space-y-3">
        <Label className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
          <Layout className="h-3.5 w-3.5" /> Preset Theme Styles
        </Label>
        <div className="grid grid-cols-3 gap-2.5">
          {presets.map((preset) => {
            const isSelected = config.primaryColor === preset.primaryColor && config.bgColor === preset.bgColor;
            return (
              <button
                key={preset.id}
                onClick={() => handleApplyPreset(preset)}
                className={cn(
                  "p-2 rounded-lg border bg-card text-left transition-all duration-150 relative cursor-pointer hover:border-slate-400 dark:hover:border-zinc-700",
                  isSelected
                    ? "border-indigo-500 ring-1 ring-indigo-500"
                    : "border-border/60"
                )}
              >
                <div className="h-10 w-full rounded flex flex-col justify-between p-1.5 mb-1 bg-slate-50 dark:bg-zinc-900 border border-border/20">
                  <div className="h-2 w-1/3 rounded-[2px]" style={{ backgroundColor: preset.primaryColor }} />
                  <div className="flex justify-end">
                    <div className="h-2 w-1/2 rounded-[2px]" style={{ backgroundColor: preset.userBubbleColor }} />
                  </div>
                </div>
                <div className="text-[10px] font-medium text-foreground text-center truncate">
                  {preset.name}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-border/50" />

      <div className="space-y-4">
        <Label className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
          <Palette className="h-3.5 w-3.5" /> Brand Colors Customizer
        </Label>
        <div className="flex flex-wrap gap-x-3 gap-y-2 md:gap-x-4 md:gap-y-3 bg-muted/20 border border-border/40 p-3 md:p-4 rounded-xl">
          <ColorPicker label="Header / Primary Color" value={config.primaryColor} keyName="primaryColor" />
          <ColorPicker label="Accent / Gradient" value={config.accentColor} keyName="accentColor" />
          <ColorPicker label="Widget Background" value={config.bgColor} keyName="bgColor" />
          <ColorPicker label="Widget Body Text" value={config.textColor} keyName="textColor" />
          <ColorPicker label="User Bubble Background" value={config.userBubbleColor} keyName="userBubbleColor" />
          <ColorPicker label="User Bubble Text" value={config.userBubbleTextColor} keyName="userBubbleTextColor" />
          <ColorPicker label="Bot Bubble Background" value={config.botBubbleColor} keyName="botBubbleColor" />
          <ColorPicker label="Launcher Icon" value={config.launcherIconColor} keyName="launcherIconColor" />
          <ColorPicker label="Messages Area Background" value={config.messagesBgColor} keyName="messagesBgColor" />
          <ColorPicker label="Header Background" value={config.headerBgColor || "#6366f1"} keyName="headerBgColor" />
          <ColorPicker label="Header Text" value={config.headerTextColor || "#ffffff"} keyName="headerTextColor" />
          <ColorPicker label="Input Background" value={config.inputBgColor} keyName="inputBgColor" />
          <ColorPicker label="Input Border" value={config.inputBorderColor} keyName="inputBorderColor" />
          <ColorPicker label="Input Placeholder" value={config.inputPlaceholderColor} keyName="inputPlaceholderColor" />
          <ColorPicker label="Send Button Icon" value={config.sendBtnIconColor} keyName="sendBtnIconColor" />
          <ColorPicker label="Footer Border" value={config.footerBorderColor} keyName="footerBorderColor" />
          <ColorPicker label="Powered By Text" value={config.poweredByTextColor} keyName="poweredByTextColor" />
          <ColorPicker label="Typing Indicator" value={config.typingIndicatorColor} keyName="typingIndicatorColor" />
          <ColorPicker label="Scrollbar" value={config.scrollbarColor} keyName="scrollbarColor" />
        </div>
        <button
          type="button"
          onClick={() => updateConfig({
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
            scrollbarColor: "#e2e8f0"
          })}
          className="text-[10px] text-indigo-500 hover:underline inline-block mt-1 font-medium"
        >
          Reset colors to default values
        </button>
      </div>

      <div className="h-px bg-border/50" />

      <div className="space-y-4">
        <Label className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
          <User className="h-3.5 w-3.5" /> Bot Identity & Avatar
        </Label>
        <div className="space-y-3.5">
          <div>
            <Label className="text-[11px] text-muted-foreground">Bot Name</Label>
            <Input
              value={config.botName}
              onChange={(e) => updateConfig({ botName: e.target.value })}
              className="h-9 text-xs bg-background mt-1.5"
              placeholder="e.g. SupportLey Assistant"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-[11px] text-muted-foreground">Avatar Emoji or Link</Label>
              <Input
                value={config.botAvatar}
                onChange={(e) => updateConfig({ botAvatar: e.target.value })}
                className="h-9 text-xs bg-background mt-1.5"
                placeholder="🤖 or https://..."
              />
            </div>
            <div>
              <Label className="text-[11px] text-muted-foreground">Online Status</Label>
              <select
                value={config.onlineStatus}
                onChange={(e) => updateConfig({ onlineStatus: e.target.value as any })}
                className="w-full mt-1.5 h-9 rounded-md border border-input bg-background px-3 py-1 text-xs outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="online">🟢 Online</option>
                <option value="away">🟡 Away</option>
                <option value="offline">⚪ Offline</option>
                <option value="hidden">Hide status</option>
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-[10px] text-muted-foreground">Choose from illustrations</Label>
            <div className="flex gap-2 pt-1.5 flex-wrap">
              {["🤖", "💬", "👤", "🧑‍💻", "🦊", "🦁", "🦉", "🦄"].map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  onClick={() => updateConfig({ botAvatar: avatar })}
                  className={cn(
                    "w-8 h-8 rounded-full border border-border bg-card hover:bg-slate-50 dark:hover:bg-zinc-800 text-sm flex items-center justify-center cursor-pointer transition-transform duration-100",
                    config.botAvatar === avatar ? "scale-110 border-indigo-500 font-bold" : ""
                  )}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="h-px bg-border/50" />

      <div className="space-y-4">
        <Label className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
          <Sliders className="h-3.5 w-3.5" /> Shape & Sizing
        </Label>
        <div className="space-y-3.5 bg-muted/10 border border-border/30 p-4 rounded-xl">
          <div>
            <Label className="text-[11px] text-muted-foreground">Widget border style</Label>
            <div className="grid grid-cols-3 gap-2 mt-1.5">
              {(['square', 'rounded', 'pill'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => updateConfig({ shape: s })}
                  className={cn(
                    "py-2 px-3 border rounded-lg text-xs capitalize transition-all cursor-pointer",
                    config.shape === s
                      ? "bg-indigo-500/10 border-indigo-500 text-indigo-600 font-semibold"
                      : "border-border/60 hover:border-slate-400 bg-background text-foreground"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-muted-foreground">Launcher Size</span>
              <span className="font-semibold text-foreground">{config.launcherSize}px</span>
            </div>
            <input
              type="range"
              min="40"
              max="72"
              value={config.launcherSize}
              onChange={(e) => updateConfig({ launcherSize: parseInt(e.target.value) })}
              className="w-full h-1 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Widget Width</span>
                <span className="font-semibold text-foreground">{config.windowWidth}px</span>
              </div>
              <input
                type="range"
                min="280"
                max="440"
                value={config.windowWidth}
                onChange={(e) => updateConfig({ windowWidth: parseInt(e.target.value) })}
                className="w-full h-1 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Widget Height</span>
                <span className="font-semibold text-foreground">{config.windowHeight}px</span>
              </div>
              <input
                type="range"
                min="380"
                max="680"
                value={config.windowHeight}
                onChange={(e) => updateConfig({ windowHeight: parseInt(e.target.value) })}
                className="w-full h-1 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
          </div>
          {config.shape === 'rounded' && (
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Message Bubble Radius</span>
                <span className="font-semibold text-foreground">{config.messageRadius}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="20"
                value={config.messageRadius}
                onChange={(e) => updateConfig({ messageRadius: parseInt(e.target.value) })}
                className="w-full h-1 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
          )}
        </div>
      </div>

      <div className="h-px bg-border/50" />

      <div className="space-y-4">
        <Label className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
          <Type className="h-3.5 w-3.5" /> Typography & Fonts
        </Label>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-[11px] text-muted-foreground">Font Family</Label>
            <select
              value={config.fontFamily}
              onChange={(e) => updateConfig({ fontFamily: e.target.value })}
              className="w-full mt-1.5 h-9 rounded-md border border-input bg-background px-3 py-1 text-xs outline-none focus:ring-1 focus:ring-ring"
            >
              {fontFamilies.map(f => (
                <option key={f.value} value={f.value}>{f.name}</option>
              ))}
            </select>
          </div>
          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-muted-foreground">Font Size</span>
              <span className="font-semibold text-foreground">{config.fontSize}px</span>
            </div>
            <input
              type="range"
              min="12"
              max="18"
              value={config.fontSize}
              onChange={(e) => updateConfig({ fontSize: parseInt(e.target.value) })}
              className="w-full h-1 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600 mt-2"
            />
          </div>
        </div>
      </div>

      <div className="h-px bg-border/50" />

      <div className="space-y-4">
        <Label className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
          <Globe className="h-3.5 w-3.5" /> Position & Offsets
        </Label>
        <div className="space-y-3.5 bg-muted/10 border border-border/30 p-4 rounded-xl">
          <div className="flex items-center justify-between gap-2 mb-2">
            <Label className="text-[11px] text-muted-foreground">Placement edge</Label>
            <label className="flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useDefaultsForPosition}
                onChange={(e) => setUseDefaultsForPosition(e.target.checked)}
                className="h-3.5 w-3.5 accent-indigo-600 rounded"
              />
              <span className="text-[10px] text-muted-foreground">Use default position settings</span>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {(['bottom-left', 'bottom-right'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => {
                  if (useDefaultsForPosition) {
                    updateConfig({
                      position: pos,
                      offsetX: 20,
                      offsetY: 20,
                      launcherSize: 52,
                      windowWidth: 360,
                      windowHeight: 520,
                    });
                  } else {
                    updateConfig({ position: pos });
                  }
                }}
                className={cn(
                  "py-2 px-3 border rounded-lg text-xs capitalize transition-all cursor-pointer text-center",
                  config.position === pos
                    ? "bg-indigo-500/10 border-indigo-500 text-indigo-600 font-semibold"
                    : "border-border/60 hover:border-slate-400 bg-background text-foreground"
                )}
              >
                {pos.replace("-", " ")}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Horizontal (X Offset)</span>
                <span className="font-semibold text-foreground">{config.offsetX}px</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={config.offsetX}
                onChange={(e) => updateConfig({ offsetX: parseInt(e.target.value) })}
                className="w-full h-1 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Vertical (Y Offset)</span>
                <span className="font-semibold text-foreground">{config.offsetY}px</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={config.offsetY}
                onChange={(e) => updateConfig({ offsetY: parseInt(e.target.value) })}
                className="w-full h-1 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
          </div>
          <div>
            <Label className="text-[11px] text-muted-foreground">Z-Index (For layout isolation)</Label>
            <Input
              type="number"
              value={config.zIndex}
              onChange={(e) => updateConfig({ zIndex: parseInt(e.target.value) || 9999 })}
              className="h-8 text-xs bg-background mt-1 w-28"
            />
          </div>
        </div>
      </div>

      <div className="h-px bg-border/50" />

      <div className="space-y-4">
        <Label className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
          <MessageSquare className="h-3.5 w-3.5" /> Welcome Greeting Screen
        </Label>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-muted-foreground">Display welcome dialogue card</span>
            <input
              type="checkbox"
              checked={config.showWelcome}
              onChange={(e) => updateConfig({ showWelcome: e.target.checked })}
              className="h-4 w-4 text-indigo-600 accent-indigo-600"
            />
          </div>
          {config.showWelcome && (
            <div className="space-y-3 pt-1">
              <div>
                <div className="flex justify-between text-[11px]">
                  <Label className="text-muted-foreground">Greeting Prompt</Label>
                  <span className="text-[9px] text-slate-400">
                    {config.welcomeMessage.length}/200 chars
                  </span>
                </div>
                <Textarea
                  maxLength={200}
                  value={config.welcomeMessage}
                  onChange={(e) => updateConfig({ welcomeMessage: e.target.value })}
                  placeholder="Hi! How can we help you today?"
                  className="text-xs mt-1 bg-background resize-none h-18"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[11px] text-muted-foreground">
                  Quick Suggested Prompts (max 4)
                </Label>
                <div className="space-y-1.5">
                  {config.suggestedPrompts.map((prompt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        value={prompt}
                        onChange={(e) => {
                          const next = [...config.suggestedPrompts];
                          next[idx] = e.target.value;
                          updateConfig({ suggestedPrompts: next });
                        }}
                        className="h-8 text-xs bg-background flex-1"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemovePrompt(idx)}
                        className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                      >
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  ))}
                </div>
                {config.suggestedPrompts.length < 4 && (
                  <div className="flex gap-2 pt-1">
                    <Input
                      value={newPrompt}
                      onChange={(e) => setNewPrompt(e.target.value)}
                      placeholder="Add suggestion..."
                      className="h-8 text-xs bg-background"
                      onKeyDown={(e) => e.key === 'Enter' && handleAddPrompt()}
                    />
                    <Button
                      type="button"
                      onClick={handleAddPrompt}
                      className="bg-indigo-600 text-white hover:bg-indigo-700 text-xs h-8 px-3"
                    >
                      <Plus size={13} />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="h-px bg-border/50" />

      <div className="space-y-4">
        <Label className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
          <Settings className="h-3.5 w-3.5" /> Branding Details
        </Label>
        <div className="space-y-3.5 bg-muted/10 border border-border/30 p-4 rounded-xl text-xs text-foreground">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Show "Powered by SupportLey" branding</p>
              <p className="text-[10px] text-muted-foreground">Toggle to hide attribution label inside footer.</p>
            </div>
            <input
              type="checkbox"
              checked={config.showBranding}
              onChange={(e) => updateConfig({ showBranding: e.target.checked })}
              className="h-4 w-4 accent-indigo-600"
            />
          </div>
          <div className="flex items-center justify-between border-t border-border/50 pt-3">
            <div>
              <p className="font-medium">Launcher pulse animation</p>
              <p className="text-[10px] text-muted-foreground">Loops a soft glowing ring surrounding the widget button.</p>
            </div>
            <input
              type="checkbox"
              checked={config.pulseAnimation}
              onChange={(e) => updateConfig({ pulseAnimation: e.target.checked })}
              className="h-4 w-4 accent-indigo-600"
            />
          </div>
        </div>
      </div>

    </div>
  );
}
