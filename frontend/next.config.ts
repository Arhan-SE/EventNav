import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.pravatar.cc" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      // mapbox-gl is browser-only — prevent it from being bundled on the server.
      // All map components are dynamically imported with { ssr: false }, so this
      // only affects the server build where mapbox-gl should never load.
      config.externals = [
        ...(Array.isArray(config.externals) ? config.externals : []),
        "mapbox-gl",
      ];
    }
    return config;
  },
};

export default nextConfig;
