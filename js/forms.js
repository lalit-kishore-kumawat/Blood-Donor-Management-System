// ============================================================
// forms.js — The two homepage forms, with safety validation:
//   1) Register donor: blood group must be one of the 8 groups
//      (dropdown only, never free text), age 18-65, weight >=45kg
//      if given, 10-digit phone, valid email, last-donation date
//      cannot be in the future, no duplicate phone/email, and the
//      donor must tick "my blood group is correct as per my blood
//      report". Saved donors are marked SELF-DECLARED/unverified.
//   2) Request blood: group/units/date/phone/urgency validated;
//      compatible-donor count uses isCompatible() so only donors
//      who can safely give to the patient are counted, split into
//      exact vs compatible. Result warns about cross-matching.
// Also pre-fills register form with logged-in user's name/email.
// ============================================================
// Register donor
$("registerForm").addEventListener("submit", e => {
  e.preventDefault();
  if (e.target.dataset.busy) return;            // stop double-submit
  const f = new FormData(e.target), err = $("registerError");
  const donor = {
    name: String(f.get("name") || "").trim().replace(/\s+/g, " "),
    group: f.get("group"), age: Number(f.get("age")),
    city: String(f.get("city") || "").trim().replace(/\s+/g, " "),
    phone: normalizePhone(f.get("phone")),
    email: String(f.get("email") || "").trim().toLowerCase(),
    weight: f.get("weight") ? Number(f.get("weight")) : "",
    lastDonation: f.get("lastDonation") || "",
    available: f.get("available") === "on",
    source: "self"                               // self-declared, unverified
  };
  const fail = msg => { err.textContent = msg; };
  if (donor.name.length < 2 || !/[a-zA-Z]/.test(donor.name))
    return fail("Please enter the donor's full name.");
  // Blood group comes from a dropdown of the 8 real groups — reject
  // anything else so a wrong/typed group can never enter the system.
  if (!GROUPS.includes(donor.group))
    return fail("Please select a valid blood group from the list.");
  if (!donor.city) return fail("Please enter your city.");
  if (!Number.isInteger(donor.age) || donor.age < 18 || donor.age > 65)
    return fail("Donor age must be a whole number between 18 and 65.");
  if (donor.weight !== "" && !(donor.weight >= 45 && donor.weight <= 300))
    return fail("Donors must weigh at least 45 kg to donate safely.");
  if (!validPhone(donor.phone)) return fail("Enter a valid 10-digit mobile number.");
  if (donor.email && !validEmail(donor.email)) return fail("Enter a valid email address.");
  if (donor.lastDonation) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(donor.lastDonation) || isNaN(new Date(donor.lastDonation)))
      return fail("Please enter a valid last-donation date.");
    if (donor.lastDonation > todayStr())
      return fail("Last donation date cannot be in the future. Please check the date.");
  }
  if (donors.some(d => normalizePhone(d.phone) === donor.phone))
    return fail("This phone number is already registered as a donor.");
  if (donor.email && donors.some(d => (d.email || "").toLowerCase() === donor.email))
    return fail("This email is already registered as a donor.");
  // Wrong blood-group details can harm a patient, so the donor must
  // actively confirm the group matches their blood report.
  if (f.get("confirmGroup") !== "on")
    return fail("Please tick the confirmation that your blood group is correct as per your blood report.");
  err.textContent = "";
  e.target.dataset.busy = "1";
  donors.unshift(donor); store.donors = donors;
  e.target.reset(); e.target.available.checked = true;
  delete e.target.dataset.busy;
  renderAll();
  $("filterName").value = donor.name; $("filterGroup").value = ""; $("filterCity").value = "";
  $("filterAvailable").checked = false; renderDonors();
  document.getElementById("search").scrollIntoView({behavior:"smooth"});
  toast(`🎉 Thank you, ${donor.name.split(" ")[0]}! Registered as a ${donor.group} donor (self-declared).`);
});

