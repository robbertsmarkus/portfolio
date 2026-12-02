# Markus Robberts

Personal site for an operator and AI & solutions engineer. The public shell opens in warm sand, with a dark theme, a liquid-glass hero, four operating examples, and three case studies.

The first read is the commercial outcome. The engineering proof sits under "Under the hood" on each example: approval limits, a model cost bench, a multi-step recovery lab, and an on-device time tracker. Every example still runs on fixtures in the browser.

The public pages run on synthetic fixtures. Nothing in the browser calls a model or a private API. Northline Supply Co. is a fixture brand.

Final domain: [https://themarkusrobberts.xyz](https://themarkusrobberts.xyz). The app is ready for a Vercel `*.vercel.app` preview with no required environment variables.

## Stack

- Next.js 15 App Router, strict TypeScript
- Tailwind CSS v4
- Framer Motion
- Vitest

## Develop

```bash
npm install
npm run dev
```

## Scripts

- `npm run lint`
- `npx tsc --noEmit`
- `npm test`
- `npm run build`
- `npm start`

## Environment

| Variable | Fallback |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://themarkusrobberts.xyz` |
| `NEXT_PUBLIC_BOOKING_URL` | `https://calendar.app.google/RNH2sCRmV5oj3M1UA` |

Copy `.env.example` if you want the names local. Empty values keep the fallbacks in `src/lib/config.ts`.

The theme choice is stored in a `theme` cookie so the first paint matches the last toggle. With no cookie, the site opens in light mode.

## Routes

- `/` home: hero, thesis artifacts, craft lab, selected systems, working-session close
- `/craft` filterable laboratory (`All`, `Agents`, `Evals`, `Native`, `UI Craft`)
- `/craft/agent-map-surface`
- `/craft/eval-comparator`
- `/craft/approval-queue`
- `/craft/timetracker-classifier`
- `/work` and `/work/agent-map`, `/work/timetracker`, `/work/personal-platform`

## Deploy

Import the repo in Vercel. Framework preset: Next.js. No environment variables are required for the preview. Set `NEXT_PUBLIC_SITE_URL` when the custom domain is attached.
