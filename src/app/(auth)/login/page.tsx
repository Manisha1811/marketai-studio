import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Log in" };

export default function Page() {
  // Suspense is needed because the form reads ?next= from the URL.
  return (
    <Suspense>
      <AuthForm mode="login" />
    </Suspense>
  );
}
