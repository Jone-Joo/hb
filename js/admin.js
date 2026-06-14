undefined

"use strict";

async function initAdminPage() {
  const adminUser = await requireServerRole("admin", "login.html");
  if (!adminUser) return;

  
  fetch("php/get_appointments.php", { credentials: "same-origin" })
    .then((r) => r.json())
    .then((data) => {
      const all = Array.isArray(data) ? data : [];
      renderAdminTable(all);
      renderAdminStats(all);
    })
    .catch(() => {
      
      const all = JSON.parse(localStorage.getItem("hb_appointments") || "[]");
      renderAdminTable(all);
      renderAdminStats(all);
    });
}

function renderAdminTable(all) {
  const tbody = document.getElementById("admin-appointments");
  if (!tbody) return;

  if (all.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center" style="padding:var(--s8);color:var(--text-muted)">No appointments.</td></tr>`;
    return;
  }

  tbody.innerHTML = all
    .map(
      (a) => `
    <tr>
      <td>${a.patient_name || a.patientName || "—"}</td>
      <td>${a.doctor || "—"}</td>
      <td>${a.department || "—"}</td>
      <td>${a.date || "—"} ${a.time || ""}</td>
      <td><span class="status status-${(a.status || "pending").toLowerCase()}">${a.status || "Pending"}</span></td>
      <td>
        ${
          (a.status || "Pending") === "Pending"
            ? `<button class="btn btn-outline btn-sm" onclick="adminApprove(${a.id})">Approve</button>`
            : '<span style="color:var(--text-muted)">-</span>'
        }
      </td>
    </tr>
  `,
    )
    .join("");
}

function renderAdminStats(all) {
  const totalEl = document.getElementById("admin-total");
  const pendingEl = document.getElementById("admin-pending");
  if (totalEl) totalEl.textContent = all.length;
  if (pendingEl)
    pendingEl.textContent = all.filter((a) => a.status === "Pending").length;
}

function adminApprove(id) {
  if (!confirm("Approve this appointment?")) return;

  
  fetch("php/approve_appointment.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  })
    .then((r) => r.json())
    .then((result) => {
      if (result.success) {
        showToast("Appointment confirmed!", "success");
      } else {
        showToast(result.message || "Approval failed.", "error");
      }
      initAdminPage(); 
    })
    .catch(() => {
      
      const key = "hb_appointments";
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      const updated = list.map((a) =>
        a.id === id ? { ...a, status: "Confirmed" } : a,
      );
      localStorage.setItem(key, JSON.stringify(updated));
      showToast("Appointment confirmed! (Offline mode)", "info");
      initAdminPage();
    });
}

function refreshAdminPage() {
  showToast("Refreshing admin data...", "info");
  initAdminPage();
  loadDoctorsTable();
}

function toggleAddDoctorModal() {
  const modal = document.getElementById("add-doctor-modal");
  modal.classList.toggle("open");
  if (modal.classList.contains("open")) {
    document.getElementById("add-doctor-form").reset();
  }
}

async function loadDoctorsTable() {
  const tbody = document.getElementById("admin-doctors");
  const countEl = document.getElementById("admin-doctors-count");

  try {
    
    const res = await fetch("php/get_all_doctors.php", {
      credentials: "same-origin",
    });
    const result = await res.json();
    if (!res.ok || !result.success) {
      showToast(result.message || "Admin login required.", "error");
      tbody.innerHTML =
        '<tr><td colspan="5" class="text-center" style="padding:var(--s8);color:var(--danger)">Admin login required.</td></tr>';
      return;
    }
    const doctors =
      result.success && Array.isArray(result.doctors) ? result.doctors : [];

    if (countEl) countEl.textContent = doctors.length;

    if (!doctors.length) {
      tbody.innerHTML =
        '<tr><td colspan="5" class="text-center" style="padding:var(--s8);color:var(--text-muted)">No doctors registered yet.</td></tr>';
      return;
    }

    tbody.innerHTML = doctors
      .map(
        (doctor) => `
    <tr>
      <td>${escapeHTML(doctor.name)}</td>
      <td>${escapeHTML(doctor.email)}</td>
      <td>${escapeHTML(doctor.phone || "-")}</td>
      <td>${doctor.created_at ? new Date(doctor.created_at).toLocaleDateString() : "-"}</td>
      <td><span class="status status-confirmed">Active</span></td>
    </tr>
  `,
      )
      .join("");
  } catch (error) {
    tbody.innerHTML =
      '<tr><td colspan="5" class="text-center" style="padding:var(--s8);color:var(--danger)">Error loading doctors.</td></tr>';
  }
}

document
  .getElementById("add-doctor-form")
  ?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("doctor-name").value.trim();
    const email = document.getElementById("doctor-email").value.trim();
    const password = document.getElementById("doctor-password").value;
    const specialty = document.getElementById("doctor-specialty").value;

    if (!name || !email || !password) {
      showToast("All fields are required.", "error");
      return;
    }

    try {
      
      const res = await fetch("php/add_doctor.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ name, email, password, specialty }),
      });
      const result = await res.json();

      if (!result.success) {
        showToast(result.message || "Failed to add doctor.", "error");
        return;
      }

      showToast("Doctor added successfully.", "success");
      toggleAddDoctorModal();
      loadDoctorsTable();
    } catch (error) {
      showToast("Error adding doctor.", "error");
    }
  });

document.addEventListener("DOMContentLoaded", async () => {
  
  const user = await requireServerRole("admin", "login.html");
  if (!user) return;

  document.getElementById("admin-name").textContent = user.name || "Admin";
  document.getElementById("admin-email").textContent =
    user.email || "admin@healthbridge.com";
  loadDoctorsTable();
  initAdminPage();
});
