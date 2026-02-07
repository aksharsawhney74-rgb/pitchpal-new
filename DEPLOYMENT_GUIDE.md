# 🚀 Deployment Guide for Vercel

Since you are deploying via **GitHub to Vercel**, you need to make sure your API keys are set up correctly in Vercel, because we are ignoring the `.env` file to keep your secrets safe.

## 1. Push to GitHub
Committing your code to GitHub is distinct from deploying. 
1. `git add .`
2. `git commit -m "Ready for deployment"`
3. `git push`

> **Note:** Because we added a `.gitignore`, your `.env` file (containing your keys) will **NOT** be uploaded to GitHub. This is good! It prevents hackers from stealing your keys.

## 2. Deploy on Vercel
1. Go to [Vercel Dashboard](https://vercel.com/dashboard) and "Add New Project".
2. Import your `pitch-pal` repository from GitHub.

## 3. ⚠️ IMPORTANT: Environment Variables
Before you click "Deploy", you **MUST** add your API keys in the **"Environment Variables"** section:

| Variable Name | Value (Copy from your local .env) |
| :--- | :--- |
| `VITE_GROQ_API_KEY` | `gsk_...` (Your Groq Key) |
| `VITE_FIREBASE_API_KEY` | `...` (Your Firebase Key) |
| `VITE_FIREBASE_AUTH_DOMAIN` | `...` |
| `VITE_FIREBASE_PROJECT_ID` | `...` |
| ... and any other Firebase config keys | ... |

*(You can copy user specific values from your local `.env` file)*

## 4. Click Deploy
Once the variables are added, click **Deploy**. Vercel will build your site and it will be live!

---

## ❓ Will my keys work for 10 hours?
**YES.**
- **Firebase Keys:** These are permanent and do not expire unless you delete the project.
- **Groq API Keys:** These are permanent and do not expire unless you revoke them.

**Exception:** If you are using a *temporary student token* or a specific *hackathon-issued key* that has an expiry, then it might expire. But standard keys created from the dashboards (Firebase Console / Groq Console) are long-lived.
