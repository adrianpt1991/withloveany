# Withlove by Any

A personal editorial blog for Any, a home decor creator who shares interiors inspired by the seasons. Readers browse seasonal stories, room ideas and her latest videos, in English and Spanish.

Live site: https://withloveany.vercel.app

## What works today

The public site is complete and reads its content from Postgres. Readers can sign in with Google, every user has a role, and each article can exist in English, Spanish or both. Any writes, translates, schedules and publishes articles from `/studio`, where she also manages the rooms, categories and tags, the site's settings and its users. Anyone can subscribe to her monthly newsletter, without an account.

**Pages**

- **Home:** a seasonal hero, the latest three stories, "Explore by room" tiles, a featured YouTube video and the newsletter's sign-up form (see Newsletter).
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
- **Subscription confirmed** (`/newsletter/confirmed`): where readers land after confirming their subscription by email.
- **Privacy policy** (`/privacy`): what data the site handles, what for, who receives it and how to have it deleted (see Privacy).
- **Studio** (`/studio`): Any's panel, in Spanish, for editors and admins. A sidebar with the sections (Newsletter, Users and Settings for admins only), which becomes a slide-in panel on small screens, and a header with the section's title, a link to the site and the user menu. Visitors without a session are sent to sign in; signed-in readers get the 404 page. Every studio page reads the database on each visit, without a cache.
  - **Dashboard:** the articles counted by status, and the five edited most recently.
  - **Articles** (`/studio/posts`): every article, with tabs by status, a search by title and pages of 20. The filters live in the URL.
  - **An article's page** (`/studio/posts/[id]`): a tab per language with its Tiptap editor, its slug and SEO texts with a search preview, and the article's settings (cover, season, rooms, category, tags). A preview opens the article as the site would show it, at `/preview/[id]`, whatever its status. The buttons publish, schedule or unpublish it (see Publishing).
  - **Images** (`/studio/media`): the image library (see Images).
  - **Taxonomy** (`/studio/taxonomy`): rooms, categories and tags, with their names, slugs, photos and order (see Managing the site).
  - **Users** (`/studio/users`), for admins: every user, with their role and sessions (see Managing users).
  - **Settings** (`/studio/settings`), for admins: the active season, the colors of each season, the language switcher, the featured video and the social links (see Managing the site).
  - **Newsletter** (`/studio/newsletter`), for admins: how to write and send the monthly letter, with links to Buttondown (see Newsletter).
  - Comments is a placeholder that says "Próximamente".
- **Not found and error pages**, translated and inside the site layout, with a "Try again" button on errors.

**Content and database**

- Articles, seasons, rooms, categories, tags, image alt text and the site settings live in Postgres on Neon, through Drizzle ORM. What an article shares across languages (cover, season, rooms, date) is stored once; what changes per language (title, slug, excerpt, content, SEO texts) is stored per language.
- Six sample articles, two of them also in Spanish, are loaded with `pnpm db:seed`, which can run again without duplicating anything. Running it again puts the sample articles and terms back as the sample data has them, so studio edits to them are lost; what the studio created is left alone.
- Pages are prerendered from the database and their reads are cached. Publishing, unpublishing or updating an article refreshes the pages that show it at once (see Caching). Every deployment migrates its own database before building.

See Database.

**Sign-in and roles**

- **Google sign-in** with Better Auth. Users and sessions are stored in Postgres.
- **Three roles:** reader, editor and admin. Every new user is a reader; the first admins come from `ADMIN_EMAILS`, and admins change roles in `/studio/users`.
- **Access is checked on the server.** `/studio` needs an editor or admin, and `/account` any signed-in user.
- **User menu:** signed-in readers see their Google photo (or their initial) in the header, with links to their account and to sign out. Editors and admins also see a link to Studio, and the mobile menu has the same links. The header stays static: the browser asks for the session after the page loads.

See Authentication.

**Two languages**

- **URLs:** English at the root and Spanish under `/es`.
- **Interface:** every UI text is translated, and a test checks that both message files have the same keys.
- **Slugs:** every article and taxonomy term has its own slug in each language, e.g. `/seasons/autumn` and `/es/seasons/otono`, or `/journal/candlelit-corner-for-slow-evenings` and `/es/journal/rincon-a-la-luz-de-las-velas`.
- **Per-language articles:** an article shows only in the languages where its translation is ready (see Publishing). `/es/journal` lists the two Spanish articles, and a translated article links to its other version under its header.
- **Search engines:** each page declares its canonical URL and `hreflang` links only for the languages it exists in, plus `x-default` for English.
- **Language switcher:** an EN · ES switcher for the header and the mobile menu, hidden until an admin turns it on in `/studio/settings`, once there is more Spanish content.

See Languages.

**Across the site**

