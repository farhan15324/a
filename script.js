// Accessibility-enhanced JavaScript (keyboard + ARIA support)

document.addEventListener("DOMContentLoaded", function () {
  const root = document.documentElement;
  const body = document.body;

  /* -------------------------
   * Font size controls (persistent)
   * ------------------------- */
  const fontDecreaseBtn = document.getElementById("font-decrease");
  const fontNormalBtn = document.getElementById("font-normal");
  const fontIncreaseBtn = document.getElementById("font-increase");
  const savedFontSize = localStorage.getItem("fontSize");

  if (savedFontSize) {
    root.style.fontSize = savedFontSize;
  }

  function setFontSize(size) {
    root.style.fontSize = size;
    localStorage.setItem("fontSize", size);
  }

  if (fontDecreaseBtn) {
    fontDecreaseBtn.addEventListener("click", () => setFontSize("14px"));
  }
  if (fontNormalBtn) {
    fontNormalBtn.addEventListener("click", () => setFontSize("16px"));
  }
  if (fontIncreaseBtn) {
    fontIncreaseBtn.addEventListener("click", () => setFontSize("18px"));
  }

  /* -------------------------
   * Dark mode & high contrast
   * ------------------------- */
  const darkModeToggle = document.getElementById("dark-mode-toggle");
  const highContrastToggle = document.getElementById("high-contrast-toggle");

  if (localStorage.getItem("darkMode") === "true") {
    body.classList.add("dark-mode");
    if(darkModeToggle) darkModeToggle.setAttribute("aria-pressed", "true");
  }
  if (localStorage.getItem("highContrast") === "true") {
    body.classList.add("high-contrast");
    if(highContrastToggle) highContrastToggle.setAttribute("aria-pressed", "true");
  }

  if (darkModeToggle) {
    darkModeToggle.addEventListener("click", () => {
      const isActive = body.classList.toggle("dark-mode");
      darkModeToggle.setAttribute("aria-pressed", String(isActive));
      localStorage.setItem("darkMode", isActive);
    });
  }

  if (highContrastToggle) {
    highContrastToggle.addEventListener("click", () => {
      const isActive = body.classList.toggle("high-contrast");
      highContrastToggle.setAttribute("aria-pressed", String(isActive));
      localStorage.setItem("highContrast", isActive);
    });
  }

  /* -------------------------
   * Language toggle (UI only)
   * ------------------------- */
  const langEnBtn = document.getElementById("lang-en");
  const langHiBtn = document.getElementById("lang-hi");

  function setLanguage(lang) {
    if (!langEnBtn || !langHiBtn) return;

    if (lang === "en") {
      langEnBtn.classList.add("active");
      langEnBtn.setAttribute("aria-pressed", "true");
      langHiBtn.classList.remove("active");
      langHiBtn.setAttribute("aria-pressed", "false");
    } else {
      langHiBtn.classList.add("active");
      langHiBtn.setAttribute("aria-pressed", "true");
      langEnBtn.classList.remove("active");
      langEnBtn.setAttribute("aria-pressed", "false");
    }
    localStorage.setItem("language", lang);
  }

  if (langEnBtn) {
    langEnBtn.addEventListener("click", () => setLanguage("en"));
  }
  if (langHiBtn) {
    langHiBtn.addEventListener("click", () => setLanguage("hi"));
  }

  const savedLanguage = localStorage.getItem("language") || "en";
  setLanguage(savedLanguage);

  /* -------------------------
   * Tabs: keyboard & ARIA handling
   * ------------------------- */
  const tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));

    function activateTab(tab) {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", selected ? "true" : "false");
        t.tabIndex = selected ? 0 : -1;

        const panelId = t.getAttribute("aria-controls");
        const panel = document.getElementById(panelId);
        if (panel) {
          panel.hidden = !selected;
        }
      });
    }

    // Click activation
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activateTab(tab);
      });

      // Keyboard navigation
      tab.addEventListener("keydown", (e) => {
        const idx = tabs.indexOf(tab);
        let newIdx = idx;

        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          newIdx = (idx + 1) % tabs.length;
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          newIdx = (idx - 1 + tabs.length) % tabs.length;
        } else if (e.key === "Home") {
          e.preventDefault();
          newIdx = 0;
        } else if (e.key === "End") {
          e.preventDefault();
          newIdx = tabs.length - 1;
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activateTab(tab);
          return;
        }

        if (newIdx !== idx) {
          tabs[newIdx].focus();
        }
      });
    });

    // Ensure first tab is active by default
    const activeTab = tabs.find(t => t.getAttribute("aria-selected") === "true") || tabs[0];
    if (activeTab) activateTab(activeTab);
  }

  /* -------------------------
   * FAQ accordion
   * ------------------------- */
  const faqQuestions = document.querySelectorAll(".faq-question");
  faqQuestions.forEach((q) => {
    q.addEventListener("click", () => {
      const controls = q.getAttribute("aria-controls");
      const answer = document.getElementById(controls);
      const expanded = q.getAttribute("aria-expanded") === "true";

      q.setAttribute("aria-expanded", String(!expanded));
      if (answer) {
        answer.hidden = expanded;
      }
    });

    // keyboard support
    q.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        q.click();
      }
    });
  });

  /* -------------------------
   * Grievance form validation
   * ------------------------- */
  const grievanceForm = document.getElementById("grievance-form");
  if (grievanceForm) {
    grievanceForm.addEventListener("submit", function (event) {
      event.preventDefault();
      let isValid = true;

      const name = document.getElementById("name");
      const email = document.getElementById("email");
      const phone = document.getElementById("phone");
      const department = document.getElementById("department");
      const subject = document.getElementById("subject");
      const description = document.getElementById("description");

      // reset errors
      document.querySelectorAll(".error-message").forEach((el) => {
        el.textContent = "";
        el.removeAttribute("role");
        el.removeAttribute("aria-live");
      });
      document
        .querySelectorAll(
          ".form-group input, .form-group select, .form-group textarea"
        )
        .forEach((el) => {
          el.classList.remove("error");
        });

      function showError(id, msg, field) {
        const el = document.getElementById(id);
        if (el) {
          el.textContent = msg;
          el.setAttribute("role", "alert");
          el.setAttribute("aria-live", "assertive");
        }
        if (field) {
          field.classList.add("error");
        }
        isValid = false;
      }

      if (!name || name.value.trim() === "") {
        showError("name-error", "Full name is required.", name);
      }
      if (!email || email.value.trim() === "" || !email.checkValidity()) {
        showError("email-error", "A valid email address is required.", email);
      }
      if (!phone || phone.value.trim() === "" || !phone.checkValidity()) {
        showError(
          "phone-error",
          "A valid 10-digit mobile number is required.",
          phone
        );
      }
      if (!department || department.value.trim() === "") {
        showError(
          "department-error",
          "Please select a department.",
          department
        );
      }
      if (!subject || subject.value.trim() === "") {
        showError("subject-error", "Subject is required.", subject);
      }
      if (!description || description.value.trim() === "") {
        showError(
          "description-error",
          "Grievance details are required.",
          description
        );
      }

      if (isValid) {
        // Remove existing success message if any
        const existingSuccess = document.querySelector(".form-success");
        if(existingSuccess) existingSuccess.remove();

        const alertEl = document.createElement("div");
        alertEl.className = "form-success";
        alertEl.setAttribute("role", "status");
        alertEl.setAttribute("aria-live", "polite");
        alertEl.textContent =
          "Grievance submitted successfully. This is a demo message.";
        grievanceForm.parentNode.insertBefore(alertEl, grievanceForm);
        grievanceForm.reset();
        alertEl.focus();
      }
    });
  }

  /* -------------------------
   * Track grievance sample (mock)
   * ------------------------- */
  const trackForm = document.getElementById("track-form");
  if (trackForm) {
    trackForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const idInput = document.getElementById("grievance-id");
      const errEl = document.getElementById("grievance-id-error");

      if (!errEl) return;

      errEl.textContent = "";
      errEl.removeAttribute("role");
      errEl.removeAttribute("aria-live");

      if (!idInput || idInput.value.trim() === "") {
        errEl.textContent = "Grievance ID is required.";
        errEl.setAttribute("role", "alert");
        errEl.setAttribute("aria-live", "assertive");
        return;
      }

      const statusDiv = document.getElementById("grievance-status");
      if (statusDiv) {
        document.getElementById("status-id").textContent = idInput.value;
        document.getElementById("status-department").textContent =
          "Ministry of Health";
        document.getElementById("status-current").textContent = "Under review";
        document.getElementById("status-updated").textContent =
          new Date().toLocaleDateString();
        document.getElementById("status-remarks").textContent =
          "Your grievance has been received and is being processed.";
        statusDiv.hidden = false;
      }
    });
  }
});