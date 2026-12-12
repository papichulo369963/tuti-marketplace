import type { NextConfig } from "next";

// Address of the Python server as seen from the Next server itself.
// In the hosted build both run in the same container.
const internalApiUrl = process.env.TUTI_INTERNAL_API_URL || "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  // "standalone" makes a small self-contained server for the hosted build.
  output: "standalone",
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${internalApiUrl}/api/:path*` }];
  },
};

export default nextConfig;
