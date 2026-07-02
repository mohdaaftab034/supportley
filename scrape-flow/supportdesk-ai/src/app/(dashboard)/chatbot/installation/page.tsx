"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe, FileCode2, Code2, Copy, Check, Terminal,
  CheckCircle2, XCircle, ArrowRight, RefreshCw,
  HelpCircle, Video, Key, ChevronDown, ChevronUp, Play,
  Shield, Plus, Trash2, AlertTriangle, Lock, Unlock,
  ExternalLink, FileText, Globe2, Fingerprint, Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useWidgetConfigStore } from "@/hooks/useWidgetConfigStore";
import { useInstallation } from "@/hooks/useInstallation";
import { generateSecureId } from "@/lib/crypto";
import { useWorkspaces } from "@/context/WorkspaceContext";
import { api } from "@/lib/api";

const CDN_URL = process.env.NEXT_PUBLIC_WIDGET_CDN_URL || 'https://cdn.supportley.ai';
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const htmlCode = (id: string, domain?: string, position?: string) => `<!-- SupportLey Widget -->
<script
  src="${CDN_URL}/widget.js"
  data-chatbot-id="${id}"${domain ? `
  data-allowed-domains="${domain}"` : ""}
  data-api-base="${API_BASE}"
  data-position="${position || 'bottom-right'}"
  defer
></script>`;

const reactCode = (id: string, position?: string) => `// npm install @supportley/react

import { SupportLeyWidget } from '@supportley/react';

export default function RootLayout({ children }) {
  return (
    <>
      {children}
      <SupportLeyWidget
        chatbotId="${id}"
        position="${position || 'bottom-right'}"
      />
    </>
  );
}`;

const vueCode = (id: string) => `<!-- App.vue -->
<template>
  <div id="app">
    <router-view />
    <SupportLeyWidget chatbotId="${id}" />
  </div>
</template>

<script setup>
import { SupportLeyWidget } from '@supportley/vue';
</script>`;

const angularCode = (id: string) => `// app.module.ts
import { SupportLeyModule } from '@supportley/angular';

@NgModule({
  imports: [
    SupportLeyModule.forRoot({
      chatbotId: '${id}',
      theme: 'modern'
    })
  ]
})
export class AppModule {}`;

const wordpressCode = (id: string) => `// Add to theme's functions.php
// or use the SupportLey plugin

add_action('wp_head', function() { ?>
  <script
    src="${CDN_URL}/widget.js"
    data-chatbot-id="<?php echo '${id}'; ?>"
    data-api-base="${API_BASE}"
    defer
  ></script>
<?php });`;

const shopifyCode = (id: string) => `<!-- theme.liquid - before </body> -->
<script
  src="${CDN_URL}/widget.js"
  data-chatbot-id="${id}"
  data-api-base="${API_BASE}"
  data-position="bottom-right"
  defer
></script>`;

const platforms = [
  { id: 'html',      name: 'HTML / JS',   icon: Globe,     desc: 'Any plain site' },
  { id: 'react',     name: 'React',        icon: FileCode2, desc: 'Create React App' },
  { id: 'nextjs',    name: 'Next.js',      icon: FileCode2, desc: 'App router layout' },
  { id: 'vue',       name: 'Vue.js',       icon: Code2,     desc: 'Vue 3 or Nuxt' },
  { id: 'angular',   name: 'Angular',      icon: Code2,     desc: 'Angular v16+' },
  { id: 'wordpress', name: 'WordPress',    icon: Globe,     desc: 'Plugin available' },
  { id: 'shopify',   name: 'Shopify',      icon: Globe,     desc: 'theme.liquid edit' },
  { id: 'webflow',   name: 'Webflow',      icon: Code2,     desc: 'Custom code embed' },
];

function getCodeSnippet(platform: string, id: string, position?: string): string {
  switch (platform) {
    case 'html':
    case 'webflow':
      return htmlCode(id, undefined, position);
    case 'react':
    case 'nextjs':
      return reactCode(id, position);
    case 'vue':
      return vueCode(id);
    case 'angular':
      return angularCode(id);
    case 'wordpress':
      return wordpressCode(id);
    case 'shopify':
      return shopifyCode(id);
    default:
      return htmlCode(id, undefined, position);
  }
}

