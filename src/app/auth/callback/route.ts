import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";
import { safeNext } from "@/lib/supabase/config";

/**
 * GET /auth/callback
 * Supabase sends users here after: verifying their email, Google sign-in,
 * or clicking a password-reset link. We swap the one-time code for a session,
 * then send them to the right place (unfinished onboarding comes first).
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  const supabase = await createSupabaseServer();
  if (code && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (next === "/reset-password") return NextResponse.redirect(`${origin}/reset-password`);
      const { data } = await supabase.from("onboarding_progress").select("completed_at").maybeSingle();
      return NextResponse.redirect(`${origin}${data?.completed_at ? next : "/onboarding"}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=link`);
}
