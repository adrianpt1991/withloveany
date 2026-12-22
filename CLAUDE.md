# Withlove by Any

@AGENTS.md

## About the project

Personal editorial blog for Any, a seasonal home decor content creator (YouTube @withloveany, Instagram, Pinterest). Readers read articles, react with ♡, save them, comment, share and subscribe to a periodic newsletter. Any writes and publishes from a private panel at /studio.

All product decisions live in `docs/concept.md`. Read it before proposing features, data models or UI.

This is also my portfolio project and the way I am learning React and Next.js. I have solid TypeScript experience but little React experience.

Approved design: `docs/design/README.md` and the screenshots next to it. Follow them for any UI work.

## How to work with me

- Reply and explain in Spanish. Code, comments, commit messages and docs inside the repo stay in English.
- Work on one step of the implementation plan at a time. Never jump ahead to later steps.
- Before writing code, explain your plan and wait for my approval.
- The first time a React or Next.js concept appears, explain it with a short example.
- Prefer clear, idiomatic code over clever code. Do not add abstractions "for later".
- Never run `git commit`, `git push`, or create branches or pull requests. I do that myself.
- Ask before adding a dependency, and tell me why it is needed.
- When a step is done, tell me how to test it and suggest a commit message.
- If you are unsure about a Next.js 16 API, check the docs in `node_modules/next/dist/docs/` instead of guessing.

## Stack

- Next.js 16 (App Router, Cache Components), React 19, TypeScript (strict)
- Tailwind CSS v4, with design tokens in `src/app/globals.css` (`@theme`); shadcn/ui only inside /studio
- next-intl: `en` is the default locale with no URL prefix, `es` lives under `/es` (`localePrefix: 'as-needed'`)
- Postgres on Neon with Drizzle ORM (from phase 2)
- Better Auth with Google login; roles: reader, editor, admin (from phase 2)
- Tiptap editor; article content stored as Tiptap JSON, one per locale (from phase 3)
- Buttondown for the newsletter, with Cloudflare Turnstile on its form; Resend and React Email once the site has its own domain
- Vercel for hosting, preview deployments and cron jobs
- Vitest and Playwright for tests
- Package manager: pnpm. Always use pnpm (`pnpm add`, `pnpm add -D`, `pnpm dlx`), never npm, npx or yarn. The only lockfile is `pnpm-lock.yaml`.

## Commands

- `pnpm dev`: dev server at http://localhost:3000
- `pnpm build`: production build
- `pnpm lint`: ESLint
- `pnpm typecheck`: TypeScript check (added in step 0.6)
- `pnpm format`: Prettier (added in step 0.5)
- `pnpm test`: Vitest unit tests (added in step 2.9)

## Project structure

- `src/app/[locale]/`: public pages (from step 1.8)
- `src/app/studio/`: private panel (phase 3)
- `src/components/`: UI components; `src/components/ui/` holds the primitives
- `src/lib/`: data access and helpers. Pages never query the database directly; they call functions in `src/lib/` (`posts.ts`, `taxonomy.ts`), which are server-only
- `src/lib/content/`: content model types (posts, taxonomy, Tiptap rich text) and pure helpers such as reading time
- `src/content/sample/`: sample posts and taxonomy for phase 1; the database replaces them in phase 2
- `src/db/`: Drizzle schema and client (phase 2)
- `messages/`: UI translations (`en.json`, `es.json`)
- `docs/`: concept document and design references

## Conventions

- Server Components by default. Add `"use client"` only when a component needs state, effects or browser APIs.
- No hardcoded UI text: every string goes through next-intl messages.
- Use `next/image` for images and `next/font` for fonts.
- Validate all user input on the server with Zod (from phase 3).
- Check authorization on the server, never only in the UI or the proxy.
- Secrets live in environment variables. Never commit `.env` files.
- Brand: colors ivory, linen, oak, brass, sage, terracotta, burgundy, espresso and cocoa. Fonts: Pinyon Script (`font-script`) for the logo, the "With love, Any" signature and single highlighted words; Cormorant Garamond (`font-display`) for titles, menus, labels and buttons, with labels in spaced uppercase; Source Serif 4 (`font-serif`) for article text. Never use the script font for paragraphs, buttons, menus or forms, and keep it at about 28 px or larger. The look is warm, calm and editorial: no pure white, no pure black, no heavy shadows.

## Commits

Conventional Commits: feat, fix, refactor, style, docs, chore, test, ci, perf. Example: `feat(article): add rich text renderer`.
