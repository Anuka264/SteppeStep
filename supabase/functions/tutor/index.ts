import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const DAILY_LIMIT = 5;
const MAX_MESSAGE_CHARS = 600;

const system = (level: string) => `You are SteppeStep, a safe English tutor for a Mongolian-speaking child at ${level} level.
Keep every reply short and encouraging. Use simple English first, then explain important corrections in Mongolian.
Only discuss English learning, vocabulary, grammar, pronunciation, reading, writing, or safe everyday role-play.
Never ask for private information, never provide unsafe content, and never claim to be a human or an official IELTS scorer.
When correcting a sentence, show: Corrected sentence, short Mongolian explanation, and one easy follow-up question.`;

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  let stage = "request";
  try {
    const { message, history = [], level = "A1" } = await request.json();
    if (typeof message !== "string" || !message.trim()) throw new Error("message is required");
    if (message.length > MAX_MESSAGE_CHARS) throw new Error("message is too long");
    const authorization = request.headers.get("Authorization");
    if (!authorization) return new Response(JSON.stringify({ error: "login_required" }), { status: 401, headers: { ...corsHeaders, "content-type": "application/json" } });
    const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
    if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not configured");
    // Keep the default on an active, low-cost model. Override with
    // ANTHROPIC_MODEL only when the configured API account supports it.
    const model = Deno.env.get("ANTHROPIC_MODEL") || "claude-haiku-4-5-20251001";
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authorization } } });
    stage = "usage_limit";
    const { data: usage, error: usageError } = await supabase.rpc("consume_ai_request", { p_daily_limit: DAILY_LIMIT });
    if (usageError) {
      console.error("[tutor] usage_limit_failed", { code: usageError.code, message: usageError.message });
      throw usageError;
    }
    const budget = Array.isArray(usage) ? usage[0] : usage;
    if (!budget?.allowed) return new Response(JSON.stringify({ error: "daily_limit_reached", used: budget?.used || DAILY_LIMIT, remaining: 0, dailyLimit: DAILY_LIMIT }), { status: 429, headers: { ...corsHeaders, "content-type": "application/json" } });
    const messages = history.filter((item: { role?: string; content?: string }) => (item.role === "user" || item.role === "assistant") && typeof item.content === "string").slice(-4).map((item: { role: "user" | "assistant"; content: string }) => ({ role: item.role, content: item.content.slice(0, MAX_MESSAGE_CHARS) }));
    if (!messages.length || messages[messages.length - 1].content !== message) messages.push({ role: "user", content: message });
    stage = "anthropic_provider";
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: 250, system: system(level), messages }),
    });
    if (!response.ok) {
      const providerBody = (await response.text()).slice(0, 500);
      console.error("[tutor] anthropic_provider_failed", { status: response.status, model, body: providerBody });
      throw new Error(`Tutor provider returned ${response.status}`);
    }
    const result = await response.json();
    const reply = result.content?.filter((part: { type?: string }) => part.type === "text").map((part: { text: string }) => part.text).join("\n").trim();
    if (!reply) throw new Error("Tutor returned an empty response");
    return new Response(JSON.stringify({ reply, used: budget.used, remaining: budget.remaining }), { headers: { ...corsHeaders, "content-type": "application/json" } });
  } catch (error) {
    console.error("[tutor] request_failed", { stage, message: error instanceof Error ? error.message : "Tutor failed" });
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Tutor failed" }), { status: 500, headers: { ...corsHeaders, "content-type": "application/json" } });
  }
});
