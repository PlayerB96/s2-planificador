import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // App local con fechas relativas a "hoy"; Cache Components prerenderiza
  // new Date() y congela el filtro Hoy.
  reactCompiler: true,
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
