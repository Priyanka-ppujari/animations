import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Lets other devices on your network load the dev server and its live-reload connection.
  // Development only. Add the address again if your Wi-Fi gives you a different one.
  allowedDevOrigins: ["10.67.130.193"],
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
