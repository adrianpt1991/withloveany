# Withlove by Any

A personal editorial blog for Any, a home decor creator who shares interiors inspired by the seasons. Readers browse seasonal stories, room ideas and her latest videos, in English and Spanish.

Live site: https://withloveany.vercel.app

## What works today

The public site is complete and reads its content from Postgres. Readers can sign in with Google, every user has a role, and each article can exist in English, Spanish or both.

**Pages**

- **Home:** a seasonal hero, the latest three stories, "Explore by room" tiles, the latest YouTube video and a newsletter teaser. Sign-ups are not open yet, so the button is disabled.
- **Journal** (`/journal`): every story, filtered by season (pills) and by room and category (selects). The filters live in the URL, so a filtered view can be shared. A loading skeleton shows while results stream in.
- **Article** (`/journal/[slug]`):
  - a cover image and reading time;
  - rich text with headings, lists, links, images, pull quotes, rules and a drop cap;
  - YouTube videos that load the player only when the reader presses play;
  - a link to the article in the other language, when it has a translation;
  - an author box with Any's signature, and related stories.
- **Rooms** (`/rooms`): every room with its photo and number of stories.
- **Season, room and category pages** (`/seasons/[slug]`, `/rooms/[slug]`, `/categories/[slug]`): the stories for each term. Season pages take on that season's accent color.
- **About** (`/about`): Any's story, portrait and social links.
- **Sign in** (`/sign-in`): "Continue with Google", then back to the page the reader came from. A failed or cancelled sign-in returns here with a message.
- **Account** (`/account`): the reader's photo, name, email and role, a sign-out button, and their saved stories. Saving does not exist yet, so the list is an empty state.
- **Studio** (`/studio`): Any's panel, in Spanish, for editors and admins. A sidebar with the sections (Newsletter, Users and Settings for admins only), which becomes a slide-in panel on small screens, and a header with the section's title, a link to the site and the user menu. The dashboard counts the articles by status and lists the five edited most recently, read fresh from the database on every visit; the other sections are not built yet and say so. Visitors without a session are sent to sign in; signed-in readers get the 404 page.
- **Not found and error pages**, translated and inside the site layout, with a "Try again" button on errors.

**Content and database**

- Articles, seasons, rooms, categories, tags and image alt text live in Postgres on Neon, through Drizzle ORM. What an article shares across languages (cover, season, rooms, date) is stored once; what changes per language (title, slug, excerpt, content, SEO texts) is stored per language.
- Six sample articles, two of them also in Spanish, are loaded with `pnpm db:seed`, which can run again without duplicating anything.
- Pages are prerendered from the database and their reads are cached. Every deployment migrates its own database before building.

See Database.

**Sign-in and roles**

- **Google sign-in** with Better Auth. Users and sessions are stored in Postgres.
- **Three roles:** reader, editor and admin. Every new user is a reader; the first admins come from `ADMIN_EMAILS`.
- **Access is checked on the server.** `/studio` needs an editor or admin, and `/account` any signed-in user.
- **User menu:** signed-in readers see their Google photo (or their initial) in the header, with links to their account and to sign out. Editors and admins also see a link to Studio, and the mobile menu has the same links. The header stays static: the browser asks for the session after the page loads.

See Authentication.

**Two languages**

- **URLs:** English at the root and Spanish under `/es`.
- **Interface:** every UI text is translated, and a test checks that both message files have the same keys.
- **Slugs:** every article and taxonomy term has its own slug in each language, e.g. `/seasons/autumn` and `/es/seasons/otono`, or `/journal/candlelit-corner-for-slow-evenings` and `/es/journal/rincon-a-la-luz-de-las-velas`.
- **Per-language articles:** an article exists only in the languages it is translated into. `/es/journal` lists the two Spanish articles, and a translated article links to its other version under its header.
- **Search engines:** each page declares its canonical URL and `hreflang` links only for the languages it exists in, plus `x-default` for English.
- **Language switcher:** an EN · ES switcher for the header and the mobile menu is built, but hidden until there is more Spanish content.

See Languages.

**Across the site**

- **Seasonal theme:** the active season in `src/config/site.ts` sets the accent color, the home hero and the featured season.
- **SEO basics:**
  - a title and description on every page, with separate SEO texts per language for articles;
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

The footer already links to Privacy and Terms; those pages come in later steps.

## What comes next

- `/studio`, a private panel where Any writes and publishes articles with a Tiptap editor.
- Newsletter sign-ups with Resend, then comments, ♡, saved articles and sharing.

