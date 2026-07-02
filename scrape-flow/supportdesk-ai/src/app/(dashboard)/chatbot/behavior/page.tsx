"use client";

import * as React from "react";
import { useWidgetConfigStore } from "@/hooks/useWidgetConfigStore";
import { useScreenSize } from "@/hooks/useScreenSize";
import { SaveBar } from "@/components/chatbot/shared/SaveBar";
import { BehaviorDesktop } from "./BehaviorDesktop";
import { BehaviorMobileTablet } from "./BehaviorMobileTablet";

export default function BehaviorPage() {
  const screen = useScreenSize();
  const {
    config,
    isDirty,
    isSaving,
    saveSuccess,
    autoSaveEnabled,
    saveConfig,
    discardChanges,
    toggleAutoSave
  } = useWidgetConfigStore();

  React.useEffect(() => {
    if (!autoSaveEnabled || !isDirty) return;
    const timer = setTimeout(() => {
      saveConfig();
    }, 2000);
    return () => clearTimeout(timer);
  }, [config, isDirty, autoSaveEnabled, saveConfig]);

  return (
    <>
      {screen === "desktop" ? (
        <BehaviorDesktop />
      ) : (
        <BehaviorMobileTablet isMobile={screen === "mobile"} />
      )}
      <SaveBar
        isDirty={isDirty}
        isSaving={isSaving}
        saveSuccess={saveSuccess}
        autoSaveEnabled={autoSaveEnabled}
        onSave={saveConfig}
        onDiscard={discardChanges}
        onToggleAutoSave={toggleAutoSave}
      />
    </>
  );
}
