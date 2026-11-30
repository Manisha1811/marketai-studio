import { Logo } from "@/components/ui/logo";

/** Focused layout (no sidebar) for onboarding and the welcome screen. */
export default function SetupLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-[480px] w-[720px] rounded-full bg-brand-600/15 blur-[130px]" />
        <div className="absolute bottom-0 right-0 h-[360px] w-[460px] rounded-full bg-accent-500/[0.07] blur-[120px]" />
      </div>
      <header className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Logo href="/" />
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6">{children}</main>
    </div>
  );
}
