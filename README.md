# 100% Challenge

A strict **365-day self-improvement tracker**. Complete 100% of your routine every day, like attendance.
Miss a day and the challenge restarts from Day 1.

![Home](docs/screenshot-home.png)

## Features

- **365-day challenge** with streaks, best streak, attempts and a Challenge Log
- **Weekly timetable** (college days, Saturday, Sunday) with day-wise tasks and rotations
- **Daily Resume**: a summary of your day that must be submitted before the next day unlocks
- **Rest Tokens** (2 per month) and a manual restart
- **Early / late tracking**: every task shows when it was done versus when it was planned
- **Live clock** with the next pending task, and an overdue warning
- **Weekly Routine** inside the calendar, plus a month view and a 365-day heatmap
- **Add, edit and delete tasks** (skip for today, or remove from the routine)
- **Motivation hero** with rotating images and quotes; the page glow changes with each image
- **Blood Eclipse theme**, installable as a PWA, works offline
- All data stays in your browser (`localStorage`). Use **Menu → Export backup** regularly.

## Project structure

```
100-percent-challenge/
├── index.html            # page markup
├── manifest.json         # PWA manifest
├── sw.js                 # service worker (network-first, offline fallback)
├── vercel.json           # Vercel headers and caching
├── package.json          # only a dev script, no dependencies
├── assets/
│   ├── css/style.css     # all styles and theme colors
│   ├── js/app.js         # state, challenge engine, screens, reminders
│   ├── icons/            # logo and PWA icons
│   └── motivation/       # hero images (m01.jpg ... m10.jpg)
└── docs/                 # README screenshots
```

## Run locally

It is a static site, so any static server works.

```bash
npx serve . -l 5500        # or: python3 -m http.server 5500
```

Open http://localhost:5500. With VS Code you can also use the Live Server extension.

## Push to GitHub

```bash
cd 100-percent-challenge
git init
git add .
git commit -m "Initial commit: 100% Challenge tracker"
git branch -M main
git remote add origin https://github.com/<your-username>/100-percent-challenge.git
git push -u origin main
```

Create the empty repository on GitHub first (no README, no .gitignore).

## Deploy on Vercel

1. Go to https://vercel.com/new and import the GitHub repository.
2. **Framework Preset:** Other. **Build Command:** leave empty. **Output Directory:** leave empty.
3. Click **Deploy**. Every `git push` to `main` redeploys automatically.

Or with the CLI: `npx vercel --prod`.

## Customize

| What | Where |
| --- | --- |
| Theme colors | `:root` and `[data-theme="dark"]` variables in `assets/css/style.css` |
| Default timetable | `buildTimetableTasks` in `assets/js/app.js` |
| Motivation images and quotes | `MOTIVATION_SCENES` in `assets/js/app.js` (add a file to `assets/motivation/`, a new entry there, and the file name to `PRECACHE` in `sw.js`) |
| Logo and icons | `assets/icons/` |

When you add or rename files, bump `CACHE_VERSION` in `sw.js`.

## Notes

- Data is per browser and per device. It does not sync between phone and laptop. Use export and import to move it.
- Notifications need permission and only fire while the page is open.
