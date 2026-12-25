// LifeDrop — Blood Donor Management System (frontend demo, localStorage)
const GROUPS = ["O+","O-","A+","A-","B+","B-","AB+","AB-"];
// Who each group can donate red cells to
const CAN_DONATE_TO = {
  "O-": GROUPS, "O+": ["O+","A+","B+","AB+"],
  "A-": ["A-","A+","AB-","AB+"], "A+": ["A+","AB+"],
  "B-": ["B-","B+","AB-","AB+"], "B+": ["B+","AB+"],
  "AB-": ["AB-","AB+"], "AB+": ["AB+"]
};

const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0,10); };

const SAMPLE_DONORS = [
  {name:"Aarav Sharma", group:"O+", age:24, city:"Bengaluru", phone:"9876543210", email:"aarav@example.com", lastDonation:daysAgo(150), available:true},
  {name:"Priya Nair", group:"O-", age:28, city:"Bengaluru", phone:"9876543211", email:"priya@example.com", lastDonation:daysAgo(200), available:true},
  {name:"Rohan Mehta", group:"A+", age:31, city:"Mumbai", phone:"9876543212", email:"rohan@example.com", lastDonation:daysAgo(40), available:true},
  {name:"Sneha Reddy", group:"B+", age:22, city:"Hyderabad", phone:"9876543213", email:"sneha@example.com", lastDonation:daysAgo(180), available:true},
  {name:"Karan Singh", group:"AB+", age:35, city:"Delhi", phone:"9876543214", email:"karan@example.com", lastDonation:daysAgo(120), available:true},
  {name:"Ananya Iyer", group:"A-", age:26, city:"Chennai", phone:"9876543215", email:"ananya@example.com", lastDonation:daysAgo(95), available:true},
  {name:"Vikram Patil", group:"B-", age:29, city:"Pune", phone:"9876543216", email:"vikram@example.com", lastDonation:daysAgo(300), available:false},
  {name:"Meera Joshi", group:"O+", age:23, city:"Pune", phone:"9876543217", email:"meera@example.com", lastDonation:daysAgo(110), available:true},
  {name:"Arjun Kumar", group:"AB-", age:27, city:"Bengaluru", phone:"9876543218", email:"arjun@example.com", lastDonation:daysAgo(160), available:true},
  {name:"Divya Menon", group:"A+", age:30, city:"Kochi", phone:"9876543219", email:"divya@example.com", lastDonation:daysAgo(20), available:true},
  {name:"Nikhil Verma", group:"B+", age:25, city:"Delhi", phone:"9876543220", email:"nikhil@example.com", lastDonation:daysAgo(140), available:true},
  {name:"Kavya Rao", group:"O+", age:21, city:"Hyderabad", phone:"9876543221", email:"kavya@example.com", lastDonation:daysAgo(365), available:true},
  {name:"Rahul Desai", group:"A+", age:33, city:"Mumbai", phone:"9876543222", email:"rahul@example.com", lastDonation:daysAgo(100), available:true},
  {name:"Ishita Gupta", group:"B+", age:24, city:"Jaipur", phone:"9876543223", email:"ishita@example.com", lastDonation:daysAgo(210), available:true},
  {name:"Manish Yadav", group:"O-", age:38, city:"Lucknow", phone:"9876543224", email:"manish@example.com", lastDonation:daysAgo(130), available:true},
  {name:"Pooja Kulkarni", group:"AB+", age:26, city:"Bengaluru", phone:"9876543225", email:"pooja@example.com", lastDonation:daysAgo(90), available:true},
];

const store = {
  get donors() {
    try { return JSON.parse(localStorage.getItem("lifedrop_donors")) || null; } catch { return null; }
  },
  set donors(v) { localStorage.setItem("lifedrop_donors", JSON.stringify(v)); },
  get requests() {
    try { return JSON.parse(localStorage.getItem("lifedrop_requests")) || []; } catch { return []; }
  },
  set requests(v) { localStorage.setItem("lifedrop_requests", JSON.stringify(v)); }
};

let donors = store.donors;
if (!donors) { donors = SAMPLE_DONORS; store.donors = donors; }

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

function cities() { return [...new Set(donors.map(d => d.city))].sort(); }

function renderCityOptions() {
  const opts = cities().map(c => `<option>${esc(c)}</option>`).join("");
  for (const id of ["heroCity","filterCity"]) {
    const sel = $(id), val = sel.value;
    sel.innerHTML = `<option value="">${id === "heroCity" ? "Any city" : "All cities"}</option>` + opts;
    sel.value = val;
  }
  $("cityList").innerHTML = opts;
}