The full product plan is in [`docs/concept.md`](docs/concept.md), in Spanish. The approved design is in [`docs/design/`](docs/design/README.md).

## Stack

- Next.js 16 (App Router, Cache Components), React 19 and TypeScript in strict mode
- Tailwind CSS v4, with the brand tokens in `src/app/globals.css`
- shadcn/ui with Base UI, only in `/studio`: its theme is in `src/app/studio/studio.css` and its components in `src/components/studio/ui/` (`components.json`). Add one with `pnpm shadcn add <name>`.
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

Three rules:

- **Keep migrations backward compatible.** Production is migrated during the build, while the previous version still serves visitors. Add first; drop or rename in a later deploy, once no code uses the old column.
- **Fill new required columns by hand.** drizzle-kit adds a `NOT NULL` column without a default in one statement, which fails on a table with rows, and every database has the sample content. Edit the SQL: add the column as nullable, fill it, then `SET NOT NULL`, as `drizzle/0005_media_library.sql` does.
- **Regenerate after a parallel migration.** drizzle-kit 0.x skips a migration older than the last one applied. If `main` gained a migration while you worked, remove yours with `pnpm exec drizzle-kit drop`, rebase and generate it again.

### Deployments

Vercel runs `pnpm db:migrate && pnpm build` (`vercel.json`), so every deployment migrates its own database before building: preview builds migrate their `preview/<git-branch>` branch, production builds migrate `main`. If a migration fails, the deployment stops and the previous one stays live.

- The guard needs `ALLOW_NON_DEV_DATABASE=true` in the Vercel environment variables for Production and Preview.
- Preview branches copy `main`, data included, and are deleted when their deployments expire. The Neon Free plan allows 10 branches per project: delete stale `preview/*` branches in the Neon console if you get close.
- A new production database starts empty: migrate it and load the sample content once, with `pnpm db:migrate` and `pnpm db:seed` run against `main` as shown above.
- **Pending, once the image node (step 3.13) is deployed:** `main`, and the preview branches copied from it, still hold the images in the sample articles' text the old way, by file. Run `pnpm db:seed` against each once, as shown above, then redeploy. Until then, those articles show without the images in their text.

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

`/studio` has its own root layout, outside `[locale]`, so next-intl does not handle it: the proxy sends only the other paths to next-intl. Its interface uses its own language, `studioLocale` in `src/config/site.ts` (Spanish), which the studio passes to next-intl explicitly. Its 404 page is the site's, in the site's default language (`src/i18n/request.ts`).

The studio's frame (`src/app/studio/(panel)/layout.tsx`) also reads the session, but only to decide what to show: it draws the sidebar and the header for editors and admins, and nothing for anyone else. It hides the sections a role cannot open; each page still checks the role itself.

### Setup