function getFileName(platform: string): string {
  switch (platform) {
    case 'html': return 'index.html';
    case 'react': return 'RootLayout.tsx';
    case 'nextjs': return 'layout.tsx';
    case 'vue': return 'App.vue';
    case 'angular': return 'app.module.ts';
    case 'wordpress': return 'functions.php';
    case 'shopify': return 'theme.liquid';
    case 'webflow': return 'Custom Code';
    default: return 'snippet';
  }
}

const sectionVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

const activeSectionClass = "ring-1 ring-indigo-500/40 border-indigo-500/40";

export default function InstallationPage() {
  const { chatbotId, embedCode, config } = useWidgetConfigStore();
  const { currentWorkspace } = useWorkspaces();
  const {
    data: installData,
    loading: installLoading,
    registerDomain,
    verifyDomain,
    regenerateId,
    updateDomainLock,
    refetch,
  } = useInstallation();

  const displayId = installData?.chatbotId || embedCode || chatbotId || "";

  const [selectedPlatform, setSelectedPlatform] = React.useState('html');
  const [copiedId, setCopiedId] = React.useState(false);
  const [copiedCode, setCopiedCode] = React.useState(false);
  const [showAdvanced, setShowAdvanced] = React.useState(false);

  const [newDomain, setNewDomain] = React.useState("");
  const [registering, setRegistering] = React.useState(false);
  const [domainMsg, setDomainMsg] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [verifyingDomains, setVerifyingDomains] = React.useState<Record<string, boolean>>({});
  const [domainVerifyResults, setDomainVerifyResults] = React.useState<Record<string, string>>({});

  const [verifyUrl, setVerifyUrl] = React.useState("");
  const [verifying, setVerifying] = React.useState(false);
  const [verificationStatus, setVerificationStatus] = React.useState<'idle' | 'success' | 'error' | 'localhost'>('idle');
  const [verifyResponse, setVerifyResponse] = React.useState<any>(null);

  const [showRegenerateConfirm, setShowRegenerateConfirm] = React.useState(false);
  const [regenerateConfirmText, setRegenerateConfirmText] = React.useState("");
  const [regenerating, setRegenerating] = React.useState(false);
  const [regenerateResult, setRegenerateResult] = React.useState<{ newId: string; newSecret: string } | null>(null);

  const handleCopyId = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleCopyCode = (platform: string) => {
    navigator.clipboard.writeText(getCodeSnippet(platform, displayId, config.position));
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleRegisterDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain.trim()) return;
    setRegistering(true);
    setDomainMsg(null);
    const result = await registerDomain(newDomain.trim().toLowerCase().replace(/^https?:\/\//, ''));
    setDomainMsg({ type: result.success ? 'success' : 'error', text: result.message });
    if (result.success) setNewDomain("");
    setRegistering(false);
    setTimeout(() => setDomainMsg(null), 4000);
  };

  const handleVerifyDomain = async (domain: string, method: 'dns' | 'file' | 'meta') => {
    setVerifyingDomains(prev => ({ ...prev, [domain]: true }));
    setDomainVerifyResults(prev => ({ ...prev, [domain]: '' }));
    const result = await verifyDomain(domain, method);
    setDomainVerifyResults(prev => ({ ...prev, [domain]: result.message }));
    setVerifyingDomains(prev => ({ ...prev, [domain]: false }));
  };

  const { currentWorkspaceId } = useWorkspaces();

  const handleVerifyInstallation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyUrl.trim()) return;
    setVerifying(true);
    setVerificationStatus('idle');
    setVerifyResponse(null);

    if (!currentWorkspaceId || !chatbotId) {
      setVerifyResponse({ message: 'Workspace or chatbot not loaded. Please wait and try again.', hints: [] });
      setVerificationStatus('error');
      setVerifying(false);
      return;
    }

    try {
      const res = await api.post<any>(
        `/workspaces/${currentWorkspaceId}/chatbots/${chatbotId}/installation/verify`,
        { testUrl: verifyUrl.trim() }
      );

      if (res.success && res.data) {
        setVerifyResponse(res.data);
        if (res.data.isLocalhost) {
          setVerificationStatus('localhost');
        } else if (res.data.verified === true) {
          setVerificationStatus('success');
        } else {
          setVerificationStatus('error');
        }
      } else {
        setVerifyResponse({ message: res.error || 'Verification failed' });
        setVerificationStatus('error');
      }
    } catch (err: any) {
      setVerifyResponse({
        message: err?.response?.data?.error || err?.message || 'Verification request failed. Please try again.',
        hints: [],
      });
      setVerificationStatus('error');
    } finally {
      setVerifying(false);
    }
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    const result = await regenerateId();
    if (result.success && result.data) {
      setRegenerateResult({ newId: result.data.newChatbotId, newSecret: result.data.newWidgetSecret });
    } else {
      setDomainMsg({ type: 'error', text: result.error || 'Failed to regenerate ID' });
    }
    setRegenerating(false);
  };

  const registeredDomains = installData?.allowedDomains || [];
  const verifiedDomainsSet = new Set(installData?.verifiedDomains || []);
  const isDomainLocked = installData?.isDomainLocked ?? true;

  return (
    <div className="h-full overflow-y-auto max-w-4xl mx-auto space-y-6 py-6 pb-16 px-4 font-sans">

      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-foreground">Secure Installation</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Embed your AI assistant with cryptographic verification, domain locking, and HMAC-signed requests.
        </p>
      </div>

      {/* ===== SECTION 1: Code Snippets ===== */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className={cn("bg-card border border-border/80 p-5 md:p-6 rounded-xl space-y-5 shadow-sm", activeSectionClass)}
      >
        <div className="flex items-center gap-2.5 border-b border-border/50 pb-3">
          <div className="p-1.5 rounded bg-indigo-500/10 text-indigo-500">
            <Code2 size={15} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">1. Code Snippets</h3>
            <p className="text-[10px] text-muted-foreground">Select platform and embed the snippet</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {platforms.map((p) => {
            const Icon = p.icon;
            const isSelected = selectedPlatform === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPlatform(p.id)}
                className={cn(
                  "p-3 rounded-xl border text-left flex flex-col justify-between h-24 transition-all duration-150 cursor-pointer outline-none",
                  isSelected
                    ? "border-indigo-500 bg-indigo-500/5 ring-1 ring-indigo-500"
                    : "border-border/70 hover:border-slate-400 bg-background text-foreground"
                )}
              >
                <div className="h-6 w-6 rounded bg-muted/60 flex items-center justify-center text-muted-foreground shrink-0">
                  <Icon size={13} />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-foreground leading-tight">{p.name}</h4>
                  <p className="text-[9px] text-muted-foreground mt-0.5 leading-tight">{p.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-muted/10 border border-border/40 p-3 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="p-1.5 rounded bg-indigo-500/10 text-indigo-500 shrink-0">
              <Key size={13} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-foreground">Chatbot ID</p>
              <p className="text-[9px] text-muted-foreground">Used to authenticate widget requests</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <code className="text-[11px] font-mono bg-background border px-2.5 py-1 rounded select-all text-foreground font-bold flex-1 sm:flex-none truncate max-w-[200px]">
              {displayId || <span className="text-muted-foreground italic">Loading...</span>}
            </code>
            {displayId && (
              <Button onClick={() => handleCopyId(displayId)} variant="outline" size="sm" className="h-7 text-[10px] px-2 shrink-0">
                {copiedId ? <Check size={11} className="text-green-600" /> : <Copy size={11} />}
              </Button>
            )}
          </div>
        </div>

        <div className="relative rounded-lg bg-zinc-950 border border-zinc-800 overflow-hidden font-mono">
          <div className="flex items-center justify-between px-3.5 py-1.5 border-b border-zinc-900 bg-zinc-900/60 text-[10px] text-zinc-400 select-none">
            <span>{getFileName(selectedPlatform)}</span>
            <button
              onClick={() => handleCopyCode(selectedPlatform)}
              className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
            >
              {copiedCode ? (
                <><Check size={10} className="text-green-500" /> Copied!</>
              ) : (
                <><Copy size={10} /> Copy</>
              )}
            </button>
          </div>
          <pre className="p-3.5 text-[11px] text-zinc-300 overflow-x-auto leading-relaxed select-all">
            <code>{getCodeSnippet(selectedPlatform, displayId || "YOUR_CHATBOT_ID", config.position)}</code>
          </pre>
        </div>

        <div className="border-t border-border/60 pt-3">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-xs text-indigo-500 hover:underline flex items-center gap-1 font-medium focus:outline-none cursor-pointer"
          >
            {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            Advanced options (Custom Data Attributes)
          </button>
          <AnimatePresence>
            {showAdvanced && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mt-2.5"
              >
                <div className="text-[11px] bg-muted/10 border border-border/40 rounded-xl p-3.5">
                  <table className="w-full border-collapse text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-border/50 text-muted-foreground select-none font-semibold">
                        <th className="pb-1.5 pr-2">Attribute</th>
                        <th className="pb-1.5 pr-2">Default</th>
                        <th className="pb-1.5">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30 text-foreground">
                      <tr>
                        <td className="py-1.5 font-mono text-[10px] text-indigo-500 pr-2">data-hide-on-mobile</td>
                        <td className="py-1.5 pr-2 text-muted-foreground">false</td>
                        <td className="py-1.5 text-muted-foreground">Hide widget on mobile</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 font-mono text-[10px] text-indigo-500 pr-2">data-open-on-load</td>
                        <td className="py-1.5 pr-2 text-muted-foreground">false</td>
                        <td className="py-1.5 text-muted-foreground">Auto-expand on page load</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 font-mono text-[10px] text-indigo-500 pr-2">data-custom-launcher</td>
                        <td className="py-1.5 pr-2 text-muted-foreground">-</td>
                        <td className="py-1.5 text-muted-foreground">CSS selector override</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 font-mono text-[10px] text-indigo-500 pr-2">data-allowed-domains</td>
                        <td className="py-1.5 pr-2 text-muted-foreground">*</td>
                        <td className="py-1.5 text-muted-foreground">Domain whitelist</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.section>

      {/* Local Dev Note */}
      <motion.div
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-100 rounded-xl"
      >
        <span className="text-blue-500 text-[16px]">&#x1F4A1;</span>
        <div className="text-[12px] text-blue-700 leading-relaxed">
          <p className="font-medium mb-1">Testing locally?</p>
          <p>
            Paste this exact code into your local project
            (e.g. <code className="bg-blue-100 px-1 rounded">index.html</code> or{" "}
            <code className="bg-blue-100 px-1 rounded">app/layout.tsx</code>).
            Localhost is automatically allowed &mdash; no domain registration needed.
            Look for the <span className="font-mono bg-amber-100 px-1 rounded text-amber-700">&#x1F9EA; DEV MODE</span> badge
            at the top of your page to confirm it is working.
          </p>
        </div>
      </motion.div>

      {/* ===== SECTION 2: Domain Registration ===== */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className={cn("bg-card border border-border/80 p-5 md:p-6 rounded-xl space-y-5 shadow-sm", activeSectionClass)}
      >
        <div className="flex items-center gap-2.5 border-b border-border/50 pb-3">
          <div className="p-1.5 rounded bg-emerald-500/10 text-emerald-500">
            <Globe2 size={15} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">2. Domain Registration</h3>
            <p className="text-[10px] text-muted-foreground">Lock your widget to specific domains</p>
          </div>
        </div>

        <div className="flex items-center justify-between bg-muted/10 border border-border/40 p-3 rounded-xl">
          <div className="flex items-center gap-2">
            {isDomainLocked ? (
              <Lock size={14} className="text-emerald-500" />
            ) : (
              <Unlock size={14} className="text-amber-500" />
            )}
            <div>
              <p className="text-[11px] font-semibold text-foreground">
                Domain Lock {isDomainLocked ? "Active" : "Disabled"}
              </p>
              <p className="text-[9px] text-muted-foreground">
                {isDomainLocked
                  ? "Widget will only render on registered domains"
                  : "Widget will render on any domain (not recommended)"}
              </p>
            </div>
          </div>
          <Button
            onClick={() => updateDomainLock(!isDomainLocked)}
            variant="outline"
            size="sm"
            className={cn(
              "h-7 text-[10px] px-2.5",
              isDomainLocked ? "text-amber-500 border-amber-500/30" : "text-emerald-500 border-emerald-500/30"
            )}
          >
            {isDomainLocked ? "Disable" : "Enable"}
          </Button>
        </div>

        <form onSubmit={handleRegisterDomain} className="flex flex-col sm:flex-row gap-2">
          <Input
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            placeholder="example.com"
            className="text-xs bg-background h-9 flex-1"
          />
          <Button
            type="submit"
            disabled={registering || !newDomain.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-9 px-4 shrink-0"
          >
            {registering ? (
              <><RefreshCw className="animate-spin h-3 w-3 mr-1" /> Adding...</>
            ) : (
              <><Plus size={13} className="mr-1" /> Add Domain</>
            )}
          </Button>
        </form>

        <AnimatePresence>
          {domainMsg && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className={cn(
                "text-[11px] px-3 py-2 rounded-lg flex items-center gap-2",
                domainMsg.type === 'success' ? "bg-emerald-500/10 text-emerald-600" : "bg-red-500/10 text-red-600"
              )}
            >
              {domainMsg.type === 'success' ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
              {domainMsg.text}
            </motion.div>
          )}
        </AnimatePresence>

        {installLoading ? (
          <div className="flex items-center justify-center py-6">
            <RefreshCw className="animate-spin h-4 w-4 text-muted-foreground" />
          </div>
        ) : registeredDomains.length === 0 ? (
          <div className="text-center py-6 text-xs text-muted-foreground border border-dashed border-border/60 rounded-xl">
            <Globe size={24} className="mx-auto mb-2 opacity-30" />
            <p>No domains registered yet</p>
            <p className="text-[10px] mt-0.5">Add a domain above to restrict widget access</p>
          </div>
        ) : (
          <div className="space-y-2">
            {registeredDomains.map((domain) => {
              const isVerified = verifiedDomainsSet.has(domain);
              return (
                <div key={domain} className="flex items-center justify-between bg-background border border-border/60 p-2.5 rounded-lg text-xs">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    {isVerified ? (
                      <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                    ) : (
                      <XCircle size={14} className="text-amber-500 shrink-0" />
                    )}
                    <span className="font-mono text-[11px] text-foreground truncate">{domain}</span>
                    {isVerified && (
                      <span className="text-[9px] text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded shrink-0">Verified</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    {!isVerified && (
                      <>
                        <Button
                          onClick={() => handleVerifyDomain(domain, 'dns')}
                          variant="outline"
                          size="sm"
                          disabled={verifyingDomains[domain]}
                          className="h-6 text-[9px] px-2"
                        >
                          {verifyingDomains[domain] ? <RefreshCw className="animate-spin h-3 w-3" /> : "DNS"}
                        </Button>
                        <Button
                          onClick={() => handleVerifyDomain(domain, 'file')}
                          variant="outline"
                          size="sm"
                          disabled={verifyingDomains[domain]}
                          className="h-6 text-[9px] px-2"
                        >
                          File
                        </Button>
                        <Button
                          onClick={() => handleVerifyDomain(domain, 'meta')}
                          variant="outline"
                          size="sm"
                          disabled={verifyingDomains[domain]}
                          className="h-6 text-[9px] px-2"
                        >
                          Meta
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.section>

      {/* ===== SECTION 3: Verification ===== */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className={cn("bg-card border border-border/80 p-5 md:p-6 rounded-xl space-y-5 shadow-sm", activeSectionClass)}
      >
        <div className="flex items-center gap-2.5 border-b border-border/50 pb-3">
          <div className="p-1.5 rounded bg-amber-500/10 text-amber-500">
            <Shield size={15} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">3. Verify Installation</h3>
            <p className="text-[10px] text-muted-foreground">Confirm the widget is live and HMAC-signed</p>
          </div>
        </div>

        <form onSubmit={handleVerifyInstallation} className="flex flex-col sm:flex-row gap-2 max-w-lg">
          <Input
            value={verifyUrl}
            onChange={(e) => setVerifyUrl(e.target.value)}
            placeholder="https://yoursite.com"
            className="text-xs bg-background h-9 flex-1"
            required
          />
          <Button
            type="submit"
            disabled={verifying}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-9 px-5 shrink-0"
          >
            {verifying ? (
              <><RefreshCw className="animate-spin h-3.5 w-3.5 mr-1.5" /> Verifying...</>
            ) : (
              <><Shield size={13} className="mr-1.5" /> Verify</>
            )}
          </Button>
        </form>

        <AnimatePresence>
          {verificationStatus === 'success' && verifyResponse && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="p-4 border border-emerald-500/10 rounded-xl bg-emerald-500/5 flex items-start gap-3"
            >
              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Widget Verified</h4>
                <p className="text-[11px] text-muted-foreground mt-1">
                  {verifyResponse.message}
                </p>
                {verifyResponse.domain && (
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Domain: <strong className="text-foreground font-mono">{verifyResponse.domain}</strong>
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {verificationStatus === 'localhost' && verifyResponse && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="p-4 border border-blue-500/10 rounded-xl bg-blue-500/5 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-blue-700 dark:text-blue-400">Localhost Detected</h4>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {verifyResponse.message}
                  </p>
                </div>
              </div>
              {verifyResponse.hints && verifyResponse.hints.length > 0 && (
                <ul className="space-y-1 ml-7">
                  {verifyResponse.hints.map((hint: string, i: number) => (
                    <li key={i} className="text-[11px] text-blue-600 dark:text-blue-400 flex items-start gap-1.5">
                      <span className="mt-0.5">�</span>
                      <span>{hint}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="ml-7">
                <Button onClick={() => setVerificationStatus('idle')} size="sm" variant="outline" className="h-7 text-[10px]">
                  Dismiss
                </Button>
              </div>
            </motion.div>
          )}

          {verificationStatus === 'error' && verifyResponse && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="p-4 border border-red-500/10 rounded-xl bg-red-500/5 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <XCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-red-700 dark:text-red-400">Widget Not Detected</h4>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {verifyResponse.message}
                  </p>
                </div>
              </div>
              {verifyResponse.hints && verifyResponse.hints.length > 0 && (
                <ul className="space-y-1 ml-7">
                  {verifyResponse.hints.map((hint: string, i: number) => (
                    <li key={i} className="text-[11px] text-red-600 dark:text-red-400 flex items-start gap-1.5">
                      <span className="mt-0.5">�</span>
                      <span>{hint}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="ml-7">
                <Button onClick={() => setVerificationStatus('idle')} size="sm" variant="outline" className="h-7 text-[10px]">
                  Retry
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="bg-muted/10 border border-border/40 p-3 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <Fingerprint size={13} className="text-indigo-500" />
            <span className="text-[11px] font-semibold text-foreground">Signed Request Verification</span>
          </div>
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            All widget API requests are signed with HMAC-SHA256 using your widget secret. 
            The server verifies the signature and origin header before delivering responses. 
            Requests from unregistered origins or with invalid signatures are rejected.
          </p>
        </div>
      </motion.section>

      {/* ===== SECTION 4: Regenerate ID ===== */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className={cn("bg-card border border-border/80 p-5 md:p-6 rounded-xl space-y-5 shadow-sm", activeSectionClass)}
      >
        <div className="flex items-center gap-2.5 border-b border-border/50 pb-3">
          <div className="p-1.5 rounded bg-red-500/10 text-red-500">
            <RefreshCw size={15} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">4. Regenerate Credentials</h3>
            <p className="text-[10px] text-muted-foreground">Rotate chatbot ID and widget secret</p>
          </div>
        </div>

        {!showRegenerateConfirm && !regenerateResult && (
          <div className="space-y-3">
            <div className="flex gap-2.5 p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl">
              <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[11px] font-bold text-amber-700 dark:text-amber-400">Important</h4>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">
                  Regenerating your chatbot credentials will immediately invalidate the current ID and secret. 
                  Your previous ID will be blacklisted and can never be used again. 
                  You will need to update the widget snippet on all your sites.
                </p>
              </div>
            </div>
            <Button
              onClick={() => setShowRegenerateConfirm(true)}
              variant="outline"
              className="border-red-500/30 text-red-500 hover:bg-red-500/5 text-xs h-9 px-4"
            >
              <RefreshCw size={13} className="mr-1.5" /> Regenerate Credentials
            </Button>
          </div>
        )}

        {showRegenerateConfirm && !regenerateResult && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-3 overflow-hidden"
          >
            <div className="p-3 bg-red-500/5 border border-red-500/20 rounded-xl">
              <p className="text-[11px] font-semibold text-red-600 dark:text-red-400 mb-2">Confirm Regeneration</p>
              <p className="text-[10px] text-muted-foreground mb-3">
                Type <strong className="text-foreground font-mono">regenerate</strong> to confirm:
              </p>
              <Input
                value={regenerateConfirmText}
                onChange={(e) => setRegenerateConfirmText(e.target.value)}
                placeholder='Type "regenerate" to confirm'
                className="text-xs bg-background h-9 mb-3"
              />
              <div className="flex gap-2">
                <Button
                  onClick={handleRegenerate}
                  disabled={regenerateConfirmText !== 'regenerate' || regenerating}
                  className="bg-red-600 hover:bg-red-700 text-white text-xs h-9 px-4"
                >
                  {regenerating ? (
                    <><RefreshCw className="animate-spin h-3.5 w-3.5 mr-1.5" /> Regenerating...</>
                  ) : (
                    <><RefreshCw size={13} className="mr-1.5" /> Confirm Regeneration</>
                  )}
                </Button>
                <Button
                  onClick={() => { setShowRegenerateConfirm(false); setRegenerateConfirmText(""); }}
                  variant="outline"
                  size="sm"
                  className="text-xs h-9 px-4"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {regenerateResult && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div className="flex gap-2.5 p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
              <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">Credentials Regenerated</h4>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Your previous ID has been blacklisted. Update your widget snippets immediately.
                </p>
              </div>
            </div>
            <div className="bg-background border border-border/40 rounded-xl p-3 space-y-2">
              <div>
                <p className="text-[9px] text-muted-foreground font-semibold mb-0.5">New Chatbot ID</p>
                <code className="text-[11px] font-mono text-foreground bg-muted/30 px-2 py-1 rounded select-all break-all">
                  {regenerateResult.newId}
                </code>
              </div>
              <div>
                <p className="text-[9px] text-muted-foreground font-semibold mb-0.5">New Widget Secret</p>
                <code className="text-[11px] font-mono text-foreground bg-muted/30 px-2 py-1 rounded select-all break-all">
                  {regenerateResult.newSecret}
                </code>
                <p className="text-[9px] text-muted-foreground mt-1">Save this secret — it will not be shown again.</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => { setShowRegenerateConfirm(false); setRegenerateConfirmText(""); setRegenerateResult(null); refetch(); }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-9 px-4"
              >
                Done — Refresh Installation
              </Button>
            </div>
          </motion.div>
        )}
      </motion.section>

      {/* Bottom Resources */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        {[
          { label: "Developer Docs", desc: "API, Webhooks & SDK", icon: Code2, action: () => window.open("#", "_blank") },
          { label: "Setup Video", desc: "3-min walkthrough", icon: Video, action: () => {} },
          { label: "Security Guide", desc: "HMAC & domain locking", icon: Shield, action: () => {} },
          { label: "Support", desc: "Submit a ticket", icon: HelpCircle, action: () => {} },
        ].map((res, idx) => {
          const Icon = res.icon;
          return (
            <button
              key={idx}
              onClick={res.action}
              className="p-3 bg-card border border-border/60 rounded-xl text-left hover:border-indigo-500 transition-all duration-150 cursor-pointer outline-none group"
            >
              <Icon className="h-4 w-4 text-indigo-500 mb-2 group-hover:scale-105 transition-transform" />
              <p className="text-[11px] font-bold text-foreground leading-tight">{res.label}</p>
              <p className="text-[9px] text-muted-foreground mt-0.5 leading-tight">{res.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
