/**
 * Server-side AI generation for the Career Platform (choice 2: website use).
 *
 * SECURITY — read this before changing anything:
 * - The OpenAI key lives ONLY in the Vercel project environment variable
 *   OPENAI_API_KEY (set by the site owner in the Vercel dashboard). It is
 *   never in this repo, never in client-side code, and never returned to
 *   the browser. If the variable is missing, every task returns 503.
 * - The browser sends only the text the visitor entered for that one task.
 *   We do not store prompts, results, IPs or resumes. We forward the task
 *   to OpenAI and return only the generated text.
 * - Cost controls (the OpenAI dashboard spending limit is the real cap):
 *   small max_tokens per task, a low-cost default model (gpt-4o-mini,
 *   overridable via AI_MODEL), and a per-IP rate limit below. The in-memory
 *   limiter is per serverless instance, so it is a first layer only — it
 *   cannot replace the dashboard spending limit.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Task = "summary" | "bullet" | "cover-letter";

const MAX_TOKENS: Record<Task, number> = { summary: 220, bullet: 350, "cover-letter": 600 };
const SYSTEM = `You are a resume and cover-letter writing assistant. Rules, no exceptions:
- Use ONLY facts the user supplied. Never invent experience, employers, qualifications, dates, numbers, achievements or skills.
- If a fact is missing, keep the wording generic without inventing it.
- Return ONLY the requested text. No explanations, no headings, no markdown fences, no commentary.
- For bullets: return one improved bullet per input line, in the same order, same facts, stronger verbs. Do not add numbers.`;

function cleanStr(v: unknown, max: number): string {
  return typeof v === "string" ? v.slice(0, max).trim() : "";
}

function buildPrompt(task: Task, input: Record<string, unknown>): string | null {
  if (task === "summary") {
    const role = cleanStr(input.role, 120);
    const years = cleanStr(input.years, 40);
    const skills = cleanStr(input.skills, 400);
    const experience = cleanStr(input.experience, 1500);
    if (!role && !skills) return null;
    return `Write a professional resume summary of 2-4 lines for this person. Role: ${role || "not stated"}. Experience: ${years || "not stated"}. Skills: ${skills || "not stated"}. Experience details: ${experience || "not stated"}.`;
  }
  if (task === "bullet") {
    const raw = Array.isArray(input.lines) ? input.lines : [];
    const lines = raw.filter((l): l is string => typeof l === "string").map((l) => l.slice(0, 500).trim()).filter(Boolean).slice(0, 10);
    if (!lines.length) return null;
    return `Improve each of these resume bullet lines (stronger verbs, clearer wording, same facts, no new facts):\n${lines.map((l) => `- ${l}`).join("\n")}`;
  }
  // cover-letter
  const role = cleanStr(input.role, 120);
  const company = cleanStr(input.company, 120);
  const name = cleanStr(input.name, 80);
  const currentRole = cleanStr(input.currentRole, 120);
  const years = cleanStr(input.years, 40);
  const skills = cleanStr(input.skills, 400);
  const achievement = cleanStr(input.achievement, 500);
  const tone = cleanStr(input.tone, 30) || "professional";
  if (!role || !company) return null;
  return `Write a cover letter (about 250-350 words, ${tone} tone) from ${name || "the applicant"} for the ${role} role at ${company}. Current role: ${currentRole || "not stated"}. Experience: ${years || "not stated"}. Strongest matching skills: ${skills || "not stated"}. One real achievement: ${achievement || "none stated"}. Do not add a GDPR/privacy line. Sign off with "Kind regards," and the applicant's name only.`;
}

// Per-IP rate limit, per serverless instance (first layer only).
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - 24 * 60 * 60 * 1000;
  const list = (hits.get(ip) ?? []).filter((t) => t > windowStart);
  if (list.length >= 20) return true;
  list.push(now);
  hits.set(ip, list);
  return false;
}

export async function GET() {
  // 2026-11-15 (T-11): GET used to return 200 {"configured":true}, a
  // crawlable endpoint that revealed the AI route is configured. No
  // client calls GET (lib/ai-client.ts uses POST only), so GET is now
  // 405. POST behaviour is unchanged.
  return Response.json(
    { error: "Method not allowed. This endpoint accepts POST only." },
    { status: 405 },
  );
}

export async function POST(req: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return Response.json(
      { error: "AI generation is not set up yet. The site owner needs to add the OpenAI key in Vercel (Environment Variables: OPENAI_API_KEY)." },
      { status: 503 },
    );
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return Response.json({ error: "AI limit reached for today (20 generations per visitor). Please try again tomorrow, or use the free rule-based suggestions." }, { status: 429 });
  }
  let body: { task?: unknown; input?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const task = body.task as Task;
  if (!["summary", "bullet", "cover-letter"].includes(task)) {
    return Response.json({ error: "Unknown AI task." }, { status: 400 });
  }
  const input = (body.input ?? {}) as Record<string, unknown>;
  const prompt = buildPrompt(task, input);
  if (!prompt) {
    return Response.json({ error: "Please fill in the fields first — the AI only works with facts you provide." }, { status: 400 });
  }
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  let res: Response;
  try {
    res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: prompt },
        ],
        temperature: 0.5,
        max_tokens: MAX_TOKENS[task],
      }),
    });
  } catch {
    return Response.json({ error: "Could not reach the AI service. Please try again, or use the free rule-based suggestions." }, { status: 502 });
  }
  if (!res.ok) {
    const status = res.status === 401 || res.status === 403 ? 502 : 502;
    return Response.json({ error: "The AI service returned an error. Please try again, or use the free rule-based suggestions." }, { status });
  }
  const data = await res.json() as { choices?: { message?: { content?: string } }[] };
  const text = (data.choices?.[0]?.message?.content ?? "").trim();
  if (!text) {
    return Response.json({ error: "The AI returned an empty result. Please try again." }, { status: 502 });
  }
  return Response.json({ text });
}
