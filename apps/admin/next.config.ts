import type { NextConfig } from "next";

/**
 * Unified proxy config — all traffic enters on port 8082.
 *
 *  /mobile/*  → Expo Web dev server  (http://localhost:8083)
 *  /_expo/*   → Expo assets          (http://localhost:8083)
 *  /api/*     → FastAPI service      (http://localhost:8000)
 */
const nextConfig: NextConfig = {
  async rewrites() {
    return [
      // Expo Web app
      {
        source: "/mobile",
        destination: "http://localhost:8083/",
      },
      {
        source: "/mobile/:path*",
        destination: "http://localhost:8083/:path*",
      },
      // Expo internal assets / hot-reload
      {
        source: "/_expo/:path*",
        destination: "http://localhost:8083/_expo/:path*",
      },
      // FastAPI
      {
        source: "/api/:path*",
        destination: "http://localhost:8000/api/:path*",
      },
    ];
  },
};

export default nextConfig;
