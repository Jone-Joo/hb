"use strict";

async function loadDoctorAppointments() {
  try {
    const res = await fetch("php/get_doctor_appointments.php", {
      credentials: "same-origin",
    });
    const result = await res.json();

    if (!result.success) {
      showToast(result.message || "Failed to load appointments", "error");
      document.getElementById("appointments-container").innerHTML =
        '<p style="color: var(--text-secondary); text-align: center;">No appointments found.</p>';
      return;
    }

    const appointments = result.appointments || [];
    const container = document.getElementById("appointments-container");

    document.getElementById("total-appts").textContent = appointments.length;
    document.getElementById("pending-appts").textContent = appointments.filter(
      (a) => a.status === "Pending",
    ).length;
    document.getElementById("confirmed-appts").textContent =
      appointments.filter((a) => a.status === "Confirmed").length;

    if (appointments.length === 0) {
      container.innerHTML =
        '<p style="color: var(--text-secondary); text-align: center;">No appointments yet.</p>';
      return;
    }

    let html = `
    <div style="overflow-x: auto;">
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="border-bottom: 2px solid var(--border);">
            <th style="padding: 1rem; text-align: left; font-weight: 600;">Patient Name</th>
            <th style="padding: 1rem; text-align: left; font-weight: 600;">Date</th>
            <th style="padding: 1rem; text-align: left; font-weight: 600;">Time</th>
            <th style="padding: 1rem; text-align: left; font-weight: 600;">Department</th>
            <th style="padding: 1rem; text-align: left; font-weight: 600;">Status</th>
            <th style="padding: 1rem; text-align: left; font-weight: 600;">Notes</th>
            <th style="padding: 1rem; text-align: left; font-weight: 600;">Actions</th>
          </tr>
        </thead>
        <tbody>
  `;

    appointments.forEach((appt) => {
      const statusColor =
        appt.status === "Pending"
          ? "#ff9800"
          : appt.status === "Confirmed"
            ? "#4caf50"
            : "#f44336";
      const actionButtons =
        appt.status === "Pending"
          ? `
        <button class="btn btn-primary btn-sm" onclick="doctorUpdateAppointment(${appt.id}, 'accept')">Accept</button>
        <button class="btn btn-danger btn-sm" onclick="doctorUpdateAppointment(${appt.id}, 'reject')">Reject</button>
      `
          : '<span style="color:var(--text-muted)">-</span>';

      html += `
      <tr style="border-bottom: 1px solid var(--border);">
        <td style="padding: 1rem;">${appt.patient_name}</td>
        <td style="padding: 1rem;">${new Date(appt.date).toLocaleDateString()}</td>
        <td style="padding: 1rem;">${appt.time}</td>
        <td style="padding: 1rem;">${appt.department}</td>
        <td style="padding: 1rem;">
          <span style="padding: 0.5rem 1rem; border-radius: 0.25rem; background: ${statusColor}20; color: ${statusColor}; font-weight: 500; font-size: 0.85rem;">
            ${appt.status}
          </span>
        </td>
        <td style="padding: 1rem; color: var(--text-secondary); font-size: 0.9rem;">${appt.notes || "—"}</td>
        <td style="padding: 1rem;">
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap">${actionButtons}</div>
        </td>
      </tr>
    `;
    });

    html += `
        </tbody>
      </table>
    </div>
  `;

    container.innerHTML = html;
  } catch (error) {
    console.error("Error loading appointments:", error);
    showToast("Failed to load appointments", "error");
    document.getElementById("appointments-container").innerHTML =
      '<p style="color: var(--text-secondary); text-align: center;">Error loading data.</p>';
  }
}

async function doctorUpdateAppointment(id, action) {
  const label = action === "accept" ? "accept" : "reject";
  if (!confirm(`Are you sure you want to ${label} this appointment?`)) return;

  try {
    const res = await fetch("php/doctor_update_appointment.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ id, action }),
    });
    const result = await res.json();
    if (!result.success) {
      showToast(result.message || "Could not update appointment.", "error");
      return;
    }
    showToast(`Appointment ${result.status}.`, "success");
    await loadDoctorAppointments();
  } catch (error) {
    showToast("Could not update appointment.", "error");
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const user = await requireServerRole("doctor", "login.html");
  if (!user) return;

  document.getElementById("doctor-name").textContent = `Welcome, ${user.name}`;

  await loadDoctorAppointments();
});
