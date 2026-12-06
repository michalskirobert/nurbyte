import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typedRoutes: true,
  async headers() {
    if (process.env.VERCEL_ENV === "production") return [];

    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  images: {
    qualities: [40, 55, 65, 75],
    deviceSizes: [384, 480, 640, 750, 828, 1080, 1200, 1920],
  },
};

export default nextConfig;
