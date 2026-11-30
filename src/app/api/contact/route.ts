import { NextResponse } from "next/server";
import { contactTopics } from "@/lib/contact";

/**
 * POST /api/contact
 *
 * EMAIL SERVICE NOT CONNECTED YET.
 * This route checks the form data, but it does NOT send or store messages.
 * It always answers { sent: false } until an email provider (e.g. Resend, Postmark)
 * is added in a later step, so the website never claims a message was delivered.
 */

// Flip to true only after a real email provider is wired in below.
const isEmailConfigured = false;

const TOPICS: readonly string[] = contactTopics;

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const topic = String(body.topic ?? "");
  const message = String(body.message ?? "").trim();

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Please enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "Please enter a valid email address.";
  if (!TOPICS.includes(topic)) errors.topic = "Please choose a topic.";
  if (message.length < 10) errors.message = "Please write at least 10 characters.";
  if (message.length > 5000) errors.message = "Please keep your message under 5,000 characters.";
  if (Object.keys(errors).length) return NextResponse.json({ errors }, { status: 422 });

  if (isEmailConfigured) {
    // Future: send the email with the provider here, then return { sent: true }.
  }

  return NextResponse.json({ sent: false, reason: "email_not_configured" }, { status: 503 });
}
