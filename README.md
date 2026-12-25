# 🩸 LifeDrop — Blood Donor Management System

A simple, good-looking **Blood Donor Management System** website. Find blood donors by blood group and city, register as a donor, and send urgent blood requests — all from one page.

> Built with a focus on **UI/UX**: clean design, fast search, and forms that just work. No backend, no build step.

## ✨ Features

- **Hero search** — pick a blood group + city and jump straight to matching donors
- **Live availability** — donor count for all 8 blood groups (O+, O−, A+, A−, B+, B−, AB+, AB−), click a group to filter
- **Donor search & filters** — search by name, filter by blood group / city, "available only" toggle
- **Donor cards** — blood group chip, city, age, availability status, and who they can donate to
- **Eligibility logic** — donors become eligible again 90 days after their last donation
- **Register as a donor** — validated form; your card appears instantly in search (saved in `localStorage`)
- **Request blood** — validated form with urgency levels; instantly shows how many compatible donors are available
- **Login / Sign up** — frontend-only auth (no backend, no Supabase): create an account or log in on `login.html`, session persists in `localStorage`, nav shows your name + Logout. Demo account: `demo@lifedrop.in` / `demo123`
- **Contact modal** — tap a donor to call / email them (contact details are shown after login)
- **How it works + eligibility checklist + FAQ**
- **Fully responsive** — works on mobile, tablet and desktop

## 🛠️ Tech Stack

| Part | Technology |
|---|---|
| Structure | HTML5 |
| Styling | CSS3 (custom properties, grid, flexbox, animations) |
| Logic | Vanilla JavaScript |
| Storage | Browser `localStorage` (demo data — no server) |
| Fonts | Google Fonts (Inter) |

## 📁 Project Structure

```
Blood-Donor-Management-System/
├── index.html        # Homepage structure
├── login.html        # Login / Sign up page
├── CODE_GUIDE.md     # File-by-file explanation (for faculty/viva)
├── css/
│   ├── base.css       # Colours (variables), reset, nav, buttons
│   ├── home.css       # Hero, availability, donor cards, FAQ, footer
│   ├── forms.css      # Register + request forms
│   ├── modal.css      # Toast + donor contact popup
│   ├── auth.css       # Login page styling
│   └── responsive.css # Mobile/tablet media queries
└── js/
    ├── data.js     # Blood groups, compatibility, sample donors, storage
    ├── utils.js    # Helpers: eligibility (90 days), toast, validation
    ├── auth.js     # Sign up / login / logout (localStorage, no backend)
    ├── donors.js   # Render stats/availability/donor cards, search/filter
    ├── modal.js    # Donor contact popup (login-gated)
    ├── forms.js    # Register + request form logic
    ├── login.js    # Login page tabs/submit/demo button
    └── main.js     # Wiring + first render (loaded last)
```

## 🚀 How to Run

No installation needed.

**Option 1 — just open it**
Double-click `index.html` in your browser.

**Option 2 — local server (recommended)**
```bash
# Python
python -m http.server 8000
# then open http://localhost:8000

# or Node
npx serve .
```

## 🌐 Deploy

This is a static site, so it deploys anywhere:

- **GitHub Pages** — repo Settings → Pages → deploy from `main` branch
- **Vercel / Netlify** — import the repo, no build settings needed

## 📝 Notes

- Sample donors are included so search works immediately. New registrations and requests are stored in your own browser (`localStorage`) — clearing browser data resets them.
- **Login is a frontend-only demo** — accounts are stored in your browser's `localStorage` with a lightly hashed password. There is no server/database (no Supabase), so it is **not secure for production**; a real site needs proper backend authentication. Demo account: `demo@lifedrop.in` / `demo123`.
- O− is the universal red-cell donor type; AB+ is the universal recipient.
- Blood-group compatibility shown is a guide; hospitals always cross-match before transfusion.

## ❤️ Donate blood, save lives

One donation takes about 15 minutes and can save up to three lives.
