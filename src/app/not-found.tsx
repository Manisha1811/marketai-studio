import { Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-4 text-center">
      <div className="animate-fade-up">
        <div className="mx-auto grid size-16 place-items-center rounded-3xl bg-brand-500/15 text-brand-300 ring-1 ring-brand-400/20">
          <Compass className="size-8" />
        </div>
        <p className="mt-6 font-display text-6xl font-extrabold text-gradient">404</p>
        <h1 className="mt-2 text-2xl font-bold text-white">This page took a day off</h1>
        <p className="mt-2 text-slate-400">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <ButtonLink href="/" variant="secondary">Home</ButtonLink>
          <ButtonLink href="/dashboard">Go to dashboard</ButtonLink>
        </div>
      </div>
    </div>
  );
}