function renderStats() {
  $("statDonors").textContent = donors.length;
  $("statCities").textContent = cities().length;
  $("statRequests").textContent = store.requests.length;
}

function renderAvailability() {
  const max = Math.max(1, ...GROUPS.map(g => donors.filter(d => d.group === g && eligibility(d).ok).length));
  $("groupGrid").innerHTML = GROUPS.map(g => {
    const n = donors.filter(d => d.group === g && eligibility(d).ok).length;
    return `<div class="group-card" data-group="${g}" role="button" tabindex="0" aria-label="Show ${g} donors">
      <div class="g">${g}</div><div class="count">${n}</div>
      <div class="label">available donor${n === 1 ? "" : "s"}</div>
      <div class="bar"><i style="width:${Math.round(n / max * 100)}%"></i></div></div>`;
  }).join("");
  document.querySelectorAll(".group-card").forEach(card => {
    const go = () => {
      $("filterGroup").value = card.dataset.group;
      $("filterAvailable").checked = true;
      renderDonors();
      document.getElementById("search").scrollIntoView({behavior:"smooth"});
    };
    card.addEventListener("click", go);
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
}

function filteredDonors() {
  const name = $("filterName").value.trim().toLowerCase();
  const group = $("filterGroup").value, city = $("filterCity").value;
  const availOnly = $("filterAvailable").checked;
  return donors
    .filter(d => (!name || d.name.toLowerCase().includes(name))
      && (!group || d.group === group)
      && (!city || d.city === city)
      && (!availOnly || eligibility(d).ok))
    .sort((a,b) => (eligibility(b).ok - eligibility(a).ok) || a.name.localeCompare(b.name));
}

function renderDonors() {
  const list = filteredDonors();
  $("resultCount").textContent = `${list.length} donor${list.length === 1 ? "" : "s"} found`;
  $("emptyState").hidden = list.length > 0;
  $("donorGrid").innerHTML = list.map(d => {
    const e = eligibility(d);
    const idx = donors.indexOf(d);
    return `<article class="donor-card">
      <div class="donor-top">
        <div class="avatar">${esc(initials(d.name))}</div>
        <div><h3>${esc(d.name)}</h3><p>📍 ${esc(d.city)} • Age ${esc(d.age)}</p></div>
        <span class="group-chip">${esc(d.group)}</span>
      </div>
      <div class="donor-meta">
        <span class="status ${e.cls}">${e.text}</span>
        <span class="compat">Can donate to: ${CAN_DONATE_TO[d.group].join(", ")}</span>
      </div>
      <div class="donor-actions">
        <button class="btn btn-primary" data-contact="${idx}">📞 Contact</button>
        <a class="btn btn-ghost" href="#request">Request</a>
      </div>
    </article>`;
  }).join("");
  document.querySelectorAll("[data-contact]").forEach(btn =>
    btn.addEventListener("click", () => showDonor(donors[+btn.dataset.contact])));
}

function showDonor(d) {
  const e = eligibility(d);
  // Contact details are shown only to logged-in users (frontend demo auth).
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
  $("modalBody").innerHTML = `
    <div class="avatar">${esc(initials(d.name))}</div>
    <h3 id="modalTitle">${esc(d.name)} • ${esc(d.group)}</h3>
    <p>📍 ${esc(d.city)} • Age ${esc(d.age)}</p>
    <p class="status ${e.cls}">${e.text}</p>
    <p>Can donate to: ${CAN_DONATE_TO[d.group].join(", ")}</p>
    <a class="btn btn-primary" href="tel:${esc(d.phone)}">📞 Call ${esc(d.phone)}</a>
    ${d.email ? `<a class="btn btn-ghost" href="mailto:${esc(d.email)}">✉️ ${esc(d.email)}</a>` : ""}`;
  $("modalBackdrop").hidden = false;
}
$("modalClose").addEventListener("click", () => $("modalBackdrop").hidden = true);
$("modalBackdrop").addEventListener("click", e => { if (e.target === e.currentTarget) e.currentTarget.hidden = true; });
document.addEventListener("keydown", e => { if (e.key === "Escape") $("modalBackdrop").hidden = true; });

function renderAll() { renderCityOptions(); renderStats(); renderAvailability(); renderDonors(); }

// Filters
["filterName","filterGroup","filterCity","filterAvailable"].forEach(id =>
  $(id).addEventListener("input", renderDonors));
$("clearFilters").addEventListener("click", () => {
  $("filterName").value = ""; $("filterGroup").value = ""; $("filterCity").value = "";
  $("filterAvailable").checked = true; renderDonors();
});
$("heroSearch").addEventListener("submit", e => {
  e.preventDefault();
  $("filterGroup").value = $("heroGroup").value;
  $("filterCity").value = $("heroCity").value;
  renderDonors();
  document.getElementById("search").scrollIntoView({behavior:"smooth"});
});

// Mobile nav
$("hamburger").addEventListener("click", () => $("navLinks").classList.toggle("open"));
document.querySelectorAll("#navLinks a").forEach(a =>
  a.addEventListener("click", () => $("navLinks").classList.remove("open")));

const validPhone = p => /^[6-9]\d{9}$/.test(p.replace(/[\s-]/g, "").replace(/^\+91/, ""));

// Register donor
$("registerForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target), err = $("registerError");
  const donor = {
    name: f.get("name").trim(), group: f.get("group"), age: +f.get("age"),
    city: f.get("city").trim(), phone: f.get("phone").trim(),
    email: f.get("email").trim(), lastDonation: f.get("lastDonation") || "",
    available: f.get("available") === "on"
  };
  if (!donor.name || !donor.group || !donor.city) return err.textContent = "Please fill name, blood group and city.";
  if (!(donor.age >= 18 && donor.age <= 65)) return err.textContent = "Donor age must be between 18 and 65.";
  if (!validPhone(donor.phone)) return err.textContent = "Enter a valid 10-digit mobile number.";
  if (donor.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donor.email)) return err.textContent = "Enter a valid email address.";
  if (donors.some(d => d.phone.replace(/\D/g,"").slice(-10) === donor.phone.replace(/\D/g,"").slice(-10)))
    return err.textContent = "This phone number is already registered as a donor.";
  err.textContent = "";
  donors.unshift(donor); store.donors = donors;
  e.target.reset(); e.target.available.checked = true;
  renderAll();
  $("filterName").value = donor.name; $("filterGroup").value = ""; $("filterCity").value = "";
  $("filterAvailable").checked = false; renderDonors();
  document.getElementById("search").scrollIntoView({behavior:"smooth"});
  toast(`🎉 Thank you, ${donor.name.split(" ")[0]}! You are now registered as a ${donor.group} donor.`);
});

