import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This repository lives beside other Node projects in the local XAMPP
  // workspace. Pin tracing here so Next never treats the parent lockfile as
  // part of this deployment.
  outputFileTracingRoot: process.cwd(),
  // The floating dev badge sits over the summary bar, which is exactly where the
  // price lives. Off, so local QA sees what production shows.
  devIndicators: false,
};

export default nextConfig;
