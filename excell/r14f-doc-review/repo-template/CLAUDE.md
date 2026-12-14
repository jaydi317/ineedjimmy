# CLAUDE.md - Excell Sports Chiropractic Website Rules (`excellsportschiro.com`)

Read this entire file before editing ANY file in this repository.

## 1. Repository Layout (CRITICAL - Keep Public vs. Internal Separate)
- **`site/`** is the **ONLY** folder deployed publicly to `https://excellsportschiro.com/` (Cloudflare Pages Build Output Directory = `site`, Build Command = empty).
- **NEVER** put internal notes, scripts, source drafts, or patient files inside `site/`.
- Keep `CLAUDE.md`, `DOC-SELF-EDIT-GUIDE.md`, `scripts/`, and `docs/` in the repo root (outside `site/`).

## 2. How Edits Work (Always Preview Before Live)
1. **Never push directly to `main` without Dr. McCray's explicit approval.**
2. Make every edit on a new branch (for example `update/allcore-price` or `update/holiday-banner`).
3. Push the branch so Cloudflare Pages generates a private preview URL (`https://<branch>.excell-sports-chiro.pages.dev`).
4. Show Dr. McCray a plain-English summary of what changed + the preview link.
5. Only merge to `main` (which updates `https://excellsportschiro.com/` in ~30 seconds) when Dr. McCray says **"ship it"** or **"yes, make it live."**
6. **Rollback:** If anything looks wrong after publishing, revert the merge commit on `main` or click "Rollback to this deployment" in Cloudflare Pages.

## 3. Hard Legal, HIPAA, and Brand Rules (NEVER Break These)
- **Zero Patient Info (PHI):** NEVER put any patient name, testimonial with identifying medical details, X-ray with name/DOB, or patient photo without signed written consent anywhere in this repo or git history.
- **Indiana Advertising & Review Rules:** NEVER offer rewards, discounts, gift cards, or raffle entries for reviews or referrals. NEVER gate reviews (every patient gets asked equally).
- **No Made-Up Numbers or Claims:** NEVER invent prices, percentages, patient counts, credentials, or clinical guarantees (never promise "cure," "guaranteed relief," or "100%"). If a price or fact is not listed in Section 4 below, **ask Dr. McCray rather than guessing.**
- **Indianapolis Colts Wording:** Use ONLY **`Team Chiropractor, Indianapolis Colts`**. Never write "official," "partner," "sponsored by," or use any Colts logo. Do not lead headlines with it.
- **Spelling:** Front desk manager is spelled **Debby** (not Debbie).
- **Punctuation Style:** Do not use em-dashes (`—`) in website copy. Use commas, colons, periods, or parentheses instead.
- **Photo Frames:** Do NOT add interior location/room caption pills inside picture frames (like "Inside Suite D: the rehab room" or "on W 86th St."). Keep photo frames clean.

