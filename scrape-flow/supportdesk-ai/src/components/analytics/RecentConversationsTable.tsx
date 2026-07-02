"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { recentConversations } from "@/lib/mock-data"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

export function RecentConversationsTable() {
  const router = useRouter()

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <Badge variant="default" className="bg-blue-500 hover:bg-blue-600">Open</Badge>
      case "resolved":
        return <Badge variant="default" className="bg-green-500 hover:bg-green-600">Resolved</Badge>
      case "pending":
        return <Badge variant="default" className="bg-amber-500 hover:bg-amber-600">Pending</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="p-6 border-b border-border flex items-center justify-between">
        <h3 className="font-heading font-semibold text-lg">Recent Conversations</h3>
      </div>
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead>User</TableHead>
            <TableHead>Issue</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Response Time</TableHead>
            <TableHead>Assigned</TableHead>
            <TableHead className="text-right">Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {recentConversations.map((conv) => (
            <TableRow 
              key={conv.id}
              className="cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => router.push(`/conversations/${conv.id}`)}
            >
              <TableCell className="font-medium">
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] text-xs">
                      {conv.user.avatar}
                    </AvatarFallback>
                  </Avatar>
                  {conv.user.name}
                </div>
              </TableCell>
              <TableCell className="max-w-[200px] truncate text-muted-foreground">
                {conv.issue}
              </TableCell>
              <TableCell>{getStatusBadge(conv.status)}</TableCell>
              <TableCell>{conv.responseTime}</TableCell>
              <TableCell>{conv.assigned}</TableCell>
              <TableCell className="text-right text-muted-foreground">{conv.time}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
