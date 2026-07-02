"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { motion } from "framer-motion"
import { Plus, ArrowRight, Building2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useWorkspaces } from "@/context/WorkspaceContext"

export default function WorkspacesPage() {
  const router = useRouter()
  const { workspaces, isLoading, switchWorkspace, createWorkspace, refreshWorkspaces } = useWorkspaces()

  const [newWorkspaceName, setNewWorkspaceName] = React.useState("")
  const [showCreate, setShowCreate] = React.useState(false)
  const [creating, setCreating] = React.useState(false)

  React.useEffect(() => {
    refreshWorkspaces()
  }, [refreshWorkspaces])

  const handleSelectWorkspace = (ws: { id: string }) => {
    switchWorkspace(ws.id)
    router.push("/overview")
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newWorkspaceName.trim() || creating) return
    setCreating(true)
    const newWs = await createWorkspace(newWorkspaceName.trim())
    setNewWorkspaceName("")
    setShowCreate(false)
    setCreating(false)
    if (newWs) {
      switchWorkspace(newWs.id)
      router.push("/overview")
    }
  }

  return (
    <div className="min-h-screen bg-[#050508] text-[#f1f5f9] flex flex-col justify-center items-center px-6 py-12 relative overflow-hidden font-sans">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-gradient-to-tr from-[var(--brand-primary)]/10 to-transparent blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-[#0d0d14]/90 border border-white/5 rounded-2xl p-8 relative shadow-2xl"
      >
        <div className="flex items-center justify-center mb-8">
          <Image src="/logo.png" alt="SupportLey" width={160} height={36} className="h-9 w-auto object-contain" />
        </div>

        <div className="text-center mb-6">
          <h2 className="text-lg font-heading font-semibold text-white">Choose your Workspace</h2>
          <p className="text-sm text-slate-400 mt-1">Select an existing workspace or configure a new one.</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={24} className="animate-spin text-slate-400" />
          </div>
        ) : (
          <>
            <div className="space-y-3 mb-6">
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => handleSelectWorkspace(ws)}
                  className="w-full text-left block"
                >
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="w-full flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="h-10 w-10 rounded-lg flex items-center justify-center border border-white/20 text-white font-bold text-sm"
                        style={{ backgroundColor: ws.color }}
                      >
                        {ws.initials}
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white group-hover:text-[var(--brand-primary)] transition-colors">
                          {ws.name}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">{ws.slug}.supportley.ai</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-slate-800 text-slate-400 rounded">
                        {ws.role}
                      </span>
                      <ArrowRight size={16} className="text-slate-400 group-hover:text-white transition-all transform group-hover:translate-x-0.5" />
                    </div>
                  </motion.div>
                </button>
              ))}
            </div>

            {!showCreate ? (
              <Button
                variant="outline"
                className="w-full border-dashed border-white/10 hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary)]/5 hover:text-white transition-all"
                onClick={() => setShowCreate(true)}
              >
                <Plus size={16} className="mr-2" /> Create New Workspace
              </Button>
            ) : (
              <form onSubmit={handleCreate} className="space-y-4 border-t border-white/5 pt-4">
                <h3 className="text-sm font-heading font-semibold text-white">Create Workspace</h3>
                <div className="space-y-2">
                  <label className="text-xs text-slate-400">Workspace Name</label>
                  <Input
                    value={newWorkspaceName}
                    onChange={(e) => setNewWorkspaceName(e.target.value)}
                    placeholder="e.g. Acme Support"
                    className="bg-[#050508]/80 border-white/10 focus:border-[var(--brand-primary)]"
                    autoFocus
                  />
                </div>
                <div className="flex justify-end gap-2 text-xs">
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-slate-400"
                    onClick={() => setShowCreate(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-secondary)]"
                    disabled={creating}
                  >
                    {creating ? (
                      <><Loader2 size={14} className="animate-spin mr-1" /> Creating...</>
                    ) : (
                      "Create"
                    )}
                  </Button>
                </div>
              </form>
            )}
          </>
        )}
      </motion.div>
    </div>
  )
}
