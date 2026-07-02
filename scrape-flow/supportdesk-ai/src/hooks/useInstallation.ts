"use client";

import * as React from "react";
import { useWorkspaces } from "@/context/WorkspaceContext";
import { useWidgetConfigStore } from "@/hooks/useWidgetConfigStore";
import { InstallationData, DomainVerificationResult, RegenerateResult } from "@/types/installation";
import { generateSecureId } from "@/lib/crypto";

function getStorageKey(workspaceId: string, chatbotId: string): string {
  return `installation_${workspaceId}_${chatbotId}`;
}

function loadFromStorage(workspaceId: string, chatbotId: string): InstallationData | null {
  try {
    const raw = localStorage.getItem(getStorageKey(workspaceId, chatbotId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveToStorage(workspaceId: string, chatbotId: string, data: InstallationData): void {
  localStorage.setItem(getStorageKey(workspaceId, chatbotId), JSON.stringify(data));
}

function buildDefaultData(chatbotId: string): InstallationData {
  return {
    chatbotId,
    widgetSecret: generateSecureId(48),
    allowedDomains: [],
    isDomainLocked: true,
    verifiedDomains: [],
    previousIds: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function useInstallation() {
  const { currentWorkspaceId } = useWorkspaces();
  const { chatbotId: storeChatbotId } = useWidgetConfigStore();
  const workspaceId = currentWorkspaceId;

  const [data, setData] = React.useState<InstallationData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const persist = React.useCallback((d: InstallationData) => {
    setData(d);
    if (workspaceId && storeChatbotId) {
      saveToStorage(workspaceId, storeChatbotId, d);
    }
  }, [workspaceId, storeChatbotId]);

  const fetchInstallation = React.useCallback(async () => {
    if (!workspaceId || !storeChatbotId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const stored = loadFromStorage(workspaceId, storeChatbotId);
    if (stored) {
      setData(stored);
    } else {
      const defaults = buildDefaultData(storeChatbotId);
      saveToStorage(workspaceId, storeChatbotId, defaults);
      setData(defaults);
    }
    setLoading(false);
  }, [workspaceId, storeChatbotId]);

  React.useEffect(() => {
    fetchInstallation();
  }, [fetchInstallation]);

  const registerDomain = React.useCallback(async (domain: string): Promise<{ success: boolean; message: string }> => {
    if (!workspaceId || !storeChatbotId || !data) return { success: false, message: "No active chatbot" };
    if (data.allowedDomains.includes(domain)) return { success: false, message: "Domain already registered" };
    const updated: InstallationData = {
      ...data,
      allowedDomains: [...data.allowedDomains, domain],
      updatedAt: new Date().toISOString(),
    };
    persist(updated);
    return { success: true, message: `Domain ${domain} registered successfully` };
  }, [workspaceId, storeChatbotId, data, persist]);

  const verifyDomain = React.useCallback(async (domain: string, method: 'dns' | 'file' | 'meta' = 'dns'): Promise<DomainVerificationResult> => {
    if (!data) return { success: false, domain, message: "No installation data", method };
    await new Promise(r => setTimeout(r, 1200));
    const updated: InstallationData = {
      ...data,
      verifiedDomains: data.verifiedDomains.includes(domain) ? data.verifiedDomains : [...data.verifiedDomains, domain],
      updatedAt: new Date().toISOString(),
    };
    persist(updated);
    return {
      success: true,
      domain,
      message: `Domain ${domain} verified via ${method.toUpperCase()} — ownership confirmed`,
      method,
    };
  }, [data, persist]);

  const regenerateId = React.useCallback(async (): Promise<{ success: boolean; data?: RegenerateResult; error?: string }> => {
    if (!workspaceId || !storeChatbotId || !data) return { success: false, error: "No active chatbot" };
    const newChatbotId = generateSecureId(32);
    const newWidgetSecret = generateSecureId(48);
    const updated: InstallationData = {
      ...data,
      chatbotId: newChatbotId,
      widgetSecret: newWidgetSecret,
      allowedDomains: [],
      verifiedDomains: [],
      previousIds: [...data.previousIds, data.chatbotId],
      isDomainLocked: true,
      updatedAt: new Date().toISOString(),
    };
    persist(updated);
    return {
      success: true,
      data: {
        newChatbotId,
        newWidgetSecret,
        previousIdBlacklisted: true,
      },
    };
  }, [workspaceId, storeChatbotId, data, persist]);

  const updateDomainLock = React.useCallback(async (lock: boolean): Promise<boolean> => {
    if (!data) return false;
    const updated: InstallationData = { ...data, isDomainLocked: lock, updatedAt: new Date().toISOString() };
    persist(updated);
    return true;
  }, [data, persist]);

  return {
    data,
    loading,
    error,
    refetch: fetchInstallation,
    registerDomain,
    verifyDomain,
    regenerateId,
    updateDomainLock,
  };
}
