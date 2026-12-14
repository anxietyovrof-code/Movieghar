const ALLOWED_ORIGINS = new Set([
  "https://movieghar-32l.pages.dev",
  "https://anxietyovrof-code.github.io"
]);
const MAX_BODY = 6000;
const MAX_MESSAGE = 1000;
const CATEGORIES = new Set(["notPlaying", "movieRequest", "liveTv", "soundQuality", "other"]);

function response(body, status, origin) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Vary": "Origin"
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return new Response(JSON.stringify(body), { status, headers });
}

export async function onRequestOptions({ request }) {
  const origin = request.headers.get("Origin") || "";
  if (!ALLOWED_ORIGINS.has(origin)) return new Response(null, { status: 403 });
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    }
  });
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin") || "";
  if (!ALLOWED_ORIGINS.has(origin)) return response({ ok: false, error: "origin_not_allowed" }, 403, origin);
  if (!env.RESEND_API_KEY || !env.OWNER_EMAIL || !env.COMPLAINT_FROM_EMAIL) {
    return response({ ok: false, error: "service_not_configured" }, 503, origin);
  }
  const type = request.headers.get("Content-Type") || "";
  if (!type.toLowerCase().includes("application/json")) return response({ ok: false, error: "json_required" }, 415, origin);
  const length = Number(request.headers.get("Content-Length") || 0);
  if (length > MAX_BODY) return response({ ok: false, error: "payload_too_large" }, 413, origin);

  let data;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return response({ ok: false, error: "payload_too_large" }, 413, origin);
    data = JSON.parse(raw);
  } catch {
    return response({ ok: false, error: "invalid_json" }, 400, origin);
  }

  const category = String(data.category || "other").slice(0, 40);
  const message = String(data.message || "").trim();
  const name = String(data.name || "").trim().slice(0, 100);
  const page = String(data.page || "").slice(0, 300);
  const submittedAt = String(data.time || "").slice(0, 40);
  if (!CATEGORIES.has(category) || !message || message.length > MAX_MESSAGE) {
    return response({ ok: false, error: "invalid_fields" }, 400, origin);
  }

  const text = [
    "New Movieghar visitor report",
    "",
    "Category: " + category,
    "Name/contact: " + (name || "(not provided)"),
    "Page: " + page,
    "Submitted: " + submittedAt,
    "",
    "Message:",
    message
  ].join("\n");

  try {
    const mail = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + env.RESEND_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: env.COMPLAINT_FROM_EMAIL,
        to: [env.OWNER_EMAIL],
        subject: "Movieghar visitor report: " + category,
        text
      })
    });
    if (!mail.ok) return response({ ok: false, error: "delivery_failed" }, 502, origin);
    return response({ ok: true }, 200, origin);
  } catch {
    return response({ ok: false, error: "delivery_unavailable" }, 502, origin);
  }
}
