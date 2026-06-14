undefined

"use strict";

async function initDashboard() {
  requireAuth();

  const user = getUser();
  if (!user) return;

  if (user.role === "admin") {
    window.location.href = "admin.html";
    return;
  }

  if (user.role === "doctor") {
    window.location.href = "doctor-dashboard.html";
    return;
  }

  const nameEl = document.getElementById("dashboard-user-name");
  const emailEl = document.getElementById("dashboard-user-email");
  const profileNameEl = document.getElementById("dashboard-profile-name");
  const profileEmailEl = document.getElementById("dashboard-profile-email");
  if (nameEl) nameEl.textContent = user.name || "Patient";
  if (emailEl) emailEl.textContent = user.email || "";
  if (profileNameEl) profileNameEl.textContent = user.name || "Patient";
  if (profileEmailEl) profileEmailEl.textContent = user.email || "";

  await loadDashboardAppointments();
}

async function loadDashboardAppointments() {
  const totalEl = document.getElementById("total-appointments");
  const upcomingEl = document.getElementById("upcoming-appointments");
  if (upcomingEl) {
    upcomingEl.innerHTML =
      '<div class="card"><p style="color:var(--text-muted)">Loading appointments...</p></div>';
  }

  try {
    
    const res = await fetch("php/get_appointments.php");
    const data = await res.json();
    const appointments = Array.isArray(data) ? data : [];
    if (totalEl) totalEl.textContent = appointments.length;

    const today = new Date().toISOString().split("T")[0];
    const upcoming = appointments
      .filter(
        (a) => (a.date || "") >= today && (a.status || "") !== "Cancelled",
      )
      .sort((a, b) =>
        `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`),
      )
      .slice(0, 3);

    if (!upcomingEl) return;
    if (!upcoming.length) {
      upcomingEl.innerHTML =
        '<div class="card"><p style="color:var(--text-muted)">No upcoming appointments.</p></div>';
      return;
    }

    upcomingEl.innerHTML = upcoming
      .map(
        (a) => `
      <div class="card" style="margin-bottom:var(--s4)">
        <div class="flex-between flex-wrap gap-4">
          <div>
            <span class="badge" style="margin-bottom:var(--s2)">${escapeHTML(a.department || "Appointment")}</span>
            <h4>${escapeHTML(a.doctor || "-")}</h4>
            <p style="font-size:0.85rem;margin-top:var(--s2);color:var(--text-secondary)">
              ${escapeHTML(a.date || "-")} at ${escapeHTML(a.time || "-")}
            </p>
          </div>
          <span class="status status-${escapeHTML((a.status || "pending").toLowerCase())}">${escapeHTML(a.status || "Pending")}</span>
        </div>
      </div>
    `,
      )
      .join("");
  } catch {
    if (upcomingEl)
      upcomingEl.innerHTML =
        '<div class="card"><p style="color:var(--danger)">Error loading appointments.</p></div>';
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initDashboard();
});
