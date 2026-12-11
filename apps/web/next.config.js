import process from "node:process";

/** @type {import('next').NextConfig} */
const nextConfig = {
  logging: { incomingRequests: { ignore: [/^\/api\/auth\/callback\//] } },
  async rewrites() {
    const origin = new URL(process.env.API_ORIGIN ?? "http://localhost:4000")
      .origin;
    return [
      { source: "/api/auth/:path*", destination: `${origin}/api/auth/:path*` },
    ];
  },
};

export default nextConfig;
