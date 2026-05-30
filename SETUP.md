# Bakery Inventory — Setup Guide

Follow these steps in order. Each step has a link and clear instructions.
**Estimated time: ~30 minutes the first time.**

---

## Step 1 — Install Node.js (the engine that runs the app)

1. Go to **https://nodejs.org**
2. Click the big green button that says **"LTS"** (not "Current")
3. Download and run the installer — click Next/Next/Next, accept all defaults
4. When it's done, open **PowerShell** (search "PowerShell" in the Start menu)
5. Type `node --version` and press Enter — you should see a number like `v22.x.x`

---

## Step 2 — Create a Supabase account (your database, free)

1. Go to **https://supabase.com** and click **Start your project**
2. Sign up with GitHub or email (it's free)
3. Click **New project**
4. Name it `bakery-inventory`, pick a region close to you (e.g. US East), set a database password (save it somewhere)
5. Wait about 2 minutes for it to set up

---

## Step 3 — Set up the database

1. In your Supabase project, click **SQL Editor** in the left menu
2. Click **New query**
3. Open the file `C:\Users\tommy\bakery-inventory\supabase\schema.sql` in Notepad
4. Select all the text (Ctrl+A), copy it (Ctrl+C)
5. Paste it into the Supabase SQL Editor and click **Run**
6. You should see "Success. No rows returned" — that's correct
7. Do the same thing again with the file `supabase\seed.sql` — this adds all your products and ingredients

---

## Step 4 — Get your Supabase keys

1. In Supabase, click **Project Settings** (gear icon) in the left menu
2. Click **API**
3. Copy the **Project URL** (looks like `https://abc123.supabase.co`)
4. Copy the **anon public** key (long string of letters/numbers)

---

## Step 5 — Set up the app config

1. In File Explorer, go to `C:\Users\tommy\bakery-inventory`
2. Find the file called `.env.local.example`
3. Right-click it → Rename → change the name to `.env.local`
4. Right-click `.env.local` → Open with → Notepad
5. Replace `https://your-project.supabase.co` with your Project URL from Step 4
6. Replace `your-anon-key-here` with your anon key from Step 4
7. Save the file (Ctrl+S)

---

## Step 6 — Install app packages and run it

1. Open **PowerShell**
2. Type this and press Enter:
   ```
   cd C:\Users\tommy\bakery-inventory
   ```
3. Then type this and press Enter (this downloads all the app code it needs — takes 1-2 minutes):
   ```
   npm install
   ```
4. Then type this and press Enter to start the app:
   ```
   npm run dev
   ```
5. Open your browser and go to **http://localhost:3000**

You should see the login screen!

---

## Step 7 — Create your first manager account

1. In Supabase, click **Authentication** in the left menu
2. Click **Add user** → **Create new user**
3. Enter your email and a password
4. Click **Create user**
5. Now go back to the SQL Editor and run this (replace the email):
   ```sql
   UPDATE profiles SET role = 'manager', full_name = 'Your Name'
   WHERE id = (SELECT id FROM auth.users WHERE email = 'your@email.com');
   ```
6. Go to http://localhost:3000 and log in!

---

## Step 8 (Optional) — Set up email reports with Resend (free)

1. Go to **https://resend.com** and create a free account
2. Click **API Keys** → **Create API Key**
3. Copy the key (starts with `re_`)
4. Open `.env.local` again in Notepad and fill in:
   - `RESEND_API_KEY=re_your_key_here`
   - `MORNING_REPORT_TO=driver@yourbakery.com` (your driver's email)
   - `MORNING_REPORT_FROM=inventory@yourbakery.com` (needs to be from a domain you verify in Resend)
5. Restart the app (press Ctrl+C in PowerShell, then `npm run dev` again)

---

## Step 9 (Optional) — Deploy so everyone can use it from their phones

1. Go to **https://vercel.com** and create a free account
2. Install Git: https://git-scm.com/download/win
3. In PowerShell:
   ```
   cd C:\Users\tommy\bakery-inventory
   git init
   git add .
   git commit -m "first commit"
   ```
4. Create a free GitHub account at https://github.com, make a new repo, follow the push instructions
5. In Vercel: click **New Project** → connect your GitHub → import the repo
6. Add your environment variables (same as .env.local) in Vercel's settings
7. Click Deploy — Vercel gives you a URL like `bakery-inventory.vercel.app`
8. Share that URL with your staff — works on any phone!

---

## Adding staff

1. Log in as manager
2. Go to **Staff** in the menu
3. Click **Add Staff** — enter their name, email, and a temporary password
4. Tell them to go to your app URL and log in

---

## What each screen does

| Screen | Who uses it | What it does |
|--------|-------------|--------------|
| **Daily Counts** | Everyone, daily | Enter how many of each product are in stock |
| **Products** | Managers | View/edit product quantities per location |
| **Ingredients** | Managers | View/edit ingredient quantities, set reorder levels |
| **Shopping List** | Managers | See what needs to be ordered, grouped by supplier. Tap items to check them off |
| **Deliveries** | Managers | Countdown to Mon/Thu noon deadline, mark ingredients that come on scheduled deliveries |
| **Reports** | Managers | Top-selling products, button to send morning delivery email |
| **Recipes** | Managers | Link products to the ingredients they use |
| **Events** | Everyone | Track upcoming events and what products you're bringing |
| **Staff** | Managers | Add/manage team members |

---

## Costs

- **Supabase** free tier: plenty for 20 staff and this app size ($0)
- **Vercel** free tier: more than enough ($0)
- **Resend** free tier: 100 emails/day ($0)
- **Total: $0/month** to start

If you eventually grow past the free tiers, Supabase Pro is $25/month and Vercel Pro is $20/month.
