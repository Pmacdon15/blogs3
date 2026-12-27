import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";

/*
 * A baseline Content-Security-Policy that needs no nonces. A nonce-based
 * script-src would force every page to render per request, which breaks the
 * Cache Components static shell, and Next.js and Clerk both inject inline
 * scripts. So this only sets directives that don't touch scripts or styles:
 * no framing, no plugins, no <base> hijacking, forms post only to this origin
 * (server actions do; Clerk's components use fetch and redirects, not form
 * posts), and http subresources are upgraded to https.
 */
const contentSecurityPolicy = [
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  reactCompiler: true,
  typedRoutes: true,
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    useOffline: true,
    // Vercel restores Turbopack's disk cache between builds, and a reused
    // cache has made the build run src/instrumentation.ts through PostCSS
    // ("CssSyntaxError: Unknown word SENTRY_TUNNEL") in pats-pretrips.
    // Production builds start clean instead; `next dev` keeps its cache.
    turbopackFileSystemCacheForBuild: false,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          // Keeps window.opener for popups this site opens (Clerk OAuth).
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
        ],
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  org: "pat-mac",
  project: "blogs3",
  // Source maps upload only when SENTRY_AUTH_TOKEN is set (on Vercel), so
  // stack traces in Sentry, and the issues Claude fixes, show real code.
  authToken: process.env.SENTRY_AUTH_TOKEN,
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
  silent: !process.env.CI,
  telemetry: false,
});
