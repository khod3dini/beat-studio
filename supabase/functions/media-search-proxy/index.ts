import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Parity Supabase Edge Function proxy for Auto Edit (optional alternative to Cloudflare Worker /api/media-search).
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = new URL(req.url);
  const prov = url.searchParams.get("provider") || "nasa";
  const q = String(url.searchParams.get("q") || "").trim().slice(0, 120);
  const page = Math.max(1, Math.min(10, Number(url.searchParams.get("page")) || 1));
  if (!q) return Response.json({ error: "Query required" }, { status: 400, headers: cors });

  if (prov === "pexels") {
    const key = Deno.env.get("PEXELS_API_KEY");
    if (!key) return Response.json({ error: "Pexels key not configured" }, { status: 503, headers: cors });
    const r = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&per_page=30&page=${page}`, {
      headers: { Authorization: key },
    });
    return new Response(r.body, { status: r.status, headers: { ...cors, "Content-Type": "application/json" } });
  }
  if (prov === "pixabay") {
    const key = Deno.env.get("PIXABAY_API_KEY");
    if (!key) return Response.json({ error: "Pixabay key not configured" }, { status: 503, headers: cors });
    const r = await fetch(`https://pixabay.com/api/videos/?key=${encodeURIComponent(key)}&q=${encodeURIComponent(q)}&per_page=40&page=${page}`);
    return new Response(r.body, { status: r.status, headers: { ...cors, "Content-Type": "application/json" } });
  }
  const r = await fetch(`https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=video&page=${page}`);
  return new Response(r.body, { status: r.status, headers: { ...cors, "Content-Type": "application/json" } });
});
