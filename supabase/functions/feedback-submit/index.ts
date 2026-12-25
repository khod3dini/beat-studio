import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ipHits = new Map<string, { n: number; reset: number }>();

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: cors });

  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "anon";
  const now = Date.now();
  const slot = ipHits.get(ip);
  if (!slot || now > slot.reset) ipHits.set(ip, { n: 1, reset: now + 60_000 });
  else if (++slot.n > 5) return Response.json({ error: "Too many submissions, try again shortly." }, { status: 429, headers: cors });

  const body = await req.json().catch(() => ({}));
  const category = ["bug", "feature", "other"].includes(body?.category) ? body.category : "other";
  const message = String(body?.message || "").trim();
  if (message.length < 5 || message.length > 2000) {
    return Response.json({ error: "Message must be between 5 and 2000 characters." }, { status: 400, headers: cors });
  }
  const diagnostics = body?.diagnostics && typeof body.diagnostics === "object"
    ? JSON.parse(JSON.stringify(body.diagnostics).slice(0, 4096))
    : null;

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { error } = await admin.from("feedback").insert({ user_id: null, category, message, diagnostics });
  if (error) return Response.json({ error: "Could not submit feedback" }, { status: 500, headers: cors });
  return Response.json({ ok: true }, { headers: cors });
});
