'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useWorkspaces } from '@/context/WorkspaceContext';
import { toast } from 'sonner';
import { Camera, Lock, Loader2 } from 'lucide-react';

const INDUSTRIES = [
  'SaaS / Technology', 'E-commerce', 'Healthcare', 'Finance',
  'Education', 'Agency', 'Other',
];

export default function WorkspaceIdentityPage() {
  const { currentWorkspaceId, currentWorkspace } = useWorkspaces();
  const [data, setData] = useState<any>({ name: '', color: '#6366f1', logo: '', plan: '' });
  const [form, setForm] = useState({ name: '', description: '', website: '', industry: '' });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentWorkspaceId) load();
  }, [currentWorkspaceId]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<any>(`/workspaces/${currentWorkspaceId}/settings/identity`);
      if (res.success && res.data) {
        setData(res.data);
        setForm({
          name: res.data.name,
          description: res.data.description || '',
          website: res.data.website || '',
          industry: res.data.industry || '',
        });
      }
    } catch {
      // Silently handle errors
    }
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put(`/workspaces/${currentWorkspaceId}/settings/identity`, form);
      if (res.success) {
        toast.success('Workspace updated');
        load();
      } else {
        toast.error(res.error || 'Failed to save');
      }
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('logo', file);

    try {
      const res = await api.post(
        `/workspaces/${currentWorkspaceId}/settings/identity/logo`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } } as any
      );
      if (res.success) {
        setData((d: any) => ({ ...d, logo: res.data.logo }));
        toast.success('Logo updated');
      }
    } catch {
      toast.error('Failed to upload logo');
    }
  };

  if (loading) return <IdentitySkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[16px] font-semibold text-foreground">Workspace Identity</h2>
        <p className="text-[13px] text-muted-foreground mt-0.5">
          Manage how your workspace appears across SupportLey.
        </p>
      </div>

      {/* Logo */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-xl flex items-center justify-center text-[18px]
                          font-semibold text-white overflow-hidden"
               style={{ backgroundColor: data.color }}>
            {data.logo
              ? <img src={data.logo} className="w-full h-full object-cover" alt="" />
              : data.name.slice(0, 2).toUpperCase()
            }
          </div>
          <label className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-indigo-600
                            flex items-center justify-center cursor-pointer hover:bg-indigo-500
                            transition-colors border-2 border-background">
            <Camera size={12} className="text-white" />
            <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
          </label>
        </div>
        <div>
          <p className="text-[13px] font-medium text-foreground">{data.name}</p>
          <p className="text-[12px] text-muted-foreground capitalize">{data.plan} plan</p>
        </div>
      </div>

      {/* Form */}
      <div className="grid grid-cols-2 gap-5">
        <div>
          <label className="text-[13px] font-medium text-foreground mb-1.5 block">
            Workspace Name
          </label>
          <input
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className="w-full px-3 py-2.5 text-[13px] rounded-lg border border-border bg-background
                       focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="text-[13px] font-medium text-foreground mb-1.5 block">
            Workspace URL
          </label>
          <div className="flex items-center px-3 py-2.5 text-[13px] rounded-lg border border-border bg-muted/40">
            <span className="text-muted-foreground">app.supportley.ai/</span>
            <span className="font-medium">{data.slug}</span>
          </div>
        </div>

        <div>
          <label className="text-[13px] font-medium text-foreground mb-1.5 block">
            Website URL
          </label>
          <input
            value={form.website}
            onChange={e => setForm(f => ({ ...f, website: e.target.value }))}
            placeholder="https://yourwebsite.com"
            className="w-full px-3 py-2.5 text-[13px] rounded-lg border border-border bg-background
                       focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="text-[13px] font-medium text-foreground mb-1.5 block">
            Industry
          </label>
          <select
            value={form.industry}
            onChange={e => setForm(f => ({ ...f, industry: e.target.value }))}
            className="w-full px-3 py-2.5 text-[13px] rounded-lg border border-border bg-background
                       focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">Select industry</option>
            {INDUSTRIES.map(ind => <option key={ind} value={ind}>{ind}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="text-[13px] font-medium text-foreground mb-1.5 block">
          Description
        </label>
        <textarea
          value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          rows={2}
          maxLength={200}
          placeholder="A short description of your business..."
          className="w-full px-3 py-2.5 text-[13px] rounded-lg border border-border bg-background
                     focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-[13px] font-medium
                   hover:bg-indigo-500 disabled:opacity-50 transition-colors"
      >
        {saving ? 'Saving...' : 'Save Changes'}
      </button>

      {/* Custom Domain */}
      <div className="pt-6 border-t border-border/50">
        <CustomDomainSection data={data} workspaceId={currentWorkspaceId} onUpdate={load} />
      </div>
    </div>
  );
}

function CustomDomainSection({ data, workspaceId, onUpdate }: { data: any; workspaceId: string | null; onUpdate: () => void }) {
  const [domain, setDomain] = useState(data.customDomain ?? '');
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const handleSave = async () => {
    if (!workspaceId) return;
    setSaving(true);
    try {
      const res = await api.put(
        `/workspaces/${workspaceId}/settings/identity/domain`,
        { domain }
      );
      if (res.success) {
        toast.success(res.data?.message || 'Domain saved');
        onUpdate();
      } else {
        toast.error(res.error || 'Failed to save domain');
      }
    } catch {
      toast.error('Failed to save domain');
    } finally {
      setSaving(false);
    }
  };

  const handleVerify = async () => {
    if (!workspaceId) return;
    setVerifying(true);
    try {
      const res = await api.post(`/workspaces/${workspaceId}/settings/identity/domain/verify`);
      if (res.success && res.data?.verified) {
        toast.success('Domain verified!');
      } else {
        toast.info(res.data?.message || 'Could not verify domain');
      }
      onUpdate();
    } catch {
      toast.error('Failed to verify domain');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <h3 className="text-[14px] font-semibold text-foreground">Custom Domain</h3>
        {!data.customDomainAllowed && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">
            Pro feature
          </span>
        )}
      </div>
      <p className="text-[12px] text-muted-foreground mb-3">
        Use your own domain for the dashboard (e.g. support.yourcompany.com)
      </p>

      {!data.customDomainAllowed ? (
        <div className="flex items-center gap-2 px-4 py-3 bg-muted/40 rounded-lg text-[13px] text-muted-foreground">
          <Lock size={14} /> Upgrade to Pro to use a custom domain
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex gap-2 max-w-md">
            <input
              value={domain}
              onChange={e => setDomain(e.target.value)}
              placeholder="support.yourcompany.com"
              className="flex-1 px-3 py-2.5 text-[13px] rounded-lg border border-border bg-background
                         focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-foreground text-background text-[13px] font-medium hover:opacity-90"
            >
              Save
            </button>
          </div>

          {data.customDomain && (
            <>
              <div className="text-[12px] text-muted-foreground bg-muted/40 rounded-lg p-3 font-mono">
                CNAME {data.customDomain} &rarr; app.supportley.ai
              </div>
              <button
                onClick={handleVerify}
                disabled={verifying}
                className="text-[12px] text-indigo-500 hover:text-indigo-400"
              >
                {verifying ? 'Checking...' : data.customDomainVerified ? 'Verified' : 'Verify DNS'}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function IdentitySkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-4 w-40 bg-muted rounded" />
      <div className="h-3 w-56 bg-muted rounded" />
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-xl bg-muted" />
        <div className="space-y-2">
          <div className="h-4 w-28 bg-muted rounded" />
          <div className="h-3 w-20 bg-muted rounded" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-5">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="space-y-2">
            <div className="h-3 w-24 bg-muted rounded" />
            <div className="h-10 w-full bg-muted rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