// Request blood
$("requestForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target), err = $("requestError");
  const req = {
    patient: f.get("patient").trim(), group: f.get("group"), units: +f.get("units"),
    city: f.get("city").trim(), neededBy: f.get("neededBy"),
    hospital: f.get("hospital").trim(), phone: f.get("phone").trim(),
    urgency: f.get("urgency"), at: new Date().toISOString()
  };
  if (!req.patient || !req.group || !req.city || !req.neededBy)
    return err.textContent = "Please fill patient name, blood group, city and needed-by date.";
  if (!(req.units >= 1 && req.units <= 20)) return err.textContent = "Units needed must be between 1 and 20.";
  if (!validPhone(req.phone)) return err.textContent = "Enter a valid 10-digit contact number.";
  err.textContent = "";
  const reqs = store.requests; reqs.push(req); store.requests = reqs;
  // Donors who can give to this patient group, in the same city first
  const compatible = donors.filter(d => CAN_DONATE_TO[d.group].includes(req.group) && eligibility(d).ok);
  const sameCity = compatible.filter(d => d.city.toLowerCase() === req.city.toLowerCase());
  const box = $("requestResult");
  box.hidden = false;
  box.innerHTML = `✅ <b>Request sent!</b> ${req.units} unit(s) of <b>${esc(req.group)}</b> for ${esc(req.patient)} in ${esc(req.city)} (${esc(req.urgency)}).<br>
    <b>${sameCity.length}</b> compatible available donor(s) in ${esc(req.city)}, <b>${compatible.length}</b> overall.
    <a href="#search" id="seeMatches">See matching donors →</a>`;
  $("seeMatches").addEventListener("click", () => {
    $("filterGroup").value = ""; $("filterCity").value = "";
    $("filterName").value = ""; $("filterAvailable").checked = true; renderDonors();
  });
  e.target.reset(); e.target.units.value = 1;
  renderStats();
  toast("🚨 Blood request sent successfully!");
});

// Pre-fill donor registration with the logged-in user's name/email
(function prefillRegister() {
  const user = window.LifeDropAuth && window.LifeDropAuth.currentUser();
  if (!user) return;
  const form = $("registerForm");
  if (form) { form.name.value = user.name; form.email.value = user.email; }
})();

renderAll();