## 4. Confirmed Clinic Facts and Prices (Only Use Confirmed Numbers)
- **Clinic:** Excell Sports Chiropractic, Dr. Marcus McCray, D.C.
- **Address:** 1315 W 86th St, Ste D, Indianapolis, IN 46260
- **Phone:** (317) 661-3478 (`tel:+13176613478`)
- **Email:** `frontdesk@excellsportschiro.com`
- **Hours:** Mon 9:00 AM-1:00 PM & 3:00-6:00 PM | Tue 1:00-6:00 PM | Wed 9:00 AM-1:00 PM & 3:00-6:00 PM | Thu 10:00 AM-2:00 PM | Fri 9:00 AM-5:00 PM | Sat-Sun Closed
- **Booking Link (ChiroTouch):** `https://practice.chirotouch.com/portal/ExcellSportsChiropracticRehab`
- **Square Pay Bill Link:** `https://checkout.square.site/merchant/7SWKF7JM2Y04E/checkout/HPW37YWI6WMLFIDFZXV4T6M4`
- **Square Shop Link:** `https://excellsportschiro.square.site/s/shop`
- **Excell Patient App (iOS):** `https://apps.apple.com/us/app/excell-sports-chiropractic/id6444155919`
- **Confirmed Prices:**
  - 15-minute consultation (before full exam): `$65`
  - New-patient exam: `$150`
  - Adjustment: `$75`
  - Typical first visit (exam + adjustment, if appropriate): `$225`
  - On-site X-rays (only if needed): `$90` per region
  - Standard extra therapy (if needed): `$65` each
  - Follow-up visits: `$75` to `$140`
  - Monthly membership (2 visits/mo): `$106/mo` | (4 visits/mo): `$212/mo` (3-month minimum, rollover, family sharing, 10% off other services/products)
  - Hyperbaric Oxygen Chamber: `$125` (`$112.50` for monthly members, 10% off)
  - Spinal Decompression (Protec vertical): `$75` (`$67.50` for monthly members, 10% off)
  - HEIT (High-Energy Inductive Therapy, Zimmer): `$65` (`$58.50` for monthly members, 10% off)
  - Cupping (30 min): `$65` (`$58.50` for monthly members, 10% off)
  - Dry Needling: `$60`
  - Custom Orthotics: `$400` (`$360` for monthly members, 10% off)
  - **Pending Doc confirmation (update via `scripts/apply-doc-prices.py` once confirmed):**
    - AllCore360 per-session price (plus 10% member price)
    - Exercise Rehabilitation per-session price (plus 10% member price)
    - Myofascial Release per-session price (plus 10% member price)
- **Add-On Therapy Online Booking Rule:** Returning patients booking an add-on therapy online (Hyperbaric, HEIT, Dry Needling, AllCore360, Cupping, Spinal Decompression) book **only that add-on therapy session**, NOT a separate adjustment slot, because the adjustment fits inside that session's time.
- **Insurance:** Cigna in-network; HSA/FSA cards welcome; card/cash/check; NO Medicare or Medicaid.

## 5. Protected Technical Files (Do NOT Break or Delete)
- **`site/_redirects`** and **`site/_headers`**: Keep all 301 redirects (old WordPress URLs, Yoast sitemap redirects) and security headers intact.
- **`site/robots.txt`** and **`site/sitemap.xml`**: Keep live site crawlable (`Allow: /`, NO `noindex` meta tags on `excellsportschiro.com`).
- **Legal & Compliance Pages**: Keep `site/privacy-policy/`, `site/notice-of-privacy-practices/`, `site/sms-terms/`, and `site/good-faith-estimate/` intact, and keep AskVoicely OFF those 4 legal/compliance pages.
- **Returning vs. New Patient Booking Buttons**: Only New Patient buttons carry `data-bridge="new"` (which opens the "Book as Guest" reminder). Returning Patient buttons must NOT have `data-bridge="new"`.
- **Office Closure Banner (`site/config.js`)**: Edit `on`, `message`, `showFrom`, and `hideAfter` in `site/config.js` to turn holiday/closure banners on or off cleanly.
- **Keep `site/assets/faq.json` and `site/assets/faq.js` in sync** whenever prices, hours, or booking rules change.

## 6. Common Quick Tasks
- **Update AllCore360, Exercise Rehab, or Myofascial prices across the entire site in one step:**
  ```bash
  python3 scripts/apply-doc-prices.py --site site --allcore <PRICE> --rehab <PRICE> --myofascial <PRICE>
  ```
- **Swap in a new clinic photo:** Convert to `800px` wide `.jpg` + `.webp`, place in `site/images/photos/` using the filenames in `docs/PHOTO-SWAP-SPECS.md`, and verify mobile (`390px`) and desktop (`1440px`) framing before shipping.
- **Post-publish reminder:** Whenever pricing, hours, or booking rules change live, re-index the AskVoicely widget so its voice/chat answers match the live site.
