# Withlove by Any

A personal editorial blog for Any, a home decor creator who shares interiors inspired by the seasons. Readers browse seasonal stories, room ideas and her latest videos, in English and Spanish.

Live site: https://withloveany.vercel.app

## What works today

The public site is built and reads its content from Postgres: six sample articles, two of them also in Spanish, and their taxonomy, loaded with `pnpm db:seed` (see Database).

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
- **Sign in** (`/sign-in`): "Continue with Google", then back to the page the reader came from. A failed or cancelled sign-in returns here with a message.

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
- **User menu:** signed-in readers see their Google photo in the header (or their initial), with links to their account and to sign out; the mobile menu has the same links. Editors and admins also see a link to Studio. The header stays static: the browser asks for the session after the page loads.
- **Roles:** reader, editor and admin. Every new user is a reader; the first admins come from `ADMIN_EMAILS`. See Authentication.
- **Studio** (`/studio`): a placeholder for editors and admins. Visitors without a session are sent to sign in; signed-in readers get the 404 page.
- **Account** (`/account`): the reader's photo, name, email and role, a sign-out button, and their saved stories, for now an empty state until saving arrives.

The footer already links to Privacy and Terms; those pages come in later steps.

## What comes next

- `/studio`, a private panel where Any writes and publishes articles with a Tiptap editor.
- Newsletter sign-ups with Resend, then comments, ♡, saved articles and sharing.

The full product plan is in [`docs/concept.md`](docs/concept.md), in Spanish. The approved design is in [`docs/design/`](docs/design/README.md).

## Stack

- Next.js 16 (App Router, Cache Components), React 19 and TypeScript in strict mode
- Tailwind CSS v4, with the brand tokens in `src/app/globals.css`
- next-intl for translations and localized routes
- Postgres on Neon, with Drizzle ORM
- Better Auth for sign-in with Google, pinned to an exact version (see Authentication)
- ESLint and Prettier
- Vitest for unit tests
- Hosted on Vercel

## Getting started

You need Node.js 24 and pnpm.

```bash
pnpm install
cp .env.example .env.local   # then fill in the Neon and Google variables (see Database and Authentication)
pnpm db:migrate              # create the tables
pnpm db:seed                 # load the sample content
pnpm dev
```

Open http://localhost:3000. The Spanish site is at http://localhost:3000/es.

`.env.example` explains each variable. They are all required, and `src/lib/env.ts` checks them:

- `SITE_URL`: metadata uses it to build absolute URLs, and Better Auth to build the Google callback URL.
- The Neon variables: the build also reads the database, to prerender the pages.
- The Better Auth and Google variables: the build loads the auth route.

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
| `pnpm test`         | Run the unit tests once            |
| `pnpm test:watch`   | Run the unit tests on every change |
| `pnpm db:*`         | Database commands, see Database    |

## Database

Postgres on Neon, through Drizzle ORM. The schema lives in `src/db/schema/`; the migrations drizzle-kit generates from it live in `drizzle/` and are committed with the code.

### Branches

| Neon branch            | Used by                                  | Connection strings                                              |
| ---------------------- | ---------------------------------------- | --------------------------------------------------------------- |
| `development`          | Local development and the `db:*` scripts | `.env.local`                                                    |
| `main`                 | Production                               | Set on Vercel by the Neon integration                           |
| `preview/<git-branch>` | Preview deployments of that Git branch   | Created from `main` by the integration, injected at deploy time |

The `db:*` scripts refuse to run against any endpoint other than `NEON_DEV_ENDPOINT_ID` (`src/db/guard.ts`).

- **To work against another branch**, put its two URLs (Neon console → Connect) in `.env.local` and its endpoint ID in `NEON_DEV_ENDPOINT_ID`.
- **To run one command against a branch on purpose**, such as production, without touching `.env.local`: paste its direct URL when asked. It is not shown and does not reach your shell history.

  ```bash
  printf 'Direct URL: '; read -rs URL; echo
  ALLOW_NON_DEV_DATABASE=true DATABASE_URL_UNPOOLED="$URL" pnpm db:migrate
  ```

