import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Avoid picking parent lockfiles as the workspace root
  outputFileTracingRoot: path.join(__dirname),
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Keep asset imports as URL strings (Vite-compatible) for existing <img src={...}> usage
  images: {
    disableStaticImages: true,
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.(png|jpe?g|gif|webp|avif|svg|woff2?|ttf|otf|eot|webm|mp4|wav|mp3)$/i,
      type: "asset/resource",
    });
    return config;
  },
  async rewrites() {
    return [
      {
        source: "/upload-image.php",
        destination: "http://localhost/photo-booth/upload-image.php",
      },
      {
        source: "/i.php",
        destination: "http://localhost/photo-booth/i.php",
      },
      {
        source: "/uploads/:path*",
        destination: "http://localhost/photo-booth/uploads/:path*",
      },
    ];
  },
};

export default nextConfig;
