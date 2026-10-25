import type { NextConfig } from "next";
const config: NextConfig = {
  transpilePackages: [
    "@aeternova/schema",
    "@aeternova/component-catalog",
    "@aeternova/simulation-engine",
    "@aeternova/ui",
    "@aeternova/canvas",
  ],
};
export default config;
