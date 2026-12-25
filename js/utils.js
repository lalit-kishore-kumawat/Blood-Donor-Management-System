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
const initials = n => String(n || "?").trim().split(/\s+/).filter(Boolean).slice(0,2).map(w => w[0].toUpperCase()).join("") || "?";

function eligibility(d) {
  if (!d.available) return {cls:"off", text:"⚪ Not available right now", ok:false};
  if (d.lastDonation) {
    // Compare calendar dates (local midnight) so time-of-day/timezone
    // cannot shift the 90-day boundary.
    const last = new Date(d.lastDonation + "T00:00:00");
    const today = new Date(); today.setHours(0,0,0,0);
    const days = Math.floor((today - last) / 86400000);
    // A future or unreadable date is a data error — never call it eligible.
    if (isNaN(days) || days < 0)
      return {cls:"wait", text:"🟡 Last-donation date needs checking", ok:false};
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
const normalizePhone = p => String(p || "").replace(/\D/g, "").slice(-10);
const validPhone = p => /^[6-9]\d{9}$/.test(normalizePhone(p));
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || "").trim());
// Today's date as yyyy-mm-dd in LOCAL time (for date-input min/max checks).
const todayStr = () => { const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
