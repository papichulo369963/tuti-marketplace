// Landing page behavior: language switch, the "try it" phone, and entrance animations.
document.documentElement.classList.add("js");
(function () {
  const config = window.TUTI_LANDING;
  const english = window.TUTI_EN;
  const STORAGE_KEY = "tuti-landing-lang";

  // Language: Spanish is in the HTML; English replaces it. The choice is remembered.
  const nodes = Array.from(document.querySelectorAll("[data-i18n]"));
  const spanish = new Map(nodes.map((el) => [el, el.textContent]));
  const toggle = document.querySelector("[data-lang-toggle]");

  function setLanguage(lang) {
    nodes.forEach((el) => {
      const key = el.dataset.i18n;
      el.textContent = lang === "en" && english[key] ? english[key] : spanish.get(el);
    });
    document.documentElement.lang = lang;
    toggle.textContent = lang === "en" ? "ES" : "EN";
    toggle.setAttribute("aria-label", lang === "en" ? "Cambiar a español" : "Switch to English");
    localStorage.setItem(STORAGE_KEY, lang);
  }

  toggle.addEventListener("click", () => setLanguage(document.documentElement.lang === "en" ? "es" : "en"));
  setLanguage(localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "es");

  // "Try it" phone: shows the app's web version if it answers, otherwise "coming soon".
  const frame = document.querySelector("[data-preview]");
  const empty = document.querySelector("[data-preview-empty]");
  const fullLink = document.querySelector("[data-preview-link]");
  const chips = Array.from(document.querySelectorAll("[data-screen]"));

  function screenUrl(name) {
    return config.previewUrl + (config.screens[name] || "/");
  }

  function showScreen(name) {
    chips.forEach((chip) => chip.setAttribute("aria-selected", String(chip.dataset.screen === name)));
    frame.src = screenUrl(name);
    fullLink.href = screenUrl(name);
  }

  chips.forEach((chip) => chip.addEventListener("click", () => {
    if (!frame.hidden) showScreen(chip.dataset.screen);
  }));

  if (config.previewUrl) {
    fetch(config.previewUrl + "/", { method: "HEAD" })
      .then((res) => {
        if (!res.ok) return;
        frame.hidden = false;
        empty.hidden = true;
        fullLink.hidden = false;
        showScreen(chips[0].dataset.screen);
      })
      .catch(() => {});
  }

  // Entrance: cards slide in once when they reach the screen. Illustrations load only then,
  // so their short animation plays when the person actually sees it.
  const watched = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("is-in");
      el.querySelectorAll("img[data-src]").forEach((img) => { img.src = img.dataset.src; });
      observer.unobserve(el);
    });
  }, { threshold: 0.25 });
  watched.forEach((el) => observer.observe(el));
})();
