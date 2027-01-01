# Willow · 2027 Ultimate Life Planner

Willow combines tasks, habits, goals, budgeting, wellness and notes in a browser-based planner.

Open `index.html` in a desktop browser for the local planner. Keep it in a permanent folder. Your entries live in browser storage. Use **Settings → Download full backup** before moving the planner or clearing browser data.

## Build the editions

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run build:demo
npm run build:buyer
npm run build:online
npm test
```

The demo and buyer builds produce standalone HTML files and separate PWA folders in `dist/`. The online edition requires Supabase authentication and the database schema in `cloud/schema.sql`. Without configuration it opens a setup screen.

Read [Deployment and testing](DEPLOYMENT.md) for environment variables, Chrome tests, PWA installation and separate Vercel deployments. Only deploy the intended edition. The repository contains the full buyer source.
