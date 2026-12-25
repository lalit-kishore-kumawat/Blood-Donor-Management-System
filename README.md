# 🩸 LifeDrop — Blood Donor Management System

A simple, good-looking **Blood Donor Management System** website. Find blood donors by blood group and city, register as a donor, and send urgent blood requests — all from one page.

> Built with a focus on **UI/UX**: clean design, fast search, and forms that just work. No backend, no build step.

## ✨ Features

- **Hero search** — pick a blood group + city and jump straight to matching donors
- **Live availability** — donor count for all 8 blood groups (O+, O−, A+, A−, B+, B−, AB+, AB−), click a group to filter
- **Donor search & filters** — select the blood group the patient needs: **exact matches and compatible donors are shown and labelled; incompatible groups are never shown**
- **Donor cards** — blood group chip, city, age, availability status, and who they can donate to
- **Eligibility logic** — donors become eligible again 90 days after their last donation
- **Register as a donor** — validated form (group from dropdown of the 8 real groups, age 18–65, weight ≥45 kg, phone/email, no future last-donation date, no duplicates) + mandatory "blood group correct as per my blood report" confirmation; card is marked **self-declared / not medically verified**
- **Request blood** — validated form (units 1–20, needed-by not in past, phone, urgency); shows eligible exact + compatible donor counts and a cross-matching warning
- **Login / Sign up** — frontend-only auth (no backend, no Supabase, **no demo/shared account** — every user creates their own account): session persists in `localStorage`, nav shows your name + Logout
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
    ├── login.js    # Login page tabs/submit/redirect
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
- **Login is frontend-only** — accounts are stored in your browser's `localStorage` with a lightly hashed password. There is no server/database (no Supabase) and no demo account, so it is **not secure for production**; a real site needs proper backend authentication.
- O− is the universal red-cell donor type; AB+ is the universal recipient.
- **Safety:** donor details are self-declared (pre-loaded donors are sample/example data, not real people) and are labelled "not medically verified". This site only connects people — blood group must be confirmed by lab test and cross-matching at a hospital/blood bank before any transfusion. Never transfuse based only on website details.

## ❤️ Donate blood, save lives

One donation takes about 15 minutes and can save up to three lives.