- **Seasonal theme:** the active season, chosen in `/studio/settings`, sets the accent color, the home hero and the featured season. An admin can change each season's colors there too.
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

The footer also links to Terms, a page that does not exist yet: the link leads to the not-found page.

## What comes next

- Comments, with their section in the studio, then ♡, saved articles and sharing.
- The Terms page.
- The newsletter with Resend instead of Buttondown, once the site has its own domain (see Newsletter).

The full product plan is in [`docs/concept.md`](docs/concept.md), in Spanish. The approved design is in [`docs/design/`](docs/design/README.md).

## Stack

- Next.js 16 (App Router, Cache Components), React 19 and TypeScript in strict mode
- Tailwind CSS v4, with the brand tokens in `src/app/globals.css`
- shadcn/ui with Base UI, only in `/studio`: its theme is in `src/app/studio/studio.css` and its components in `src/components/studio/ui/` (`components.json`). Add one with `pnpm shadcn add <name>`.
- next-intl for translations and localized routes
- Postgres on Neon, with Drizzle ORM
- Better Auth for sign-in with Google, pinned to an exact version (see Authentication)
- Tiptap 3 for the article editor; each translation's text is stored as Tiptap JSON
- Zod 4, which validates on the server everything the studio and the newsletter form send
- Vercel Blob for the image files (see Images)
- Buttondown for the newsletter, and Cloudflare Turnstile to keep bots out of its form (see Newsletter)
- ESLint and Prettier
- Vitest for unit tests
- Hosted on Vercel, with a daily Vercel Cron job that publishes scheduled articles and deletes old sessions (see Publishing)

## Getting started

You need Node.js 24 and pnpm.

```bash
pnpm install
cp .env.example .env.local   # then fill in the variables (see below)
pnpm db:migrate              # create the tables
pnpm db:seed                 # load the sample content
pnpm dev
```

Open http://localhost:3000. The Spanish site is at http://localhost:3000/es.

`.env.example` explains each variable, and `src/lib/env.ts` checks each one when it is read. The build needs these:

- `SITE_URL`: metadata uses it to build absolute URLs, and Better Auth to build the Google callback URL.
- The Neon variables (see Database): the build also reads the database, to prerender the pages.
- The Better Auth and Google variables, and `ADMIN_EMAILS` (see Authentication): the build loads the auth route.

These two are only read when they are used, so a build without them succeeds:

- `BLOB_READ_WRITE_TOKEN` (see Images): uploading and deleting images in the library.
- `CRON_SECRET` (see Publishing): the route of the daily cron job.

The newsletter's three variables can stay empty locally and on previews, where sign-ups are simulated. A production build fails without them (see Newsletter):

- `BUTTONDOWN_API_KEY`
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
- `TURNSTILE_SECRET_KEY`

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

| Command                            | Description                                                      |
| ---------------------------------- | ---------------------------------------------------------------- |
| `pnpm db:generate --name=<change>` | Generate a migration from the schema changes                     |
| `pnpm db:migrate`                  | Apply pending migrations                                         |
| `pnpm db:studio`                   | Browse and edit the data at https://local.drizzle.studio         |
| `pnpm db:seed`                     | Load the sample taxonomy and posts; running it again resets them |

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
- A new production database starts empty: migrate it and load the sample content once, with `pnpm db:migrate` and `pnpm db:seed` run against `main` as shown above. The site settings need no seed: until an admin saves them, the site uses the defaults in the code (see Managing the site).

### Caching

The build reads the database to prerender the pages. The read functions in `src/lib/posts.ts`, `src/lib/taxonomy.ts`, `src/lib/site-settings.ts` and `src/lib/season-themes.ts` are cached with `"use cache"` and `cacheLife("max")`, so a result is kept for up to 30 days. Each result carries tags (`src/lib/cache-tags.ts`):

| Tag             | Entries                                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------- |
| `posts`         | Everything that depends on which articles are published: listings, room counts, static params, slugs not found |
| `post:<id>`     | One article: its page and its slugs, which feed its `hreflang` links                                           |
| `taxonomy`      | The names, slugs, photos and order of seasons, rooms, categories and tags, and the articles that show them     |
| `site-settings` | The site settings: every page, through its root layout's season                                                |
| `season-themes` | The seasons' colors: every page, through the `<style>` in its root layout                                      |

**One function refreshes an article: `revalidatePost(postId)`** (`src/lib/studio/revalidate.ts`). It expires `posts` and `post:<id>` at once, so the next visit, Any's own included, waits for fresh data instead of seeing the old page. Everything that changes what the site shows of an article calls it:

- publishing, unpublishing, and the cron job that publishes scheduled articles;
- saving the text, the settings or the cover of a published article, or deleting one of its translations;
- editing the alt text or the focal point of an image that a published article shows.

