// ========================================
// Portfolio interactions - Shahira Helmy
// ========================================

document.addEventListener("DOMContentLoaded", function () {
  const html = document.documentElement;
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  // 1) Active navbar link while scrolling
  function updateActiveLink() {
    const scrollPosition = window.scrollY + 150;
    let currentSection = sections[0];
    sections.forEach(section => {
      if (section.offsetTop <= scrollPosition) currentSection = section;
    });
    navLinks.forEach(link => {
      const isActive = currentSection && link.getAttribute("href") === "#" + currentSection.id;
      link.classList.toggle("active-link", Boolean(isActive));
      if (isActive) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", updateActiveLink, { passive: true });
  updateActiveLink();

  // 2) Dark / Light theme
  const themeButton = document.getElementById("theme-toggle-button");
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "dark") html.classList.add("dark");
  else if (savedTheme === "light") html.classList.remove("dark");

  function syncThemeButton() {
    if (!themeButton) return;
    const isDark = html.classList.contains("dark");
    themeButton.setAttribute("aria-pressed", String(isDark));
    themeButton.setAttribute("aria-label", isDark ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن");
  }
  if (themeButton) {
    themeButton.addEventListener("click", function () {
      html.classList.toggle("dark");
      localStorage.setItem("portfolio-theme", html.classList.contains("dark") ? "dark" : "light");
      syncThemeButton();
    });
  }
  syncThemeButton();

  // 3) Portfolio filters (custom tabs - no Bootstrap)
  const filterButtons = document.querySelectorAll(".portfolio-filter");
  const portfolioItems = document.querySelectorAll(".portfolio-item");
  filterButtons.forEach(button => {
    button.addEventListener("click", function () {
      const filter = button.dataset.filter;
      filterButtons.forEach(item => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      portfolioItems.forEach(item => {
        const show = filter === "all" || item.dataset.category === filter;
        item.classList.toggle("is-hidden", !show);
      });
    });
  });

  // 4) Testimonials carousel
  const carousel = document.getElementById("testimonials-carousel");
  const cards = carousel ? Array.from(carousel.querySelectorAll(".testimonial-card")) : [];
  const indicators = Array.from(document.querySelectorAll(".carousel-indicator"));
  const nextButton = document.getElementById("next-testimonial");
  const prevButton = document.getElementById("prev-testimonial");
  let carouselIndex = 0;
  let autoSlide;

  function visibleCards() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  }
  function maxCarouselIndex() {
    return Math.max(0, cards.length - visibleCards());
  }
  function renderCarousel() {
    if (!carousel || !cards.length) return;
    carouselIndex = Math.min(carouselIndex, maxCarouselIndex());
    const cardWidth = cards[0].getBoundingClientRect().width;
    carousel.style.transform = `translateX(${carouselIndex * cardWidth}px)`;
    indicators.forEach((indicator, index) => {
      const active = index === Math.min(carouselIndex, indicators.length - 1);
      indicator.classList.toggle("bg-accent", active);
      indicator.classList.toggle("bg-slate-400", !active);
      indicator.classList.toggle("dark:bg-slate-600", !active);
      indicator.setAttribute("aria-selected", String(active));
    });
  }
  function goTo(index) {
    carouselIndex = index < 0 ? maxCarouselIndex() : index > maxCarouselIndex() ? 0 : index;
    renderCarousel();
  }
  if (nextButton) nextButton.addEventListener("click", () => goTo(carouselIndex + 1));
  if (prevButton) prevButton.addEventListener("click", () => goTo(carouselIndex - 1));
  indicators.forEach((indicator, index) => indicator.addEventListener("click", () => goTo(Math.min(index, maxCarouselIndex()))));
  function startAutoSlide() {
    clearInterval(autoSlide);
    autoSlide = setInterval(() => goTo(carouselIndex + 1), 5000);
  }
  if (carousel) {
    renderCarousel();
    startAutoSlide();
    carousel.addEventListener("mouseenter", () => clearInterval(autoSlide));
    carousel.addEventListener("mouseleave", startAutoSlide);
    window.addEventListener("resize", renderCarousel);
  }

  // 5) Theme customizer sidebar
  const settingsSidebar = document.getElementById("settings-sidebar");
  const settingsToggle = document.getElementById("settings-toggle");
  const closeSettings = document.getElementById("close-settings");
  function setSettingsOpen(open) {
    if (!settingsSidebar) return;
    settingsSidebar.classList.toggle("is-open", open);
    settingsSidebar.setAttribute("aria-hidden", String(!open));
    if (settingsToggle) settingsToggle.setAttribute("aria-expanded", String(open));
  }
  if (settingsToggle) settingsToggle.addEventListener("click", () => setSettingsOpen(!settingsSidebar.classList.contains("is-open")));
  if (closeSettings) closeSettings.addEventListener("click", () => setSettingsOpen(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setSettingsOpen(false);
  });

  // Font choices
  const fontOptions = document.querySelectorAll(".font-option");
  const fontClasses = ["font-alexandria", "font-tajawal", "font-cairo"];
  const fontMap = {
    alexandria: '"Alexandria", sans-serif',
    tajawal: '"Tajawal", sans-serif',
    cairo: '"Cairo", sans-serif'
  };
  function applyFont(font) {
    if (!fontMap[font]) return;
    html.style.setProperty("--default-font-family", fontMap[font]);
    document.body.style.fontFamily = fontMap[font];
    localStorage.setItem("portfolio-font", font);
    fontOptions.forEach(option => {
      const active = option.dataset.font === font;
      option.classList.toggle("active", active);
      option.setAttribute("aria-checked", String(active));
    });
  }
  fontOptions.forEach(option => option.addEventListener("click", () => applyFont(option.dataset.font)));
  applyFont(localStorage.getItem("portfolio-font") || "tajawal");

  // Theme color choices
  const colorsGrid = document.getElementById("theme-colors-grid");
  const palettes = [
    { name: "Indigo", primary: "#6366f1", secondary: "#8b5cf6", accent: "#ec4899" },
    { name: "Blue", primary: "#2563eb", secondary: "#06b6d4", accent: "#14b8a6" },
    { name: "Green", primary: "#059669", secondary: "#10b981", accent: "#84cc16" },
    { name: "Rose", primary: "#e11d48", secondary: "#f43f5e", accent: "#fb7185" },
    { name: "Orange", primary: "#ea580c", secondary: "#f97316", accent: "#eab308" },
    { name: "Purple", primary: "#9333ea", secondary: "#a855f7", accent: "#ec4899" },
    { name: "Teal", primary: "#0d9488", secondary: "#14b8a6", accent: "#2dd4bf" },
    { name: "Slate", primary: "#475569", secondary: "#64748b", accent: "#94a3b8" }
  ];
  function applyPalette(palette) {
    html.style.setProperty("--color-primary", palette.primary);
    html.style.setProperty("--color-secondary", palette.secondary);
    html.style.setProperty("--color-accent", palette.accent);
    localStorage.setItem("portfolio-palette", palette.name);
    if (colorsGrid) colorsGrid.querySelectorAll("button").forEach(button => {
      const active = button.dataset.palette === palette.name;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }
  if (colorsGrid) {
    colorsGrid.innerHTML = "";
    palettes.forEach(palette => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "theme-color-option";
      button.dataset.palette = palette.name;
      button.style.background = `linear-gradient(135deg, ${palette.primary}, ${palette.secondary}, ${palette.accent})`;
      button.title = palette.name;
      button.setAttribute("aria-label", `اختيار ألوان ${palette.name}`);
      button.addEventListener("click", () => applyPalette(palette));
      colorsGrid.appendChild(button);
    });
  }
  const savedPalette = palettes.find(palette => palette.name === localStorage.getItem("portfolio-palette")) || palettes[0];
  applyPalette(savedPalette);

  // 6) Scroll to top
  const scrollTopButton = document.getElementById("scroll-to-top");
  function updateScrollTopButton() {
    if (!scrollTopButton) return;
    const visible = window.scrollY > 400;
    scrollTopButton.classList.toggle("opacity-0", !visible);
    scrollTopButton.classList.toggle("invisible", !visible);
    scrollTopButton.classList.toggle("opacity-100", visible);
    scrollTopButton.classList.toggle("visible", visible);
  }
  window.addEventListener("scroll", updateScrollTopButton, { passive: true });
  updateScrollTopButton();
  if (scrollTopButton) scrollTopButton.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Reset customizer preferences
  const resetButton = document.getElementById("reset-settings");
  if (resetButton) resetButton.addEventListener("click", function () {
    localStorage.removeItem("portfolio-font");
    localStorage.removeItem("portfolio-palette");
    applyFont("tajawal");
    applyPalette(palettes[0]);
  });
});
