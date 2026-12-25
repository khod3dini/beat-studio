import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const ALLOWED_ORIGINS = (Deno.env.get("ALLOWED_ORIGINS") || "*").split(",").map((s) => s.trim());

function corsHeaders(req: Request) {
  const origin = req.headers.get("origin") || "";
  const allow = ALLOWED_ORIGINS.includes("*") ? "*" : (ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]);
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
}

Deno.serve(async (req: Request) => {
  const cors = corsHeaders(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: cors });

  const authHeader = req.headers.get("authorization");
  if (!authHeader) return Response.json({ error: "Missing authorization" }, { status: 401, headers: cors });

  const body = await req.json().catch(() => ({}));
  if (body?.confirm !== "DELETE") {
    return Response.json({ error: "Confirmation phrase DELETE required" }, { status: 400, headers: cors });
  }

  const url = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } } });
  const { data: { user }, error: userErr } = await userClient.auth.getUser();
  if (userErr || !user) return Response.json({ error: "Invalid session" }, { status: 401, headers: cors });

  const admin = createClient(url, serviceKey);

  // 1. Delete user's Supabase Storage objects before deleting auth.users (zero orphaned blobs)
  const { data: assets } = await admin
    .from("media_assets")
    .select("object_key, storage_provider")
    .eq("owner_id", user.id);

  const sbKeys = (assets || []).filter((a) => a.storage_provider === "supabase").map((a) => a.object_key);
  if (sbKeys.length) {
    await admin.storage.from("user-media").remove(sbKeys);
  }
  const { data: thumbList } = await admin.storage.from("thumbs").list(`${user.id}/projects`);
  if (thumbList?.length) {
    await admin.storage.from("thumbs").remove(thumbList.map((f) => `${user.id}/projects/${f.name}`));
  }
  const { data: rootThumbs } = await admin.storage.from("thumbs").list(user.id);
  if (rootThumbs?.length) {
    const fileKeys = rootThumbs.filter((f) => f.id).map((f) => `${user.id}/${f.name}`);
    if (fileKeys.length) await admin.storage.from("thumbs").remove(fileKeys);
  }

  // 2. Delete auth user (cascades profiles, projects, templates, media_assets, project_media, subscriptions)
  const { error: delErr } = await admin.auth.admin.deleteUser(user.id);
  if (delErr) return Response.json({ error: delErr.message }, { status: 500, headers: cors });

  return Response.json({ deleted: true }, { headers: cors });
});
