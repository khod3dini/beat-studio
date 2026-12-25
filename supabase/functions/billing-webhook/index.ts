import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// Monetization-ready billing webhook stub (Stripe / Paddle / LemonSqueezy / Zarinpal).
// Enforces constant-time HMAC-SHA256 signature verification; NEVER trusts client plan flags.
const PLAN_QUOTAS: Record<string, number> = {
  free: 262144000,      // 250 MB
  pro: 5368709120,      // 5 GB
  studio: 26843545600,  // 25 GB
};

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405 });
  const secret = Deno.env.get("BILLING_WEBHOOK_SECRET");
  if (!secret) return Response.json({ error: "Billing disabled" }, { status: 501 });

  const sigHeader = req.headers.get("x-webhook-signature") || "";
  const rawBody = await req.text();
  if (!sigHeader || rawBody.length > 131072) return Response.json({ error: "Invalid signature" }, { status: 401 });

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(rawBody)));
  const expected = [...mac].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (!timingSafeEqual(enc.encode(expected), enc.encode(sigHeader.trim().toLowerCase()))) {
    return Response.json({ error: "Signature mismatch" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  const userId = String(event?.user_id || "");
  const plan = event?.plan in PLAN_QUOTAS ? event.plan : "free";
  const status = ["inactive", "trialing", "active", "past_due", "canceled"].includes(event?.status) ? event.status : "inactive";
  if (!/^[0-9a-f-]{36}$/i.test(userId)) return Response.json({ error: "Invalid user_id" }, { status: 400 });

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  await admin.from("subscriptions").upsert({
    user_id: userId,
    provider: event.provider || null,
    provider_customer_id: event.provider_customer_id || null,
    provider_sub_id: event.provider_sub_id || null,
    plan,
    status,
    current_period_end: event.current_period_end || null,
  }, { onConflict: "user_id" });

  const activePlan = status === "active" || status === "trialing" ? plan : "free";
  await admin.from("profiles").update({
    plan: activePlan,
    storage_quota_bytes: PLAN_QUOTAS[activePlan],
  }).eq("id", userId);

  return Response.json({ received: true });
});
