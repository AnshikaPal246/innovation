(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (document.body.dataset.conferenceReady === "true") return;
  document.body.dataset.conferenceReady = "true";

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      const nextTheme = theme === "dark" ? "light" : "dark";
      button.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
      button.setAttribute("title", `Switch to ${nextTheme} theme`);
    });
  };

  let savedTheme = "dark";
  try {
    const storedTheme = window.localStorage.getItem("innotech-theme");
    if (storedTheme === "dark" || storedTheme === "light") savedTheme = storedTheme;
  } catch {
    // Theme switching remains available when browser storage is disabled.
  }
  applyTheme(savedTheme);

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        window.localStorage.setItem("innotech-theme", nextTheme);
      } catch {
        // The selected theme still applies for this visit.
      }
    });
  });

  const header = document.querySelector("[data-header]");
  const backToTop = document.querySelector("[data-back-to-top]");
  const updateScrollState = () => {
    const scrolled = window.scrollY > 24;
    header?.classList.toggle("is-scrolled", scrolled);
    backToTop?.classList.toggle("is-visible", window.scrollY > 640);
  };
  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");
  const setMenuOpen = (open) => {
    menuToggle?.setAttribute("aria-expanded", String(open));
    menuToggle?.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    mobileMenu?.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  };

  menuToggle?.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  mobileMenu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenuOpen(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) setMenuOpen(false);
  });

  const navLinks = Array.from(document.querySelectorAll("[data-nav-link]"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter((section) => section instanceof HTMLElement);
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            const active = link.getAttribute("href") === `#${entry.target.id}`;
            if (active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-32% 0px -58% 0px" },
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  const revealItems = document.querySelectorAll("[data-reveal]");
  root.classList.add("motion-ready");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -48px 0px" },
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const formatCounter = (value, format) => {
    const formatted = format === "comma" ? Math.round(value).toLocaleString("en-US") : String(Math.round(value));
    return formatted;
  };
  const counters = document.querySelectorAll("[data-counter]");
  const animateCounter = (element) => {
    const target = Number(element.dataset.counter);
    const format = element.dataset.format;
    const suffix = element.dataset.suffix ?? "";
    if (!Number.isFinite(target)) return;
    if (reducedMotion) {
      element.textContent = `${formatCounter(target, format)}${suffix}`;
      return;
    }
    const start = performance.now();
    const duration = 1100;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      element.textContent = `${formatCounter(target * eased, format)}${suffix}`;
      if (progress < 1) window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.35 },
    );
    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(animateCounter);
  }

  const countdown = document.querySelector("[data-countdown]");
  const countdownDate = new Date("2026-12-15T09:00:00+05:30").getTime();
  const updateCountdown = () => {
    if (!(countdown instanceof HTMLElement)) return;
    const remaining = Math.max(0, countdownDate - Date.now());
    const units = {
      days: Math.floor(remaining / 86_400_000),
      hours: Math.floor((remaining / 3_600_000) % 24),
      minutes: Math.floor((remaining / 60_000) % 60),
      seconds: Math.floor((remaining / 1_000) % 60),
    };
    Object.entries(units).forEach(([unit, value]) => {
      const output = countdown.querySelector(`[data-time-${unit}]`);
      if (output) output.textContent = String(value).padStart(2, "0");
    });
  };
  if (countdown) {
    updateCountdown();
    window.setInterval(updateCountdown, 1000);
  }

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });

  const form = document.querySelector("[data-registration-form]");
  const successMessage = document.querySelector("[data-form-success]");
  if (form instanceof HTMLFormElement) {
    const validatedFields = Array.from(form.querySelectorAll("[data-validate]"));
    const fieldError = (field) => form.querySelector(`[data-error-for="${field.name}"]`);
    const validateField = (field) => {
      const value = field.type === "checkbox" ? field.checked : field.value.trim();
      let message = "";

      if (field.type === "checkbox" && field.required && !value) {
        message = "Please agree before continuing.";
      } else if (field.required && !value) {
        message = "This field is required.";
      } else if (field.name === "fullName" && value.length > 100) {
        message = "Please keep your name under 100 characters.";
      } else if (field.name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        message = "Enter a valid email address.";
      } else if (field.name === "phone") {
        const digits = value.replace(/\D/g, "");
        if (!/^[+()\d\s-]+$/.test(value) || digits.length < 8 || digits.length > 15) {
          message = "Enter a valid phone number with 8 to 15 digits.";
        }
      } else if (field.name === "organization" && value.length > 120) {
        message = "Please keep this under 120 characters.";
      }

      const error = fieldError(field);
      if (error) error.textContent = message;
      field.setAttribute("aria-invalid", String(Boolean(message)));
      field.closest(".form-field, .consent-row")?.classList.toggle("has-error", Boolean(message));
      return !message;
    };

    validatedFields.forEach((field) => {
      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") validateField(field);
      });
      field.addEventListener("change", () => {
        if (field.getAttribute("aria-invalid") === "true") validateField(field);
      });
    });

    form.querySelectorAll('input[name="attendance"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        const error = fieldError({ name: "attendance" });
        if (error) error.textContent = "";
        form.querySelector("[data-attendance-group]")?.classList.remove("has-error");
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let valid = validatedFields.map(validateField).every(Boolean);
      const attendanceSelected = form.querySelector('input[name="attendance"]:checked');
      const attendanceError = fieldError({ name: "attendance" });
      if (!attendanceSelected) {
        if (attendanceError) attendanceError.textContent = "Choose an attendance preference.";
        form.querySelector("[data-attendance-group]")?.classList.add("has-error");
        valid = false;
      }
      if (!valid) {
        form.querySelector('[aria-invalid="true"]')?.focus();
        if (!attendanceSelected && !form.querySelector('[aria-invalid="true"]')) {
          form.querySelector('input[name="attendance"]')?.focus();
        }
        return;
      }

      if (successMessage instanceof HTMLElement) {
        successMessage.hidden = false;
        successMessage.focus();
      }
      form.reset();
      validatedFields.forEach((field) => {
        field.removeAttribute("aria-invalid");
        field.closest(".form-field, .consent-row")?.classList.remove("has-error");
        const error = fieldError(field);
        if (error) error.textContent = "";
      });
      if (attendanceError) attendanceError.textContent = "";
      form.querySelector("[data-attendance-group]")?.classList.remove("has-error");
    });
  }
})();