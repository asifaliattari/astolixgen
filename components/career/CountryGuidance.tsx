import Link from "next/link";
import { COUNTRIES, ROLE_PAGES, type RolePage } from "@/lib/career";
import { Card } from "./ui";

/**
 * Country + role intelligence panel for the resume builder's target-market step.
 *
 * Full version of the guidance: the builder's step-2 box shows only
 * length / photo / spelling, while this panel surfaces the complete
 * CountryProfile (document name, include, omit, documents, notes) plus
 * matched role-guide help. Every country fact rendered here comes straight
 * from lib/career.ts — nothing is added, and lists are never summarised away.
 */

function matchRole(role: string): RolePage | null {
  const r = role.toLowerCase();
  if (!r.trim()) return null;
  if (r.includes("software") || r.includes("engineer") || r.includes("developer"))
    return ROLE_PAGES.find((p) => p.slug === "software-engineer") ?? null;
  if (r.includes("data") || r.includes("analyst"))
    return ROLE_PAGES.find((p) => p.slug === "data-analyst") ?? null;
  if (r.includes("assistant") || r.includes("admin") || r.includes("office"))
    return ROLE_PAGES.find((p) => p.slug === "office-assistant") ?? null;
  if (
    r.includes("graduate") ||
    r.includes("fresher") ||
    r.includes("intern") ||
    r.includes("student")
  )
    return ROLE_PAGES.find((p) => p.slug === "fresh-graduate") ?? null;
  return null;
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-300">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function DetailsSection({
  title,
  items,
  open = false,
}: {
  title: string;
  items: string[];
  open?: boolean;
}) {
  return (
    <details open={open} className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <summary className="cursor-pointer text-sm font-semibold text-white">
        {title} ({items.length})
      </summary>
      <div className="mt-3">
        <List items={items} />
      </div>
    </details>
  );
}

export default function CountryGuidance({
  countrySlug,
  role,
}: {
  countrySlug: string;
  role: string;
}) {
  const country = COUNTRIES.find((c) => c.slug === countrySlug);
  const rolePage = matchRole(role);

  // "What a strong application emphasises here" — derived ONLY from this
  // country's include[] + notes[] (first items, reworded as emphasis prompts).
  // The full lists are still rendered below, so nothing is hidden by this box.
  const emphasis: string[] = country
    ? [
        ...country.include
          .slice(0, 3)
          .map((item) => `Put front and centre: ${item.charAt(0).toLowerCase() + item.slice(1)}`),
        ...country.notes
          .slice(0, 2)
          .map((note) => `Keep in mind: ${note.charAt(0).toLowerCase() + note.slice(1)}`),
      ]
    : [];

  return (
    <div className="space-y-4">
      {country ? (
        <Card title={`${country.name} — ${country.docName}`}>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            {country.region}
          </p>

          {/* Key lines — always visible, never hidden inside a <details>. */}
          <dl className="space-y-2 text-sm leading-relaxed text-slate-300">
            <div>
              <dt className="inline font-semibold text-white">Document: </dt>
              <dd className="inline">{country.docName}</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-white">Recommended length: </dt>
              <dd className="inline">{country.length}</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-white">Photo: </dt>
              <dd className="inline">{country.photo}</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-white">Spelling: </dt>
              <dd className="inline">{country.spelling}</dd>
            </div>
          </dl>

          {/* Emphasis box: guidance only — not a sample CV, not a success story. */}
          <div className="mt-4 rounded-xl border border-accent/25 bg-accent/5 px-4 py-3">
            <p className="text-sm font-semibold text-white">
              What a strong application emphasises here
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              General guidance drawn from the {country.name} conventions below — not a
              sample CV and not a success story. Adapt it to your own true experience.
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-300">
              {emphasis.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="mt-4 space-y-3">
            <DetailsSection title="Include" items={country.include} open />
            <DetailsSection title="Omit" items={country.omit} />
            <DetailsSection title="Documents to prepare" items={country.documents} />
          </div>

          <div className="mt-4">
            <p className="mb-2 text-sm font-semibold text-white">Notes</p>
            <List items={country.notes} />
          </div>

          <p className="mt-4 text-sm">
            <Link
              href={`/resume-builder/${country.slug}`}
              className="font-semibold text-accent hover:underline"
            >
              Full {country.name} guide →
            </Link>
          </p>
        </Card>
      ) : (
        <Card title="Target country guidance">
          <p className="text-sm leading-relaxed text-slate-300">
            Choose a target country above to see its full resume guidance here —
            document name, recommended length, photo convention, spelling, what to
            include and omit, and which documents to prepare.
          </p>
        </Card>
      )}

      {rolePage ? (
        <Card title={`Role guidance — ${rolePage.name}`}>
          <p className="text-sm leading-relaxed text-slate-300">{rolePage.intro}</p>
          <p className="mb-2 mt-4 text-sm font-semibold text-white">Top skills for this role</p>
          <ul className="flex flex-wrap gap-2">
            {rolePage.skills.slice(0, 6).map((skill) => (
              <li
                key={skill}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-200"
              >
                {skill}
              </li>
            ))}
          </ul>
          <p className="mb-2 mt-4 text-sm font-semibold text-white">Tips</p>
          <List items={rolePage.tips.slice(0, 3)} />
          <p className="mt-4 text-sm">
            <Link
              href={`/resume-builder/${rolePage.slug}`}
              className="font-semibold text-accent hover:underline"
            >
              Full {rolePage.name} guide →
            </Link>
          </p>
        </Card>
      ) : (
        <Card title="Role guidance">
          {!role.trim() && (
            <p className="mb-3 text-sm leading-relaxed text-slate-300">
              Enter a target job title above to see role-specific guidance here.
            </p>
          )}
          <p className="text-sm leading-relaxed text-slate-300">
            General advice that applies to any role:
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-300">
            <li>Tailor your skills section to the posting — only skills you genuinely have.</li>
            <li>Quantify achievements wherever the numbers are true (counts, percentages, time saved).</li>
            <li>Mirror the posting&apos;s exact tool and technology names for skills you hold.</li>
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            No role-specific guide matched this title, so no role claim is made here.
          </p>
        </Card>
      )}
    </div>
  );
}
