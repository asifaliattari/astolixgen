/**
 * Google AdSense configuration.
 *
 * ADSENSE_PUBLISHER_ID holds the AdSense publisher ID (format "ca-pub-XXXXXXXXXXXXXXXX").
 * It is intentionally an empty string until the site owner creates an AdSense account at
 * https://www.google.com/adsense and pastes his own publisher ID here.
 * Every AdSense component below renders nothing while the ID is empty, so the site
 * never emits fake or broken ad markup.
 */
export const ADSENSE_PUBLISHER_ID: string = "ca-pub-1468868554325606";

/** True only when a real publisher ID has been configured. Client-safe. */
export const adsenseEnabled: boolean = ADSENSE_PUBLISHER_ID !== "";

/** URL of the AdSense library script for the configured publisher. Client-safe. */
export function adsenseScriptUrl(): string {
  return `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_PUBLISHER_ID}`;
}
