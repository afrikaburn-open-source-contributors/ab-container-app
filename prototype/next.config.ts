import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

// GitHub Pages serves a project site under /<repository>/, so the build sets
// NEXT_PUBLIC_BASE_PATH=/ab-container-app there. Locally it is empty.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const here = path.dirname(fileURLToPath(import.meta.url));

const config: NextConfig = {
  // Static files only: no server, so it can be hosted on GitHub Pages.
  output: "export",
  basePath,
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
  // The design tokens live in docs/design/ at the repository root, one level up.
  turbopack: { root: path.join(here, "..") },
};

export default config;
