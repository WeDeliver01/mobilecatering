const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];
// These pages open from private links and show a customer's details.
const privatePages = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Referrer-Policy", value: "no-referrer" }];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  experimental: {
    serverComponentsExternalPackages: ["@electric-sql/pglite"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      ...["/quote/:path*", "/consent/:path*", "/invoice/:path*", "/pay/:path*"].map((source) => ({ source, headers: privatePages })),
    ];
  },
};
export default nextConfig;