- Do not run `vercel env pull` into `.env.local`: it would replace the development URLs.

### Commands

| Command                            | Description                                              |
| ---------------------------------- | -------------------------------------------------------- |
| `pnpm db:generate --name=<change>` | Generate a migration from the schema changes             |
| `pnpm db:migrate`                  | Apply pending migrations                                 |
| `pnpm db:studio`                   | Browse and edit the data at https://local.drizzle.studio |
| `pnpm db:seed`                     | Load the sample taxonomy and posts; safe to run again    |

### Changing the schema

1. Edit `src/db/schema/`.
2. Run `pnpm db:generate --name=<change>` and read the SQL it writes to `drizzle/`.
3. Run `pnpm db:migrate` to apply it to development.
4. Commit the schema and `drizzle/` together.

Two rules:

- **Keep migrations backward compatible.** Production is migrated during the build, while the previous version still serves visitors. Add first; drop or rename in a later deploy, once no code uses the old column.
- **Regenerate after a parallel migration.** drizzle-kit 0.x skips a migration older than the last one applied. If `main` gained a migration while you worked, remove yours with `pnpm exec drizzle-kit drop`, rebase and generate it again.

### Deployments

Vercel runs `pnpm db:migrate && pnpm build` (`vercel.json`), so every deployment migrates its own database before building: preview builds migrate their `preview/<git-branch>` branch, production builds migrate `main`. If a migration fails, the deployment stops and the previous one stays live.

- The guard needs `ALLOW_NON_DEV_DATABASE=true` in the Vercel environment variables for Production and Preview.
- Preview branches copy `main`, data included, and are deleted when their deployments expire. The Neon Free plan allows 10 branches per project: delete stale `preview/*` branches in the Neon console if you get close.
- A new production database starts empty: migrate it and load the sample content once, with `pnpm db:migrate` and `pnpm db:seed` run against `main` as shown above.

### Caching

The build reads the database to prerender the pages. The read functions in `src/lib/posts.ts` and `src/lib/taxonomy.ts` are cached with `"use cache"` and `cacheLife("max")`, so a result is kept for up to 30 days. Each result carries tags (`src/lib/cache-tags.ts`) that `/studio` will invalidate when content changes.

Until then, each deployment builds the pages again from the database. After changing production data by hand, for example with `pnpm db:seed`, redeploy to see the change.

## Authentication

