import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Create account" };

export default function Page() {
  // Suspense is needed because the form reads ?next= from the URL.
  return (
    <Suspense>
      <AuthForm mode="signup" />
    </Suspense>
  );
}
