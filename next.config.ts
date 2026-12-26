import type { NextConfig } from 'next';
import { withContentlayer } from "next-contentlayer2";

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  transpilePackages: ["leaflet", "react-leaflet", "three"],
  async redirects() {
    return [
      { source: "/home-new", destination: "/", permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.scdn.co',
      },
      {
        protocol: 'https',
        hostname: 'a.ltrbxd.com',
      },
    ],
  },
};

export default withContentlayer(nextConfig); 