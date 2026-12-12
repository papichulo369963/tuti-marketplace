// Landing page behavior: language switch, app links and entrance of sections.
document.documentElement.classList.add("js");
(function () {
  const config = window.TUTI_LANDING;
  const english = window.TUTI_EN;
  const STORAGE_KEY = "tuti-landing-lang";

  // Every "Abrir Tuti" button points to the app address from config.js.
  document.querySelectorAll("[data-app-link]").forEach((a) => { a.href = config.appUrl; });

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

  // Sections fade in once when they reach the screen. Nothing may stay hidden:
  // with reduced motion, without IntersectionObserver, or for anything already
  // on or above the screen when the page opens (e.g. reloaded mid-page), show it at once.
  const show = (el) => {
    el.classList.add("is-in");
    // Drawings play their one entrance (art.css) when the person reaches them.
    el.querySelectorAll("img[data-art]").forEach((img) => img.classList.add("tuti-art"));
  };
  const items = document.querySelectorAll(".reveal");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("IntersectionObserver" in window)) {
    items.forEach(show);
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        show(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });
    items.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) show(el);
      else observer.observe(el);
    });
  }
})();
