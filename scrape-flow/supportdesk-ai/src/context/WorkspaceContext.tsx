"use client"

import * as React from "react"
import { api } from "@/lib/api"

export interface Workspace {
  id: string
  name: string
  slug: string
  logo?: string
  color: string
  initials: string
  plan: "starter" | "pro" | "enterprise"
  role: string
  memberEmail?: string
  isOwned: boolean
  membersCount: number
  createdAt: string
}

interface WorkspaceContextValue {
  workspaces: Workspace[]
  currentWorkspaceId: string | null
  currentWorkspace: Workspace | null
  isLoading: boolean
  switchWorkspace: (workspaceId: string) => void
  createWorkspace: (name: string) => Promise<Workspace | null>
  refreshWorkspaces: () => Promise<void>
}

const WorkspaceContext = React.createContext<WorkspaceContextValue | undefined>(undefined)

function mapWorkspace(data: any): Workspace {
  const words = data.name?.split(" ") || []
  const initials =
    words.length > 1
      ? (words[0][0] + words[1][0]).toUpperCase()
      : data.name?.slice(0, 2).toUpperCase() || "WS"

  return {
    id: data._id || data.id,
    name: data.name,
    slug: data.slug,
    logo: data.logo,
    color: data.color || "#6366f1",
    initials,
    plan: data.plan || "starter",
    role: data.role || "owner",
    memberEmail: data.memberEmail || "",
    isOwned: data.isOwned === true || data.role === "owner",
    membersCount: data.membersCount || 0,
    createdAt: data.createdAt,
  }
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [workspaces, setWorkspaces] = React.useState<Workspace[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [currentWorkspaceId, setCurrentWorkspaceId] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("currentWorkspaceId")
      if (stored) setCurrentWorkspaceId(stored)
    }
  }, [])

  const refreshWorkspaces = React.useCallback(async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null
    if (!token) {
      setWorkspaces([])
      setIsLoading(false)
      return
    }
    try {
      const res = await api.get<any[]>("/workspaces")
      if (res.success && res.data) {
        const mapped = res.data.map(mapWorkspace)
        setWorkspaces(mapped)
        const stored = localStorage.getItem("currentWorkspaceId")
        if (stored && mapped.some((w) => w.id === stored)) {
          // keep existing selection
        } else if (mapped.length > 0) {
          setCurrentWorkspaceId(mapped[0].id)
          localStorage.setItem("currentWorkspaceId", mapped[0].id)
        }
      }
    } catch {
      // ignore
    }
    setIsLoading(false)
  }, [])

  React.useEffect(() => {
    refreshWorkspaces()
  }, [refreshWorkspaces])

  const switchWorkspace = React.useCallback((workspaceId: string) => {
    setCurrentWorkspaceId(workspaceId)
    localStorage.setItem("currentWorkspaceId", workspaceId)
  }, [])

  const createWorkspace = React.useCallback(async (name: string): Promise<Workspace | null> => {
    const res = await api.post<any>("/workspaces", { name })
    if (res.success && res.data) {
      const newWs = mapWorkspace(res.data)
      setWorkspaces((prev) => [...prev, newWs])
      return newWs
    }
    return null
  }, [])

  const currentWorkspace = React.useMemo(
    () => workspaces.find((w) => w.id === currentWorkspaceId) || null,
    [workspaces, currentWorkspaceId]
  )

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        currentWorkspaceId,
        currentWorkspace,
        isLoading,
        switchWorkspace,
        createWorkspace,
        refreshWorkspaces,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  )
}

export function useWorkspaces(): WorkspaceContextValue {
  const ctx = React.useContext(WorkspaceContext)
  if (!ctx) {
    throw new Error("useWorkspaces must be used within a WorkspaceProvider")
  }
  return ctx
}
