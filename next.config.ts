import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export", // Required for GitHub Pages
  basePath: "/make-twitter-oauth", // Path for the repo name
  images: {
    unoptimized: true, // Required for static export
  },
  /* config options here */
};

export default nextConfig;
