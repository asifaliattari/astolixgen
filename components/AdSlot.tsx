"use client";

import { useEffect } from "react";
import { ADSENSE_PUBLISHER_ID, adsenseEnabled } from "@/lib/adsense";

type AdSlotProps = {
  /** The ad-unit slot ID from the AdSense dashboard (data-ad-slot). */
  slot: string;
  /** Ad format, e.g. "auto", "rectangle", "horizontal". */
  format?: string;
  style?: React.CSSProperties;
  className?: string;
};

/**
 * Reusable AdSense ad unit. Renders nothing at all while no publisher ID is
 * configured — never a placeholder box, never a fake ad. Once a publisher ID
 * and slot exist, it mounts a standard responsive <ins class="adsbygoogle"> unit.
 */
export default function AdSlot({ slot, format = "auto", style, className }: AdSlotProps) {
  useEffect(() => {
    if (!adsenseEnabled) return;
    try {
      ((window as unknown as { adsbygoogle: unknown[] }).adsbygoogle =
        (window as unknown as { adsbygoogle?: unknown[] }).adsbygoogle || []).push({});
    } catch {
      /* AdSense not loaded yet — the script tag will pick the unit up later. */
    }
  }, []);

  if (!adsenseEnabled) return null;

  return (
    <ins
      className={`adsbygoogle${className ? ` ${className}` : ""}`}
      style={{ display: "block", ...style }}
      data-ad-client={ADSENSE_PUBLISHER_ID}
      data-ad-slot={slot}
      data-ad-format={format}
      data-full-width-responsive="true"
    />
  );
}
