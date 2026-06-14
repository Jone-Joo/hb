undefined

"use strict";

function initLoginPage() {
  document.querySelectorAll(".auth-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.panel;

      document
        .querySelectorAll(".auth-tab")
        .forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      document
        .querySelectorAll(".auth-panel")
        .forEach((panel) => panel.classList.remove("active"));
      document.getElementById(`panel-${target}`)?.classList.add("active");
    });
  });

  if (window.location.hash === "#signup") {
    document.querySelector('[data-panel="signup"]')?.click();
  }

  const loginForm = document.getElementById("login-form");
  loginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = loginForm
      .querySelector('#login-email, [name="email"]')
      ?.value.trim();
    const password = loginForm.querySelector(
      '#login-password, [name="password"]',
    )?.value;

    if (!email || !password) {
      showToast("Email and password are required.", "error");
      return;
    }

    try {
      const res = await fetch("php/login.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await res.json();

      if (!result.success) {
        showToast(result.message || "Login failed.", "error");
        return;
      }

      saveUser(result.user);
      showToast(`Welcome back, ${result.user.name}!`, "success");
      setTimeout(() => {
        if (result.user.role === "admin") {
          window.location.href = "admin.html";
        } else if (result.user.role === "doctor") {
          window.location.href = "doctor-dashboard.html";
        } else {
          window.location.href = "dashboard.html";
        }
      }, 800);
    } catch {
      showToast(
        "Login service is unavailable. Please open the site through localhost and try again.",
        "error",
      );
    }
  });

  const signupForm = document.getElementById("signup-form");
  signupForm?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = signupForm
      .querySelector('#signup-name, [name="name"]')
      ?.value.trim();
    const email = signupForm
      .querySelector('#signup-email, [name="email"]')
      ?.value.trim();
    const password = signupForm.querySelector(
      '#signup-password, [name="password"]',
    )?.value;
    const role = "patient";

    if (!name || !email || !password || !confirm) {
      showToast("All signup fields are required.", "error");
      return;
    }

    try {
      const res = await fetch("php/register.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const result = await res.json();

      if (!result.success) {
        showToast(result.message || "Registration failed.", "error");
        return;
      }

      showToast("Account created! Please log in.", "success");
      signupForm.reset();
      document.querySelector('[data-panel="login"]')?.click();
    } catch {
      showToast(
        "Signup service is unavailable. Please open the site through localhost and try again.",
        "error",
      );
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initLoginPage();
});
