// ============================================================
// forms.js — The two homepage forms:
//   1) Register donor: validates age 18-65, phone, email and
//      duplicate phone, then saves donor to localStorage.
//   2) Request blood: validates, saves request, and counts
//      compatible available donors (same city + overall).
// Also pre-fills register form with logged-in user's name/email.
// ============================================================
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
