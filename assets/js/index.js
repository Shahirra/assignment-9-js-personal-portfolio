
// ========================================
// Portfolio Interactions - Shahira Helmy
// ========================================

document.addEventListener("DOMContentLoaded", function () {
  var html = document.documentElement;
  var navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  var sections = [];

  // Get all sections linked to the navigation menu.
  for (var i = 0; i < navLinks.length; i++) {
    var section = document.querySelector(navLinks[i].getAttribute("href"));
    if (section) {
      sections.push(section);
    }
  }

  // 1. Navbar Active Link on Scroll
  function updateActiveLink() {
    var scrollPosition = window.scrollY + 150;
    var currentSection = sections[0];

    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= scrollPosition) {
        currentSection = sections[i];
      }
    }

    for (var i = 0; i < navLinks.length; i++) {
      var isActive = currentSection && navLinks[i].getAttribute("href") === "#" + currentSection.id;

      navLinks[i].classList.toggle("active-link", Boolean(isActive));

      // Apply active link styling using the current theme color.
      if (isActive) {
        navLinks[i].style.color = "var(--color-primary)";
        navLinks[i].style.fontWeight = "800";
        navLinks[i].style.textDecoration = "underline";
        navLinks[i].style.textDecorationThickness = "3px";
        navLinks[i].style.textUnderlineOffset = "10px";
        navLinks[i].setAttribute("aria-current", "page");
      } else {
        navLinks[i].style.removeProperty("color");
        navLinks[i].style.removeProperty("font-weight");
        navLinks[i].style.removeProperty("text-decoration");
        navLinks[i].style.removeProperty("text-decoration-thickness");
        navLinks[i].style.removeProperty("text-underline-offset");
        navLinks[i].removeAttribute("aria-current");
      }
    }
  }

  window.addEventListener("scroll", updateActiveLink, { passive: true });
  updateActiveLink();

  // 2. Dark and Light Theme Toggle
  var themeButton = document.getElementById("theme-toggle-button");
  var savedTheme = localStorage.getItem("portfolio-theme");

  if (savedTheme === "dark") html.classList.add("dark");
  else if (savedTheme === "light") html.classList.remove("dark");

  function syncThemeButton() {
    if (!themeButton) return;

    var isDark = html.classList.contains("dark");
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

  // 3. Portfolio Filtering
  var filterButtons = document.querySelectorAll(".portfolio-filter");
  var portfolioItems = document.querySelectorAll(".portfolio-item");

  function applyPortfolioFilter(filter) {
    // Define the CSS classes for active and inactive filter buttons.
    var activeClasses = [
      "bg-linear-to-r", "from-primary", "to-secondary", "text-white",
      "hover:shadow-lg", "hover:shadow-primary/50"
    ];

    var inactiveClasses = [
      "bg-white", "dark:bg-slate-800", "text-slate-600",
      "dark:text-slate-300", "hover:bg-slate-100",
      "dark:hover:bg-slate-700", "border", "border-slate-300",
      "dark:border-slate-700"
    ];

    // Update the active state of the selected filter button.
    for (var i = 0; i < filterButtons.length; i++) {
      var button = filterButtons[i];
      var isActive = button.dataset.filter === filter;

      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));

      if (isActive) {
        for (var j = 0; j < inactiveClasses.length; j++) {
          button.classList.remove(inactiveClasses[j]);
        }

        for (var j = 0; j < activeClasses.length; j++) {
          button.classList.add(activeClasses[j]);
        }
      } else {
        for (var j = 0; j < activeClasses.length; j++) {
          button.classList.remove(activeClasses[j]);
        }

        for (var j = 0; j < inactiveClasses.length; j++) {
          button.classList.add(inactiveClasses[j]);
        }
      }
    }

    // Show or hide projects based on the selected category.
    for (var i = 0; i < portfolioItems.length; i++) {
      var item = portfolioItems[i];
      var show = filter === "all" || item.dataset.category === filter;

      item.classList.remove("portfolio-item-visible");
      item.classList.add("portfolio-item-transitioning");

      if (!show) {
        item.classList.add("is-hidden");
      } else {
        item.classList.remove("is-hidden");
        item.classList.add("portfolio-item-enter");
      }
    }

    // Trigger entrance animations for visible projects.
    window.requestAnimationFrame(function () {
      for (var i = 0; i < portfolioItems.length; i++) {
        var item = portfolioItems[i];

        if (!item.classList.contains("is-hidden")) {
          (function (currentItem, index) {
            window.setTimeout(function () {
              currentItem.classList.remove("portfolio-item-enter");
              currentItem.classList.add("portfolio-item-visible");
            }, index * 55);
          })(item, i);
        }
      }
    });
  }

  // Attach click events to all portfolio filter buttons.
  for (var i = 0; i < filterButtons.length; i++) {
    filterButtons[i].addEventListener("click", function (event) {
      event.preventDefault();
      applyPortfolioFilter(this.dataset.filter);
    });
  }

  // Set the default filter to All.
  applyPortfolioFilter("all");

  // 4. Testimonials Carousel
  var carousel = document.getElementById("testimonials-carousel");
  var cards = carousel ? carousel.querySelectorAll(".testimonial-card") : [];
  var indicators = document.querySelectorAll(".carousel-indicator");
  var nextButton = document.getElementById("next-testimonial");
  var prevButton = document.getElementById("prev-testimonial");
  var carouselIndex = 0;
  var autoSlide;

  // Determine the number of visible cards based on screen width.
  function visibleCards() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  }

  // Calculate the maximum allowed carousel position.
  function maxCarouselIndex() {
    return Math.max(0, cards.length - visibleCards());
  }

  // Update the carousel position and active indicators.
  function renderCarousel() {
    if (!carousel || !cards.length) return;

    carouselIndex = Math.min(carouselIndex, maxCarouselIndex());

    var cardWidth = cards[0].getBoundingClientRect().width;
    carousel.style.transform = `translateX(${carouselIndex * cardWidth}px)`;

    for (var i = 0; i < indicators.length; i++) {
      var active = i === Math.min(carouselIndex, indicators.length - 1);

      indicators[i].classList.toggle("bg-accent", active);
      indicators[i].classList.toggle("bg-slate-400", !active);
      indicators[i].classList.toggle("dark:bg-slate-600", !active);
      indicators[i].setAttribute("aria-selected", String(active));
    }
  }

  // Navigate to a specific carousel position.
  function goTo(index) {
    carouselIndex = index < 0 ? maxCarouselIndex() : index > maxCarouselIndex() ? 0 : index;
    renderCarousel();
  }

  // Handle carousel navigation controls.
  if (nextButton) {
    nextButton.addEventListener("click", function () {
      goTo(carouselIndex + 1);
    });
  }

  if (prevButton) {
    prevButton.addEventListener("click", function () {
      goTo(carouselIndex - 1);
    });
  }

  for (var i = 0; i < indicators.length; i++) {
    (function (index) {
      indicators[index].addEventListener("click", function () {
        goTo(Math.min(index, maxCarouselIndex()));
      });
    })(i);
  }

  // Start automatic carousel navigation.
  function startAutoSlide() {
    clearInterval(autoSlide);
    autoSlide = setInterval(function () {
      goTo(carouselIndex + 1);
    }, 5000);
  }

  if (carousel) {
    renderCarousel();
    startAutoSlide();

    // Pause automatic sliding while hovering over the carousel.
    carousel.addEventListener("mouseenter", function () {
      clearInterval(autoSlide);
    });

    carousel.addEventListener("mouseleave", startAutoSlide);

    // Recalculate carousel dimensions when the window is resized.
    window.addEventListener("resize", renderCarousel);
  }

  // 5. Theme Customizer Sidebar
  var settingsSidebar = document.getElementById("settings-sidebar");
  var settingsToggle = document.getElementById("settings-toggle");
  var closeSettings = document.getElementById("close-settings");

  // Open or close the settings sidebar and update accessibility states.
  function setSettingsOpen(open) {
    if (!settingsSidebar) return;

    settingsSidebar.classList.toggle("is-open", open);
    settingsSidebar.setAttribute("aria-hidden", String(!open));

    if (settingsToggle) {
      settingsToggle.classList.toggle("is-attached", open);
      settingsToggle.setAttribute("aria-expanded", String(open));
    }
  }

  // Handle sidebar open and close actions.
  if (settingsToggle) {
    settingsToggle.addEventListener("click", function () {
      setSettingsOpen(!settingsSidebar.classList.contains("is-open"));
    });
  }

  if (closeSettings) {
    closeSettings.addEventListener("click", function () {
      setSettingsOpen(false);
    });
  }

  // Close the settings sidebar when the Escape key is pressed.
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      setSettingsOpen(false);
    }
  });

  // 6. Font Customization
  var fontOptions = document.querySelectorAll(".font-option");

  var fontMap = {
    alexandria: '"Alexandria", sans-serif',
    tajawal: '"Tajawal", sans-serif',
    cairo: '"Cairo", sans-serif'
  };

  // Apply the selected font and update the active font option.
  function applyFont(font) {
    if (!fontMap[font]) return;

    html.style.setProperty("--default-font-family", fontMap[font]);
    document.body.style.fontFamily = fontMap[font];

    localStorage.setItem("portfolio-font", font);

    for (var i = 0; i < fontOptions.length; i++) {
      var active = fontOptions[i].dataset.font === font;

      fontOptions[i].classList.toggle("active", active);
      fontOptions[i].setAttribute("aria-checked", String(active));
    }
  }

  // Attach click events to font options.
  for (var i = 0; i < fontOptions.length; i++) {
    fontOptions[i].addEventListener("click", function () {
      applyFont(this.dataset.font);
    });
  }

  // Restore the saved font or use Tajawal as the default.
  applyFont(localStorage.getItem("portfolio-font") || "tajawal");

  // 7. Theme Color Customization
  var colorsGrid = document.getElementById("theme-colors-grid");

  // Define the available theme color palettes.
  var palettes = [
    { name: "Purple", primary: "#8b5cf6", secondary: "#7c3aed", accent: "#a78bfa" },
    { name: "Pink", primary: "#e11d48", secondary: "#ec4899", accent: "#f472b6" },
    { name: "Green", primary: "#10b981", secondary: "#059669", accent: "#34d399" },
    { name: "Cyan", primary: "#06b6d4", secondary: "#0ea5e9", accent: "#38bdf8" },
    { name: "Red", primary: "#ef4444", secondary: "#f43f5e", accent: "#fb7185" },
    { name: "Orange", primary: "#f97316", secondary: "#ea580c", accent: "#fb923c" }
  ];

  // Apply the selected palette and save the user's preference.
  function applyPalette(palette) {
    html.style.setProperty("--color-primary", palette.primary);
    html.style.setProperty("--color-secondary", palette.secondary);
    html.style.setProperty("--color-accent", palette.accent);

    localStorage.setItem("portfolio-palette", palette.name);

    // Update the active state of the selected color option.
    if (colorsGrid) {
      var colorButtons = colorsGrid.querySelectorAll("button");

      for (var i = 0; i < colorButtons.length; i++) {
        var active = colorButtons[i].dataset.palette === palette.name;

        colorButtons[i].classList.toggle("active", active);
        colorButtons[i].setAttribute("aria-pressed", String(active));
      }
    }
  }

  // Dynamically create the available theme color buttons.
  if (colorsGrid) {
    colorsGrid.innerHTML = "";

    for (var i = 0; i < palettes.length; i++) {
      var button = document.createElement("button");

      button.type = "button";
      button.className = "theme-color-option";
      button.dataset.palette = palettes[i].name;
      button.style.backgroundColor = palettes[i].primary;
      button.title = palettes[i].name;
      button.setAttribute("aria-label", "Select " + palettes[i].name + " theme colors");

      (function (palette) {
        button.addEventListener("click", function () {
          applyPalette(palette);
        });
      })(palettes[i]);

      colorsGrid.appendChild(button);
    }
  }

  // Restore the saved palette or use Purple as the default theme color.
  var defaultPalette = palettes[0];
  var savedPalette = defaultPalette;

  for (var i = 0; i < palettes.length; i++) {
    if (palettes[i].name === localStorage.getItem("portfolio-palette")) {
      savedPalette = palettes[i];
      break;
    }
  }

  applyPalette(savedPalette);

  // 8. Scroll to Top Button
  var scrollTopButton = document.getElementById("scroll-to-top");

  // Show or hide the scroll-to-top button based on scroll position.
  function updateScrollTopButton() {
    if (!scrollTopButton) return;

    var visible = window.scrollY > 400;

    scrollTopButton.classList.toggle("opacity-0", !visible);
    scrollTopButton.classList.toggle("invisible", !visible);
    scrollTopButton.classList.toggle("opacity-100", visible);
    scrollTopButton.classList.toggle("visible", visible);
  }

  window.addEventListener("scroll", updateScrollTopButton, { passive: true });
  updateScrollTopButton();

  // Smoothly scroll to the top when the button is clicked.
  if (scrollTopButton) {
    scrollTopButton.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // 9. Reset Theme Customizer Settings
  var resetButton = document.getElementById("reset-settings");

  // Restore the default font and color palette.
  if (resetButton) {
    resetButton.addEventListener("click", function () {
      localStorage.removeItem("portfolio-font");
      localStorage.removeItem("portfolio-palette");

      applyFont("tajawal");
      applyPalette(defaultPalette);
    });
  }
});