Drafts and scheduled articles are not on the site, so changing them refreshes nothing.

It expires the tags in one of two ways, depending on who calls it:

- **From a Server Action:** `updateTag()`. It also renders the current studio page again, in the action's response, and clears the browser's cache of pages, so the list and the dashboard show the change.
- **From a Route Handler**, such as the cron job: `revalidateTag(tag, { expire: 0 })`. `updateTag()` only works in Server Actions, and `{ expire: 0 }` expires the entries at once too. The default profile, `"max"`, would serve the old page once more: the home page without the new article, and "page not found" at its address.

Three more functions in the same file refresh the rest. They are only called from Server Actions, with `updateTag()`:

- **`revalidateTaxonomy()`** expires `taxonomy` after any change in `/studio/taxonomy`, or a tag created from an article's settings. A single tag for every page that shows a term: the taxonomy changes seldom, and finer tags would cost more to keep right. Changing the focal point of a room's photo expires it too.
- **`revalidateSiteSettings()`** expires `site-settings` when the settings are saved. Every page carries that tag, so every page renders again on its next visit.
- **`revalidateSeasonThemes()`** expires `season-themes` when a season's colors are saved or restored. Every page carries that tag too.

Roles and sessions are not on the site, so changing them refreshes nothing. After changing production data by hand, for example with `pnpm db:seed`, redeploy to see the change.

## Authentication

