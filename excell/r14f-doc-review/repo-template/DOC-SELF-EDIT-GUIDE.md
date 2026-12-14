# How Dr. McCray Updates `excellsportschiro.com` With Claude (10-Minute One-Time Setup + Daily Use)

Once this one-time 10-minute setup is done, you never have to wait on anyone to change a price, swap a photo, post an office closure banner, or tweak wording on your website. You just tell Claude in plain English, check a private preview link on your phone, and say **"ship it."**

---

## Part 1: One-Time Setup (10 Minutes Together - Jimmy + Dr. McCray)

### Step 1: Create Your Private GitHub Repo (2 minutes)
1. Sign in to **github.com** (or create a free account with `docmmccray@gmail.com`).
2. Click **+** (top right) -> **New repository**:
   - **Repository name:** `excell-website`
   - **Visibility:** **Private** (important!)
   - Click **Create repository**.
3. Go to **Settings -> Collaborators -> Add people** and invite Jimmy's GitHub username: **`jaydi317`** (so Jimmy and his team can help or back you up anytime).
4. Upload / push the contents of this `07-doc-github-repo-template/` folder into `excell-website` (`main` branch). *(Jimmy or Claude can push this initial seed for you the second you add `jaydi317`!)*

### Step 2: Connect Cloudflare Pages to GitHub (3 minutes)
*(Right now `excellsportschiro.com` uses manual zip uploads. Connecting Git turns on automatic previews and 30-second publishing!)*
1. Sign in to **dash.cloudflare.com** (Doc's Cloudflare account).
2. Go to **Workers & Pages -> Create -> Pages -> Connect to Git** (or switch the `excell-sports-chiro` Pages project to Git).
3. Authorize GitHub and select your private **`excell-website`** repository.
4. Set build settings:
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(leave completely blank)*
   - **Build output directory:** **`site`** *(IMPORTANT! This serves only your public website and keeps `CLAUDE.md` and scripts private!)*
5. Click **Save and Deploy**.
6. Once the test preview looks good, attach custom domains `excellsportschiro.com` and `www.excellsportschiro.com` to the Git-connected Pages project (removing them from the old manual-upload project first if Cloudflare asks).
   - **Note:** Your Google Workspace email records (MX, SPF, DKIM) do NOT change at all.

### Step 3: Connect Claude Code to Your GitHub Repo (2 minutes)
1. Go to **https://claude.ai/code** (included with Claude Pro / Max).
2. Click **Connect GitHub** and grant access to your **`excell-website`** repository.
3. Select **`excell-website`** as your active repository.
4. Claude automatically reads **`CLAUDE.md`** at the top of the repo every time you start a task, so it already knows all your clinic prices, Indiana rules, Colts wording, and the preview-before-live rule.

---

## Part 2: How You Make Any Change Yourself (30 Seconds)

Open **claude.ai/code**, select **`excell-website`**, and type (or dictate) what you want in plain English. Examples you can copy and paste:

### Example 1: Update Prices
> "Update the AllCore360 price to $XX, Exercise Rehabilitation to $XX, and Myofascial Release to $XX across every page and FAQ (with 10% off for monthly members) using `scripts/apply-doc-prices.py`. Show me the preview link before shipping."

### Example 2: Swap a Photo
*(Attach or upload your photo right in Claude Code)*
> "Replace the dry needling photo with this picture of me performing dry needling. Optimize it to 800px JPG and WebP, check phone and desktop framing, keep zero location labels inside the picture frame, and send me the preview link."

### Example 3: Turn On an Office Closure Banner
> "Update `site/config.js` so the office closure banner turns on from Jan 15 to Jan 19 with the message: 'Office closed Monday Jan 18 for MLK Day. Reopening Tuesday Jan 19 at 1:00 PM.' Send me the preview link."

### Example 4: Tweak Any Text or FAQ
> "On the First Visit page, add a sentence reminding patients to wear comfortable athletic shorts or pants for their exam. Show me the preview link first."

### When You Like the Preview Link
Reply simply:
> **"Looks great, ship it."**

Claude merges to `main`, Cloudflare updates `https://excellsportschiro.com/` in ~30 seconds, and every past version is saved if you ever want a 1-click rollback.

---

## Safety Net: What Happens If Something Looks Off?
- Tell Claude: **"Undo the last change and put the previous version back live."**
- Or text Jimmy (`jaydi317` is a collaborator on the repo and Admin on Cloudflare, so Jimmy's team can jump in anytime).
