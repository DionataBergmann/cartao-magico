import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fontes lidas pela imagem de prévia do link (opengraph-image)
  outputFileTracingIncludes: {
    "/c/[id]/opengraph-image": ["./src/fonts/*.woff"],
    "/opengraph-image": ["./src/fonts/*.woff", "./src/app/icon.png"],
    "/ano-novo/opengraph-image": ["./src/fonts/*.woff", "./src/app/icon.png"],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
