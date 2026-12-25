// ============================================================
// donors.js — Showing donors on the homepage:
//   renderCityOptions() fills city dropdowns from donor data
//   renderStats()       total donors / cities / requests
//   renderAvailability()the 8 blood-group cards with counts
//   filteredDonors()    applies name/group/city/available filters
//   renderDonors()      builds the donor cards HTML
//   renderAll()         runs all of the above together
// ============================================================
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

// Re-render everything after any data change (register/request).
function renderAll() { renderCityOptions(); renderStats(); renderAvailability(); renderDonors(); }
