# Withlove by Any

A personal editorial blog for Any, a home decor creator who shares interiors inspired by the seasons. Readers browse seasonal stories, room ideas and her latest videos, in English and Spanish.

Live site: https://withloveany.vercel.app

## What works today

The public site is built and runs on sample content (six articles in `src/content/sample/`). There is no database yet.

**Pages**

- **Home:** a seasonal hero, the latest three stories, "Explore by room" tiles, the latest YouTube video and a newsletter teaser. Sign-ups are not open yet, so the button is disabled.
- **Journal** (`/journal`): every story, filtered by season (pills) and by room and category (selects). The filters live in the URL, so a filtered view can be shared. A loading skeleton shows while results stream in.
- **Article** (`/journal/[slug]`):
  - a cover image and reading time;
  - rich text with headings, lists, links, images, pull quotes, rules and a drop cap;
  - YouTube videos that load the player only when the reader presses play;
  - an author box with Any's signature, and related stories.
- **Rooms** (`/rooms`): every room with its photo and number of stories.
- **Season, room and category pages** (`/seasons/[slug]`, `/rooms/[slug]`, `/categories/[slug]`): the stories for each term. Season pages take on that season's accent color.
- **About** (`/about`): Any's story, portrait and social links.
- **Not found and error pages**, translated and inside the site layout, with a "Try again" button on errors.

**Across the site**

- **Two languages:** English at the root, Spanish under `/es`, with translated UI text and translated slugs for seasons, rooms and categories. Articles are only in English for now; Spanish listings show an empty state.
- **Seasonal theme:** the active season in `src/config/site.ts` sets the accent color, the home hero and the featured season.
- **SEO basics:**
  - a title and description on every page;
  - canonical and `hreflang` links;
  - Open Graph data on articles;
  - `noindex` on unknown URLs.
- **Performance:** most pages are prerendered as static HTML with Cache Components, and images go through `next/image`.
- **Accessibility:** reviewed at 390 px and 1440 px.
  - one `h1` per page, with headings in order;
  - alt text on images;
  - 4.5:1 contrast for small text;
  - visible focus;
  - 44 px touch targets;
  - correct `lang` attributes.
- **Mobile navigation:** a full-screen menu built on the native `<dialog>` element.
- **Style guide** at `/styleguide`: an internal page, hidden from search engines, that shows the design tokens and components.

The header and footer already link to Sign in, Privacy and Terms; those pages come in later phases.

## What comes next

- A Postgres database (Neon, with Drizzle ORM) that replaces the sample content, and Google sign-in with Better Auth.
- `/studio`, a private panel where Any writes and publishes articles with a Tiptap editor.
- Newsletter sign-ups with Resend, then comments, ♡, saved articles and sharing.

The full product plan is in [`docs/concept.md`](docs/concept.md), in Spanish. The approved design is in [`docs/design/`](docs/design/README.md).

## Stack

- Next.js 16 (App Router, Cache Components), React 19 and TypeScript in strict mode
- Tailwind CSS v4, with the brand tokens in `src/app/globals.css`
- next-intl for translations and localized routes
- ESLint and Prettier
- Hosted on Vercel

## Getting started

You need Node.js 24 and pnpm.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open http://localhost:3000. The Spanish site is at http://localhost:3000/es.

`SITE_URL` in `.env.local` is required: metadata uses it to build absolute URLs, and the build fails without it.

## Scripts

| Command             | Description                        |
| ------------------- | ---------------------------------- |
| `pnpm dev`          | Start the dev server               |
| `pnpm build`        | Production build                   |
| `pnpm start`        | Serve the production build         |
| `pnpm lint`         | Run ESLint                         |
| `pnpm typecheck`    | Check TypeScript types             |
| `pnpm format`       | Format every file with Prettier    |
| `pnpm format:check` | Check formatting without rewriting |

## Project structure

| Path                  | Contents                                                        |
| --------------------- | --------------------------------------------------------------- |
| `src/app/[locale]/`   | Public pages; the `(site)` group adds the header and footer     |
| `src/components/`     | UI components, grouped by area; `ui/` holds the primitives      |
| `src/lib/`            | Server-only data access (`posts.ts`, `taxonomy.ts`) and helpers |
| `src/lib/content/`    | Content types (posts, taxonomy, rich text) and pure helpers     |
| `src/content/sample/` | Sample posts and taxonomy, until the database arrives           |
| `src/config/site.ts`  | Site settings: active season, latest video, social links        |
| `messages/`           | UI translations (`en.json`, `es.json`)                          |
| `docs/`               | Product concept and design references                           |

## Status

Work in progress. Phase 1: the public site, running on sample content. Phase 2, with the database and sign-in, comes next.
