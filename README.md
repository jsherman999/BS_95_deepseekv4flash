# B-SKY 95

**Live demo (GitHub Pages): https://jsherman999.github.io/BS_95_deepseekv4flash/**

A Windows 95–style client for Bluesky / AT Protocol that runs entirely in the
browser. Built with React + TypeScript + Vite and the official
[`@atproto/api`](https://www.npmjs.com/package/@atproto/api) SDK.

## What it does

- Windows 95 look and feel: grey desktop, beveled windows, draggable/minimizeable
  frames, big square desktop icons, taskbar with Start menu and clock.
- **New Post** — compose with character counter and optional image attachment.
- **Home Timeline** — your algorithmic feed with like / repost / open-in-bsky.
- **Custom Feeds** — browse your saved feed generators from your preferences.
- **My Profile** — your profile and recent posts.

## Privacy

This is a **static site** designed to run on GitHub Pages. The server only
serves files:

- **Nothing** (handle, app password, tokens, or post data) is ever sent to, or
  stored on, GitHub Pages.
- Credentials are only what you type in the browser. Your session token is kept
  in your own browser's `localStorage` so you stay logged in across reloads.
  **Log Out** clears it.
- Use an **App Password** (Settings → App Passwords at bsky.app) — never your
  main password.

## Running locally

```bash
npm install
npm run dev
```

## Deploying to GitHub Pages

1. Push this repo to GitHub (default branch `main`).
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The included workflow (`.github/workflows/pages.yml`) builds and deploys on
   every push to `main`. No secrets are required.
4. Your app will be served from `https://<you>.github.io/<repo>/`.

Notes:

- `vite.config.ts` uses `base: './'` so asset URLs are relative and work under
  any repo subpath.
- To use a custom domain, set the Pages custom domain in Settings (the workflow
  is unchanged).

## Project layout

```
src/
  bluesky/            AT Proto session handling + shared agent (client-side only)
  components/         Window95 primitives (Window, Taskbar, icons, PostCard)
  components/windows/ App windows (Login, Timeline, Composer, Feeds, Profile)
  App.tsx             Desktop + window manager
```

## Commands

| Command            | Action                          |
| ------------------ | ------------------------------- |
| `npm run dev`      | Local dev server                |
| `npm run build`    | Type-check + production build   |
| `npm run preview`  | Preview the production build    |
| `npm run lint`     | Oxlint                          |

Not affiliated with Microsoft or Bluesky PBC. Demo/dogfood project.
