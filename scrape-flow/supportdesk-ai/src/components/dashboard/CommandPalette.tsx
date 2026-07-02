"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  Calculator,
  Calendar,
  CreditCard,
  Settings,
  Smile,
  User,
  LayoutDashboard,
  MessageSquare,
  BarChart3,
  Bot,
  Users,
  Plus,
  Download,
  UserPlus
} from "lucide-react"

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"

export function CommandPalette() {
  const [open, setOpen] = React.useState(false)
  const router = useRouter()

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  const runCommand = React.useCallback((command: () => unknown) => {
    setOpen(false)
    command()
  }, [])

  return (
    <>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="RECENT">
            <CommandItem onSelect={() => runCommand(() => router.push("/analytics"))}>
              <BarChart3 className="mr-2 h-4 w-4" />
              <span>Analytics</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/conversations"))}>
              <MessageSquare className="mr-2 h-4 w-4" />
              <span>Conversations</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="NAVIGATION">
            <CommandItem onSelect={() => runCommand(() => router.push("/overview"))}>
              <LayoutDashboard className="mr-2 h-4 w-4" />
              <span>Overview</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/chatbot/appearance"))}>
              <Bot className="mr-2 h-4 w-4" />
              <span>Chatbot Settings</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/team"))}>
              <Users className="mr-2 h-4 w-4" />
              <span>Team Management</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/billing"))}>
              <CreditCard className="mr-2 h-4 w-4" />
              <span>Billing</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="ACTIONS">
            <CommandItem onSelect={() => runCommand(() => router.push("/chatbot/appearance"))}>
              <Plus className="mr-2 h-4 w-4" />
              <span>New Chatbot</span>
              <CommandShortcut>⌘N</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => console.log("Exporting..."))}>
              <Download className="mr-2 h-4 w-4" />
              <span>Export Analytics</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/team"))}>
              <UserPlus className="mr-2 h-4 w-4" />
              <span>Invite Team Member</span>
              <CommandShortcut>⌘I</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}
