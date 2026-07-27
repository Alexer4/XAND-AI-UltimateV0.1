import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  allowedDevOrigins: [
    "preview-chat-ed5f45aa-a1bb-4657-8fc3-53dbb424f5b5.space-z.ai",
  ],
};

export default nextConfig;
