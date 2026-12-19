import { defineConfig } from "vitest/config";

// Unit tests for plain functions, run in Node: no browser, database or
// Next.js runtime. Test files live next to the code they test.
export default defineConfig({
  // Resolves the @/ alias from tsconfig.json.
  resolve: { tsconfigPaths: true },
  test: {
    include: ["src/**/*.test.ts"],
    // Each test starts with the real environment variables and functions,
    // whatever an earlier test stubbed or spied on.
    unstubEnvs: true,
    restoreMocks: true,
    server: {
      deps: {
        // next-intl's ESM build imports "next/navigation" without the .js
        // extension. Next.js resolves that, but Node does not, so Vite
        // processes next-intl itself instead of handing it to Node.
        inline: ["next-intl"],
      },
    },
  },
});
