# 🚀 Deploying LearnQuest AI to Vercel via GitHub

This guide covers the best, most reliable, and standard way to deploy LearnQuest AI to Vercel with automatic continuous integration/continuous deployment (CI/CD) on every GitHub push.

---

## 📋 Pre-Deployment Setup Completed

Your project is already configured with:
- **`vercel.json`**: Configured with SPA rewrite rules (`/(.*) -> /index.html`) so refreshing on any page never throws a 404 error, and immutable cache headers for ultra-fast asset delivery.
- **`.gitignore`**: Configured to protect secrets (`.env`, `.env.local`), excluding `node_modules`, `dist`, and `.vercel`.
- **Git Repository**: Initialized locally on branch `main` with a clean initial commit.

---

## 🛠️ Step 1: Push Your Code to GitHub

1. Open your browser and navigate to **[github.com/new](https://github.com/new)**.
2. Enter a repository name (e.g. `learnquest-ai`).
3. Choose **Public** or **Private**.
4. **DO NOT** initialize with a README, .gitignore, or license (we already have them).
5. Click **Create repository**.
6. In your terminal (inside `C:\Users\ponna\Downloads\LearnQuest AI`), run:

```bash
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/learnquest-ai.git
git push -u origin main
```
*(Replace `YOUR_GITHUB_USERNAME` with your GitHub username, e.g. `MadeByLikhith`)*

---

## ⚡ Step 2: Deploy to Vercel

1. Go to **[vercel.com](https://vercel.com)** and log in with your GitHub account.
2. Click **"Add New..."** → **"Project"**.
3. Under **"Import Git Repository"**, locate `learnquest-ai` and click **"Import"**.
4. Configure the Project Settings:
   - **Project Name**: `learnquest-ai` (or your preferred name)
   - **Framework Preset**: **Vite** *(automatically detected)*
   - **Root Directory**: `./`
   - **Build Command**: `npm run build` *(or leave default)*
   - **Output Directory**: `dist` *(or leave default)*
   - **Install Command**: `npm install`
5. **Environment Variables**:
   Under the **Environment Variables** section, add your Supabase credentials (if connecting to live Supabase):
   - `VITE_SUPABASE_URL`: `https://your-project-id.supabase.co`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`: `your-publishable-key`
   *(If omitted, LearnQuest AI automatically runs in simulated offline mode with local storage, so it will still run seamlessly!)*
6. Click **Deploy**.

---

## ✅ Step 3: Verification

Once Vercel finishes building (usually ~30–45 seconds):
- You will receive a live URL: `https://learnquest-ai.vercel.app` (or custom domain).
- Any future commits pushed to GitHub (`git push origin main`) will automatically trigger a new deployment preview and production release on Vercel!
