import { adsenseEnabled, adsenseScriptUrl } from "@/lib/adsense";

/**
 * Renders the Google AdSense library <script> tag. Emits nothing until a publisher
 * ID is configured in lib/adsense.ts, so no ad request is ever made by accident.
 * Intended for use inside <head> of the root layout.
 */
export default function AdSenseScript() {
  if (!adsenseEnabled) return null;
  return <script async src={adsenseScriptUrl()} crossOrigin="anonymous" />;
}
