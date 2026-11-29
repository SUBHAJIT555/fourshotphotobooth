import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const basePath = "/fourshot";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static HTML for Hostinger folder: https://codegamebds.com/fourshot/
  output: "export",
  trailingSlash: true,
  basePath,
  assetPrefix: basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  reactStrictMode: true,
  outputFileTracingRoot: path.join(__dirname),
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    disableStaticImages: true,
    unoptimized: true,
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.(png|jpe?g|gif|webp|avif|svg|woff2?|ttf|otf|eot|webm|mp4|wav|mp3)$/i,
      type: "asset/resource",
    });
    return config;
  },
};

export default nextConfig;
