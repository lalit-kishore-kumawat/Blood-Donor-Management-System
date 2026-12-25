# 📖 LifeDrop — Code Guide (for explaining to faculty)

The code is split into small files. Each file does **one job**, so you can
open any file and explain only that part. There is no framework and no build
step — plain HTML, CSS and JavaScript, loaded with normal `<link>` and
`<script>` tags. All JS files share global variables/functions, so the
**order of script tags matters** (data first, `main.js` last).

## File map — what to say for each file

### Pages (HTML)
| File | What it does | Say this |
|---|---|---|
| `index.html` | Homepage structure: nav, hero search, availability, donor search, register/request forms, FAQ, footer, contact popup | "This is only the structure/content. Styling is in `css/`, behaviour is in `js/`." |
| `login.html` | Login / Sign-up page structure with tabs (no demo account — users sign up) | "Separate page for login; its logic is in `js/login.js` + `js/auth.js`." |

### Styles (`css/` — loaded in this order)
| File | What it does | Say this |
|---|---|---|
| `css/base.css` | Colour variables (`--red` etc.), reset, nav bar, buttons | "Theme colours are CSS variables defined once here and reused everywhere." |
| `css/home.css` | Hero, availability cards, donor cards/filters, steps, FAQ, footer | "All homepage section styling." |
| `css/forms.css` | Register + request form cards, inputs, error text | "Form styling only." |
| `css/modal.css` | Toast message + donor contact popup | "Popup styling. `[hidden]{display:none!important}` keeps the popup hidden until Contact is clicked." |
| `css/auth.css` | Login page card, tabs, password eye button, user chip | "Login page styling." |
| `css/responsive.css` | Media queries for tablet/mobile (hamburger menu) | "Loaded last; below 900px layout becomes single-column." |

### Logic (`js/` — loaded in this order on index.html)
| File | What it does | Say this |
|---|---|---|
| `js/data.js` | 8 blood groups, `CAN_DONATE_TO` + `CAN_RECEIVE_FROM` + `isCompatible()`, 16 sample donors, `cleanDonor()` sanitiser, `store` (localStorage) | "Compatibility is one table + one safety function. Corrupted/wrong-group records are dropped on load." |
| `js/utils.js` | Helpers: `$`, `esc`, `initials`, `eligibility`, `toast`, `validPhone` | "Small reusable helpers. Eligibility = 90 days after last donation." |
| `js/auth.js` | Sign up / login / logout / session in localStorage, nav login state. **No demo account** (old one is purged from storage) | "Every user creates their own account; a shared known login would expose donor contacts." |
| `js/donors.js` | Render stats, availability, donor cards; search/filter with exact/compatible labelling | "Group filter = group patient needs; only `isCompatible()` donors appear, exact first." |
| `js/modal.js` | Donor contact popup; phone/email only after login | "Contact details are gated — logged-out users get a login prompt." |
| `js/forms.js` | Register + request validation (group whitelist, age, weight, dates, duplicates, report-confirmation checkbox); exact/compatible counts | "Wrong details are blocked at entry and flagged as self-declared after." |
| `js/login.js` | login.html only: tabs, show/hide password, submit, safe redirect | "Connects the login page UI to `auth.js`." |
| `js/main.js` | Wires filters/hero search/hamburger; first `renderAll()` on load | "Loaded last because it uses everything above; starts the homepage." |

> Old `style.css`, `app.js`, `auth.js` in the root are now just pointer
> comments — the real code lives in `css/` and `js/`. They can be deleted
> from GitHub later; nothing links to them.

## How a search flows (good demo explanation)
1. User picks group/city in hero (`index.html`) → submit handled in `js/main.js`.
2. `main.js` copies values into the filter controls and calls `renderDonors()`.
3. `filteredDonors()` in `js/donors.js` filters the `donors` array from `js/data.js`,
   checking `eligibility()` from `js/utils.js` if "available only" is on.
4. `renderDonors()` generates donor-card HTML; Contact button opens `js/modal.js`.

## Likely faculty questions — short answers

**Why localStorage instead of a database?**
This is a frontend/UI-UX project with no backend. localStorage lets registrations,
requests and accounts persist in the browser for demo. A real system would use a
server + database (e.g. Node/MySQL or Supabase) so data is shared across users.

**How does login work without a backend? What are its limits?**
Sign-up saves `{name, email, hashed password}` in localStorage; login compares the
hash and stores the email as the session. Limits: accounts exist only in that
browser, anyone with device access could inspect storage, and the hash is a simple
demo hash — so it is **not secure for production**. Real auth needs a server.

**Why is O− the universal donor and AB+ universal recipient?**
O− red cells have no A/B/Rh antigens, so they can be given to all 8 groups.
AB+ has all antigens, so it can receive from all groups. This table is
`CAN_DONATE_TO` in `js/data.js`; hospitals still cross-match before transfusion.

**What is the 90-day rule?**
After donating whole blood, a donor should wait about 90 days before donating
again. `eligibility()` in `js/utils.js` computes days since `lastDonation`;
under 90 → "Eligible in X days", otherwise available.

**How does the request form find matching donors?**
It filters donors with `isCompatible(donor.group, patientGroup)` who are
eligible today, then splits exact group vs other compatible groups and
counts same-city donors separately (`js/forms.js`). The "See matching
donors" link sets the same group filter, so incompatible donors never appear.

**What if someone enters the wrong blood group? (safety logic)**
Several layers: (1) blood group is a dropdown of only the 8 real groups —
free text is rejected in code (`GROUPS.includes(...)`); (2) registration
requires ticking "my blood group is correct as per my blood report";
(3) registered cards are labelled "Self-declared — not medically verified"
and sample donors are labelled as example data (no "verified donor" claims);
(4) search/request only ever show/count compatible donors, labelled exact
vs compatible; (5) corrupted localStorage records with invalid groups are
dropped on load (`cleanDonor`); (6) footer/forms/modal warn that the
hospital must lab-test and cross-match before transfusion. A website can
reduce wrong entries, but only a lab test can verify a blood group.

**Why is there no demo account?**
A shared account with a publicly known password would let anyone log in and
see donor phone numbers, defeating the login gate. Every user signs up with
their own email; the previously seeded demo account is deleted from
localStorage by `js/auth.js` so it cannot be used again.

**How is the site responsive?**
CSS grid/flexbox with `auto-fit` columns, plus media queries in
`css/responsive.css`: under 900px the hero/forms stack and nav becomes a
hamburger menu; under 520px form rows stack.

**How do you prevent broken HTML from user input?**
`esc()` in `js/utils.js` escapes `< > & " '` before inserting names/cities
into the page, so typed HTML shows as text instead of executing.

**Where is data stored? What happens on refresh / clearing browser data?**
Donors, requests, users and session are JSON in localStorage
(`lifedrop_donors`, `lifedrop_requests`, `lifedrop_users`, `lifedrop_session`).
Refresh keeps them; clearing site data resets to the 16 sample donors.

**Why split into many files instead of one?**
Separation of concerns: structure (HTML), presentation (CSS by section),
behaviour (JS by feature). Each file is small, easier to explain, debug and
reuse — e.g. `auth.js` is shared by both pages.
