# Mini App Studio — Phase 1 starter

This is the first foundation build: Express server, Telegram Web App authentication, Supabase project storage, and a simple dashboard.

## 1. Supabase setup

1. Open your Supabase project.
2. Go to **SQL Editor**.
3. Open `schema.sql` from this ZIP, copy its contents, and run it.
4. Go to **Project Settings → API** and copy the Project URL and `service_role` key.

Keep the service-role key private. It belongs only in Render environment variables.

## 2. Telegram setup

Create a Telegram bot with BotFather for the Mini App Studio platform. This is the platform's own bot, not the bot token each customer will later connect to their generated app.

Set its Mini App URL to your deployed Render URL using BotFather's Mini App settings. The platform bot token goes in `PLATFORM_BOT_TOKEN`.

The app verifies Telegram `initData` on the server. It does not trust a Telegram user ID supplied by the browser.

## 3. Deploy on Render

1. Upload these files to a new GitHub repository (keep files in the repository root).
2. In Render, create a **Web Service** connected to that repository.
3. Runtime: **Node**.
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables from `.env.example` in Render.
7. Set `NODE_ENV` to `production` and `DEV_AUTH` to `false`.
8. Deploy.

After deployment, open `https://YOUR-SERVICE.onrender.com/api/health`. It should return JSON with `"ok": true`.

Then open the service URL from your Telegram Mini App. A normal browser visit will not authenticate unless you use the local-only development mode.

## 4. Local test (optional)

```bash
npm install
cp .env.example .env
```

Fill in Supabase settings. For a temporary local dashboard test, set `DEV_AUTH=true` and `NODE_ENV=development`, then run:

```bash
npm start
```

Open `http://localhost:3000`. The local browser sends a fixed test Telegram ID. This shortcut is disabled on production and must never be enabled on a public Render service.

## Environment variables

- `SUPABASE_URL` — Supabase project URL.
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service-role secret; server only.
- `PLATFORM_BOT_TOKEN` — token for the bot that launches Mini App Studio.
- `NODE_ENV` — use `production` on Render.
- `DEV_AUTH` — `false` on Render.

## Current scope

Included:
- Health endpoint.
- Server-side Telegram Mini App `initData` verification.
- Project list and project creation in Supabase.
- Creator is stored as the project owner using their verified Telegram ID.
- Root-level file layout.

Not included yet:
- AI generation or visual builder.
- Customer bot-token connection.
- GitHub repository creation or Render child-service deployment.
- Billing, roles beyond project ownership, or production rate limiting.

This is a starter foundation, not the complete platform. Test this phase before adding deployment automation.
