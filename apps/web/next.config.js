/** @type {import('next').NextConfig} */
const fs = require("fs");
const path = require("path");
const { version } = require("./package.json");
const { i18n } = require("./next-i18next.config");

// Local patch: optional personal set of bundled icons, see used.ts there
const localIcons = path.join(__dirname, "lib/client/phosphor/used.local.ts");

const nextConfig = {
  i18n,
  reactStrictMode: true,
  devIndicators: false,
  staticPageGenerationTimeout: 1000,
  images: {
    remotePatterns: [
      // For profile pictures (Google OAuth)
      { hostname: "*.googleusercontent.com" },
    ],

    minimumCacheTTL: 10,
  },
  transpilePackages: ["@linkwarden/prisma"],
  env: {
    version,
  },
  // Local patch: single-user instance, these sections are hidden
  async redirects() {
    return [
      "/admin/:path*",
      "/public/:path*",
      "/preserved/:path*",
      "/tags/:path*",
      "/settings/rss-subscriptions",
      "/settings/access-tokens",
      "/settings/background-jobs",
      "/settings/worker",
    ]
      .map((source) => ({
        source,
        destination: "/dashboard",
        permanent: false,
      }))
      .concat({
        source: "/settings/preference",
        destination: "/settings/account",
        permanent: false,
      });
  },
  webpack(config, { webpack }) {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
    };

    if (fs.existsSync(localIcons)) {
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(
          /\/phosphor\/used$/,
          localIcons
        )
      );
    }

    return config;
  },
};

module.exports = nextConfig;
