import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // In development only: forward /api/* to a local PHP server (`npm run dev:api`).
  // In production nginx routes /api/*.php to php-fpm (see docs/DEPLOY.md).
  async rewrites() {
    if (process.env.NODE_ENV === "production") return [];
    return [{ source: "/api/:path*", destination: "http://127.0.0.1:8000/api/:path*" }];
  },
};

export default nextConfig;
