// ============================================================
// auth.js — Login / Sign-up / Logout WITHOUT any backend.
// Accounts + session are stored in localStorage.
// There is NO demo/shared account: every user signs up with
// their own email, so donor contact details are never exposed
// through a publicly known login.
// NOTE: frontend-only auth — not secure for production,
// a real site needs a server/database for authentication.
// ============================================================
// LifeDrop — frontend-only auth (localStorage, no backend / no Supabase)
// NOTE: This is for a student project only. Accounts live in this
// browser's localStorage and passwords are only lightly hashed, so this is
// NOT secure authentication for a real production site.
(function () {
  const USERS_KEY = "lifedrop_users";
  const SESSION_KEY = "lifedrop_session";

  // Simple non-cryptographic hash so plain passwords are not stored as-is.
  function hash(str) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    const s = "lifedrop$" + str;
    for (let i = 0; i < s.length; i++) {
      const ch = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
  }

  const normEmail = e => String(e || "").trim().toLowerCase();
  const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  function getUsers() {
    try {
      const v = JSON.parse(localStorage.getItem(USERS_KEY));
      if (!Array.isArray(v)) return [];   // corrupted storage -> no users
      // Drop malformed records and the old shared demo account, so it
      // can never be used again even in browsers where it was seeded.
      return v.filter(u => u && typeof u.email === "string" && typeof u.pass === "string"
        && typeof u.name === "string" && u.email !== "demo@lifedrop.in");
    } catch { return []; }
  }
  function saveUsers(users) { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }


  function currentUser() {
    const email = localStorage.getItem(SESSION_KEY);
    if (!email) return null;
    const u = getUsers().find(x => x.email === email);
    if (!u) { localStorage.removeItem(SESSION_KEY); return null; } // stale/demo session
    return { name: u.name, email: u.email };
  }

  function signup(name, email, password) {
    name = String(name || "").trim();
    email = normEmail(email);
    if (name.length < 2) return { ok: false, error: "Please enter your full name." };
    if (!validEmail(email)) return { ok: false, error: "Enter a valid email address." };
    if (!password || password.length < 6) return { ok: false, error: "Password must be at least 6 characters." };
    const users = getUsers();
    if (users.some(u => u.email === email))
      return { ok: false, error: "An account with this email already exists. Please log in." };
    users.push({ name, email, pass: hash(password) });
    saveUsers(users);
    localStorage.setItem(SESSION_KEY, email);
    return { ok: true, user: { name, email } };
  }

  function login(email, password) {
    email = normEmail(email);
    if (!validEmail(email)) return { ok: false, error: "Enter a valid email address." };
    if (!password) return { ok: false, error: "Please enter your password." };
    const u = getUsers().find(x => x.email === email);
    if (!u) return { ok: false, error: "No account found with this email. Please sign up first." };
    if (u.pass !== hash(password)) return { ok: false, error: "Incorrect password. Please try again." };
    localStorage.setItem(SESSION_KEY, email);
    return { ok: true, user: { name: u.name, email: u.email } };
  }

  function logout() { localStorage.removeItem(SESSION_KEY); }

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Render Login / Sign up, or "Hi, Name" + Logout, into #authArea if present.
  function renderAuthNav() {
    const area = document.getElementById("authArea");
    if (!area) return;
    const user = currentUser();
    if (user) {
      const first = user.name.trim().split(/\s+/)[0];
      area.innerHTML = `<span class="user-chip" title="${esc(user.email)}">👋 Hi, ${esc(first)}</span>
        <button class="btn btn-ghost btn-small" id="logoutBtn" type="button">Logout</button>`;
      document.getElementById("logoutBtn").addEventListener("click", () => {
        logout();
        renderAuthNav();
        if (typeof window.toast === "function") window.toast("👋 Logged out. See you soon!");
        else location.href = "index.html";
      });
    } else {
      area.innerHTML = `<a class="btn btn-ghost btn-small" href="login.html">Login</a>
        <a class="btn btn-ghost btn-small auth-signup" href="login.html#signup">Sign up</a>`;
    }
  }

  window.LifeDropAuth = { signup, login, logout, currentUser, renderAuthNav };
  document.addEventListener("DOMContentLoaded", renderAuthNav);
})();
