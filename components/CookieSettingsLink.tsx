"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Footer "Cookie settings" control — visible on every page.
 *
 * It re-opens the Google CMP consent message (Funding Choices) through the
 * IAB TCF API (`__tcfapi("displayConsentUi", 2, …)`), so visitors can change
 * or withdraw consent; the message again offers Do not consent, Consent and
 * Manage options. ConsentManager injects that CMP tag on every page EXCEPT
 * /privacy (Google requires policy pages to host neither the consent tag nor
 * consent-requiring scripts), so:
 * - On /privacy the link points to `/?cookie-settings=1`; the effect below
 *   on the homepage then opens the consent message once the CMP is ready.
 * - Elsewhere a click opens the message directly, briefly polling for the
 *   TCF API in case the CMP tag is still loading. If no CMP ever appears
 *   (e.g. blocked), the visitor is taken to /privacy, which explains the
 *   cookie choices, instead of the click doing nothing.
 * This component never loads the CMP or AdSense itself and never changes a
 * stored choice — it only asks the CMP to show its message again.
 */

type TCFAPI = (command: string, version: number, callback: () => void) => void;

function getTCFAPI(): TCFAPI | undefined {
  const w = window as unknown as { __tcfapi?: TCFAPI };
  return typeof w.__tcfapi === "function" ? w.__tcfapi : undefined;
}

/** Open the consent message, polling briefly for the CMP to be ready. */
function openConsentUi(onUnavailable?: () => void) {
  let tries = 0;
  const attempt = () => {
    const tcf = getTCFAPI();
    if (tcf) {
      try {
        tcf("displayConsentUi", 2, () => {});
        return;
      } catch {
        /* fall through to the unavailable path */
      }
    }
    if (++tries < 20) {
      window.setTimeout(attempt, 250);
    } else if (onUnavailable) {
      onUnavailable();
    }
  };
  attempt();
}

export default function CookieSettingsLink() {
  const pathname = usePathname();
  const onPrivacy = pathname === "/privacy" || pathname.startsWith("/privacy/");

  // Arriving from /privacy via /?cookie-settings=1: open the consent message
  // here, where the CMP tag is loaded, and clean the parameter from the URL.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("cookie-settings") !== "1") return;
    params.delete("cookie-settings");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      window.location.pathname + (query ? `?${query}` : "") + window.location.hash,
    );
    openConsentUi();
  }, []);

  const open = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // On /privacy, follow the href to the homepage, where the CMP is loaded.
    if (onPrivacy) return;
    e.preventDefault();
    openConsentUi(() => {
      window.location.href = "/privacy";
    });
  };

  return (
    <a
      href={onPrivacy ? "/?cookie-settings=1" : "#"}
      onClick={open}
      className="transition-colors hover:text-accent"
    >
      Cookie settings
    </a>
  );
}
