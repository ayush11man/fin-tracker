# Fin Tracker

**Live site:** https://fin-tracker-wine.vercel.app

A personal finance tracker for income, spending and transfers across your accounts. Built with Expo (React Native + web).

All data stays **on your device** (in the browser's local storage). There's no server and no login. Each phone or browser keeps its own data. Use **Settings → Download backup** now and then, because clearing browser data erases it.

## Features

- Home: total balance, this month's income / spending / net, where the money went, recent transactions
- Add, edit and delete transactions (expense, income, transfer between accounts)
- Account balances are calculated from an opening balance plus every transaction, so they always add up
- Transactions: search, filter by type and account, grouped by day
- Analytics: month-by-month view, 6-month income vs spending chart, spending by category, savings rate
- Settings: currency (₹ default), light/dark theme, custom categories, JSON backup/restore, CSV export

## Run locally

```bash
npx pnpm@9 install
npx pnpm@9 dev        # opens the web app on http://localhost:8081
npx pnpm@9 test       # unit tests
npx pnpm@9 check      # type-check
```

## Build & deploy

```bash
npx pnpm@9 build      # static site in dist/
```

`dist/` is a plain static single-page app. Host it anywhere (Vercel, Netlify, GitHub Pages, Cloudflare Pages). Point unknown paths at `index.html`. `vercel.json` and `netlify.toml` are already set up for that.
