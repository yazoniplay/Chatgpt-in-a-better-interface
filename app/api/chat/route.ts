import { NextRequest } from "next/server";
export const runtime = "nodejs";
export async function GET() { return Response.json({ configured: Boolean(process.env.OPENAI_API_KEY) }); }
export async function POST(request: NextRequest) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return Response.json({ error: "AI is not configured. Add OPENAI_API_KEY to the server environment. API usage may incur separate charges." }, { status: 503 });
  let body: { model?: string; messages?: { role: "user" | "assistant"; content: string }[] };
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
  const allowed = new Set(["gpt-4.1-mini", "gpt-4.1", "gpt-4o", "o4-mini"]);
  const model = body.model && allowed.has(body.model) ? body.model : "gpt-4.1-mini";
  if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 80) return Response.json({ error: "Provide between 1 and 80 messages." }, { status: 400 });
  const messages = body.messages.filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string").map(m => ({ role: m.role, content: m.content.slice(0, 40000) }));
  const upstream = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" }, body: JSON.stringify({ model, input: messages, stream: true }), signal: request.signal });
  if (!upstream.ok) { const detail = await upstream.text(); return Response.json({ error: "OpenAI request failed (" + upstream.status + "): " + detail.slice(0, 600) }, { status: upstream.status }); }
  return new Response(upstream.body, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no" } });
}
