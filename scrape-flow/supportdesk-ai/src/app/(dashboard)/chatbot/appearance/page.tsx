"use client";

import * as React from "react";
import { useWidgetConfigStore } from "@/hooks/useWidgetConfigStore";
import { useScreenSize } from "@/hooks/useScreenSize";
import { SaveBar } from "@/components/chatbot/shared/SaveBar";
import { AppearanceDesktop } from "./AppearanceDesktop";
import { AppearanceMobileTablet } from "./AppearanceMobileTablet";

export default function AppearancePage() {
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
        <AppearanceDesktop />
      ) : (
        <AppearanceMobileTablet isMobile={screen === "mobile"} />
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
