// Force native SWC (avoids wasm OOM on Windows)
process.env.NEXT_PRIVATE_SWCPACKAGE = "@next/swc-native";
// Cut noise
process.env.NEXT_TELEMETRY_DISABLED = "1";

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  // Smaller, faster source maps in dev (less RAM)
  productionBrowserSourceMaps: false,
  devIndicators: { buildActivity: false },

  // Turn off some heavy transforms
  compiler: {
    // remove console only in prod; leave dev lighter
    removeConsole: false,
  },

  // Tweak webpack watcher to reduce file watching load on Windows
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        ignored: [
          "**/node_modules/**",
          "**/.git/**",
          "C:/pagefile.sys",
          "C:/swapfile.sys",
          "C:/hiberfil.sys",
          "C:/DumpStack.log.tmp",
        ],
        aggregateTimeout: 300,
        poll: 1000, // polling is slower but more stable on some setups
      };
      // Smaller dev source maps
      config.devtool = "eval-cheap-module-source-map";
    }
    return config;
  },
};

export default nextConfig;
