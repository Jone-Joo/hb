undefined

"use strict";

function initAppointmentsPage() {
  const form = document.getElementById("booking-form");
  if (!form) return;

  requireAuth();

  const departmentInput = form.querySelector('[name="department"]');
  const doctorInput = form.querySelector('[name="doctor"]');
  const patientNameInput = form.querySelector('[name="patientName"]');
  const currentUser = getUser();
  let appointmentDoctors = [];

  if (patientNameInput && currentUser?.name && !patientNameInput.value) {
    patientNameInput.value = currentUser.name;
  }

  
  const urlParams = new URLSearchParams(window.location.search);
  const doctorParam = urlParams.get("doctor");

  function renderDoctorOptions(selectedDoctor = "") {
    if (!doctorInput) return;

    const department = departmentInput?.value || "";
    const matchingDoctors = appointmentDoctors.filter(
      (d) => !department || d.specialty === department,
    );
    const otherDoctors = appointmentDoctors.filter(
      (d) => department && d.specialty !== department,
    );
    const doctorsToShow = [...matchingDoctors, ...otherDoctors];

    doctorInput.innerHTML = '<option value="">Select a doctor</option>';
    doctorsToShow.forEach((d) => {
      const label = `${d.name} - ${d.specialty}${d.available == 0 ? " (Not available)" : ""}`;
      const option = new Option(label, d.name);
      option.disabled = d.available == 0;
      option.dataset.specialty = d.specialty;
      doctorInput.add(option);
    });

    if (
      selectedDoctor &&
      [...doctorInput.options].some((opt) => opt.value === selectedDoctor)
    ) {
      doctorInput.value = selectedDoctor;
    }
  }

  appointmentDoctors = DOCTORS;
  renderDoctorOptions(doctorParam || "");

  
  fetch("php/get_doctors.php")
    .then((res) => res.json())
    .then((data) => {
      appointmentDoctors = Array.isArray(data) && data.length ? data : DOCTORS;
      renderDoctorOptions(doctorParam || "");

      const selected = appointmentDoctors.find((d) => d.name === doctorParam);
      if (selected && departmentInput) {
        departmentInput.value = selected.specialty;
        renderDoctorOptions(doctorParam);
      }
    })
    .catch(() => {
      appointmentDoctors = DOCTORS;
      renderDoctorOptions(doctorParam || "");
    });

  departmentInput?.addEventListener("change", () => {
    renderDoctorOptions(doctorInput?.value || "");
  });

  
  const dateInput = form.querySelector('[name="date"]');
  if (dateInput) {
    dateInput.min = new Date().toISOString().split("T")[0];
  }

  
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); 

    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.textContent = "Booking...";
    submitBtn.disabled = true;

    
    const data = {
      department: form.querySelector('[name="department"]').value,
      doctor: form.querySelector('[name="doctor"]').value,
      date: form.querySelector('[name="date"]').value,
      time: form.querySelector('[name="time"]').value,
      patientName: form.querySelector('[name="patientName"]').value,
      notes: form.querySelector('[name="notes"]').value,
    };

    
    try {
      const res = await fetch("php/book_appointment.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.success) {
        showToast("Appointment booked successfully!", "success");
        form.reset();
        if (patientNameInput && currentUser?.name)
          patientNameInput.value = currentUser.name;
        renderDoctorOptions("");
        loadAppointmentHistory();
      } else {
        showToast(result.message || "Booking failed.", "error");
      }
    } catch {
      showToast(
        "Login service is unavailable. Please open the site through localhost and try again.",
        "error",
      );
    } finally {
      submitBtn.textContent = "Confirm Booking";
      submitBtn.disabled = false;
    }
  });

  loadAppointmentHistory();
}

async function loadAppointmentHistory() {
  const tbody = document.getElementById("appointment-history");
  if (!tbody) return;

  tbody.innerHTML =
    '<tr><td colspan="6" class="text-center" style="padding:var(--s6);color:var(--text-muted)">Loading appointments...</td></tr>';

  try {
    
    const res = await fetch("php/get_appointments.php");
    const appointments = await res.json();
    const list = Array.isArray(appointments) ? appointments : [];

    if (!list.length) {
      tbody.innerHTML =
        '<tr><td colspan="6" class="text-center" style="padding:var(--s6);color:var(--text-muted)">No appointments yet.</td></tr>';
      return;
    }

    tbody.innerHTML = list
      .map(
        (a) => `
      <tr>
        <td>${escapeHTML(a.doctor || "-")}</td>
        <td>${escapeHTML(a.department || "-")}</td>
        <td>${escapeHTML(a.date || "-")}</td>
        <td>${escapeHTML(a.time || "-")}</td>
        <td><span class="status status-${escapeHTML((a.status || "pending").toLowerCase())}">${escapeHTML(a.status || "Pending")}</span></td>
        <td>
          <span style="color:var(--text-muted)">-</span>
        </td>
      </tr>
    `,
      )
      .join("");
  } catch {
    tbody.innerHTML =
      '<tr><td colspan="6" class="text-center" style="padding:var(--s6);color:var(--danger)">Error loading appointments.</td></tr>';
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initAppointmentsPage();
});
