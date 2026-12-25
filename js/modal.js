// ============================================================
// modal.js — Donor contact popup.
// Clicking "Contact" on a donor card opens this popup.
// Contact details (phone/email) are shown ONLY after login;
// logged-out users see a "please log in" prompt instead.
// ============================================================
function showDonor(d) {
  const e = eligibility(d);
  // Contact details are shown only to logged-in users.
  const user = window.LifeDropAuth && window.LifeDropAuth.currentUser();
  if (!user) {
    $("modalBody").innerHTML = `
      <div class="avatar">${esc(initials(d.name))}</div>
      <h3 id="modalTitle">${esc(d.name)} • ${esc(d.group)}</h3>
      <p>📍 ${esc(d.city)} • Age ${esc(d.age)}</p>
      <p class="status ${e.cls}">${e.text}</p>
      <p class="login-prompt">🔒 Please log in to see this donor's contact details.</p>
      <a class="btn btn-primary" href="login.html?next=${encodeURIComponent("index.html#search")}">Login to contact donor</a>
      <a class="btn btn-ghost" href="login.html#signup">Create free account</a>`;
    $("modalBackdrop").hidden = false;
    return;
  }
  const trust = d.source === "sample"
    ? "⚠️ Sample donor — example data, not a real person."
    : "⚠️ Self-declared details — not medically verified. Confirm the donor's blood group from their blood report, and the hospital must cross-match before transfusion.";
  $("modalBody").innerHTML = `
    <div class="avatar">${esc(initials(d.name))}</div>
    <h3 id="modalTitle">${esc(d.name)} • ${esc(d.group)}</h3>
    <p>📍 ${esc(d.city)} • Age ${esc(d.age)}</p>
    <p class="status ${e.cls}">${e.text}</p>
    <p>Can donate to: ${CAN_DONATE_TO[d.group].join(", ")}</p>
    <p class="safety-note">${trust}</p>
    <a class="btn btn-primary" href="tel:+91${esc(normalizePhone(d.phone))}">📞 Call ${esc(d.phone)}</a>
    ${d.email ? `<a class="btn btn-ghost" href="mailto:${esc(d.email)}">✉️ ${esc(d.email)}</a>` : ""}`;
  $("modalBackdrop").hidden = false;
}
$("modalClose").addEventListener("click", () => $("modalBackdrop").hidden = true);
$("modalBackdrop").addEventListener("click", e => { if (e.target === e.currentTarget) e.currentTarget.hidden = true; });
document.addEventListener("keydown", e => { if (e.key === "Escape") $("modalBackdrop").hidden = true; });
