# Willow 2027 deployment guide

For direct desktop use, double-click dist/Willow-buyer.html or dist/Willow-demo.html. These are single-file editions. For the PWA packages, extract the whole ZIP and keep index.html beside its scripts. Online requires configuration and hosting. The local online index displays setup instructions. Keep using the same file location and browser to retain local data, and export a backup before moving a buyer planner.

The shared source is index.html. It still works as the standalone planner. Use the built folders for PWA hosting. Each needs its own HTTPS origin and the root path /. Do not publish this repository, .env, .test-dist or the parent dist directory as a website.

## Build locally

Use Node 22.12+ and npm. Run from the source folder. The lockfile pins dependencies. On Windows use npm.cmd if script execution is restricted.

~~~sh
npm ci
npm run build:demo
npm run build:buyer
npm run build:online
npm test
~~~

| Output | Access | Storage |
| --- | --- | --- |
| dist/demo | Examples and five personal entries. Light and dark modes work. Custom designs, file tools and lock setup are gated. | This browser, key willow27.demo |
| dist/buyer | Existing full planner, including removable examples. No login. | This browser, original willow27 key |
| dist/online | Full planner, email sign-in, empty account on first use | Account-specific browser storage and Supabase |

The demo restrictions are client-side previews. The buyer edition has no paywall. Anyone who receives its public URL can open it. Distribute the buyer files privately if access must be restricted.

Install Chrome or set CHROME_PATH to its executable for npm test. Tests build all three editions, run the SQL against local PostgreSQL via PGlite, then run Chromium with isolated profiles. The online test uses a separate .test-dist fixture with a simulated Supabase API. It never contacts a live project. The online build without configuration displays a setup message. The deployment helper refuses to publish it.

## Connect the online edition

1. Create a dedicated Supabase project. Run cloud/schema.sql once as the owner in SQL Editor. The script creates the planners table, per-user read policy and revision-checked RPC. Verify no custom roles have extra grants. Do not disable row-level security. See [Supabase row security](https://supabase.com/docs/guides/database/postgres/row-level-security).
2. Enable email authentication and sign-ups for new users. In Authentication → Email Templates, set the Magic Link template to send a code. Include the same code in Confirm signup if enabled. For example, use "Your Willow sign-in code is {{ .Token }}". Configure the site URL for the online domain. Set production SMTP and rate limits, then try a fresh address and an existing account. See [Email OTP](https://supabase.com/docs/guides/auth/auth-email-passwordless) and [SMTP](https://supabase.com/docs/guides/auth/auth-smtp).
3. Copy .env.example to .env at the project root. Enter the hosted https://PROJECTREF.supabase.co URL without a trailing slash and the sb_publishable_ key. Environment variables of the same names also work. Never provide a secret or service-role key. The URL and publishable key are public in config.js. Database grants and policies enforce access.
4. Run npm run build:online again. Check that dist/online/config.js contains the intended project URL. For a staging server use a separate Supabase project. Rebuild before switching environments. Never point a public preview at production data.

## Three independent Vercel projects

Install the [Vercel CLI](https://vercel.com/docs/cli) and run vercel login. The helper builds locally, then runs CLI from the selected dist subdirectory. Run these from the source root. For each link, choose a separate project such as willow-demo, willow-buyer and willow-online. Set Framework to Other, root to the current directory (.), no install or build commands, and serve the current directory as static files. No server credentials are needed on Vercel. The generated vercel.json in each directory supplies its own CSP, revalidation and browser headers.

~~~sh
node scripts/deploy.mjs demo link
node scripts/deploy.mjs buyer link
node scripts/deploy.mjs online link

node scripts/deploy.mjs demo preview
node scripts/deploy.mjs buyer preview
node scripts/deploy.mjs online preview
~~~

Test each preview before publishing. Each .vercel/project.json stays local to its build folder. If you delete dist, link again. To release, run only the commands for the projects you want public.

~~~sh
node scripts/deploy.mjs demo production
node scripts/deploy.mjs buyer production
node scripts/deploy.mjs online production
~~~

See [Vercel link](https://vercel.com/docs/cli/link) and [deploy](https://vercel.com/docs/cli/deploy). Keep each production origin stable because browser data and installed applications are origin-specific. For rollback redeploy the previous matching release to the same project. Do not roll back the database by dropping the table.

## Install and migrate

Use a normal browser tab with HTTPS. localhost is suitable for testing. Opening the downloaded HTML directly does not register a service worker. Visit Settings → Install app. A native prompt appears where available. Otherwise use the browser menu.

- Android Chrome or Windows Chrome/Edge — Install app or Install Willow.
- iPhone and iPad Safari — Share → Add to Home Screen. Enable Open as Web App if offered.
- macOS Safari — File → Add to Dock on supported versions. Chrome also offers installation via its menu.

For platform requirements see [MDN installation guidance](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable). Browser support and menu wording vary. Open the installed app online once, let it finish loading and sign in if needed. To transfer existing data, export a full JSON backup from the original planner. Restore it inside the installed buyer or online edition. Review the destination first. Restore replaces data. CSV cannot be restored. The PIN or pattern is per-device and stays outside the backup.

## Synchronization and privacy

Only the static shell is precached. Auth, database requests and user content never enter the service worker cache. Changed assets create a new cache version. Close all old tabs and reopen after deployment to activate an update.

Online saves write a local snapshot and dirty flag together, then send a revision-checked update after a short delay. The app checks for changes every 30 seconds while visible, on reconnect and when returning to the tab. Open the planner to sync. An existing session and local copy are needed offline. First sign-in and reauthentication require internet. Use Settings → Sync now before switching devices. Avoid multiple tabs. Web Locks restrict simultaneous use in supporting browsers.

If two devices edit the same revision, download the device copy and explicitly choose which whole planner to keep. There is no field-level merge. Deleting all planner entries in Online syncs an empty snapshot. It does not delete the authentication account or files already exported. Deleting a user in Supabase cascades to their cloud row. To retire an account also clear local data on each device.

Local content, cached sessions and backups require a trusted device. Data is not end-to-end encrypted. The screen lock is a display gate. Sign out after syncing. Sign-out retains unsent edits locally for that account. Browser storage limits vary. The server allows up to 4 MiB of JSON per planner. Reduce uploaded artwork and download a backup if storage or sync fails.

## Release checklist

- Test each real URL, manifest, icons and service worker on target devices. Install, close all tabs, reopen offline and verify saved edits.
- Confirm demo limits, buyer no-login access, backup and restore. Check mobile screens and keyboard use.
- On staging, sign in with two distinct emails. Verify isolation, mail delivery, logout and session renewal. Sign into one account on two devices. Test fresh download, offline edits, conflict choice, reset and reconnection.
- Confirm Supabase backups, retention, access policies and email delivery settings for your business. Publish the appropriate privacy notice before collecting customer data.
- Recheck a service worker upgrade using two releases on the same domain. Keep a current JSON backup before changing browser profiles, origins or apps.
