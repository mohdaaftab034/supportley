'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useWorkspaces } from '@/context/WorkspaceContext';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { AlertTriangle } from 'lucide-react';

export default function DangerZonePage() {
  const { currentWorkspaceId, currentWorkspace } = useWorkspaces();
  const { user } = useAuth();
  const router = useRouter();

  const isOwner = currentWorkspace?.role === 'owner';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[16px] font-semibold text-red-600">Danger Zone</h2>
        <p className="text-[13px] text-muted-foreground mt-0.5">
          These actions are permanent and cannot be undone.
        </p>
      </div>

      <DangerAction
        title="Delete all conversations"
        description="Permanently delete all conversations and messages in this workspace."
        confirmWord="DELETE"
        buttonLabel="Delete All Conversations"
        onConfirm={async (text) => {
          const res = await api.delete(
            `/workspaces/${currentWorkspaceId}/settings/danger/conversations`,
            { data: { confirmText: text } } as any
          );
          if (res.success) {
            toast.success(res.data?.message || 'Conversations deleted');
          } else {
            toast.error(res.error || 'Failed');
          }
        }}
      />

      <DangerAction
        title="Reset chatbot to defaults"
        description="Remove all customizations (appearance, behavior, knowledge base) and return to defaults."
        confirmWord="RESET"
        buttonLabel="Reset Chatbot"
        onConfirm={async (text) => {
          toast.error('Please specify which chatbot ID to reset');
        }}
      />

      {isOwner && (
        <>
          <TransferOwnershipAction workspaceId={currentWorkspaceId} />

          <DangerAction
            title="Delete workspace"
            description="Permanently delete this workspace and ALL associated data. This cannot be undone."
            confirmWord={null}
            requiresWorkspaceName
            workspaceName={currentWorkspace?.name}
            buttonLabel="Delete Workspace"
            onConfirm={async (text) => {
              const res = await api.delete(
                `/workspaces/${currentWorkspaceId}/settings/danger/workspace`,
                { data: { confirmText: text } } as any
              );
              if (res.success) {
                toast.success('Workspace deleted');
                router.push('/workspaces');
              } else {
                toast.error(res.error || 'Failed');
              }
            }}
          />
        </>
      )}
    </div>
  );
}

function DangerAction({
  title, description, confirmWord, buttonLabel, onConfirm,
  requiresWorkspaceName, workspaceName,
}: {
  title: string;
  description: string;
  confirmWord: string | null;
  buttonLabel: string;
  onConfirm: (text: string) => Promise<void>;
  requiresWorkspaceName?: boolean;
  workspaceName?: string;
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const expectedText = requiresWorkspaceName ? (workspaceName || '') : (confirmWord || '');

  const handleClick = async () => {
    if (text !== expectedText) {
      toast.error(`Type "${expectedText}" to confirm`);
      return;
    }
    setLoading(true);
    try {
      await onConfirm(text);
      setShowConfirm(false);
      setText('');
    } catch {
      toast.error('Failed to perform action');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-red-200 rounded-xl p-4">
      <h3 className="text-[13px] font-semibold text-foreground">{title}</h3>
      <p className="text-[12px] text-muted-foreground mt-1 mb-3">{description}</p>

      {!showConfirm ? (
        <button
          onClick={() => setShowConfirm(true)}
          className="px-4 py-2 rounded-lg border border-red-300 text-red-600 text-[13px]
                     font-medium hover:bg-red-50 transition-colors"
        >
          {buttonLabel}
        </button>
      ) : (
        <div className="space-y-2 max-w-md">
          <p className="text-[12px] text-foreground">
            Type <code className="bg-red-100 px-1 rounded font-mono">{expectedText}</code> to confirm:
          </p>
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            className="w-full px-3 py-2 text-[13px] rounded-lg border border-red-300
                       focus:outline-none focus:ring-1 focus:ring-red-400 font-mono"
          />
          <div className="flex gap-2">
            <button
              onClick={handleClick}
              disabled={loading || text !== expectedText}
              className="px-4 py-2 rounded-lg bg-red-600 text-white text-[13px] font-medium
                         hover:bg-red-500 disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Confirm'}
            </button>
            <button
              onClick={() => { setShowConfirm(false); setText(''); }}
              className="px-4 py-2 rounded-lg border border-border text-[13px] text-muted-foreground"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function TransferOwnershipAction({ workspaceId }: { workspaceId: string | null }) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [email, setEmail] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTransfer = async () => {
    if (confirmText !== 'TRANSFER') {
      toast.error('Type TRANSFER to confirm');
      return;
    }
    if (!email) {
      toast.error('Enter the new owner email');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post(
        `/workspaces/${workspaceId}/settings/danger/transfer-ownership`,
        { newOwnerEmail: email, confirmText }
      );
      if (res.success) {
        toast.success(res.data?.message || 'Ownership transferred');
        setShowConfirm(false);
        setEmail('');
        setConfirmText('');
      } else {
        toast.error(res.error || 'Failed to transfer');
      }
    } catch {
      toast.error('Failed to transfer ownership');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-red-200 rounded-xl p-4">
      <h3 className="text-[13px] font-semibold text-foreground">Transfer ownership</h3>
      <p className="text-[12px] text-muted-foreground mt-1 mb-3">
        Transfer workspace ownership to another team member. You will become an Admin.
      </p>

      {!showConfirm ? (
        <button
          onClick={() => setShowConfirm(true)}
          className="px-4 py-2 rounded-lg border border-red-300 text-red-600 text-[13px]
                     font-medium hover:bg-red-50 transition-colors"
        >
          Transfer Ownership
        </button>
      ) : (
        <div className="space-y-3 max-w-md">
          <div>
            <label className="text-[12px] text-muted-foreground mb-1 block">New owner email</label>
            <input
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="colleague@company.com"
              className="w-full px-3 py-2 text-[13px] rounded-lg border border-border bg-background
                         focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <p className="text-[12px] text-foreground">
            Type <code className="bg-red-100 px-1 rounded font-mono">TRANSFER</code> to confirm:
          </p>
          <input
            value={confirmText}
            onChange={e => setConfirmText(e.target.value)}
            className="w-full px-3 py-2 text-[13px] rounded-lg border border-red-300
                       focus:outline-none focus:ring-1 focus:ring-red-400 font-mono"
          />
          <div className="flex gap-2">
            <button
              onClick={handleTransfer}
              disabled={loading || confirmText !== 'TRANSFER' || !email}
              className="px-4 py-2 rounded-lg bg-red-600 text-white text-[13px] font-medium
                         hover:bg-red-500 disabled:opacity-50"
            >
              {loading ? 'Transferring...' : 'Transfer Ownership'}
            </button>
            <button
              onClick={() => { setShowConfirm(false); setEmail(''); setConfirmText(''); }}
              className="px-4 py-2 rounded-lg border border-border text-[13px] text-muted-foreground"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
