"use client";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { RefreshCw } from "lucide-react";

interface DevRequest {
  host: string;
  timestamp: number;
}

export function RecentDevRequests({
  workspaceId,
  chatbotMongoId,
}: {
  workspaceId: string | null;
  chatbotMongoId: string;
}) {
  const [requests, setRequests] = useState<DevRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = useCallback(async () => {
    if (!workspaceId) return;
    try {
      const res = await api.get<{ requests: DevRequest[] }>(
        `/workspaces/${workspaceId}/chatbots/${chatbotMongoId}/installation/dev-requests`,
      );
      if (res.success && res.data) {
        setRequests(res.data.requests);
      }
    } catch {
      // silent
    }
    setLoading(false);
  }, [workspaceId, chatbotMongoId]);

  useEffect(() => {
    fetchRequests();
    const interval = setInterval(fetchRequests, 5000);
    return () => clearInterval(interval);
  }, [fetchRequests]);

  return (
    <div>
      <h4 className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-2">
        <RefreshCw size={11} className="text-indigo-400" />
        Recent requests from your localhost (live)
      </h4>
      {loading ? (
        <p className="text-[12px] text-muted-foreground">Loading...</p>
      ) : requests.length === 0 ? (
        <p className="text-[12px] text-muted-foreground py-3 px-4 bg-muted/30 rounded-lg">
          No requests yet. Open your local site with the widget installed &mdash;
          requests will appear here within seconds.
        </p>
      ) : (
        <div className="space-y-1.5">
          {requests.map((req, i) => (
            <div
              key={i}
              className="flex items-center gap-2 text-[12px] px-3 py-2 bg-green-50 border border-green-100 rounded-lg"
            >
              <span className="text-green-500">&#10003;</span>
              <code className="font-mono text-green-700">{req.host}</code>
              <span className="text-muted-foreground ml-auto">
                {new Date(req.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
