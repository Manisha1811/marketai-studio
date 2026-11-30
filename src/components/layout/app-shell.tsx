"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { Skeleton } from "@/components/ui/feedback";
import { useBusiness } from "@/lib/business/store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const biz = useBusiness();

  // Users who haven't finished business setup are guided back to onboarding.
  const needsOnboarding = biz.ready && !biz.error && !biz.onboarding.completed;
  useEffect(() => {
    if (needsOnboarding) router.replace("/onboarding");
  }, [needsOnboarding, router]);

  // In live mode, wait for the profile before showing the dashboard (avoids a flash of empty data).
  const waiting = biz.live && (!biz.ready || needsOnboarding);

  return (
    <div className="min-h-dvh">
      {/* Ambient glow */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/3 h-[480px] w-[680px] rounded-full bg-brand-600/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[380px] w-[480px] rounded-full bg-accent-500/[0.06] blur-[120px]" />
      </div>
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="lg:pl-72">
        <Topbar onMenu={() => setOpen(true)} />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
          {waiting ? (
            <div aria-busy="true" aria-label="Loading your workspace">
              <Skeleton className="h-8 w-56" />
              <Skeleton className="mt-3 h-4 w-80 max-w-full" />
              <Skeleton className="mt-8 h-64 rounded-3xl" />
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
