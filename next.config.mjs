import { withSentryConfig } from "@sentry/nextjs";
/** @type {import('next').NextConfig} */

// Static CSP for marketing/legal pages (no per-request nonce — keeps SSG).
// Authenticated app routes and /api/v1/* receive a nonce policy from src/proxy.ts.
const marketingCsp = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "img-src 'self' data:",
  "font-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""),
  "connect-src 'self'",
  "object-src 'none'",
].join("; ");

const baseSecurityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Load Sentry server instrumentation when a DSN is configured.
  ...(process.env.SENTRY_DSN ? { instrumentationHook: true } : {}),
  // argon2 (native) and the Prisma runtime + pg driver must not be bundled
  // for server code.
  serverExternalPackages: [
    "@node-rs/argon2",
    "@prisma/client",
    "@prisma/adapter-pg",
    "@simplewebauthn/server",
    "pg",
  ],
  experimental: {
    // Tree-shakes lucide-react icon imports in route bundles.
    optimizePackageImports: ["lucide-react", "gsap", "@gsap/react"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: baseSecurityHeaders },
      {
        // Everything except app surfaces covered by src/proxy.ts.
        source:
          "/((?!api/v1|dashboard|settings|organizations|projects|login|register|invite).*)",
        headers: [{ key: "Content-Security-Policy", value: marketingCsp }],
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  // For all available options, see:
  // https://www.npmjs.com/package/@sentry/webpack-plugin#options

  org: "bharath-ew",

  project: "nvault",

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
  // side errors will fail.
  tunnelRoute: "/monitoring",

  webpack: {
    // Enables automatic instrumentation of Vercel Cron Monitors. (Does not yet work with App Router route handlers.)
    // See the following for more information:
    // https://docs.sentry.io/product/crons/
    // https://vercel.com/docs/cron-jobs
    automaticVercelMonitors: true,

    // Tree-shaking options for reducing bundle size
    treeshake: {
      // Automatically tree-shake Sentry logger statements to reduce bundle size
      removeDebugLogging: true,
    },
  },
});
