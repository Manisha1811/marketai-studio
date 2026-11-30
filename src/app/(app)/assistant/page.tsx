import { Suspense } from "react";
import type { Metadata } from "next";
import { AssistantChat } from "@/components/assistant/chat";
import { AIModeBadge } from "@/components/assistant/integration-status";
import { PageHeader } from "@/components/ui/misc";
import { Skeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "AI Assistant" };

export default function AssistantPage() {
  return (
    <>
      <PageHeader
        title="AI Assistant"
        description="Your personal AI marketer. Describe what you want — posts, reels, campaigns or plans."
        badge={<AIModeBadge />}
      />
      {/* Suspense is required because the chat reads ?q= from the URL */}
      <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
        <AssistantChat />
      </Suspense>
    </>
  );
}
