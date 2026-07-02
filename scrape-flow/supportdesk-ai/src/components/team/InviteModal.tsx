'use client';
import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

const ROLE_OPTIONS = [
  { value: 'admin',   label: 'Admin',   desc: 'Full workspace access' },
  { value: 'manager', label: 'Manager', desc: 'Conversations + config' },
  { value: 'agent',   label: 'Agent',   desc: 'Handle conversations'  },
  { value: 'viewer',  label: 'Viewer',  desc: 'Read-only'             },
];

interface InviteResult {
  email: string;
  status: string;
  invitationId?: string;
}

interface InviteModalProps {
  onClose: () => void;
  onInvite: (emails: string[], role: string, personalMessage?: string) => Promise<InviteResult[]>;
}

export function InviteModal({ onClose, onInvite }: InviteModalProps) {
  const [emails, setEmails] = useState(['']);
  const [role, setRole] = useState('agent');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<InviteResult[] | null>(null);

  const addEmailField = () => {
    if (emails.length < 10) setEmails([...emails, '']);
  };

  const updateEmail = (index: number, value: string) => {
    const updated = [...emails];
    updated[index] = value;
    setEmails(updated);
  };

  const removeEmail = (index: number) => {
    setEmails(emails.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    const validEmails = emails.map(e => e.trim()).filter(e => e.length > 0);
    if (validEmails.length === 0) return;

    setLoading(true);
    try {
      const res = await onInvite(validEmails, role, message);
      setResults(res);
    } catch {
      setResults(validEmails.map(e => ({ email: e, status: 'error' } as InviteResult)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 bg-background border border-border rounded-2xl shadow-2xl
                      w-full max-w-md overflow-hidden">

        <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
          <h2 className="text-[16px] font-semibold">Invite Team Member</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-muted transition-colors">
            <X size={16} />
          </button>
        </div>

        {results ? (
          <div className="px-6 py-5 space-y-3">
            <p className="text-[14px] font-medium">Invitation results:</p>
            {results.map((r, i) => (
              <div key={i} className="flex items-center gap-2 text-[13px]">
                <span className={
                  r.status === 'sent' ? 'text-green-500' :
                  r.status === 'already_member' ? 'text-amber-500' :
                  r.status === 'resent' ? 'text-blue-500' : 'text-red-500'
                }>
                  {r.status === 'sent' ? '\u2713' : r.status === 'already_member' ? '!' : '\u2717'}
                </span>
                <span className="text-foreground">{r.email}</span>
                <span className="text-muted-foreground text-[11px]">
                  {r.status === 'sent' ? 'Invitation sent' :
                   r.status === 'already_member' ? 'Already a member' :
                   r.status === 'resent' ? 'Resent' :
                   r.status === 'invalid_email' ? 'Invalid email' : r.status}
                </span>
              </div>
            ))}
            <button
              onClick={onClose}
              className="w-full mt-4 py-2.5 rounded-lg bg-indigo-600 text-white text-[13px]
                         font-medium hover:bg-indigo-500 transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="px-6 py-5 space-y-5">

            <div>
              <label className="text-[12px] font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
                Email addresses
              </label>
              <div className="space-y-2">
                {emails.map((email, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={e => updateEmail(index, e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && addEmailField()}
                      placeholder={index === 0 ? 'colleague@company.com' : 'another@company.com'}
                      className="flex-1 px-3 py-2 text-[13px] rounded-lg border border-border
                                 bg-background focus:outline-none focus:ring-1 focus:ring-indigo-500
                                 focus:border-indigo-500"
                    />
                    {emails.length > 1 && (
                      <button
                        onClick={() => removeEmail(index)}
                        className="p-2 rounded-md text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {emails.length < 10 && (
                <button
                  onClick={addEmailField}
                  className="flex items-center gap-1 mt-2 text-[12px] text-indigo-500
                             hover:text-indigo-400 transition-colors"
                >
                  <Plus size={13} /> Add another
                </button>
              )}
            </div>

            <div>
              <label className="text-[12px] font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
                Role
              </label>
              <div className="grid grid-cols-2 gap-2">
                {ROLE_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setRole(opt.value)}
                    className={`text-left px-3 py-2.5 rounded-xl border text-[12px] transition-all
                      ${role === opt.value
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30'
                        : 'border-border hover:border-muted-foreground/30'
                      }`}
                  >
                    <p className="font-medium text-foreground">{opt.label}</p>
                    <p className="text-muted-foreground text-[11px] mt-0.5">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[12px] font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
                Personal message (optional)
              </label>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Hey! Join our support team on SupportLey..."
                rows={2}
                maxLength={200}
                className="w-full px-3 py-2 text-[13px] rounded-lg border border-border
                           bg-background focus:outline-none focus:ring-1 focus:ring-indigo-500
                           resize-none placeholder:text-muted-foreground/50"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-lg border border-border text-[13px]
                           text-muted-foreground hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading || emails.every(e => !e.trim())}
                className="flex-1 py-2.5 rounded-lg bg-indigo-600 text-white text-[13px]
                           font-medium hover:bg-indigo-500 disabled:opacity-50 transition-colors"
              >
                {loading ? 'Sending...'
                  : `Send ${emails.filter(e => e.trim()).length > 1
                    ? `${emails.filter(e => e.trim()).length} invites`
                    : 'invite'}`
                }
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