// Request blood
$("requestForm").addEventListener("submit", e => {
  e.preventDefault();
  if (e.target.dataset.busy) return;            // stop double-submit
  const f = new FormData(e.target), err = $("requestError");
  const req = {
    patient: String(f.get("patient") || "").trim().replace(/\s+/g, " "),
    group: f.get("group"), units: Number(f.get("units")),
    city: String(f.get("city") || "").trim().replace(/\s+/g, " "),
    neededBy: f.get("neededBy") || "",
    hospital: String(f.get("hospital") || "").trim(),
    phone: normalizePhone(f.get("phone")),
    urgency: f.get("urgency"), at: new Date().toISOString()
  };
  const fail = msg => { err.textContent = msg; };
  if (req.patient.length < 2) return fail("Please enter the patient name.");
  if (!GROUPS.includes(req.group))
    return fail("Please select a valid blood group from the list.");
  if (!req.city) return fail("Please enter the city.");
  if (!Number.isInteger(req.units) || req.units < 1 || req.units > 20)
    return fail("Units needed must be a whole number between 1 and 20.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(req.neededBy) || isNaN(new Date(req.neededBy)))
    return fail("Please enter the date by which blood is needed.");
  if (req.neededBy < todayStr())
    return fail("Needed-by date cannot be in the past. Please check the date.");
  if (!validPhone(req.phone)) return fail("Enter a valid 10-digit contact number.");
  if (!["Normal", "Urgent", "Critical — needed today"].includes(req.urgency))
    return fail("Please select the urgency.");
  err.textContent = "";
  e.target.dataset.busy = "1";
  const reqs = store.requests; reqs.push(req); store.requests = reqs;
  // Only donors who can SAFELY donate to this patient group, and who are
  // eligible today. Split exact group vs other compatible groups.
  const compatible = donors.filter(d => isCompatible(d.group, req.group) && eligibility(d).ok);
  const exact = compatible.filter(d => d.group === req.group);
  const sameCity = compatible.filter(d => d.city.toLowerCase() === req.city.toLowerCase());
  const box = $("requestResult");
  box.hidden = false;
  box.innerHTML = `✅ <b>Request recorded!</b> ${req.units} unit(s) of <b>${esc(req.group)}</b> for ${esc(req.patient)} in ${esc(req.city)} (${esc(req.urgency)}).<br>
    <b>${compatible.length}</b> eligible donor(s) can donate to ${esc(req.group)}
    (${exact.length} exact ${esc(req.group)}, ${compatible.length - exact.length} other compatible group${compatible.length - exact.length === 1 ? "" : "s"});
    <b>${sameCity.length}</b> of them in ${esc(req.city)}.<br>
    ⚠️ Donor details are self-declared. The hospital/blood bank must confirm the blood group by lab test and cross-matching before any transfusion.
    <a href="#search" id="seeMatches">See matching donors →</a>`;
  $("seeMatches").addEventListener("click", () => {
    // Show ONLY donors compatible with the patient (exact first) —
    // never the full list, which would include incompatible groups.
    $("filterGroup").value = req.group;
    $("filterCity").value = cities().includes(req.city) ? req.city : "";
    $("filterName").value = ""; $("filterAvailable").checked = true; renderDonors();
  });
  e.target.reset(); e.target.units.value = 1;
  delete e.target.dataset.busy;
  renderStats();
  toast("🚨 Blood request recorded!");
});

// Date limits: last donation cannot be future; needed-by cannot be past.
(function setDateLimits() {
  const reg = $("registerForm"), req = $("requestForm");
  if (reg && reg.lastDonation) reg.lastDonation.max = todayStr();
  if (req && req.neededBy) req.neededBy.min = todayStr();
})();

// Pre-fill donor registration with the logged-in user's name/email
(function prefillRegister() {
  const user = window.LifeDropAuth && window.LifeDropAuth.currentUser();
  if (!user) return;
  const form = $("registerForm");
  if (form) { form.name.value = user.name; form.email.value = user.email; }
})();
