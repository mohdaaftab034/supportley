'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useWorkspaces } from '@/context/WorkspaceContext';
import { toast } from 'sonner';
import { Copy, Trash2, Plus, Webhook as WebhookIcon, X, Loader2 } from 'lucide-react';

const WEBHOOK_EVENTS = [
  'conversation.created', 'conversation.resolved', 'conversation.assigned',
  'message.received', 'message.sent',
  'csat.submitted', 'lead.captured',
  'team.member_joined',
];

export default function ApiKeysPage() {
  const { currentWorkspaceId } = useWorkspaces();
  const [keys, setKeys] = useState<any[]>([]);
  const [webhooks, setWebhooks] = useState<any[]>([]);
  const [showCreateKey, setShowCreateKey] = useState(false);
  const [newKeyRaw, setNewKeyRaw] = useState<string | null>(null);
  const [showCreateWebhook, setShowCreateWebhook] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentWorkspaceId) load();
  }, [currentWorkspaceId]);

  const load = async () => {
    setLoading(true);
    try {
      const [keysRes, webhooksRes] = await Promise.all([
        api.get<any>(`/workspaces/${currentWorkspaceId}/settings/keys`),
        api.get<any>(`/workspaces/${currentWorkspaceId}/settings/webhooks`),
      ]);
      if (keysRes.success) setKeys(keysRes.data?.keys || []);
      if (webhooksRes.success) setWebhooks(webhooksRes.data?.webhooks || []);
    } catch {
      // Silently handle errors
    }
    setLoading(false);
  };

  const handleCreateKey = async (name: string, type: string) => {
    const res = await api.post<any>(`/workspaces/${currentWorkspaceId}/settings/keys`, { name, type });
    if (res.success && res.data) {
      setNewKeyRaw(res.data.rawKey);
      setShowCreateKey(false);
      load();
    } else {
      toast.error(res.error || 'Failed to create key');
    }
  };

  const handleRevokeKey = async (keyId: string) => {
    const res = await api.delete(`/workspaces/${currentWorkspaceId}/settings/keys/${keyId}`);
    if (res.success) {
      toast.success('API key revoked');
      load();
    }
  };

  if (loading) return <ApiKeysSkeleton />;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-[16px] font-semibold text-foreground">API Keys & Webhooks</h2>
        <p className="text-[13px] text-muted-foreground mt-0.5">
          Manage programmatic access to your workspace.
        </p>
      </div>

      {/* API Keys */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[13px] font-semibold text-foreground">API Keys</h3>
          <button
            onClick={() => setShowCreateKey(true)}
            className="flex items-center gap-1.5 text-[12px] text-indigo-500 hover:text-indigo-400"
          >
            <Plus size={13} /> Create key
          </button>
        </div>

        {newKeyRaw && (
          <div className="mb-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <p className="text-[12px] font-medium text-amber-800 mb-2">
              Copy this key now — it won't be shown again
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-[12px] font-mono bg-white px-3 py-2 rounded-lg
                               border border-amber-200 break-all">
                {newKeyRaw}
              </code>
              <button
                onClick={() => { navigator.clipboard.writeText(newKeyRaw); toast.success('Copied!'); }}
                className="p-2 rounded-lg bg-amber-600 text-white hover:bg-amber-500"
              >
                <Copy size={14} />
              </button>
            </div>
            <button
              onClick={() => setNewKeyRaw(null)}
              className="text-[12px] text-amber-600 hover:text-amber-700 mt-2"
            >
              Done, I've copied it
            </button>
          </div>
        )}

        <div className="space-y-2">
          {keys.length === 0 ? (
            <p className="text-[13px] text-muted-foreground py-4 text-center">No API keys yet</p>
          ) : keys.map((key: any) => (
            <div key={key._id} className="flex items-center gap-3 px-4 py-3 border border-border/50 rounded-xl">
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-foreground">{key.name}</p>
                <code className="text-[11px] text-muted-foreground font-mono">{key.keyPrefix}••••••••••</code>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium
                ${key.type === 'production' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                {key.type}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {key.lastUsedAt ? `Used ${formatRelativeTime(key.lastUsedAt)}` : 'Never used'}
              </span>
              <button onClick={() => handleRevokeKey(key._id)} className="p-1.5 rounded-md text-red-500 hover:bg-red-50 transition-colors">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        {showCreateKey && (
          <CreateKeyModal onCreate={handleCreateKey} onClose={() => setShowCreateKey(false)} />
        )}
      </div>

      {/* Webhooks */}
      <div className="pt-6 border-t border-border/50">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[13px] font-semibold text-foreground">Webhooks</h3>
          <button
            onClick={() => setShowCreateWebhook(true)}
            className="flex items-center gap-1.5 text-[12px] text-indigo-500 hover:text-indigo-400"
          >
            <Plus size={13} /> Add webhook
          </button>
        </div>

        <div className="space-y-2">
          {webhooks.length === 0 ? (
            <p className="text-[13px] text-muted-foreground py-4 text-center">No webhooks configured</p>
          ) : webhooks.map((wh: any) => (
            <WebhookRow key={wh._id} webhook={wh} workspaceId={currentWorkspaceId} onUpdate={load} />
          ))}
        </div>

        {showCreateWebhook && (
          <CreateWebhookModal
            workspaceId={currentWorkspaceId}
            onCreated={() => { setShowCreateWebhook(false); load(); }}
            onClose={() => setShowCreateWebhook(false)}
          />
        )}
      </div>
    </div>
  );
}

function formatRelativeTime(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffDays < 1) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}

function WebhookRow({ webhook, workspaceId, onUpdate }: { webhook: any; workspaceId: string | null; onUpdate: () => void }) {
  const [testing, setTesting] = useState(false);

  const handleTest = async () => {
    setTesting(true);
    const res = await api.post<any>(`/workspaces/${workspaceId}/settings/webhooks/${webhook._id}/test`);
    if (res.success) {
      toast[res.data?.ok ? 'success' : 'error'](res.data?.message || 'Test completed');
    }
    setTesting(false);
  };

  const handleDelete = async () => {
    const res = await api.delete(`/workspaces/${workspaceId}/settings/webhooks/${webhook._id}`);
    if (res.success) {
      toast.success('Webhook deleted');
      onUpdate();
    }
  };

  return (
    <div className="px-4 py-3 border border-border/50 rounded-xl space-y-2">
      <div className="flex items-center gap-3">
        <WebhookIcon size={14} className="text-muted-foreground flex-shrink-0" />
        <code className="text-[12px] font-mono text-foreground truncate flex-1">{webhook.url}</code>
        {webhook.lastStatus && (
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium
            ${webhook.lastStatus === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {webhook.lastStatus}
          </span>
        )}
        <button
          onClick={handleTest}
          disabled={testing}
          className="text-[12px] text-indigo-500 hover:text-indigo-400"
        >
          {testing ? 'Testing...' : 'Test'}
        </button>
        <button onClick={handleDelete} className="p-1.5 rounded-md text-red-500 hover:bg-red-50 transition-colors">
          <Trash2 size={13} />
        </button>
      </div>
      <div className="flex gap-1.5 flex-wrap">
        {webhook.events.map((ev: string) => (
          <span key={ev} className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{ev}</span>
        ))}
      </div>
    </div>
  );
}

function CreateKeyModal({ onCreate, onClose }: { onCreate: (name: string, type: string) => void; onClose: () => void }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('test');
  const [creating, setCreating] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) return;
    setCreating(true);
    await onCreate(name.trim(), type);
    setCreating(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-background border border-border rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
          <h2 className="text-[16px] font-semibold">Create API Key</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-muted transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="text-[12px] font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
              Key Name
            </label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Production Key"
              className="w-full px-3 py-2 text-[13px] rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="text-[12px] font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
              Type
            </label>
            <div className="flex gap-2">
              {['test', 'production'].map(t => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`flex-1 px-3 py-2 rounded-lg border text-[12px] font-medium capitalize transition-all
                    ${type === t
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-600'
                      : 'border-border text-muted-foreground hover:border-muted-foreground/30'
                    }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={onClose} className="flex-1 py-2 rounded-lg border border-border text-[13px] text-muted-foreground hover:bg-muted transition-colors">
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={creating || !name.trim()}
              className="flex-1 py-2 rounded-lg bg-indigo-600 text-white text-[13px] font-medium hover:bg-indigo-500 disabled:opacity-50 transition-colors"
            >
              {creating ? 'Creating...' : 'Create Key'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CreateWebhookModal({ workspaceId, onCreated, onClose }: { workspaceId: string | null; onCreated: () => void; onClose: () => void }) {
  const [url, setUrl] = useState('');
  const [events, setEvents] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  const toggleEvent = (ev: string) => {
    setEvents(prev => prev.includes(ev) ? prev.filter(e => e !== ev) : [...prev, ev]);
  };

  const handleSubmit = async () => {
    if (!url || events.length === 0) return;
    setCreating(true);
    const res = await api.post(`/workspaces/${workspaceId}/settings/webhooks`, { url, events });
    if (res.success) {
      toast.success('Webhook created');
      onCreated();
    } else {
      toast.error(res.error || 'Failed to create webhook');
    }
    setCreating(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-background border border-border rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
          <h2 className="text-[16px] font-semibold">Add Webhook</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-muted transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="text-[12px] font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
              Endpoint URL
            </label>
            <input
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://api.yourservice.com/webhook"
              className="w-full px-3 py-2 text-[13px] rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="text-[12px] font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
              Events
            </label>
            <div className="grid grid-cols-2 gap-1.5 max-h-48 overflow-y-auto">
              {WEBHOOK_EVENTS.map(ev => (
                <button
                  key={ev}
                  onClick={() => toggleEvent(ev)}
                  className={`text-left px-2.5 py-1.5 rounded-lg border text-[11px] transition-all
                    ${events.includes(ev)
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-600'
                      : 'border-border text-muted-foreground hover:border-muted-foreground/30'
                    }`}
                >
                  {ev}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={onClose} className="flex-1 py-2 rounded-lg border border-border text-[13px] text-muted-foreground hover:bg-muted transition-colors">
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={creating || !url || events.length === 0}
              className="flex-1 py-2 rounded-lg bg-indigo-600 text-white text-[13px] font-medium hover:bg-indigo-500 disabled:opacity-50 transition-colors"
            >
              {creating ? 'Creating...' : 'Add Webhook'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ApiKeysSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-4 w-44 bg-muted rounded" />
      <div className="h-3 w-60 bg-muted rounded" />
      {[1, 2].map(i => (
        <div key={i} className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="h-3 w-20 bg-muted rounded" />
            <div className="h-3 w-16 bg-muted rounded" />
          </div>
          {[1, 2].map(j => (
            <div key={j} className="flex items-center gap-3 px-4 py-3 border border-border/50 rounded-xl">
              <div className="flex-1 space-y-1.5">
                <div className="h-4 w-24 bg-muted rounded" />
                <div className="h-3 w-40 bg-muted rounded" />
              </div>
              <div className="h-5 w-14 bg-muted rounded-full" />
              <div className="h-5 w-8 bg-muted rounded" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
