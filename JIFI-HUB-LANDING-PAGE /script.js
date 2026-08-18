const themeToggles = document.querySelectorAll(".theme-toggle");
const authLinks = document.querySelectorAll(".js-auth-link");
const counters = document.querySelectorAll(".js-count");
const previewBoost = document.querySelector("#previewBoost");
const tabs = document.querySelectorAll(".auth-tab");
const forms = document.querySelectorAll(".auth-form");
const formMessage = document.querySelector("#formMessage");

const getPreferredTheme = () => {
  const savedTheme = window.localStorage.getItem("jifi-theme");

  if (savedTheme === "dark" || savedTheme === "light") {
    return savedTheme;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};
  

const setTheme = (theme) => {
  const safeTheme = theme === "dark" ? "dark" : "light";
  const isDark = safeTheme === "dark";

  document.body.dataset.theme = safeTheme;
  window.localStorage.setItem("jifi-theme", safeTheme);

  themeToggles.forEach((toggle) => {
    toggle.setAttribute("aria-pressed", String(isDark));
    toggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");

    const label = toggle.querySelector(".theme-label");
    if (label) {
      label.textContent = isDark ? "Light" : "Dark";
    }
  });
};

setTheme(getPreferredTheme());

themeToggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
  });
});

authLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const originalLabel = link.dataset.label || link.textContent.trim();
    link.textContent = "Opening...";
    link.setAttribute("aria-busy", "true");

    window.setTimeout(() => {
      window.location.href = link.href;
      link.textContent = originalLabel;
      link.removeAttribute("aria-busy");
    }, 350);
  });
});

const formatCount = (value, suffix) => {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}k${suffix}`;
  }

  return `${value}${suffix}`;
};

if (counters.length) {
  counters.forEach((counter) => {
    const target = Number(counter.dataset.count);
    const suffix = counter.dataset.suffix || "";
    const steps = 32;
    let currentStep = 0;

    const timer = window.setInterval(() => {
      currentStep += 1;
      const currentValue = Math.round((target / steps) * currentStep);
      counter.textContent = formatCount(Math.min(currentValue, target), suffix);

      if (currentStep >= steps) {
        window.clearInterval(timer);
      }
    }, 28);
  });
}

if (previewBoost) {
  previewBoost.addEventListener("click", () => {
    document.querySelectorAll(".bar span").forEach((bar, index) => {
      const widths = ["96%", "88%", "72%"];
      bar.style.width = widths[index];
    });

    const botMessage = document.querySelector(".js-typing");
    if (botMessage) {
      botMessage.classList.remove("is-pulsing");
      void botMessage.offsetWidth;
      botMessage.classList.add("is-pulsing");
    }
  });
}

const setAuthMode = (mode) => {
  const safeMode = mode === "register" ? "register" : "login";

  tabs.forEach((tab) => {
    const isActive = tab.dataset.mode === safeMode;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  forms.forEach((form) => {
    form.classList.toggle("is-active", form.dataset.form === safeMode);
  });

  if (formMessage) {
    formMessage.textContent = "";
  }

  const pageTitle = safeMode === "register" ? "Register" : "Sign In";
  document.title = `JIFI HUB - ${pageTitle}`;
  window.history.replaceState(null, "", `auth.html?mode=${safeMode}`);
};

if (tabs.length) {
  const params = new URLSearchParams(window.location.search);
  setAuthMode(params.get("mode"));

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => setAuthMode(tab.dataset.mode));
  });

  document.querySelectorAll("[data-switch]").forEach((button) => {
    button.addEventListener("click", () => setAuthMode(button.dataset.switch));
  });
}

document.querySelectorAll(".toggle-password").forEach((button) => {
  button.addEventListener("click", () => {
    const input = button.parentElement.querySelector("input");
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    button.textContent = isPassword ? "Hide" : "Show";
    button.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
  });
});

forms.forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const submitButton = form.querySelector(".form-submit");
    const originalText = submitButton.textContent;
    submitButton.textContent = "Please wait...";
    submitButton.disabled = true;

    window.setTimeout(() => {
      const isRegister = form.dataset.form === "register";
      formMessage.textContent = isRegister
        ? "Account created. Welcome to JIFI HUB."
        : "Signed in successfully. Welcome back.";
      submitButton.textContent = originalText;
      submitButton.disabled = false;
      form.reset();
    }, 650);
  });
});
