/**
 * Dataset search proxy — Hugging Face.
 *
 * The Hugging Face datasets API only allows its own origin for browser
 * requests (CORS), so the browser cannot call it directly. This tiny
 * server route fetches it instead; the query goes to Hugging Face only,
 * nothing is stored, and the question is capped at 120 characters.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type HfDataset = {
  id?: unknown;
  downloads?: unknown;
  likes?: unknown;
};

export async function GET(req: Request): Promise<Response> {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 120);
  if (!q) {
    return Response.json({ error: "Type a search first." }, { status: 400 });
  }
  try {
    const res = await fetch(
      `https://huggingface.co/api/datasets?search=${encodeURIComponent(q)}&limit=10`,
      { headers: { accept: "application/json" } },
    );
    if (!res.ok) {
      return Response.json(
        { error: "Hugging Face did not answer. The Zenodo results still work." },
        { status: 502 },
      );
    }
    const data = (await res.json()) as HfDataset[];
    const datasets = (Array.isArray(data) ? data : [])
      .filter((d) => typeof d.id === "string")
      .map((d) => ({
        id: d.id as string,
        name: d.id as string,
        url: `https://huggingface.co/datasets/${d.id}`,
        downloads: typeof d.downloads === "number" ? d.downloads : 0,
        likes: typeof d.likes === "number" ? d.likes : 0,
      }));
    return Response.json({ datasets });
  } catch {
    return Response.json(
      { error: "Hugging Face did not answer. The Zenodo results still work." },
      { status: 502 },
    );
  }
}
