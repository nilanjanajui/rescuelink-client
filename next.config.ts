import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Mission images can come from any website, including our uploads.
  images: { unoptimized: true },
};

export default nextConfig;