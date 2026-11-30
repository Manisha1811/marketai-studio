import { NextResponse } from "next/server";
import { isAnthropicConfigured, AI_MODEL } from "@/lib/ai/anthropic";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/** GET /api/status — tells the UI which integrations are live vs demo. */
export async function GET() {
  return NextResponse.json({
    anthropic: isAnthropicConfigured,
    supabase: isSupabaseConfigured,
    model: AI_MODEL,
  });
}