1. In Google Cloud Console, create an OAuth client ID of type "Web application", with these authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://withloveany.vercel.app/api/auth/callback/google`
2. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BETTER_AUTH_SECRET` and `ADMIN_EMAILS` in `.env.local`, and on Vercel for Production and Preview. None of them starts with `NEXT_PUBLIC_`, so none reaches the browser.
3. While the OAuth consent screen is in "Testing" mode, only the test users listed there can sign in.

### Limits

- **No sign-in on preview deployments.** Better Auth takes its base URL from `SITE_URL`, which is the production domain on Preview too, and Google accepts no wildcards in redirect URIs. Google sends the user back to production, which cannot finish a sign-in that started on a preview. Test sign-in locally.
- **Better Auth is pinned to an exact version** (`1.7.31`, no `^` or `~`): patch releases have shipped breaking changes. Upgrade on purpose: read the changelog, update the version in `package.json`, and compare `src/db/schema/auth.ts` with the schema the new version expects.

## Images

Image files live in [Vercel Blob](https://vercel.com/docs/vercel-blob); what the site needs to know about each one lives in the `media` table: its URL and Blob pathname, intrinsic size, weight, type, alt text per language and focal point. Articles and rooms point to a `media` row, and `next/image` serves the files resized and optimized.

| Blob store    | Used by                     | Credentials                                                               |
| ------------- | --------------------------- | ------------------------------------------------------------------------- |
| `development` | Local development           | `BLOB_READ_WRITE_TOKEN` in `.env.local`, copied from Vercel → Storage     |
| `production`  | Production deployments only | Connected to the project for Production, with its `BLOB_READ_WRITE_TOKEN` |

- Both stores are public: anyone with a file's URL can open it, as on any website.
- Every Blob call passes `getBlobReadWriteToken()` (`src/lib/env.ts`) as its `token` option. The SDK prefers that option to any other credential, so the code uses the same one locally and in production.
- `next.config.ts` lets `next/image` load files from the `media/` folder of these two stores only.
- The sample images are static files in `public/images/sample/`, not in Blob: their `media` rows have no pathname.
- **No uploads on preview deployments.** The production store is connected to Production only, so previews have no token. They still show the production images: their database is a copy of `main`.
- **Pending:** `media_translations` is no longer used. Drop it in a later migration, once the version that stopped reading it is live in production.

### Uploading an image

The file goes from the browser straight to Blob, never through the site's server:

1. The upload dialog (`src/components/studio/media/`) shrinks the image to 2400 px at most on its long side and re-encodes it as WebP, or JPEG where the browser cannot write WebP (`src/lib/media/prepare-image.ts`). The new file has no EXIF: no GPS position, camera or date.
2. `upload()` asks `/api/studio/media/upload` for a client token. The route checks the editor role and signs a token for one pathname under `media/`, JPEG, PNG or WebP only, 10 MB at most, valid for five minutes. Blob adds a random suffix to the name.
3. The browser sends the file to Blob with that token, showing the progress.
4. The `saveUploadedImage` Server Action (`src/lib/studio/media-actions.ts`) checks that the URL belongs to this store's `media/` folder, reads the size and type from Blob (`head()`) and the real width and height from the file itself (`image-size`), and saves the `media` row. If the row cannot be saved, it deletes the file, so no file stays in Blob without a row.

The SDK's `onUploadCompleted` callback is not used: Vercel Blob calls it from its own servers once the file is stored, and it cannot reach `localhost`. The Server Action saves the row at once instead, in every environment.

### The image library

`/studio/media` lists the images, newest first, with a search by alt text in either language. Its state lives in the URL:

- `?q=` holds the search.
- `?limit=` holds how many images are shown; "Cargar más" adds 24, up to 480.
- `?image=` holds the image open in the detail panel.

The panel edits the alt texts, copies the URL and deletes the image.

- **Where an image is used** (`findImageUsages` in `src/lib/studio/media.ts`):
  - as the cover of an article, whatever its status;
  - inside an article's text;
  - as a room's photo.

  The text is searched by URL, with JSONB containment (`content @> '{"content":[{"type":"image","attrs":{"src":…}}]}'`): Tiptap's image nodes hold the image's `src`, not its id.

- **Deleting.** An image that is used anywhere cannot be deleted. The panel says where it is used, and the `deleteImage` action checks again. Deleting removes the row first, then the file in Blob. A file that fails to delete stays in the store, unused, but never linked. Deleting a sample image only removes its row: the file stays in `public/`, and the next seed brings the row back.
- **Alt text.** Editing it changes every place the image is shown from its row: article covers, with their cache entries refreshed. Image nodes already inside an article's text keep their own alt.
- **Focal point.** `media.focal_x` and `media.focal_y` hold the spot every crop keeps in view, as percentages from the top left corner (50/50 by default). The detail panel sets it with a click, a drag or the arrow keys, and previews the site's crops:
  - 16:9, the article header on a computer;
  - 4:5, the cards, the home page cover and phones;
  - 1:1, the room tiles.

  `FocalImage` (`src/components/ui/focal-image.tsx`) applies it as `object-position` to every library image shown with `object-fit: cover`, on the site and in the studio. A percentage there lines up the same point of the image and of the frame, so the focal point always stays inside the crop.

  It does not apply to three images:
  - the Open Graph image, which goes whole and each network crops;
  - the images inside an article's text, which are never cropped;
  - the About photo, which is not in the library.

- **The picker** (`src/components/studio/media/image-picker-dialog.tsx`) chooses an image from the library, or uploads one, and returns it to whoever opened it. Today that is an article's cover, in its settings. It reads the library from `GET /api/studio/media?q=&offset=`, a route handler, and not from a Server Action: Next.js runs Server Actions one at a time, as changes, so reading through them would queue each page.
- **Cost.** Every studio thumbnail is an image transformation on Vercel, which counts toward the Hobby plan's monthly limit. The `sizes` of each grid keep it to one or two widths per image.

## Languages

[next-intl](https://next-intl.dev) handles the routing and the UI text (`src/i18n/`). English is the default language and has no prefix; Spanish lives under `/es` (`localePrefix: "as-needed"`). The language comes only from the URL: neither the browser's language nor a cookie can change it (`localeDetection: false`). Fixed route segments stay in English in every language: `/es/journal`, `/es/seasons/otono`.

### What is translated, and where

| Content        | Where                                                                                                                                                                   |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI text        | `messages/en.json` and `messages/es.json`. The message types come from `en.json`, and `src/i18n/messages.test.ts` fails if the two files do not have the same keys      |
| Articles       | One `post_translations` row per article and language: title, slug, excerpt, Tiptap content and SEO texts. Without a row, the article does not exist in that language    |
| Taxonomy       | Name and slug per language in `season_translations`, `room_translations`, `category_translations` and `tag_translations`. Every term must exist in every language       |
| Image alt text | `alt_en` (required) and `alt_es` on each `media` row; Spanish falls back to English. Images inside an article carry their alt text and caption in the article's content |

### Links between languages

`localizedPaths()` in `src/lib/localized-paths.ts` gives a page's path in each language it exists in, with the right prefix and slug:

```ts
localizedPaths({
  pathname: "/journal/[slug]",
  slugs: { en: "candlelit-corner-for-slow-evenings", es: "rincon-a-la-luz-de-las-velas" },
});
// { en: "/journal/candlelit-corner-for-slow-evenings", es: "/es/journal/rincon-a-la-luz-de-las-velas" }
```

Every public page builds its paths with it, and they feed three things:

- **Metadata.** `localizedAlternates()` turns them into the canonical URL and the `hreflang` links. The proxy's automatic `Link` header is off (`alternateLinks: false`), because it would announce translations that do not exist.
- **The "Also available in…" link** under an article's header (`src/components/article/translation-link.tsx`).
- **The language switcher.** The header lives in a shared layout, which does not receive the page's slug. So each page announces its paths with `<CurrentPagePaths>` (`src/components/layout/localized-paths-context.tsx`), and the switcher reads them from React context. Pages stay static. Before the page hydrates, and without JavaScript, the switcher links to the other language's home page.

These links use `next/link` with the full path. next-intl's `Link` with a `locale` prop would add the prefix again, even `/en`, and the proxy would then have to redirect.

### Adding a translation

Until `/studio` has language tabs, translations come from the sample data:

1. In `src/content/sample/posts.ts`, add the language to the article's `translations`, with its own slug. Keep the same blocks in the same order: `src/content/sample/posts.test.ts` checks it, and that no slug repeats within a language.
2. Run `pnpm test`, then `pnpm db:seed`.
3. Restart `pnpm dev`, or build again: cached reads keep the old content until then.

### The language switcher

The EN · ES switcher in the header and the mobile menu is hidden while `spanishPublished` is `false` in `src/config/site.ts`. Turn it on once there are enough Spanish articles. The link from each article to its translation shows either way.

### Limits

- **Unknown slugs return 200 on the first request.** An English slug under `/es`, for example, shows the not-found page with `noindex`. The page streams before it checks the slug, so the first request answers 200; later requests get 404 from the cache.

## Project structure

| Path                     | Contents                                                                                     |
| ------------------------ | -------------------------------------------------------------------------------------------- |
| `src/app/[locale]/`      | Public pages; the `(site)` group adds the header and footer                                  |
| `src/app/studio/`        | Private panel for editors and admins, with its own root layout and styles                    |
| `src/components/`        | UI components, grouped by area; `ui/` holds the primitives                                   |
| `src/components/studio/` | The studio's components; `ui/` holds its shadcn/ui primitives                                |
| `src/lib/`               | Server-only data access (`posts.ts`, `taxonomy.ts`) and helpers                              |
| `src/lib/auth.ts`        | Better Auth configuration, see Authentication                                                |
| `src/lib/auth/`          | Roles, permissions and the server helper for the current user                                |
| `src/app/api/auth/`      | Better Auth endpoints                                                                        |
| `src/i18n/`              | next-intl routing, navigation helpers and request config                                     |
| `src/lib/content/`       | Content types (posts, taxonomy, rich text) and pure helpers                                  |
| `src/content/sample/`    | Sample posts and taxonomy, the source data of `pnpm db:seed`                                 |
| `src/db/`                | Drizzle schema, database client, write guard and seed script                                 |
| `drizzle/`               | Migrations generated by drizzle-kit, committed                                               |
| `src/config/site.ts`     | Site settings: active season, language switcher, studio language, latest video, social links |
| `messages/`              | UI translations (`en.json`, `es.json`)                                                       |
| `docs/`                  | Product concept and design references                                                        |

Unit tests live next to the code they test, as `*.test.ts`.

## Status

Work in progress. Phase 1, the public site, is done. Phase 2 is under way: the site reads from Postgres, readers can sign in with Google, have a role and an account page, `/studio` is protected, and articles can be translated into Spanish.
