"use strict";

function initDoctorsPage() {
  const grid = document.getElementById("doctors-list");
  if (!grid) return;

  let doctors = [...DOCTORS];
  const searchInput = document.getElementById("search-input");
  const specialtyFilter = document.getElementById("specialty-filter");
  const sortFilter = document.getElementById("sort-filter");
  const initialQuery = new URLSearchParams(window.location.search).get("q");

  if (searchInput && initialQuery) {
    searchInput.value = initialQuery;
  }

  fetch("php/get_doctors.php")
    .then((r) => r.json())
    .then((data) => {
      if (Array.isArray(data) && data.length > 0) {
        doctors = data;
        applyFilters();
      }
    })
    .catch(() => {
      applyFilters();
    });

  applyFilters();

  if (searchInput) {
    searchInput.addEventListener("input", () => applyFilters());
  }

  if (specialtyFilter) {
    specialtyFilter.addEventListener("change", () => applyFilters());
  }

  if (sortFilter) {
    sortFilter.addEventListener("change", () => applyFilters());
  }

  function applyFilters() {
    const query = (searchInput?.value || "").toLowerCase();
    const specialty = specialtyFilter?.value || "all";
    const sort = sortFilter?.value || "default";

    let filtered = doctors.filter((d) => {
      const matchSearch =
        d.name.toLowerCase().includes(query) ||
        d.specialty.toLowerCase().includes(query);
      const matchSpecialty = specialty === "all" || d.specialty === specialty;
      return matchSearch && matchSpecialty;
    });

    if (sort === "rating-high") filtered.sort((a, b) => b.rating - a.rating);
    if (sort === "rating-low") filtered.sort((a, b) => a.rating - b.rating);
    if (sort === "exp") filtered.sort((a, b) => b.exp - a.exp);

    renderDoctors(filtered);
  }

  function renderDoctors(list) {
    if (list.length === 0) {
      grid.innerHTML = `
        <p class="text-center" style="grid-column:1/-1;padding:var(--s10);color:var(--text-muted)">
          \u{1F614} No doctors found. Try a different search.
        </p>`;
      return;
    }

    grid.innerHTML = list
      .map(
        (d) => `
      <div class="doctor-card fade-in">
        <div class="doctor-avatar">${d.emoji || "\u{1F468}\u200D\u2695\uFE0F"}</div>
        <h3>${d.name}</h3>
        <span class="badge">${d.specialty}</span>
        <div class="rating">
          ${"★".repeat(Math.round(d.rating))}${"☆".repeat(5 - Math.round(d.rating))}
          <span style="color:var(--text-muted);margin-left:4px">${d.rating}</span>
        </div>
        <p style="font-size:0.82rem;color:var(--text-muted)">
          ${d.exp} yrs experience
        </p>
        <p style="font-size:0.8rem;margin-top:var(--s2)">
          ${
            d.available
              ? '<span style="color:var(--success)">\u25CF Available Now</span>'
              : '<span style="color:var(--text-muted)">\u25CF Not Available</span>'
          }
        </p>
        <a href="appointments.html?doctor=${encodeURIComponent(d.name)}" class="btn btn-outline btn-sm" style="width:100%;margin-top:var(--s4);justify-content:center">
          Book Appointment
        </a>
      </div>
    `,
      )
      .join("");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initDoctorsPage();
});
