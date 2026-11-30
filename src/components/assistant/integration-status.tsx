"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";

export type IntegrationStatus = { anthropic: boolean; supabase: boolean; model: string };

/** Fetches /api/status once so the UI can show "Live AI" vs "Demo mode". */
export function useIntegrationStatus() {
  const [status, setStatus] = useState<IntegrationStatus | null>(null);
  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus({ anthropic: false, supabase: false, model: "" }));
  }, []);
  return status;
}

export function AIModeBadge() {
  const status = useIntegrationStatus();
  if (!status) return <Badge>Checking AI…</Badge>;
  return status.anthropic ? (
    <Badge tone="success">● Live AI (Claude)</Badge>
  ) : (
    <Badge tone="warning">Demo mode — add API key for live AI</Badge>
  );
}
