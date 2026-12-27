# PUTT UP 2U — SEO & Launch Checklist

All on-page SEO, WebP image optimization, Brotli/Gzip compression, `www` → non-`www` `301` redirects, lazy-loaded canvas chunking, unique regional landing pages, and SSR pre-rendering are built into the app. Use this checklist when switching onto `puttup2u.com.au` and launching off-site visibility.

---

## 1. Switch to Your Final Domain (`puttup2u.com.au`)

1. **Hostinger DNS** (on `puttup2u.com.au`):
   - `A` record: `@` → `160.238.36.39` (TTL `300`)
   - `A` record: `www` → `160.238.36.39` (TTL `300`)
2. **Coolify** (app `lzallwbdqy0dbdcpsbg5qwj1`):
   - Update Domains to: `https://puttup2u.com.au,https://www.puttup2u.com.au`
   - Set environment variable: `SITE_URL=https://puttup2u.com.au`
   - Click **Redeploy**. The Node server automatically rewrites **all** canonicals, JSON-LD `@id`/`url`/`image`, `og:url`, `og:image`, `twitter:image`, `/robots.txt`, `/sitemap.xml`, and `www` `301` redirects to `https://puttup2u.com.au`.
3. **Avoid building backlinks to `puttup2u.4pxl.com`:**
   - Optional: set `NOINDEX_STAGING=true` on staging while waiting for `puttup2u.com.au` to go live, then remove it once `SITE_URL=https://puttup2u.com.au`.

---

## 2. Google Search Console & Bing Webmaster Tools

1. **Google Search Console** (`https://search.google.com/search-console`):
   - Add property `https://puttup2u.com.au`.
   - Choose **HTML tag** verification, copy only the `content="..."` value.
   - Set Coolify env var: `GOOGLE_SITE_VERIFICATION=<token>` and redeploy.
   - Submit sitemap: `https://puttup2u.com.au/sitemap.xml`.
   - Use **URL Inspection → Request Indexing** for `/`, `/brisbane`, `/gold-coast`, `/sunshine-coast`, `/logan`, and `/ipswich`.
2. **Bing Webmaster Tools** (`https://www.bing.com/webmasters`):
   - Import directly from Google Search Console, or set `BING_SITE_VERIFICATION=<token>` in Coolify.
   - Confirm `/sitemap.xml` is processed cleanly (powers Bing, DuckDuckGo, and ChatGPT/Copilot discovery).

---

## 3. Google Business Profile (GBP) Copy-Paste Setup Kit

*(Service-area businesses rank #1 in Brisbane / Gold Coast / Sunshine Coast local map packs via GBP.)*

- **Business Name:** `PUTT UP 2U`
- **Primary Category:** `Party equipment rental service`
- **Secondary Categories:** `Event management company`, `Miniature golf course`, `Entertainment agency`
- **Service Areas:** Greater Brisbane, Logan, Ipswich, Gold Coast, Sunshine Coast (QLD)
- **Phone:** `0430 790 730`
- **Website:** `https://puttup2u.com.au`
- **Hours:** Mon–Sun `7:00 AM – 8:00 PM`
- **Description (copy-paste):**
  > PUTT UP 2U brings a pop-up mini golf course directly to your driveway, boardroom, lawn, or function hall across Greater Brisbane, Logan, Ipswich, the Gold Coast & Sunshine Coast. Choose 3, 6, or 9 modular turf greens with putters for juniors, youths, and adults, balls, scorecards, and pencils. Full-service setup & pack-up or DIY dry-hire pickup. Backed by $20M public liability insurance.

### GBP Services (with exact pricing)
1. **Compact 3-Hole Pop-Up Mini Golf** — From $340 AUD (10–25 guests)
2. **Social 6-Hole Circuit Mini Golf** — From $650 AUD (25–60 guests)
3. **Showcase 9-Hole Tour Mini Golf** — From $1,090 AUD (50+ guests)
4. **Keep It Overnight Extension** — +$95 AUD
5. **Sudden-Death Finale Bonus Hole** — +$70 AUD

### GBP Q&As to Seed
1. *What comes with a PUTT UP 2U booking?* — Your selected modular turf greens, obstacles, mixed-size putters, balls, scorecards, and pencils. Full-service hires also cover transport, setup, and collection.
2. *How far do you travel?* — Standard zone covers Brisbane, Logan, Ipswich, the Gold Coast, and the Sunshine Coast. Outside those borders, send your postcode for a straightforward travel rate.
3. *What’s the plan if the weather turns?* — Light drizzle won’t stop play. If heavy storms roll in, shift the greens undercover (we supply free soft indoor foam balls) or reschedule with a full credit.
4. *Do you hold public liability cover?* — Yes, $20 million public liability insurance meeting requirements for councils, schools, offices, and private venues.
5. *Is a bond payable?* — A refundable $200 security bond applies to every booking and is refunded promptly once everything returns accounted for and undamaged.

---

## 4. Email & Analytics Activation (Optional Coolify Env Vars)

- **Email delivery:** `RESEND_API_KEY` (or `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`), `MAIL_FROM`, `ADMIN_NOTIFY_EMAIL`
- **Analytics:** `UMAMI_WEBSITE_ID` (+ `UMAMI_SCRIPT_URL`), `PLAUSIBLE_DOMAIN`, or `GA4_MEASUREMENT_ID`
- Check live status anytime at `GET /api/health` (returns boolean flags only, never secrets).
