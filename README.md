# Adinexis Website

A full-stack website for Adinexis — built with Node.js, Express, EJS, and a real
SQLite database. The contact form actually writes to a database, there's a
password-protected dashboard to view leads, and every WhatsApp button is wired
to Arpit's and Jainam's real numbers with a pre-filled message.

**Design register:** enterprise IT-services (the visual language of IBM, TCS,
Wipro) — corporate navy/blue palette, IBM Plex Sans/Mono typography, structured
grid layouts, and a deliberately large, high-contrast WhatsApp contact strip
under the nav on every page so the fastest way to reach a founder is never more
than one glance away.

**Smooth & user-friendly by default:**
- A signature animated automation pipeline on the homepage — manual-work icons flow through a pulsing "Adinexis Engine" node and emerge as completed, checked-off output, in continuous ambient motion (built in pure SVG/CSS, no images)
- Each of the four service pages carries its own compact, contextual version of that same motif — e.g. "Tickets piling up → Resolved by agent" on the AI Automation page, "Scattered spreadsheets → Single source of truth" on ERP — so the motion always means something specific to that page, not a copy-pasted decoration
- A short, deliberate fade transition between pages on internal navigation, so moving around the site feels like one continuous experience rather than separate page loads
- Staggered page-load entrance animation on the hero text and a subtle cursor-following tilt on the service-lines panel
- Icon badges lift, rotate slightly, and pick up a soft glow on hover across every card sitewide
- Scroll-reveal animations on every section (fades/slides in as you scroll, respects `prefers-reduced-motion`)
- Animated number counters on hero stats
- A sticky scroll-progress bar and a "back to top" button on every page
- Real-time form validation — fields turn green/red as you type, with inline guidance, not just on submit
- Smooth animated mobile menu, sticky header, and active-link underline sweep
- Click-to-copy on phone numbers with a confirmation tooltip
- Loading spinner + toast-style success/error messages on the contact form
- Full keyboard accessibility: skip-to-content link, visible focus rings, semantic landmarks

---

## What's actually "fully working" here, and what needs a small extra step

Being straight about this matters more than sounding impressive, so here's exactly
where things stand:

| Feature | Status |
|---|---|
| All pages (Home, Services x4, About, Contact) | ✅ Live and working |
| Contact form → real database | ✅ Working right now, tested |
| Admin dashboard to view leads | ✅ Working — password protected |
| WhatsApp click-to-chat (Arpit & Jainam) | ✅ Working right now, zero setup, zero cost |
| WhatsApp **auto-reply bot** | ⏳ Needs a Meta Business verification (see below) — code is ready, just needs your credentials |
| Going live on the internet (a real URL) | ⏳ Needs ~10 minutes on a free host (steps below) |

The reason it's split this way: a true WhatsApp bot requires a Meta-approved
WhatsApp Business Platform account, which needs business verification and
takes Meta a few days to approve — that's outside anyone's control, including
mine. Everything else is done and tested.

---

## Run it locally right now

```bash
npm install
cp .env.example .env
npm start
```

Visit `http://localhost:3000`. Leads land in `data/adinexis.sqlite` and show
up at `http://localhost:3000/admin` (username: anything, password: whatever
you set as `ADMIN_PASSWORD` in `.env`).

---

## Going live (free, ~10 minutes) — Render.com

This is the easiest free option for a Node + database app like this one.

1. Push this folder to a GitHub repo (private is fine).
2. Go to [render.com](https://render.com) → New → Web Service → connect your repo.
3. Settings:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
4. Add environment variables (Render dashboard → Environment):
   - `ADMIN_PASSWORD` → pick something only you and Arpit know
5. **Important — add a persistent disk** (Render dashboard → Disks) mounted at
   `/data`, and update `models/db.js`'s `DATA_DIR` to point there. Without
   this, leads are lost every time Render restarts the app (free tier sleeps
   after inactivity). This is a one-line change — message me if you want it
   done before you deploy.
6. Deploy. Render gives you a live URL like `adinexis.onrender.com` immediately.
7. Point your domain (`adinexis.com`) at it via a CNAME record once you own
   the domain — Render's docs walk through this under "Custom Domains."

Railway.app and Cyclic.sh work almost identically if you'd rather use those.

---

## Upgrading WhatsApp from "click-to-chat" to a real auto-reply bot

Right now, WhatsApp buttons open a real chat with a pre-filled message — genuinely
useful, completely free, and live immediately. To get an actual bot that
auto-replies instantly without a human:

1. Create a [Meta for Developers](https://developers.facebook.com) account.
2. Create an app → add the **WhatsApp** product.
3. Verify your business (Meta requires this — usually a few days).
4. Get a permanent access token + phone number ID.
5. Drop them into `.env`:
   ```
   WHATSAPP_CLOUD_API_TOKEN=your_token_here
   WHATSAPP_PHONE_NUMBER_ID=your_number_id_here
   ```
6. Restart the server. `utils/whatsapp.js` activates automatically — no other
   code changes needed. Every new website lead will instantly ping both
   founders on WhatsApp the moment it's submitted.

There's a real per-message cost after Meta's free tier, so this is worth doing
once there's actual lead volume worth automating — exactly the "earn the next
step" approach already in your Week 1 plan.

---

## Project structure

```
adinexis/
├── server.js              # Express app entry point
├── models/db.js            # SQLite (sql.js) — leads + ROI calculator data
├── routes/contact.js       # Contact form + ROI calculator API
├── routes/admin.js         # Password-protected leads dashboard
├── middleware/adminAuth.js # Basic Auth gate for /admin
├── utils/whatsapp.js       # wa.me links now; Cloud API bot stub for later
├── views/                  # EJS templates (one per page)
├── public/css/style.css    # Full design system
├── public/js/main.js       # Form handling, ROI calculator, nav toggle
└── data/adinexis.sqlite    # Created automatically — your leads live here
```

## Updating content later

- **Service/process copy:** edit the relevant file in `views/`.
- **Colors/fonts:** all defined as CSS variables at the top of
  `public/css/style.css` — change once, applies everywhere.
- **Founder numbers:** `utils/whatsapp.js`, top of the file.
