This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.











Save this as LAUNCH_README.md right inside your root getjobcv/ folder so tomorrow you can follow every command step-by-step without guessing:
markdown
# GetJobCV — Launch & Deployment Checklist

Follow these steps in order once your new Gmail account is ready.

---

## Step 0: Final Pre-Flight Check (Before Pushing)
Run a production build locally to confirm zero TypeScript or Next.js errors:
```bash
npm run build
Use code with caution.
(If npm run build finishes with green checkmarks, your code is 100% ready for Vercel.)

Step 1: Create GitHub Account & Push Code (5 Mins)

1. Sign up at https://github.com using your new Gmail.
2. Click + (top right) → New repository → Name it getjobcv → Click Create repository.
3. Open your terminal inside your getjobcv folder and run:
bash
git init
git add .
git commit -m "Initial GetJobCV production release"
git branch -M main
git remote add origin https://github.com
git push -u origin main
Use code with caution.

Step 2: Deploy Free on Vercel (3 Mins)

1. Go to https://vercel.com and click Continue with GitHub.
2. Click Add New → Project → Select getjobcv → Click Deploy.
3. Wait ~60 seconds for your live URL (https://vercel.app).

Step 3: Activate Live MTN MoMo, Airtel Money & Card Payments (10 Mins)

1. Sign up at https://flutterwave.com (Country: Uganda) using your new Gmail.
2. Complete KYC verification (National ID / NIN + Mobile Money or Bank settlement account).
3. In Flutterwave Dashboard, go to Settings → API Keys and copy your Live Public Key (FLWPUBK-...).
4. In Vercel → Your Project → Settings → Environment Variables, add:
	• Key: NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY
	• Value: FLWPUBK-... (your live public key)
5. Go to Vercel → Deployments → Click ••• on the latest deployment → Click Redeploy.

Step 4 (Optional): Enable Cloud CV Sync with Supabase

1. Create a free project at https://supabase.com with your new Gmail.
2. Open SQL Editor in Supabase and run:
sql
create table public.cvs (
  id text primary key,
  data jsonb not null,
  is_pro boolean default false,
  updated_at timestamp with time zone default now()
);
Use code with caution.
3. Go to Project Settings → API in Supabase and add these two variables to Vercel → Settings → Environment Variables:
	• NEXT_PUBLIC_SUPABASE_URL
	• NEXT_PUBLIC_SUPABASE_ANON_KEY
4. Click Redeploy in Vercel.

Whenever you're ready tomorrow—or if you want to run npm run build tonight to verify everything compiles cleanly—let me know how it goes!