Readers sign in with Google through [Better Auth](https://better-auth.com). There is no email and password sign-in. Users, their Google accounts and their sessions live in Postgres (`src/db/schema/auth.ts`).

| File                                 | Purpose                                                                         |
| ------------------------------------ | ------------------------------------------------------------------------------- |
| `src/lib/auth.ts`                    | Server configuration, server-only                                               |
| `src/app/api/auth/[...all]/route.ts` | Serves the Better Auth endpoints under `/api/auth`                              |
| `src/lib/auth-client.ts`             | Browser client for Client Components: sign-in, sign-out, session                |
| `src/lib/auth/session.ts`            | `getCurrentUser()`, `requireUser()` and `requireRole()`, server-only            |
| `src/lib/auth/roles.ts`              | The three roles and the rules that compare them                                 |
| `src/lib/auth/access-control.ts`     | The admin plugin's permissions; its HTTP endpoints are off (see Managing users) |
| `src/lib/auth/session-cleanup.ts`    | Deletes old sessions; the daily cron job calls it                               |

### Roles

Roles come from Better Auth's admin plugin and are stored in `users.role`. Each role can do everything the roles before it can. The full table is in [`docs/concept.md`](docs/concept.md).

| Role     | Can also                                                               |
| -------- | ---------------------------------------------------------------------- |
| `reader` | Comment, give a ♡ and save articles. Every new user is one             |
| `editor` | Write and publish in `/studio`, manage the taxonomy, moderate comments |
| `admin`  | Send the newsletter, change site settings and users' roles             |

- **The first admins come from `ADMIN_EMAILS`.** A listed user is created as admin. An existing user becomes admin the next time they sign in after their email is added to the list.
- **Only Google-verified emails count**, so nobody becomes admin with an address that is not theirs.
- **The list only promotes, never demotes.** To demote a listed admin, take their email off the list and redeploy (the server reads it when it starts; locally, restart `pnpm dev`). Then change their role in `/studio/users`.
- **Only admins change roles,** in `/studio/users`, and never their own (see Managing users).
- **The menus only show or hide links.** Access is always checked on the server.

### Sessions

A session lasts 7 days, Better Auth's default, and is renewed while the reader keeps visiting. Its row in `sessions` holds the browser's IP address and user agent, so it is not kept forever:

- signing out deletes it, and so does an admin who closes the user's sessions;
- the daily cron job deletes the ones that expired more than 30 days ago. They are not deleted as soon as they expire because "last seen" in `/studio/users` comes from them.

The privacy policy states both periods: change them there too.

### Managing users

`/studio/users`, for admins only, lists every user with their photo, name, email, role, the day they joined and when they were last seen. It has a search by name or email, tabs by role and pages of 20; on phones the table becomes cards. "Last seen" is the most recent `updated_at` of the user's sessions, which Better Auth refreshes at most once a day. It shows "—" once they have no session left, as after about five weeks without a visit (see Sessions).

Each row can change the user's role and close all their sessions, which deletes their rows in `sessions`. Both ask for a confirmation first. The Server Actions are in `src/lib/studio/user-actions.ts`. Whatever the page shows, they refuse on the server:

- **changing your own role**, or closing your own sessions ("Salir" does that);
- **changing a user in `ADMIN_EMAILS`**: the list would make them admin again at their next sign-in. The page shows them as "Admin por configuración", without a select;
- **leaving the site without an admin**;
- **any change from a user who is no longer an admin.**

The rules are in `src/lib/studio/user-rules.ts`, with tests. The action checks them inside a transaction that first locks every admin's row (`SELECT … FOR UPDATE`): if two admins demote each other at the same time, the second waits, then finds that its change would leave no admin.

**A change applies on the user's next request,** without signing in again:

- **Better Auth's cookie cache is off,** its default, so every request reads the session and the role from the database. With it on, a signed cookie would keep the old role for up to five minutes, and closing the sessions would not cut that short.
- **`getCurrentUser()` asks for the session with `disableCookieCache: true`,** so the role checks keep reading the database even if the cache is turned on one day.

**Better Auth's admin endpoints are off.** The admin plugin serves `/api/auth/admin/set-role`, `impersonate-user` and others, which an admin could call with `fetch()` to skip these rules. `disabledPaths` in `src/lib/auth.ts` turns all of them off, so they answer 404, while the server can still call `auth.api`. The plugin stays: it adds the `role` field and gives every new user the reader role.

### Deleting an account

There is no button for it yet. Readers ask by email, as the privacy policy tells them, and the policy promises an answer within a month.

1. Check that the request comes from the address of the account.
2. In the Neon console, open the SQL editor on the `main` branch and run this, with the address in lowercase:

   ```sql
   DELETE FROM users WHERE email = 'reader@example.com';
   ```

3. Do the same in every live `preview/*` branch, or delete the branch: each one is a copy of `main`, with its users.
4. If they also want to leave the newsletter, delete them in Buttondown (see Newsletter): the site does not know who subscribes.

Their sessions and their link to Google are deleted with the row. The articles they wrote and the images they uploaded stay, without an author.

### Private pages

Two checks, and both are needed:

- **`src/proxy.ts` redirects early.** On `/studio`, `/account` and `/preview` (the last two in any language) it only looks for the session cookie. Without one, the visitor goes to `/sign-in?callbackUrl=…` with a real redirect, before anything renders. It reads no database, so an expired or forged cookie gets through: this check protects nothing.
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

  The text is searched by the image's id, with JSONB containment (`content @> '{"content":[{"type":"image","attrs":{"mediaId":…}}]}'`): the image nodes of an article hold that id, not a URL.

- **Deleting.** An image that is used anywhere cannot be deleted. The panel says where it is used, and the `deleteImage` action checks again. Deleting removes the row first, then the file in Blob. A file that fails to delete stays in the store, unused, but never linked. Deleting a sample image only removes its row: the file stays in `public/`, and the next seed brings the row back.
- **Alt text.** Editing it changes it everywhere, on covers and inside articles, because both read it from the image's row. The published articles that show the image are refreshed. The caption of an image inside an article belongs to the article, one per translation.
- **Focal point.** `media.focal_x` and `media.focal_y` hold the spot every crop keeps in view, as percentages from the top left corner (50/50 by default). The detail panel sets it with a click, a drag or the arrow keys, and previews the site's crops:
  - 16:9, the article header on a computer;
  - 4:5, the cards, the home page cover and phones;
  - 1:1, the room tiles.

  `FocalImage` (`src/components/ui/focal-image.tsx`) applies it as `object-position` to every library image shown with `object-fit: cover`, on the site and in the studio. A percentage there lines up the same point of the image and of the frame, so the focal point always stays inside the crop.

  It does not apply to three images:
  - the Open Graph image, which goes whole and each network crops;
  - the images inside an article's text, which are never cropped;
  - the About photo, which is not in the library.

- **The picker** (`src/components/studio/media/image-picker-dialog.tsx`) chooses an image from the library, or uploads one, and returns it to whoever opened it: an article's cover, in its settings, an image inside its text, in the editor, or a room's photo, in the taxonomy. It reads the library from `GET /api/studio/media?q=&offset=`, a route handler, and not from a Server Action: Next.js runs Server Actions one at a time, as changes, so reading through them would queue each page.
- **Cost.** Every studio thumbnail is an image transformation on Vercel, which counts toward the Hobby plan's monthly limit. The `sizes` of each grid keep it to one or two widths per image.

## Publishing

An article is a draft, scheduled or published. Only published articles are on the site.

| Status      | On the site                 | Buttons on its page                                        |
| ----------- | --------------------------- | ---------------------------------------------------------- |
| `draft`     | No                          | "Eliminar", "Publicar…" (now, or on a day)                 |
| `scheduled` | No, until its day           | "Cancelar programación", "Cambiar fecha", "Publicar ahora" |
| `published` | Yes, in its ready languages | "Despublicar"                                              |

- **Drafts save themselves**, two seconds after the last change. Scheduled and published articles save on purpose, with "Guardar cambios" or "Actualizar", and must stay ready.
- **Unpublishing** turns the article back into a draft: its address shows "page not found" and it leaves the listings. Cancelling a schedule also makes it a draft.
- **Every action checks the status on the server.** It only changes an article that still has the status its page showed: a page left open in another tab cannot undo someone else's change.

The server logic is in `src/lib/studio/publishing.ts`, and the Server Actions in `src/lib/studio/publish-actions.ts`.

### When a translation is ready

A translation is ready when it has a title, a slug of its own, an excerpt and some text (`src/lib/content/translation-readiness.ts`). The rule is written once: the language tabs use it while Any types, and every save stores its result in `post_translations.ready`. The site only shows the ready translations of published articles.

Publishing or scheduling an article opens a checklist (`src/lib/studio/publish-checklist.ts`):

- the English version is ready;
- it has a cover, with its English alt text;
- a category and at least one room are chosen;
- its season, only to review: "all year" is valid too.

Something missing blocks the button. Another language that is not ready only gets a warning: the article goes out without it, and that translation appears once it is ready.

The server checks the list again inside the same transaction that publishes, with the article's row locked (`SELECT … FOR UPDATE`): the dialog may be out of date, and a request can skip it.

**A slug locks** once its translation has been on the site (`post_translations.first_published_at`): links to it must keep working. Unpublishing keeps it locked.

### Scheduled publishing

Any chooses a day, not a time, from tomorrow on. `posts.scheduled_at` stores the moment that day begins in `siteConfig.timeZone` (`Europe/Madrid`), in UTC. Dates are stored in UTC and shown in that time zone, on the site and in the studio.

A Vercel Cron job (`vercel.json`) calls `GET /api/cron/publish-scheduled` once a day, at `0 5 * * *`. Vercel's schedules are always in UTC: 05:00 UTC is 06:00 in Madrid in winter (UTC+1) and 07:00 in summer (UTC+2). A scheduled day begins at midnight in Madrid, before the job runs, so the article goes out that morning.

The job:

- publishes every scheduled article whose day has begun, including any from a day the job missed;
- checks each article's list again, and leaves an article that is missing something scheduled, with a warning in the logs;
- refreshes the site with `revalidatePost` (see Caching);
- then deletes the sessions that expired more than 30 days ago (see Sessions). If that fails, the articles are already published, and the next run tries again;
- answers with counts, which Vercel keeps in the logs: `{"published":1,"notReady":0,"failed":0,"deletedSessions":3}`. `deletedSessions` is `null` if the clean-up failed.

Running it twice does no harm: the second run finds nothing due. Which articles are due is decided by `duePosts()` in `src/lib/studio/schedule.ts`, which has tests for the day changes in the time zone, summer time included.

**Limits:**

- On the Hobby plan, a cron job runs at most once a day.
- On the Hobby plan, it runs at some minute within the hour it is set to: between 06:00 and 06:59 in Madrid in winter, or between 07:00 and 07:59 in summer.
- Cron jobs only run on the production deployment, never on previews or locally.
- A failed run is not retried, and the same run can occasionally arrive twice.

#### `CRON_SECRET`

Vercel Cron sends `Authorization: Bearer <CRON_SECRET>` with every call. The route compares it in constant time and answers 401 to any request without it. Without the secret, anyone who found the URL could make the job run.

- Generate one with `openssl rand -hex 32`. It needs at least 32 characters.
- On Vercel, set it for Production only, where cron jobs run.
- Locally, put one in `.env.local` to try the route.

#### Trying it locally

Vercel does not run cron jobs locally: call the route yourself.

```bash
pnpm dev
curl -i http://localhost:3000/api/cron/publish-scheduled
# 401 {"error":"Unauthorized"}
curl -i -H "Authorization: Bearer <your CRON_SECRET>" http://localhost:3000/api/cron/publish-scheduled
# 200 {"published":0,"notReady":0,"failed":0,"deletedSessions":0}
```

To have something to publish, schedule a complete draft in the studio, then set its `scheduled_at` to a past date with `pnpm db:studio` and call the route again.

## Newsletter

One letter a month, in English. The site only takes the sign-ups: [Buttondown](https://buttondown.com) keeps the subscribers, sends the confirmation email and the letters, and handles the unsubscribe links. Our database never holds a subscriber's address.

| File                                      | Purpose                                                             |
| ----------------------------------------- | ------------------------------------------------------------------- |
| `src/components/home/newsletter-form.tsx` | The form, on the home page                                          |
| `src/lib/newsletter/signup-action.ts`     | The Server Action that checks a sign-up, from the cheapest check on |
| `src/lib/turnstile.ts`                    | Asks Cloudflare whether the form's token is genuine                 |
| `src/lib/newsletter/subscribe.ts`         | Adds the subscriber. The only file that talks to Buttondown's API   |
| `src/components/studio/newsletter/`       | The guide in `/studio/newsletter`: how to write and send the letter |

### How a sign-up works

1. When the form is about to be used, it loads Turnstile, which gives the browser a token. Most visitors never get that far and download nothing from Cloudflare.
2. The Server Action checks the email address, a hidden field that only bots fill in, and the token.
3. `subscribe()` sends Buttondown the address, the language of the page and the visitor's IP address, which its spam filter needs.
4. Buttondown emails a confirmation link. Nobody is subscribed until they follow it (double opt-in): the code never sends `type: "regular"`, which would skip that step.
5. The link ends at `/newsletter/confirmed`. That page receives no data, and opening it by hand confirms nothing.

Two rules to keep:

- **The form never says that an address is already subscribed.** It would let anyone find out who reads the newsletter. The answer is the same as for a new one.
- **No address or key in the logs.** They only name the step, the status and the error code. `next dev` prints the arguments of every Server Action, so `logging.serverFunctions` is off in `next.config.ts`.

### Variables

| Variable                         | Locally and on previews                           | Production                              |
| -------------------------------- | ------------------------------------------------- | --------------------------------------- |
| `BUTTONDOWN_API_KEY`             | Empty: sign-ups are simulated                     | Required                                |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Empty: Cloudflare's test key, which always passes | Required, and the test keys are refused |
| `TURNSTILE_SECRET_KEY`           | Empty: Cloudflare's test key, which always passes | Required, and the test keys are refused |

On Vercel, set `BUTTONDOWN_API_KEY` for Production only. Whether a deployment is production comes from `VERCEL_ENV`, not `NODE_ENV`. A production build without one of the three fails while it prerenders the home page.

**Simulated sign-ups.** Without `BUTTONDOWN_API_KEY`, the form works as usual, but nothing reaches Buttondown and no email is sent. The server logs `Newsletter sign-up simulated`, without the address.

- To see the form when the robot check fails, set `TURNSTILE_SECRET_KEY` to `2x0000000000000000000000000000000AA`.
- With a key in `.env.local`, every sign-up is real. Use an address of your own, and empty the variable afterwards.
- The unit tests replace `fetch`, so they never reach Buttondown or Cloudflare.

### Setup in Buttondown

- **Settings → Subscribing → Redirects:** "After confirming" is `https://withloveany.vercel.app/newsletter/confirmed`. Leave "After subscribing" empty: it adds the address to the URL.
- **Open and click tracking:** off, because the privacy policy says that nobody measures them.

### Limits

- **The free plan covers 100 active subscribers.** Past that, Buttondown can stop taking sign-ups, and the form says that they are paused.
- **Metadata is a paid feature.** The language of the page travels as metadata. If Buttondown refuses it, `subscribe()` signs the reader up without it.
- **Deleting a subscriber may not erase the address.** Buttondown's own clean-up keeps deleted addresses hidden, so that an import does not bring them back. When someone asks to have theirs erased, delete them in Buttondown and ask its support to erase the address for good.

### Moving to Resend

The plan is to send the newsletter with [Resend](https://resend.com) and templates in React Email. It needs a domain of our own: until one is verified, Resend only sends to the address of the account's owner.

The form, its Server Action and Turnstile stay as they are, because they only know `subscribe()` and its results. What changes:

1. **Verify the domain** in Resend, with the DNS records it gives, and update `SITE_URL` and the Google redirect URIs if the site moves to it.
2. **Rewrite `src/lib/newsletter/subscribe.ts`** with the same function and the same results. It sends our own confirmation email, with a signed link that expires.
3. **Add the route that link opens.** Buttondown does this part today. The route checks the signature, adds the reader to Resend's contacts and redirects to `/newsletter/confirmed`. Subscribers still live outside our database.
4. **Replace the variable** in `src/lib/env.ts`, `.env.example` and Vercel: `RESEND_API_KEY` instead of `BUTTONDOWN_API_KEY`, with the same simulated mode.
5. **Move the subscribers.** Export them from Buttondown as CSV and import only the confirmed ones. Those who unsubscribed must not come back.
6. **Send the letters** as Resend broadcasts, with `{{{RESEND_UNSUBSCRIBE_URL}}}` in the template: Resend turns it into each reader's own unsubscribe link.
7. **Update what names Buttondown:** the guide in `/studio/newsletter`, the privacy policy with its date, and this section.

## Privacy

`/privacy` describes what the code does, in English and Spanish. The texts are in `Privacy`, in `messages/`; the date, the name of the person responsible and the contact address are at the top of `src/app/[locale]/(site)/privacy/page.tsx`.

Update the texts and the date in the same change that:

- stores or asks for new data, such as comments, ♡ or saved articles;
- sets a cookie. Today a reader who is not signed in gets none, so there is no cookie banner;
- adds a service that receives data, or loads something from another site.

## Managing the site

Besides articles and images, the studio manages what used to change only with the code. Each page and each Server Action checks the role itself.

| Section            | Who                | What it changes                                                                                        |
| ------------------ | ------------------ | ------------------------------------------------------------------------------------------------------ |
| `/studio/taxonomy` | Editors and admins | Rooms, categories and tags: names, slugs, room photos and order                                        |
| `/studio/settings` | Admins             | The active season and each season's colors, the language switcher, the featured video and social links |
| `/studio/users`    | Admins             | Users' roles and sessions (see Managing users)                                                         |

What stays in the code:

- **`siteConfig`** in `src/config/site.ts`: the site's name, the studio's language and the time zone.
- **The four seasons** (`SEASONS` in the same file) and their original colors (`defaultSeasonThemes`), see Season colors. Their names and slugs come from `pnpm db:seed`.
- **The default site settings** (`defaultSiteSettings`), see below.
- **The first admins,** in `ADMIN_EMAILS` (see Roles).

### Site settings

The settings are one row of the `site_settings` table. Its `id` is always 1: a check constraint refuses a second row.

- **While the table is empty, the site uses `defaultSiteSettings`** (`src/config/site.ts`). A new database, production included, needs no seed: the site shows the defaults until an admin saves the form for the first time. From then on the row wins, and changing the defaults changes nothing.
- **What they hold:**
  - the active season and its year: the accent color, the home hero and the Seasons link;
  - the language switcher (`spanishPublished`), off by default (see Languages);
  - the home page's featured video, pasted as a YouTube URL and stored as its id;
  - the YouTube, Instagram and Pinterest links of the footer, the About page and the video block. An empty link is hidden, and each one must be an `https` address on its network's own site.
- **Every page reads them** with `getSiteSettings()` (`src/lib/site-settings.ts`), cached with the `site-settings` tag: the root layout needs the season for the accent color. Saving expires the tag (see Caching). The studio's form reads the row without the cache.

### Season colors

Each season has two colors: the accent (labels, highlighted words, links under the mouse, focus rings) and a softer one, which no public page uses yet. An admin changes them in `/studio/settings`, one season at a time, with a live preview.

- **Where they live:** one row per season in `season_themes`. A season without a row uses `defaultSeasonThemes` (`src/config/site.ts`), so a new database needs no seed. "Restaurar colores originales" deletes the row.
- **How the site gets them:** `SeasonStyles` (`src/components/layout/season-styles.tsx`) writes the four seasons as CSS in the `<head>` of both root layouts, from `getSeasonThemes()`. Any element with `data-season="winter"`, and everything inside it, takes winter's colors. No client JavaScript, and no flash.
- **Only `#rrggbb`.** The colors go inside a `<style>`, where any other text could add CSS rules of its own. `hexColorSchema` checks them when they are saved and again when they are read: a bad value in the database falls back to the default color.
- **Contrast.** The accent is used for small text, so it needs 4.5:1 on ivory and on linen (`src/lib/content/contrast.ts`). The form says so while the color is chosen, and the Server Action refuses it too. The soft color is never used with text, so it has no such rule: add one if that changes.

### Taxonomy

`/studio/taxonomy` has a tab for rooms, one for categories and one for tags. Seasons are fixed in the code and are not edited there.

- **A term** has a key, which names it in the code and never changes, and a name and a slug per language. Rooms and categories need both languages, because they have pages and filters in each. A tag's Spanish is optional: an article in Spanish leaves out a tag without it. A room also has a photo from the image library.
- **Order.** Rooms and categories keep the order chosen with "Subir" and "Bajar" (`sort_order`), which the site's menus, filters and the home page's rooms follow. Tags are listed alphabetically.
- **Slugs lock** while a published article uses the term: links to its pages must keep working.
- **Deleting.** Only a term that no article uses, whatever the article's status. The database refuses it too.
- **Every change** calls `revalidateTaxonomy()` (see Caching).

`pnpm db:seed` puts back the names, slugs and room photos of the sample terms, but keeps their order and focal points. Terms created in the studio are left alone.

## Languages

[next-intl](https://next-intl.dev) handles the routing and the UI text (`src/i18n/`). English is the default language and has no prefix; Spanish lives under `/es` (`localePrefix: "as-needed"`). The language comes only from the URL: the browser's language cannot change it (`localeDetection: false`), and next-intl's language cookie is off (`localeCookie: false`), since nothing would read it. Fixed route segments stay in English in every language: `/es/journal`, `/es/seasons/otono`.

### What is translated, and where

| Content        | Where                                                                                                                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI text        | `messages/en.json` and `messages/es.json`. The message types come from `en.json`, and `src/i18n/messages.test.ts` fails if the two files do not have the same keys                                                  |
| Articles       | One `post_translations` row per article and language: title, slug, excerpt, Tiptap content and SEO texts. Without a row, the article does not exist in that language                                                |
| Taxonomy       | Name and slug per language in `season_translations`, `room_translations`, `category_translations` and `tag_translations`. Every season, room and category must exist in every language; a tag's Spanish is optional |
| Image alt text | `alt_en` (required) and `alt_es` on each `media` row; Spanish falls back to English. The caption of an image inside an article is part of the article's content                                                     |

Client Components get their texts through `NextIntlClientProvider`, which sends to the browser everything it holds. The public layout leaves out `Studio` and `Privacy`, the two largest groups, because only the server uses them there. A public Client Component that needed one of them would have to bring it back in `src/app/[locale]/layout.tsx`.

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

In the studio, an article's page has a tab per language, with the state of its translation: ready, incomplete (and what it lacks), or none yet.

- **On a language without a translation**, "Añadir versión en español" starts it empty, or as a copy of the English text to translate over.
- **Each translation has its own** title, slug, excerpt, text and SEO texts, and saves on its own.
- **"Eliminar versión"** deletes a translation, but never the English one: it is created with the article and lasts as long as it.
- **A translation appears on the site** once it is ready and its article is published (see Publishing).

The sample articles' translations come from `src/content/sample/posts.ts`, and `pnpm db:seed` loads them. `src/content/sample/posts.test.ts` checks that each translation keeps the same blocks in the same order, and that no slug repeats within a language. After seeding, restart `pnpm dev`: cached reads keep the old content until then.

### The language switcher

The EN · ES switcher in the header and the mobile menu is hidden until an admin turns on "Mostrar el selector de idioma" in `/studio/settings` (`spanishPublished`, off by default). Turn it on once there are enough Spanish articles. The `/es` pages, their `hreflang` links and the link from each article to its translation exist either way.

### Limits

- **Unknown slugs return 200 on the first request.** An English slug under `/es`, for example, shows the not-found page with `noindex`. The page streams before it checks the slug, so the first request answers 200; later requests get 404 from the cache.

## Project structure

| Path                     | Contents                                                                                                                                  |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/[locale]/`      | Public pages; the `(site)` group adds the header and footer                                                                               |
| `src/app/studio/`        | Private panel for editors and admins, with its own root layout and styles                                                                 |
| `src/components/`        | UI components, grouped by area; `ui/` holds the primitives                                                                                |
| `src/components/studio/` | The studio's components; `ui/` holds its shadcn/ui primitives                                                                             |
| `src/lib/`               | Server-only data access (`posts.ts`, `taxonomy.ts`, `site-settings.ts`, `season-themes.ts`) and helpers                                   |
| `src/lib/auth.ts`        | Better Auth configuration, see Authentication                                                                                             |
| `src/lib/auth/`          | Roles, permissions and the server helper for the current user                                                                             |
| `src/lib/studio/`        | The studio's queries, Server Actions and helpers: articles, publishing, scheduling, images, taxonomy, site settings, users, cache refresh |
| `src/lib/newsletter/`    | Newsletter sign-ups: the Server Action and the Buttondown client (see Newsletter)                                                         |
| `src/lib/validation/`    | Zod schemas for everything the studio and the newsletter form send                                                                        |
| `src/lib/media/`         | Image helpers: preparing an upload, upload rules, focal point                                                                             |
| `src/app/api/auth/`      | Better Auth endpoints                                                                                                                     |
| `src/app/api/studio/`    | The image library's page reads and upload tokens, for the studio                                                                          |
| `src/app/api/cron/`      | The daily cron job: scheduled articles and old sessions (see Publishing)                                                                  |
| `src/i18n/`              | next-intl routing, navigation helpers and request config                                                                                  |
| `src/lib/content/`       | Content types (posts, taxonomy, rich text) and pure helpers                                                                               |
| `src/content/sample/`    | Sample posts and taxonomy, the source data of `pnpm db:seed`                                                                              |
| `src/db/`                | Drizzle schema, database client, write guard and seed script                                                                              |
| `drizzle/`               | Migrations generated by drizzle-kit, committed                                                                                            |
| `src/config/site.ts`     | What only changes with the code (name, studio language, time zone), the seasons and the default site settings                             |
| `messages/`              | UI translations (`en.json`, `es.json`)                                                                                                    |
| `docs/`                  | Product concept and design references                                                                                                     |
| `vercel.json`            | Vercel's build command, which migrates first, and the cron job                                                                            |

Unit tests live next to the code they test, as `*.test.ts`.

## Status

Work in progress. Phase 1, the public site, and phase 2, the database and sign-in, are done. Phase 3, the studio, is under way: Any can write, translate, schedule and publish articles, with the images of her library, and manage the taxonomy, the site's settings and its users, and readers can subscribe to the newsletter.
