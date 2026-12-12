import type { NextConfig } from "next";

// Address of the Python server as seen from the Next server itself.
// In the hosted build both run in the same container.
const internalApiUrl = process.env.TUTI_INTERNAL_API_URL || "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  // "standalone" makes a small self-contained server for the hosted build.
  output: "standalone",
  // Keep "/conoce/" as typed: the landing page loads its files by relative path
  // (src/middleware.ts adds the slash when it is missing).
  skipTrailingSlashRedirect: true,
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return {
      beforeFiles: [{ source: "/api/:path*", destination: `${internalApiUrl}/api/:path*` }],
      afterFiles: [],
      // Static sites copied into public/ by the hosted build (see Dockerfile).
      // The phone app is a single-page app: every path under /app opens its index.html.
      fallback: [
        { source: "/conoce/", destination: "/conoce/index.html" },
        { source: "/app", destination: "/app/index.html" },
        { source: "/app/:path*", destination: "/app/index.html" },
      ],
    };
  },
};

export default nextConfig;
