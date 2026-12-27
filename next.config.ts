import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  // Emits out/old/index.html, so GitHub Pages serves both /old and /old/.
  trailingSlash: true,
  // Two root layouts (new site and /old) need one shared 404 page.
  experimental: { globalNotFound: true },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
