import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const body = req.method === "POST"
    ? await req.json().catch(() => ({}))
    : Object.fromEntries(new URL(req.url).searchParams.entries());

  const slug = String(body.slug || "");
  const assetId = String(body.asset_id || "");
  if (!/^[a-zA-Z0-9_-]{8,48}$/.test(slug) || !/^[0-9a-f-]{36}$/i.test(assetId)) {
    return Response.json({ error: "Invalid slug or asset_id" }, { status: 400, headers: cors });
  }

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: link } = await admin
    .from("project_media")
    .select("project:projects!inner(is_public, share_slug, deleted_at), asset:media_assets!inner(object_key, storage_provider)")
    .eq("asset_id", assetId)
    .eq("project.share_slug", slug)
    .eq("project.is_public", true)
    .is("project.deleted_at", null)
    .maybeSingle();

  if (!link || !(link as Record<string, unknown>).asset) {
    return Response.json({ error: "Not found" }, { status: 404, headers: cors });
  }
  const asset = (link as unknown as { asset: { object_key: string; storage_provider: string } }).asset;
  if (asset.storage_provider !== "supabase") {
    return Response.json({ error: "External asset signing must go through R2 Worker" }, { status: 400, headers: cors });
  }
  const { data: signed, error } = await admin.storage.from("user-media").createSignedUrl(asset.object_key, 300);
  if (error || !signed) return Response.json({ error: "Signing failed" }, { status: 500, headers: cors });
  return Response.json({ url: signed.signedUrl, expiresIn: 300 }, { headers: cors });
});
