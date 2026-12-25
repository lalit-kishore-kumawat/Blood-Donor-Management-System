// ============================================================
// utils.js — Small helper functions used by other files:
//   $()          short way to get an element by id
//   esc()        escapes HTML so user text cannot break the page
//   initials()   "Aarav Sharma" -> "AS" for the avatar circle
//   eligibility()donor can donate only 90 days after last donation
//   toast()      small popup message at the bottom
//   validPhone() checks a 10-digit Indian mobile number
// ============================================================
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const initials = n => n.trim().split(/\s+/).slice(0,2).map(w => w[0].toUpperCase()).join("");

function eligibility(d) {
  if (!d.available) return {cls:"off", text:"⚪ Not available right now", ok:false};
  if (d.lastDonation) {
    const days = Math.floor((Date.now() - new Date(d.lastDonation)) / 86400000);
    if (days < 90) return {cls:"wait", text:`🟡 Eligible in ${90 - days} days`, ok:false};
    return {cls:"ok", text:`🟢 Available • last donated ${days} days ago`, ok:true};
  }
  return {cls:"ok", text:"🟢 Available to donate", ok:true};
}

function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 3400);
}
window.toast = toast; // used by auth.js (logout message)

// Indian mobile number check: 10 digits starting with 6-9 (+91 allowed).
const validPhone = p => /^[6-9]\d{9}$/.test(p.replace(/[\s-]/g, "").replace(/^\+91/, ""));
