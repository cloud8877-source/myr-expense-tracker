import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const projectRoot = path.dirname(__filename);

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: {
    root: projectRoot,
    resolveAlias: {
      tailwindcss: path.resolve(projectRoot, "node_modules/tailwindcss"),
      "tw-animate-css": path.resolve(projectRoot, "node_modules/tw-animate-css"),
    },
  },
};

export default nextConfig;
