import type { NextConfig } from "next";

// ほぼ全画面がログイン状態で変わるため、Cache Components は使わずにリクエストごとに描画する
const nextConfig: NextConfig = {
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
