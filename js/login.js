// ============================================================
// login.js — Logic for login.html only:
//   switches Login/Sign-up tabs, show/hide password eye button,
//   submits to auth.js (LifeDropAuth.login / .signup),
//   "Use demo account" button, redirect after success.
// ============================================================
(function () {
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const next = params.get("next") || "index.html";


  // Already logged in? Go straight home.
  if (window.LifeDropAuth.currentUser()) {
    location.replace(next);
    return;
  }

  function showTab(signup) {
    $("loginForm").hidden = signup;
    $("signupForm").hidden = !signup;
    $("tabLogin").classList.toggle("active", !signup);
    $("tabSignup").classList.toggle("active", signup);
    $("tabLogin").setAttribute("aria-selected", String(!signup));
    $("tabSignup").setAttribute("aria-selected", String(signup));
    $("authTitle").textContent = signup ? "Create your account" : "Welcome back";
    $("authSub").textContent = signup
      ? "Join LifeDrop in under a minute — then contact donors instantly."
      : "Log in to contact donors and manage your LifeDrop account.";
    history.replaceState(null, "", signup ? "#signup" : location.pathname + location.search);
  }
  $("tabLogin").addEventListener("click", () => showTab(false));
  $("tabSignup").addEventListener("click", () => showTab(true));
  if (location.hash === "#signup") showTab(true);

  // Show / hide password
  document.querySelectorAll(".show-pass").forEach(btn => {
    btn.addEventListener("click", () => {
      const input = btn.parentElement.querySelector("input");
      input.type = input.type === "password" ? "text" : "password";
      btn.textContent = input.type === "password" ? "👁️" : "🙈";
    });
  });

  function done(user, verb) {
    toast(`🎉 ${verb}, ${user.name.split(" ")[0]}! Redirecting…`);
    setTimeout(() => location.href = next, 700);
  }

  $("loginForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const res = window.LifeDropAuth.login(f.get("email"), f.get("password"));
    if (!res.ok) return $("loginError").textContent = res.error;
    $("loginError").textContent = "";
    done(res.user, "Welcome back");
  });

  $("signupForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target), err = $("signupError");
    if (f.get("password") !== f.get("confirm"))
      return err.textContent = "Passwords do not match. Please check and try again.";
    const res = window.LifeDropAuth.signup(f.get("name"), f.get("email"), f.get("password"));
    if (!res.ok) return err.textContent = res.error;
    err.textContent = "";
    done(res.user, "Account created — welcome");
  });

  $("demoBtn").addEventListener("click", () => {
    showTab(false);
    const form = $("loginForm");
    form.email.value = window.LifeDropAuth.DEMO.email;
    form.password.value = window.LifeDropAuth.DEMO.password;
    form.requestSubmit();
  });

  // Mobile nav
  $("hamburger").addEventListener("click", () => $("navLinks").classList.toggle("open"));
})();
