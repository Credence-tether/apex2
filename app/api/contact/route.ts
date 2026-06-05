import { NextRequest, NextResponse } from "next/server";

// Minimal validation. TODO: forward to email provider (e.g. Resend, Postmark)
// or persist via Supabase. Intentionally non-destructive while wiring is pending.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOPICS = new Set([
  "support",
  "compliance",
  "security",
  "press",
  "partnerships",
  "other",
]);

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const name = String(b.name ?? "").trim();
  const email = String(b.email ?? "").trim();
  const topic = String(b.topic ?? "support");
  const message = String(b.message ?? "").trim();
  const consent = Boolean(b.consent);
  const honey = String(b.website ?? "");

  if (honey) {
    // silently accept spam
    return NextResponse.json({ ok: true });
  }
  if (!name || name.length > 200) {
    return NextResponse.json({ error: "Invalid name" }, { status: 400 });
  }
  if (!EMAIL_RE.test(email) || email.length > 320) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }
  if (!TOPICS.has(topic)) {
    return NextResponse.json({ error: "Invalid topic" }, { status: 400 });
  }
  if (!message || message.length > 5000) {
    return NextResponse.json({ error: "Invalid message" }, { status: 400 });
  }
  if (!consent) {
    return NextResponse.json({ error: "Consent required" }, { status: 400 });
  }

  // TODO: send via email provider or store in Supabase.
  // For now we log server-side and acknowledge.
  console.info("[contact]", { name, email, topic, length: message.length });

  return NextResponse.json({ ok: true });
}