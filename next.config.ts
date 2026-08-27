import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The floating dev badge sits over the summary bar, which is exactly where the
  // price lives. Off, so local QA sees what production shows.
  devIndicators: false,
};

export default nextConfig;
