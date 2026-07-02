"use client";
import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { useWorkspaces } from "@/context/WorkspaceContext";
import { useWidgetConfigStore } from "@/hooks/useWidgetConfigStore";
import { useInstallation } from "@/hooks/useInstallation";
import { RefreshCw, ExternalLink, Smartphone, Monitor, Loader2 } from "lucide-react";
import { RecentDevRequests } from "@/components/chatbot/installation/RecentDevRequests";
import { Button } from "@/components/ui/button";

export default function TestWidgetPage() {
  const params = useParams();
  const mongoId = params?.chatbotId as string;
  const { currentWorkspaceId } = useWorkspaces();
  const { chatbotId } = useWidgetConfigStore();
  const { data: installData, loading: installLoading } = useInstallation();

  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [iframeKey, setIframeKey] = useState(0);

  const displayId = installData?.chatbotId || chatbotId || "";

  const widgetCdnUrl = process.env.NEXT_PUBLIC_WIDGET_CDN_URL || "https://cdn.supportley.ai";
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  const testPageUrl = `${process.env.NEXT_PUBLIC_WIDGET_TEST_URL || "http://localhost:3000"}/test-widget.html?chatbotId=${displayId}&widgetUrl=${encodeURIComponent(widgetCdnUrl + "/widget.js")}&apiBase=${encodeURIComponent(apiBase)}`;

  if (installLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 size={24} className="animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto max-w-4xl mx-auto space-y-6 py-6 pb-16 px-4 font-sans">

      <div>
        <h2 className="text-[18px] font-semibold">Test Your Widget</h2>
        <p className="text-[13px] text-muted-foreground mt-1">
          Try your chatbot in a live sandbox &mdash; no website needed.
          This page runs on a special test domain that is always allowed,
          regardless of your domain lock settings.
        </p>
      </div>

      <div className="flex items-start gap-3 p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
        <span className="text-indigo-500 text-[18px]">&#x1F9EA;</span>
        <div className="text-[13px] text-indigo-800">
          <p className="font-medium mb-1">This is a sandboxed test environment</p>
          <p className="text-indigo-600">
            Conversations here are marked as <strong>test</strong> and will not count
            toward your monthly conversation limit or appear in your main inbox.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setDevice("desktop")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] border transition-all cursor-pointer ${
            device === "desktop"
              ? "border-indigo-500 bg-indigo-50 text-indigo-600"
              : "border-border text-muted-foreground"
          }`}
        >
          <Monitor size={13} /> Desktop
        </button>
        <button
          onClick={() => setDevice("mobile")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] border transition-all cursor-pointer ${
            device === "mobile"
              ? "border-indigo-500 bg-indigo-50 text-indigo-600"
              : "border-border text-muted-foreground"
          }`}
        >
          <Smartphone size={13} /> Mobile
        </button>

        <div className="flex-1" />

        <button
          onClick={() => setIframeKey((k) => k + 1)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] border border-border text-muted-foreground hover:bg-muted transition-colors cursor-pointer"
        >
          <RefreshCw size={13} /> Reload
        </button>

        <a
          href={testPageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] border border-border text-muted-foreground hover:bg-muted transition-colors"
        >
          <ExternalLink size={13} /> Open in new tab
        </a>
      </div>

      <div
        className={`mx-auto border border-border rounded-2xl overflow-hidden shadow-lg bg-white ${
          device === "mobile" ? "max-w-[390px]" : "w-full"
        }`}
      >
        <div className="flex items-center gap-1.5 px-4 py-2.5 bg-gray-50 border-b border-gray-100">
          <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
          <span className="ml-2 text-[11px] text-gray-400 font-mono truncate">
            {testPageUrl}
          </span>
        </div>
        <iframe
          key={iframeKey}
          src={testPageUrl}
          className={device === "mobile" ? "w-full h-[640px]" : "w-full h-[600px]"}
          title="Widget Test Sandbox"
        />
      </div>

      <div className="pt-6 border-t border-border/50 space-y-4">
        <h3 className="text-[14px] font-semibold">Testing on your local dev server</h3>
        <p className="text-[13px] text-muted-foreground">
          If you are building your own website locally (e.g.{" "}
          <code className="bg-muted px-1 rounded">localhost:5173</code>,
          <code className="bg-muted px-1 rounded ml-1">localhost:3000</code>), good news &mdash;
          <strong> localhost is automatically whitelisted</strong>. You do not need to register it as a domain.
        </p>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
          <p className="text-[13px] font-medium text-amber-800">
            &#x26A0;&#xFE0F; If the widget still does not appear on localhost, check:
          </p>
          <ul className="text-[12px] text-amber-700 space-y-1.5 ml-4">
            <li className="list-disc">
              Open browser console (F12) &mdash; look for <code className="bg-amber-100 px-1 rounded">[SupportLey]</code> errors
            </li>
            <li className="list-disc">
              Make sure the script tag is in <code className="bg-amber-100 px-1 rounded">&lt;head&gt;</code> or before <code className="bg-amber-100 px-1 rounded">&lt;/body&gt;</code>
            </li>
            <li className="list-disc">
              Confirm <code className="bg-amber-100 px-1 rounded">data-chatbot-id</code> matches exactly:{" "}
              <code className="bg-amber-100 px-1 rounded text-[11px] break-all">{displayId}</code>
            </li>
            <li className="list-disc">
              Check that <code className="bg-amber-100 px-1 rounded">cdn.supportley.ai/widget.js</code> is reachable
              (not blocked by ad blocker)
            </li>
            <li className="list-disc">
              A <span className="font-mono bg-amber-100 px-1 rounded">&#x1F9EA; SupportLey DEV MODE</span> badge
              should appear at the top of the page when working correctly
            </li>
          </ul>
        </div>

        {currentWorkspaceId && mongoId && (
          <RecentDevRequests
            workspaceId={currentWorkspaceId}
            chatbotMongoId={mongoId}
          />
        )}
      </div>
    </div>
  );
}
