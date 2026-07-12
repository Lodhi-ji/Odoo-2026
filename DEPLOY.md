# AssetFlow — Deployment Guide

> **Who does this:** You (the DevOps/QA lead). Nobody else needs to touch this.
> **Total time:** ~25–30 minutes for first deploy. Zero effort for all future deploys.

---

## Architecture Overview

```
Browser
  │
  ├─► Vercel (Frontend — Next.js)          FREE tier
  │     vercel.json at root
  │     rootDir: frontend/
  │
  └─► Render (Backend — Express/Node)      FREE tier
        render.yaml at root
        rootDir: backend/
        └─► Neon PostgreSQL (Database)     FREE tier
              (or Render's own Postgres add-on)
```

All three services are **completely free** for a student project.

---

## Step 1 — Set Up the Database (Neon — already configured!)

Your `schema.prisma` already uses `DATABASE_URL`. Neon is the easiest free PostgreSQL.

1. Go to [neon.tech](https://neon.tech) → Sign up with GitHub
2. Create a new Project → Name it `assetflow`
3. Copy the **Connection String** (looks like `postgresql://user:pass@host.neon.tech/assetflow?sslmode=require`)
4. **Save this string** — you'll need it in Step 2 and Step 3.

---

## Step 2 — Deploy the Backend on Render

1. Go to [render.com](https://render.com) → Sign up with GitHub
2. Click **New → Blueprint** (Render will detect `render.yaml` automatically)
3. Connect your GitHub repo → Click **Apply**
4. Render will detect `assetflow-backend` from `render.yaml`
5. Under **Environment Variables**, you don't have to type them one-by-one! 
   - Click the **"Add from .env"** button in Render.
   - Copy the entire contents of your local `backend/.env` file and paste it in.
   - *Note: Make sure to change `FRONTEND_URL` to your Vercel link once you have it in Step 3!*

   *(For reference, the keys you are pasting are:)*
   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | Your Neon connection string from Step 1 |
   | `FRONTEND_URL` | Leave blank for now — fill in after Step 3 |
   | `JWT_SECRET` | A long random string (or let Render auto-generate it) |
   | `JWT_EXPIRES_IN` | `7d` |
   | `CRON_SECRET` | A secure random string for cron jobs (optional) |
   | `CLOUDINARY_*` | Keys for image uploads |
   | `RESEND_API_KEY` | Key for email notifications |

6. Click **Deploy** → Wait ~3 minutes for the first build.
7. Once deployed, your backend URL will be:
   `https://assetflow-backend.onrender.com`

8. **Run the database migrations:**
   - In Render dashboard → your service → **Shell** tab
   - Run: `npx prisma db push`
   - Run: `npm run db:seed` (to seed the demo data)

9. **Test it:** Visit `https://assetflow-backend.onrender.com/api/health`
   - Should return: `{ "status": "ok" }`

---

## Step 3 — Deploy the Frontend on Vercel

1. Go to [vercel.com](https://vercel.com) → Sign up with GitHub
2. Click **Add New → Project**
3. Import your GitHub repo
4. Vercel will **auto-detect** the `vercel.json` and set `rootDirectory: frontend`
5. Under **Environment Variables**, add:

   | Variable | Value |
   |---|---|
   | `NEXT_PUBLIC_API_URL` | `https://assetflow-backend.onrender.com` |

6. Click **Deploy** → Wait ~2 minutes.
7. Your frontend URL will be something like:
   `https://assetflow.vercel.app`

---

## Step 4 — Wire the Two Together (CORS)

Now that you know your Vercel URL:

1. Go to **Render Dashboard → assetflow-backend → Environment**
2. Set `FRONTEND_URL` to your Vercel URL:
   `https://assetflow.vercel.app`
3. Click **Save** → Render will automatically redeploy.

---

## Step 5 — Set Up GitHub Secrets (for CI/CD)

So the GitHub Actions workflow can run E2E tests against your live URL:

1. Go to GitHub → your repo → **Settings → Secrets and variables → Actions**
2. Add these secrets:

   | Secret Name | Value |
   |---|---|
   | `DATABASE_URL` | Your Neon connection string |
   | `PRODUCTION_FRONTEND_URL` | `https://assetflow.vercel.app` |

---

## Future Deploys (After First Setup)

**It's fully automatic from here:**

| Event | What happens automatically |
|---|---|
| Anyone pushes to `main` | Render redeploys backend, Vercel redeploys frontend |
| Anyone opens a Pull Request | GitHub Actions runs TypeScript check + ESLint |
| Merge to `main` succeeds | E2E Playwright tests run against the live URL |
| E2E tests finish | Report uploaded to GitHub Actions → Artifacts |

---

## Troubleshooting

### Backend shows "Application failed to respond"
- Render free tier **spins down after 15 minutes** of inactivity.
- First request after idle takes ~30 seconds to warm up. This is normal for the free plan.
- For the presentation: **open the backend health URL first** and wait for it to wake up before your demo.
- URL: `https://assetflow-backend.onrender.com/api/health`

### Vercel build fails
- Check the Vercel build logs.
- Most common cause: a TypeScript error in `frontend/src/`. Tell your frontend teammates.

### CORS errors in browser
- Double-check that `FRONTEND_URL` on Render exactly matches your Vercel URL (no trailing slash).

### Prisma "P1001: Can't reach database"
- Check that `DATABASE_URL` on Render matches your Neon connection string exactly.
- Make sure `?sslmode=require` is at the end of the Neon URL.

---

## Quick Reference URLs

| Service | URL |
|---|---|
| Live App (Frontend) | `https://assetflow.vercel.app` |
| API (Backend) | `https://assetflow-backend.onrender.com/api` |
| Health Check | `https://assetflow-backend.onrender.com/api/health` |
| Vercel Dashboard | [vercel.com/dashboard](https://vercel.com/dashboard) |
| Render Dashboard | [render.com/dashboard](https://render.com/dashboard) |
| Neon Console | [console.neon.tech](https://console.neon.tech) |
