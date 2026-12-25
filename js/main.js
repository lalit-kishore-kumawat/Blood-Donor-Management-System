// ============================================================
// main.js — Wiring + start-up for index.html.
// Connects filter inputs, hero search and mobile hamburger
// menu to the render functions, then calls renderAll() once
// so donors/stats/availability appear when the page loads.
// This file is loaded LAST because it uses all other files.
// ============================================================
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

// First render when homepage loads.
renderAll();
