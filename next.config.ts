import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: { formats: ["image/avif", "image/webp"], deviceSizes: [384, 640, 828, 1080], imageSizes: [96, 192, 256] },
};

export default nextConfig;
