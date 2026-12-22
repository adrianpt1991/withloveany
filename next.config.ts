import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  logging: {
    // In development, Next.js prints every Server Action call with its
    // arguments, and the newsletter form's include the subscriber's address.
    serverFunctions: false,
  },
  images: {
    // YouTube thumbnails for the video embeds, and the profile photos Google
    // returns at sign-in. A URL pattern also rules out other ports and query
    // strings.
    remotePatterns: [
      new URL("https://i.ytimg.com/vi/**"),
      new URL("https://lh3.googleusercontent.com/a/**"),
      // The image library in Vercel Blob: only its media/ folder, in the two
      // public stores. Production for production and for previews, whose
      // database is a copy of production's; development for local work.
      new URL("https://zkrflgsaqnvr0d8o.public.blob.vercel-storage.com/media/**"),
      new URL("https://covyfmryic6jqoyq.public.blob.vercel-storage.com/media/**"),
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
