# Online Customer Service Chat · Complete Cloudflare Deployment Guide (English)

> For: anyone who wants a lightweight live-chat widget for their store or website — no visitor login, image messages, an agent console, and **English / Chinese bilingual UI with optional auto-translation**.
> Everything is done **in the browser** — no terminal, no software to install. You can go live in about 15–20 minutes.
> Version: **v4.0** (bilingual visitor UI, international contact form, AI auto-translation, Telegram push). 中文教程见 [Cloudflare部署完整教程.md](./Cloudflare部署完整教程.md)。

---

## Contents

1. [Why deploy by Fork (recommended)](#1-why-deploy-by-fork-recommended)
2. [What you need](#2-what-you-need)
3. [Six-step overview](#3-six-step-overview)
4. [Step 1 — Fork this repository](#4-step-1--fork-this-repository)
5. [Step 2 — Create a D1 database](#5-step-2--create-a-d1-database)
6. [Step 3 — Enable R2 and create a bucket (recommended)](#6-step-3--enable-r2-and-create-a-bucket-recommended)
7. [Step 4 — Edit `wrangler.toml` in your fork](#7-step-4--edit-wranglertoml-in-your-fork)
8. [Step 5 — Connect Cloudflare to your GitHub fork and deploy](#8-step-5--connect-cloudflare-to-your-github-fork-and-deploy)
9. [Step 6 — First visit and set the agent passcode](#9-step-6--first-visit-and-set-the-agent-passcode)
10. [Post-deploy checklist](#10-post-deploy-checklist)
11. [International / foreign-trade features setup](#11-international--foreign-trade-features-setup)
12. [Bind your own domain (optional)](#12-bind-your-own-domain-optional)
13. [How to update later (Sync fork)](#13-how-to-update-later-sync-fork)
14. [Troubleshooting](#14-troubleshooting)
15. [Free tier and costs](#15-free-tier-and-costs)
16. [Backup, forgot passcode, reset data](#16-backup-forgot-passcode-reset-data)
17. [Appendix — Embed the chat widget on your website](#17-appendix--embed-the-chat-widget-on-your-website)

---

## 1. Why deploy by Fork (recommended)

**What is a Fork?** It copies someone else's GitHub repository into your own GitHub account. The copy belongs to you — you can edit it freely (for example, put in your own database ID) without affecting the original project.

**Why Fork is the recommended way:**

| Fork deployment | Why it's better |
| --- | --- |
| One-click full copy | All files and folders come over exactly as they are — no missing files, no wrong folder depth |
| Easy updates later | When the author ships a new version, click **Sync fork → Update branch** on your fork; Cloudflare redeploys automatically |
| Nothing to install | Database, config, repository import and deployment all happen in the browser — no CLI, no Node.js |
| Keeps the Fork link | Others can see where the project came from |

> Every file edit below is done in **your own fork**, never in the author's repository.

---

## 2. What you need

| Item | Notes |
| --- | --- |
| GitHub account | Free: `github.com` |
| Cloudflare account | Free: `dash.cloudflare.com` (verify your email) |
| A browser | Chrome / Edge both work |
| A card for verification (R2 only, optional) | See Step 3. **R2 is optional** — without it images are stored in D1 with a smaller size limit |
| No GitHub account? | You can get one here: https://shop.xqdj.site/product/github-du-xiang-cheng-pin-zhang-hao |
| R2 needs an international card sometimes | https://shop.xqdj.site/product/cloudflare-r2-cun-chu-tong-kai-tong |

**You do NOT need**: a server, a domain (optional), Node.js, a terminal, Docker, or R2 API keys.

---

## 3. Six-step overview

1. Open the project on GitHub → click **Star** → click **Fork** (Step 1)
2. In Cloudflare, create a D1 database named `kefu01_db` and copy its **Database ID** (Step 2)
3. (Recommended) Enable R2 and create a bucket named `kefu01-files` (Step 3)
4. In your fork, edit `wrangler.toml`: replace `database_id` with yours, uncomment the R2 lines if you created the bucket (Step 4)
5. Cloudflare → Workers & Pages → Import your repository → Build `npm install`, Deploy `npx wrangler deploy` (Step 5)
6. Open `/agent`, enter an agent name + passcode to finish setup (Step 6)

The first build takes about 1–3 minutes. After that, any change you commit to your fork redeploys automatically.

---

## 4. Step 1 — Fork this repository

### 4.1 Open the project

Go to `https://github.com/xqdjwz/kefu01-chat` in your browser.

### 4.2 Click Star ⭐

At the top right, **Fork** and **Star** are next to each other. Click **Star** (it becomes `Starred`). You need to be logged in to GitHub to Star or Fork.

### 4.3 Click Fork

1. Click **Fork** at the top right
2. On the "Create a new fork" page:
   - **Owner**: choose your own account
   - **Repository name**: keep `kefu01-chat` (you may rename it; deployment works either way)
   - **Description**: optional
   - **Copy the `main` branch only**: leave checked
3. Click the green **Create fork** button

A few seconds later you land on your own repository:

```
https://github.com/YOUR-USERNAME/kefu01-chat
```

> **Check**: the page header shows `YOUR-USERNAME / kefu01-chat` and a small line `forked from xqdjwz/kefu01-chat`. That means the fork succeeded.

All file edits below are made in **this fork**.

---

## 5. Step 2 — Create a D1 database

D1 is Cloudflare's database; it stores conversations, messages, remarks, settings and the agent passcode.

1. Sign in to Cloudflare → left menu **Storage & Databases**
2. Open **D1 SQL Database**
3. Click **Create database**
4. Name it: `kefu01_db`
   - It must match `database_name` in `wrangler.toml`; if you pick another name, change both places
5. Open the new database's detail page, find **Database ID** and copy it

It looks like:

```
a1b2c3d4-1234-5678-9abc-def012345678
```

**Save it in a notepad — you need it in Step 4.**

> Do **not** create tables or run any SQL now. On the first request the Worker creates every table automatically (conversations, messages, settings, agents, files, visitor token links).

---

## 6. Step 3 — Enable R2 and create a bucket (recommended)

### 6.1 What is R2 for, and can I skip it?

| | Without R2 (images in D1) | With R2 (recommended) |
| --- | --- | --- |
| Works normally? | ✅ Yes, chat and images both work | ✅ Yes |
| Where images are stored | Inside the same 5 GB D1 database as text | In R2; D1 only stores text |
| Max image size | About 700 KB (the frontend auto-compresses to ~400 KB) | Up to 5 MB |
| Long-term | Many images will fill D1 | D1 usage stays tiny; more robust |
| Cost | Free | Free within the free tier |

**Bottom line**: fine to skip for a quick trial; if you will use it with real customers long-term, enable R2 below. Once enabled, the code automatically prefers R2 — no code changes needed.

### 6.2 Enable R2

1. In Cloudflare's left menu, open **R2 Object Storage** (on some accounts it is under **Storage & databases → R2**)
2. On first visit you will see **Enable R2 / Purchase R2 plan**
3. Choose **Free ($0/month)** and confirm
4. Some accounts ask you to add a payment method (card or PayPal) at this step
   - This is an account verification requirement; **you are not charged unless you exceed the free tier** (see section 15)
   - If you don't want to add a card: skip section 6, keep the three R2 lines commented in Step 4, and images will go to D1
5. After enabling, you land on the R2 overview page

### 6.3 Create a bucket

1. Click **Create bucket**
2. Name it: `kefu01-files`
   - **It must match `bucket_name` in `wrangler.toml` exactly** — case and hyphens included
   - A bucket name cannot be changed after creation; if you mistype it, delete and recreate
3. Location: **Automatic**
4. Click **Create bucket**

### 6.4 Two things you do NOT need to do

- **Do not** enable Public access. Images are served through the Worker at `/api/file/xxx`, so the bucket stays private and safer.
- **Do not** create an R2 API token. The project accesses R2 through a Worker binding, so no S3 keys are needed.

---

## 7. Step 4 — Edit `wrangler.toml` in your fork

`wrangler.toml` is the Cloudflare deployment config — **the only file you must edit by hand**.

### 7.1 Open the file

1. Open your fork's home page
2. Open `wrangler.toml` in the repository root (it sits next to the `src` folder)
3. Click the **pencil icon** to edit

### 7.2 Put in your D1 Database ID

You will see:

```toml
[[d1_databases]]
binding = "DB"
database_name = "kefu01_db"
database_id = "fb1b57cc-5b47-4439-8ca6-3ca068abb346"
migrations_dir = "migrations"
```

⚠️ That `database_id` is an **example value from the author's repository — you cannot use it** (it points to someone else's database). Replace it with the **Database ID you copied in Step 2**:

```toml
[[d1_databases]]
binding = "DB"
database_name = "kefu01_db"
database_id = "a1b2c3d4-1234-5678-9abc-def012345678"
migrations_dir = "migrations"
```

> You created the database as `kefu01_db` in Step 2, so `database_name` already matches — leave it as is.

### 7.3 Uncomment the R2 binding (only if you created the bucket)

If you created the `kefu01-files` bucket in Step 3, remove the leading `#` from these three lines:

```toml
# [[r2_buckets]]
# binding = "BUCKET"
# bucket_name = "kefu01-files"
```

so they become:

```toml
[[r2_buckets]]
binding = "BUCKET"
bucket_name = "kefu01-files"
```

> If you skipped R2, leave them commented. Removing `#` without a bucket will fail the deployment with "bucket not found".

### 7.4 Keep the `[ai]` binding (auto-translation)

The repository already includes this block for AI translation:

```toml
[ai]
binding = "AI"
```

Leave it as is. If your Cloudflare account does not support Workers AI yet and deployment fails, put a `#` in front of both lines — the site still works, only the "Auto translate" toggle is inactive.

### 7.5 Save

Scroll down, write a commit message such as `Set D1 ID and enable R2`, and click **Commit changes**.

### 7.6 Full config for reference

After editing, your `wrangler.toml` should look like this (`[vars]` are initial defaults; you can change them later in the admin Settings):

```toml
name = "cf-kefu-chat"
main = "src/index.js"
compatibility_date = "2025-04-01"
workers_dev = true

[assets]
directory = "./public"
binding = "ASSETS"

[[d1_databases]]
binding = "DB"
database_name = "kefu01_db"
database_id = "YOUR-DATABASE-ID"
migrations_dir = "migrations"

[[r2_buckets]]
binding = "BUCKET"
bucket_name = "kefu01-files"

[ai]
binding = "AI"

[vars]
SHOP_NAME = "在线客服"
AGENT_NAME = "客服"
WELCOME_MESSAGE = "您好！欢迎光临，请问有什么可以帮您？"
MAX_IMAGE_MB = "5"
RECALL_WINDOW_SEC = "120"

[observability]
enabled = true
```

---

## 8. Step 5 — Connect Cloudflare to your GitHub fork and deploy

### 8.1 Start the import flow

1. Cloudflare left menu → **Workers & Pages**
2. Click **Create** (top right)
3. Choose the **Workers** tab
4. Choose **Import a repository** (some accounts show **Connect to Git** or **Workers Builds**)

### 8.2 Authorize GitHub and pick your fork

1. The first time, GitHub asks for authorization → click **Connect GitHub** and approve the Cloudflare GitHub App
2. For repository access, choose **Only select repositories** and pick the `kefu01-chat` fork you just created
3. Back in Cloudflare, select `YOUR-USERNAME/kefu01-chat` and branch `main`

> If both the author's repository and your fork appear in the list, **pick the one under your username** — otherwise your `database_id` won't be used.

### 8.3 Deployment parameters

| Field | Value |
| --- | --- |
| Worker / project name | `cf-kefu-chat` (must match `name` in `wrangler.toml`) |
| Production branch | `main` |
| Root directory | `/` or leave empty |
| Build command | `npm install` |
| Deploy command | `npx wrangler deploy` (usually the default) |

### 8.4 Deploy

Click **Deploy / Save and Deploy** and watch the build log:

```
Cloning repository
npm install
npx wrangler deploy
Success / Deployed
```

This takes about 1–3 minutes. When it finishes, Cloudflare shows your address:

```
https://cf-kefu-chat.YOUR-SUBDOMAIN.workers.dev
```

- Visitor page: the address itself (`/`)
- Agent console: the address plus `/agent`
- English visitor page: the address plus `/?lang=en` (English browsers switch automatically)

> If Cloudflare says you don't have a `workers.dev` subdomain yet, go to Workers & Pages home → **Change your workers.dev subdomain**, choose a globally unique name (e.g. `kefu-yourname`), save, then come back for the address.

> One GitHub account can fork any number of projects, but **Worker names must be unique inside one Cloudflare account**. To run two chat systems, change `name` in `wrangler.toml` to `cf-kefu-chat-2` (and use the same project name in Cloudflare).

---

## 9. Step 6 — First visit and set the agent passcode

1. Open `https://YOUR-ADDRESS/agent`
2. **Agent name**: the name visitors see, e.g. `James` or `小旗`
3. **Agent passcode**: at least 4 characters, e.g. `kefu2026`
4. Click **Enter workbench / 进入工作台**

⚠️ **The passcode you enter this first time becomes the system passcode.** Every agent signs in with it later. If you forget it, see section 16.2.

Inside the console, the **Settings** button (bottom-left) lets you change:

| Setting | What it does |
| --- | --- |
| Shop name | Name shown at the top of the visitor page |
| Agent name / avatar | Name and avatar shown on your replies |
| Auto welcome message | Whether a new visitor gets an automatic greeting and what it says |
| Closing message | Message sent when you click "End conversation"; optional auto-close after N silent minutes |
| Same-IP conversation reuse | A returning visitor with the same IP continues the old conversation; includes "merge duplicate conversations" |
| Keyword auto-replies | Online and offline rule sets, one `keyword=reply` per line |
| Message push | Six channels: ServerChan, PushPlus, DingTalk, WeCom, Bark, and Telegram — use any number |
| International / multilingual | Contact form mode, English welcome / closing text, auto-translate toggle |
| Storage usage | Used space, estimated remaining messages, auto-clean days |

Finally, share the visitor URL (`https://YOUR-ADDRESS/`, **without `/agent`**) with your customers. For overseas customers, send `https://YOUR-ADDRESS/?lang=en`.

---

## 10. Post-deploy checklist

Go through these in order; if all pass, the deployment is complete:

| # | Check | How | What you should see |
| --- | --- | --- | --- |
| 1 | Health check | Open `https://YOUR-ADDRESS/api/health` | `"version":"v4.4-2026-12-21"` and `"ai":true` |
| 2 | R2 active | Same response, `"storage"` field | `"r2+d1"` if R2 enabled, otherwise `"d1"` |
| 3 | Visitor page | Open `/` | Chat box and welcome message appear (not stuck on "Connecting…") |
| 4 | Agent console | Open `/agent` | Two fields: agent name + passcode |
| 5 | Text message | Visitor sends a message; agent page stays open | Message appears on the agent side within ~2 seconds |
| 6 | Image message | Visitor clicks the image button and picks a photo | Both sides see it; click to view full screen |
| 7 | Read / recall | Send a message, check status, recall within 2 minutes | "Unread" → "Read"; recall notice on both sides |
| 8 | Closing message | Agent clicks "End conversation" | Visitor receives the closing message and a "conversation ended" notice |
| 9 | Same-IP reuse | Clear site data in the same browser and reload | Same conversation continues; no duplicate conversation |
| 10 | Push (optional) | Configure a channel (e.g. Telegram) and have a visitor send a message | Notification arrives on your phone / group |
| 11 | English visitor UI | Open `/?lang=en` | UI switches to English; contact form shows Email / WhatsApp / Telegram |
| 12 | Auto-translate | Enable "Auto translate" in Settings, send a message from the English visitor page | Agent console shows a Chinese translation with a "View original" link |

---

## 11. International / foreign-trade features setup

1. **Turn on auto-translation**: `wrangler.toml` already binds `[ai] binding = "AI"`. In the console open **Settings → International / Multilingual → Auto translate (EN ⇄ ZH)** and save. English visitor messages show a Chinese translation in the agent console (with "查看原文" to view the original); your Chinese replies are shown to the English visitor in English (with "Show original"). Since v4.1 the translation direction also follows the message itself: if a visitor types English, it is translated into Chinese for you even when their page is in Chinese, and the conversation is remembered as English so your Chinese replies are translated back. Below the switch in **Settings → Auto translate** there is a **测试翻译 (Test translation)** button plus a record of the last successful / failed translation.
2. **English welcome / closing message**: fill in "English welcome message" and "English closing message" in the same section. If left empty, the Chinese text is used (and translated automatically when auto-translate is on).
3. **Contact form**: choose Auto (Chinese visitors = domestic form, English visitors = international form), Domestic, or International. The international form collects Email / WhatsApp / Telegram; they appear in the conversation info bar, CSV export and push notifications.
4. **English visitor URL**: send `https://YOUR-ADDRESS/?lang=en` to overseas customers, or simply send the main URL — English browsers switch to English automatically. `?lang=zh` forces Chinese.
5. **Telegram push** (recommended for foreign trade):
   - In Telegram, search **@BotFather** → send `/newbot` → follow the prompts → copy the **Bot Token** (looks like `123456789:AAH...`)
   - Search **@userinfobot** → send any message → copy your numeric **Chat ID**
   - Send `/start` to your new bot once (otherwise the bot cannot message you first)
   - In the console: **Settings → Message push → Enable push**, fill in ⑥ Telegram Bot Token and Chat ID, save
   - Ask a visitor to send a message to test — your Telegram should notify you

---

## 12. Bind your own domain (optional)

Prerequisite: the domain is already hosted on Cloudflare (its nameservers point to Cloudflare).

1. Workers & Pages → select `cf-kefu-chat` → **Settings**
2. Under **Domains & Routes** → **Add Custom Domain**
3. Enter a subdomain, e.g. `chat.yourdomain.com` (or the root domain)
4. Save. Cloudflare adds the DNS record and issues the certificate automatically; live within minutes

Then:

- `https://chat.yourdomain.com/` — visitor page
- `https://chat.yourdomain.com/agent` — agent console

> One hostname can only bind to one Worker; don't reuse the same hostname on several Workers.

---

## 13. How to update later (Sync fork)

Because you deployed by Fork, updating is one click:

1. Open your fork's home page
2. If the author has released updates, GitHub shows: `This branch is X commits behind xqdjwz:main`
3. Click **Sync fork → Update branch**

⚠️ **Watch out for `wrangler.toml` conflicts**: because you changed `database_id` (and maybe uncommented R2), syncing may report a conflict in this file. Rules:

- **Keep your own `database_id` and `bucket_name`**; merge only what the author added
- If you are unsure how to resolve a conflict, keep your `wrangler.toml` version and copy the author's other updated files (`src/`, `public/`, new `migrations/*.sql`) manually into your fork
- After syncing v4.0, make sure `wrangler.toml` contains the `[ai]` + `binding = "AI"` lines (add them above `[vars]` if missing). If your account doesn't support Workers AI, comment them out — everything else still works

Once synced, Cloudflare rebuilds and redeploys automatically. No button to press.

> You can Watch the repository without forking to get update notifications, but then you would have to sync the code by hand — Fork is simpler.

---

## 14. Troubleshooting

### 14.1 Auto-translate seems not working / agent avatar upload not showing

**I turned on auto-translate, but everything still looks Chinese**

- Visitor writes English and the agent bubble shows **Chinese with a small 「查看原文 / 查看译文」 link** → translation is working. The agent console UI itself is always Chinese. Your Chinese reply goes out to an English visitor as English (with "Show original").
- Visitor writes English and the agent bubble shows **the original English with no 「查看原文」 link** → translation is not running. Check:
  1. Open `https://YOUR-ADDRESS/api/health`: `"version"` should be `v4.4-2026-12-21` (or newer) and `"ai"` should be `true`.
  2. If `"ai": false`, make sure `wrangler.toml` in your fork still has `[ai]` and `binding = "AI"` (not commented out), commit, and wait for the automatic redeploy. Also enable Workers AI once in the Cloudflare dashboard (AI → Workers AI).
  3. In the console open **Settings → Auto translate**, click **测试翻译**. A red message shows the exact reason of the last failure (for example Workers AI not enabled or quota used up).
  4. Make sure the auto-translate switch is ON and saved, then ask the visitor to send a new English message.

**I uploaded an agent avatar but it did not change**

Fixed in v4.1: the avatar appears immediately in the agent chat window and settings preview, and visitors see it after refreshing (each upload gets a new file name, so browser/CDN caches cannot serve the old picture). The browser also crops the image to a 256×256 JPG before uploading, so large phone photos work without R2. If you still run v4.0, use **Sync fork** to update.

| Symptom | Cause | Fix |
| --- | --- | --- |
| `D1 not bound` / 500 / "database not found" | `database_id` in `wrangler.toml` is still the author's example value or is wrong | Replace it with your own Database ID in your fork, commit, then Worker → Deployments → Retry |
| Build log: `Could not find wrangler.toml` | Wrong root directory, or file not in the root | Root directory `/`; `wrangler.toml` must sit next to `src` |
| Build log: `Authentication error` / `10000` | Cloudflare–GitHub authorization expired | Worker → Settings → Build → reconnect GitHub |
| Deploy fails: `bucket not found` / `Cannot find bucket` | Bucket name doesn't match `bucket_name`, bucket not created, or R2 not enabled | Check section 6.3; if you don't use R2, comment the three `[[r2_buckets]]` lines again |
| Deploy fails with R2 permission / `not entitled` | R2 is not enabled on the account | Enable R2 (free plan) on the R2 page, or comment out the R2 lines |
| Deploy fails mentioning `AI` / binding | Account doesn't support Workers AI yet | Comment out `[ai]` and `binding = "AI"`; everything except auto-translate works |
| `/api/health` returns `server_error` | D1 not bound correctly, or the ID points to another empty database | Verify the ID; make sure it's the database you created in Step 2 |
| Stuck on "Connecting to support…" | API returns 500 (see above) | Open `/api/health` and read the error message |
| Old UI / missing buttons / no new settings | Cloudflare or browser cached old static files | Hard refresh (Ctrl+F5); Cloudflare → Caching → Purge Everything |
| Auto-translate toggle greyed out / not working | No `[ai]` binding in `wrangler.toml`, or account lacks Workers AI | Add `[ai]` + `binding = "AI"` and redeploy; check `"ai":true` in `/api/health` |
| Login says "wrong passcode" | A passcode was set before | Reset it (section 16.2) |
| "Image too large" | Single image exceeds the limit | Without R2 keep under 700 KB (the page auto-compresses); with R2 up to 5 MB |
| Messages don't show on the other side | One side is on a proxy or cached old page | Hard refresh, clear cache, wait 2 seconds for polling |

Logs: Cloudflare → Workers & Pages → `cf-kefu-chat` → **Logs**. Errors are printed there in real time.

---

## 15. Free tier and costs

Everything fits in Cloudflare's free plan — normal small-shop usage costs **$0**:

| Item | Free allowance | This project's usage |
| --- | --- | --- |
| Workers | 100,000 requests / day | Visitor page polls every 2 s → ~43k requests/day if left open all day; agent console similar. Both open ≈ 86k/day |
| D1 storage | 5 GB (shared per account) | Text is ~300–400 bytes per message; without R2, images dominate |
| D1 reads | 5 million rows / day | Far beyond normal chat usage |
| D1 writes | 100,000 rows / day | ~2 rows per message — plenty for daily use |
| R2 storage | 10 GB / month | ~400 KB per compressed image → ~25,000 images |
| R2 reads (Class B) | 10 million / month | Counted only when images are viewed |
| R2 writes (Class A) | 1 million / month | Counted only on image upload |
| R2 egress | Free, unlimited | No charge for image delivery |

**The limits to watch are "100k requests/day" and "100k writes/day"** — both reset daily:

- Close the agent console tab when you're not working; no polling = no requests
- To save more: change `POLL_VISIBLE = 2000` near the top of `public/assets/chat.js` to `3000` (one open page drops to ~29k requests/day)
- When the tab is in the background the code already backs off to every 8 seconds (`POLL_HIDDEN`)

> If you exceed R2's free tier, pay-as-you-go is cheap (storage $0.015/GB/month, writes $4.50/million, reads $0.36/million, egress free). To guarantee zero cost, stay on the free plan and keep an eye on usage.

---

## 16. Backup, forgot passcode, reset data

### 16.1 Back up chat history

In the agent console click **Export** on a conversation to download a CSV (opens in Excel / Numbers / Google Sheets). For a full dump:

1. Cloudflare → Storage & Databases → D1 → `kefu01_db`
2. Open **Console** and run:

```sql
SELECT id, conv_id, sender, sender_name, type, body, created_at FROM messages ORDER BY id;
```

Copy the result to keep it; the database detail page also has an **Export** button for the whole database.

### 16.2 Forgot the agent passcode

Run this in the D1 console:

```sql
DELETE FROM settings WHERE key = 'passcode_hash';
DELETE FROM agents;
```

Then open `/agent` again, enter a name + new passcode to re-initialize. **Chat history is not lost.**

### 16.3 Clear all chats (keep settings and passcode)

```sql
DELETE FROM messages;
DELETE FROM conversations;
DELETE FROM files;
DELETE FROM visitor_links;
```

---

## 17. Appendix — Embed the chat widget on your website

The project ships `public/embed.js`. Two ways, neither needs any backend change on your site.

**① Floating button (recommended)** — add to every page:

```html
<script>
window.cfKefuConfig = {
  url: "https://YOUR-WORKER.workers.dev",  // no trailing slash
  btnText: "Chat with us",
  btnColor: "#ff4a1f",
  position: "right"                        // "right" or "left"
};
</script>
<script src="https://YOUR-WORKER.workers.dev/embed.js"></script>
```

**② iframe on a "Contact us" page**:

```html
<iframe src="https://YOUR-WORKER.workers.dev/?lang=en"
        style="width:100%;height:640px;border:0;border-radius:12px"></iframe>
```

Visitors who arrive through the embed are recorded with **Source: the page URL on your site**, so you can tell which site they came from.

---

## Finally

- Once deployed, come back and click **Star** ⭐ on the repository so more people can find it
- If something goes wrong, check section 14 first, then the Worker's live logs
- All data lives in **your own** Cloudflare account — the author cannot see or access it

Happy launching 🎉