import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // YouTube thumbnails for the video embeds, and the profile photos Google
    // returns at sign-in. A URL pattern also rules out other ports and query
    // strings.
    remotePatterns: [
      new URL("https://i.ytimg.com/vi/**"),
      new URL("https://lh3.googleusercontent.com/a/**"),
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
