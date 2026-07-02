export interface InstallationData {
  chatbotId: string;
  widgetSecret: string;
  allowedDomains: string[];
  isDomainLocked: boolean;
  verifiedDomains: string[];
  previousIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DomainEntry {
  domain: string;
  verified: boolean;
  verifiedAt?: string;
  method: 'dns' | 'file' | 'meta' | 'manual';
}

export interface DomainVerificationResult {
  success: boolean;
  domain: string;
  message: string;
  method: 'dns' | 'file' | 'meta';
}

export interface RegenerateResult {
  newChatbotId: string;
  newWidgetSecret: string;
  previousIdBlacklisted: boolean;
}