Readers sign in with Google through [Better Auth](https://better-auth.com). There is no email and password sign-in. Users, their Google accounts and their sessions live in Postgres (`src/db/schema/auth.ts`).

| File                                 | Purpose                                                               |
| ------------------------------------ | --------------------------------------------------------------------- |
| `src/lib/auth.ts`                    | Server configuration, server-only                                     |
| `src/app/api/auth/[...all]/route.ts` | Serves the Better Auth endpoints under `/api/auth`                    |
| `src/lib/auth-client.ts`             | Browser client for Client Components: sign-in, sign-out, session      |
| `src/lib/auth/session.ts`            | `getCurrentUser()`, `requireUser()` and `requireRole()`, server-only  |
| `src/lib/auth/roles.ts`              | The three roles and the rules that compare them                       |
| `src/lib/auth/access-control.ts`     | Permissions for the admin plugin's endpoints under `/api/auth/admin/` |

### Roles

Roles come from Better Auth's admin plugin and are stored in `users.role`. Each role can do everything the roles before it can. The full table is in [`docs/concept.md`](docs/concept.md).

| Role     | Can also                                                   |
| -------- | ---------------------------------------------------------- |
| `reader` | Comment, give a ♡ and save articles. Every new user is one |
| `editor` | Write and publish in `/studio`, moderate comments          |
| `admin`  | Send the newsletter, change site settings and users' roles |

- **The first admins come from `ADMIN_EMAILS`.** A listed user is created as admin. An existing user becomes admin the next time they sign in after their email is added to the list.
- **Only Google-verified emails count**, so nobody becomes admin with an address that is not theirs.
- **The list only promotes, never demotes.** To remove an admin, take their email off the list and change their role.
- **Users cannot set their own role.** Better Auth rejects it, and only admins can call the `/api/auth/admin/*` endpoints.
- **The menus only show or hide links.** Access is always checked on the server.

### Private pages

Two checks, and both are needed:

- **`src/proxy.ts` redirects early.** On `/studio` and `/account` (in any language) it only looks for the session cookie. Without one, the visitor goes to `/sign-in?callbackUrl=…` with a real redirect, before anything renders. It reads no database, so an expired or forged cookie gets through: this check protects nothing.
- **The page protects.** Each private page calls `requireRole("editor", "/studio")` or `requireUser("/account")` from `src/lib/auth/session.ts`. These read the session from the database on every request:
  - without a session, they redirect to sign in, with the page as `callbackUrl`;
  - with a role that falls short, they answer 404, as if the page did not exist. A 403 would confirm that something is there.

Call them in every page and every Server Action, not only in a layout: a layout does not run again on every navigation, and it does not stop its pages from rendering.

The check runs after the page's static shell is sent, so the response status is already 200. A reader who opens `/studio` gets the 404 page with `noindex`, not a 404 status. The shell holds nothing from the studio.

`/studio` has its own root layout, outside `[locale]`, so next-intl does not handle it: the proxy sends only the other paths to next-intl. The studio uses the default language for now (`src/i18n/request.ts`).

### Setup

1. In Google Cloud Console, create an OAuth client ID of type "Web application", with these authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://withloveany.vercel.app/api/auth/callback/google`
2. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BETTER_AUTH_SECRET` and `ADMIN_EMAILS` in `.env.local`, and on Vercel for Production and Preview. None of them starts with `NEXT_PUBLIC_`, so none reaches the browser.
3. While the OAuth consent screen is in "Testing" mode, only the test users listed there can sign in.

### Limits

- **No sign-in on preview deployments.** Better Auth takes its base URL from `SITE_URL`, which is the production domain on Preview too, and Google accepts no wildcards in redirect URIs. Google sends the user back to production, which cannot finish a sign-in that started on a preview. Test sign-in locally.
- **Better Auth is pinned to an exact version** (`1.7.31`, no `^` or `~`): patch releases have shipped breaking changes. Upgrade on purpose: read the changelog, update the version in `package.json`, and compare `src/db/schema/auth.ts` with the schema the new version expects.

## Project structure

| Path                  | Contents                                                        |
| --------------------- | --------------------------------------------------------------- |
| `src/app/[locale]/`   | Public pages; the `(site)` group adds the header and footer     |
| `src/app/studio/`     | Private panel for editors and admins, with its own root layout  |
| `src/components/`     | UI components, grouped by area; `ui/` holds the primitives      |
| `src/lib/`            | Server-only data access (`posts.ts`, `taxonomy.ts`) and helpers |
| `src/lib/auth.ts`     | Better Auth configuration, see Authentication                   |
| `src/lib/auth/`       | Roles, permissions and the server helper for the current user   |
| `src/app/api/auth/`   | Better Auth endpoints                                           |
| `src/lib/content/`    | Content types (posts, taxonomy, rich text) and pure helpers     |
| `src/content/sample/` | Sample posts and taxonomy, the source data of `pnpm db:seed`    |
| `src/db/`             | Drizzle schema, database client, write guard and seed script    |
| `drizzle/`            | Migrations generated by drizzle-kit, committed                  |
| `src/config/site.ts`  | Site settings: active season, latest video, social links        |
| `messages/`           | UI translations (`en.json`, `es.json`)                          |
| `docs/`               | Product concept and design references                           |

Unit tests live next to the code they test, as `*.test.ts`.

## Status

Work in progress. Phase 1, the public site, is done. Phase 2 is under way: the site reads from Postgres, readers can sign in with Google, have a role and an account page, and `/studio` is protected.
