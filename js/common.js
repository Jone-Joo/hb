undefined

"use strict";

const DOCTORS = [
  {
    id: 1,
    name: "Dr. Ahmed Hassan",
    specialty: "Cardiology",
    rating: 4.9,
    exp: 12,
    available: true,
    emoji: "👨‍⚕️",
  },
  {
    id: 2,
    name: "Dr. Sarah Johnson",
    specialty: "Dermatology",
    rating: 4.8,
    exp: 8,
    available: true,
    emoji: "👩‍⚕️",
  },
  {
    id: 3,
    name: "Dr. Mohamed Ali",
    specialty: "Neurology",
    rating: 4.7,
    exp: 15,
    available: false,
    emoji: "👨‍⚕️",
  },
  {
    id: 4,
    name: "Dr. Fatima Nour",
    specialty: "Pediatrics",
    rating: 4.9,
    exp: 10,
    available: true,
    emoji: "👩‍⚕️",
  },
  {
    id: 5,
    name: "Dr. Karim Salah",
    specialty: "Orthopedics",
    rating: 4.6,
    exp: 9,
    available: true,
    emoji: "👨‍⚕️",
  },
  {
    id: 6,
    name: "Dr. Layla Ibrahim",
    specialty: "Dentistry",
    rating: 4.8,
    exp: 6,
    available: true,
    emoji: "👩‍⚕️",
  },
  {
    id: 7,
    name: "Dr. Omar Khaled",
    specialty: "Ophthalmology",
    rating: 4.7,
    exp: 11,
    available: false,
    emoji: "👨‍⚕️",
  },
  {
    id: 8,
    name: "Dr. Nadia Rashid",
    specialty: "Gynecology",
    rating: 4.9,
    exp: 14,
    available: true,
    emoji: "👩‍⚕️",
  },
];

function saveUser(user) {
  localStorage.setItem("hb_user", JSON.stringify(user));
}

function getUser() {
  const data = localStorage.getItem("hb_user");
  return data ? JSON.parse(data) : null;
}

function logoutUser() {
  localStorage.removeItem("hb_user");
  
  fetch("php/logout.php").catch(() => {}); 
  window.location.href = "login.html";
}

function requireAuth() {
  if (!getUser()) {
    window.location.href = "login.html";
  }
}

async function getSessionUser() {
  
  const res = await fetch("php/current_user.php", {
    credentials: "same-origin",
  });
  const result = await res.json();
  if (!res.ok || !result.success) return null;
  saveUser(result.user);
  return result.user;
}

async function requireServerRole(role, redirectUrl = "login.html") {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== role) {
      localStorage.removeItem("hb_user");
      showToast(
        `${role.charAt(0).toUpperCase() + role.slice(1)} login required.`,
        "error",
      );
      setTimeout(() => {
        window.location.href = redirectUrl;
      }, 700);
      return null;
    }
    return user;
  } catch {
    showToast(
      "Session check failed. Please log in again through localhost.",
      "error",
    );
    setTimeout(() => {
      window.location.href = redirectUrl;
    }, 700);
    return null;
  }
}

function getDashboardUrl(role) {
  if (role === "admin") return "admin.html";
  if (role === "doctor") return "doctor-dashboard.html";
  return "dashboard.html";
}

function escapeHTML(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[char],
  );
}

function initNavbar() {
  const navbar = document.getElementById("navbar");
  const authArea = document.getElementById("auth-links");
  const user = getUser();

  
  if (authArea && user) {
    authArea.innerHTML = `
      <span style="color:var(--text-secondary);font-size:0.85rem">
        👤 ${user.name}
      </span>
      <a href="${getDashboardUrl(user.role)}" class="nav-dashboard-link" title="Dashboard" aria-label="Open dashboard">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 10.8 12 3l9 7.8v9.7a.5.5 0 0 1-.5.5h-5.2a.5.5 0 0 1-.5-.5v-5.4H9.2v5.4a.5.5 0 0 1-.5.5H3.5a.5.5 0 0 1-.5-.5v-9.7Z"></path>
        </svg>
        <span>Dashboard</span>
      </a>
      <button class="btn btn-outline btn-sm" onclick="logoutUser()">Logout</button>
    `;
  }
}

function showToast(message, type = "info", duration = 3500) {
  alert(message);
}

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
});
