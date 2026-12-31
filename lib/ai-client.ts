/**
 * Client helper for the server-side AI route.
 * The OpenAI key is never in this file or in the browser — the browser only
 * calls our own /api/ai/generate route, which holds the key server-side.
 * Clicking an "AI" button sends only that task's entered text to OpenAI
 * through our server; nothing is stored by us.
 */

export type AiTask = "summary" | "bullet" | "cover-letter";

/** Availability check: GET /api/ai/generate returns { configured: boolean }.
 * Returns false (treated as "not set up yet") if the check itself fails. */
export async function checkAiConfigured(): Promise<boolean> {
  try {
    const res = await fetch("/api/ai/generate");
    const data = (await res.json().catch(() => ({}))) as { configured?: unknown };
    return data.configured === true;
  } catch {
    return false;
  }
}

export async function generateAi(task: AiTask, input: Record<string, unknown>): Promise<string> {
  const res = await fetch("/api/ai/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ task, input }),
  });
  const data = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
  if (!res.ok || !data.text) {
    throw new Error(data.error || "AI generation failed. Please try the free rule-based suggestion instead.");
  }
  return data.text;
}
