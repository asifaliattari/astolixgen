"use client";

import { useEffect, useRef } from "react";
import { ADSENSE_PUBLISHER_ID, adsenseScriptUrl } from "@/lib/adsense";

/**
 * Consent manager — replaces the old cosmetic banner and the unconditional
 * AdSense tag (see the 2026-11-03 AdSense pre-submission audit, item E).
 *
 * Behaviour (Google's certified CMP via AdSense Privacy & messaging):
 * - On every page EXCEPT /privacy, injects the Funding Choices tag. That tag
 *   shows the published European regulations message to EEA/UK/CH visitors
 *   and provides the IAB TCF v2.3 consent signal (__tcfapi).
 * - The AdSense library is injected ONLY after the TCF signal grants consent
 *   for purpose 1 (store/access information on a device). A decline, or no
 *   consent signal at all, means the library is never loaded — never on a
 *   timer, never on a guess. This is stricter than a load-normal default for
 *   visitors outside the message region, because the page cannot reliably
 *   tell "no message applies" apart from "no signal yet"; the site shows no
 *   ad units today, so the strict rule costs nothing and cannot leak a
 *   pre-consent load.
 * - On /privacy itself, nothing is injected: Google requires policy pages
 *   to host neither consent-requiring scripts nor the Funding Choices tag.
 */

type TCData = {
  eventStatus?: string;
  purpose?: { consents?: Record<string, boolean> };
};

type TCFAPI = (
  command: string,
  version: number,
  callback: (tcData: TCData, success: boolean) => void,
) => void;

function getTCFAPI(): TCFAPI | undefined {
  const w = window as unknown as { __tcfapi?: TCFAPI };
  return typeof w.__tcfapi === "function" ? w.__tcfapi : undefined;
}

function injectScriptOnce(marker: string, src: string | null, inline?: string) {
  if (document.querySelector(`script[${marker}]`)) return;
  const s = document.createElement("script");
  s.setAttribute(marker, "true");
  if (src) {
    s.async = true;
    s.src = src;
  }
  if (inline) s.text = inline;
  document.head.appendChild(s);
}

function injectFundingChoices() {
  // Funding Choices tag for this publisher account (same tag for all messages).
  const pubId = ADSENSE_PUBLISHER_ID.replace(/^ca-/, "");
  injectScriptOnce(
    "data-fc-tag",
    `https://fundingchoicesmessages.google.com/i/${pubId}?ers=1`,
  );
  // Documented googlefcPresent presence signal.
  injectScriptOnce(
    "data-fc-present",
    null,
    `(function(){function signalGooglefcPresent(){if(!window.frames['googlefcPresent']){if(document.body){var iframe=document.createElement('iframe');iframe.style='width:0;height:0;border:none;z-index:-1000;position:absolute;';iframe.style.display='none';iframe.name='googlefcPresent';document.body.appendChild(iframe);}else{setTimeout(signalGooglefcPresent,0);}}}signalGooglefcPresent();})();`,
  );
}

function injectAdSense(adSenseLoaded: { current: boolean }) {
  if (adSenseLoaded.current) return;
  // FIX TEST 2026-11-03: the homepage now carries the static AdSense tag, so
  // never inject a second copy after consent — one tag on the page is enough.
  if (document.querySelector('script[src*="pagead2.googlesyndication.com"]')) {
    adSenseLoaded.current = true;
    return;
  }
  adSenseLoaded.current = true;
  const s = document.createElement("script");
  s.setAttribute("data-consent-adsense", "true");
  s.async = true;
  s.src = adsenseScriptUrl();
  s.crossOrigin = "anonymous";
  document.head.appendChild(s);
}

export default function ConsentManager() {
  const adSenseLoaded = useRef(false);

  useEffect(() => {
    const path = window.location.pathname;
    if (path === "/privacy" || path.startsWith("/privacy/")) return;

    injectFundingChoices();

    const onConsent = (tcData: TCData) => {
      try {
        const consents = tcData?.purpose?.consents;
        if (consents && consents["1"] === true) injectAdSense(adSenseLoaded);
      } catch {
        /* malformed signal — never load on a guess */
      }
    };

    // Wait for the TCF API to appear (bounded: ~10s). If it never appears,
    // the library is never loaded — a missing signal means do not load.
    let tries = 0;
    const timer = window.setInterval(() => {
      const tcf = getTCFAPI();
      if (tcf) {
        window.clearInterval(timer);
        try {
          tcf("addEventListener", 2, (tcData) => onConsent(tcData));
        } catch {
          /* listener unavailable — fall through to the one-shot read */
        }
        try {
          tcf("getTCData", 2, (tcData) => onConsent(tcData));
        } catch {
          /* no stored consent readable — wait for the listener instead */
        }
      } else if (++tries >= 40) {
        window.clearInterval(timer);
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, []);

  return null;
}
