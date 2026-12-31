/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Canonical host is the non-www domain (https://astolixgen.com).
  // Send any www request to the same path on the non-www host with a
  // permanent 301. NOTE: on Vercel the domain-level redirect should also
  // be set in the project dashboard (Settings -> Domains: www -> redirect
  // to astolixgen.com), because Vercel may answer for the www domain
  // before this app-level rule ever runs.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.astolixgen.com" }],
        destination: "https://astolixgen.com/:path*",
        statusCode: 301,
      },
    ];
  },
};

module.exports = nextConfig;
