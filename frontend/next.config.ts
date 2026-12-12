import type { NextConfig } from "next";

// Address of the Python server as seen from the Next server itself.
const internalApiUrl = process.env.TUTI_INTERNAL_API_URL || "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  // "standalone" makes a small self-contained server for the hosted build.
  output: "standalone",
  // The hosted preview serves these screens under /web (see Dockerfile); local use stays at /.
  basePath: process.env.TUTI_WEB_BASE_PATH || "",
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${internalApiUrl}/api/:path*` }];
  },
};

export default nextConfig;
