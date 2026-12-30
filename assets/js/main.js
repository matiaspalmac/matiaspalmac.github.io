(function () {
  "use strict";
  var langs = ["es", "en", "pt"];
  var currentLang = localStorage.getItem("lang") || "es";

  var locales = { es: "es-CL", en: "en-US", pt: "pt-BR" };
  var reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function showCount(el, value) {
    el.textContent = Math.round(value).toLocaleString(locales[currentLang], { useGrouping: "always" });
  }

  function countUp(el) {
    var start;
    requestAnimationFrame(function step(now) {
      start = start || now;
      var progress = Math.min((now - start) / 1400, 1);
      showCount(el, el.dataset.count * (1 - Math.pow(1 - progress, 4)));
      if (progress < 1) requestAnimationFrame(step);
    });
  }

  function updateClock() {
    document.getElementById("localTime").textContent = new Date().toLocaleTimeString(locales[currentLang], {
      hour: "2-digit", minute: "2-digit", timeZone: "America/Santiago"
    });
  }
  setInterval(updateClock, 10000);

  function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("lang", lang);
    document.documentElement.setAttribute("data-lang", lang);
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-es][data-en][data-pt]").forEach(function (el) {
      el.textContent = el.getAttribute("data-" + lang);
    });
    document.querySelectorAll("[data-count]").forEach(function (el) { showCount(el, el.dataset.count); });
    updateClock();
    document.querySelectorAll("[data-href-es]").forEach(function (el) {
      el.href = el.getAttribute("data-href-" + lang);
    });
    document.querySelectorAll("[data-label-es]").forEach(function (el) {
      el.setAttribute("aria-label", el.getAttribute("data-label-" + lang));
    });
    document.querySelectorAll(".lang-toggle__option").forEach(function (opt) {
      opt.classList.toggle("lang-toggle__option--active", opt.getAttribute("data-value") === lang);
    });
  }

  var nav = document.getElementById("nav");
  var mobileToggle = document.getElementById("mobileToggle");
  var navMenu = document.getElementById("navMenu");
  var sections = document.querySelectorAll("section[id]");

  var timeline = document.querySelector(".timeline");
  var timelineItems = timeline.querySelectorAll(".timeline__item");

  function updateTimeline() {
    var line = window.innerHeight * 0.65;
    var box = timeline.getBoundingClientRect();
    timeline.style.setProperty("--progress", Math.max(0, Math.min(1, (line - box.top) / box.height)));
    timelineItems.forEach(function (item) {
      item.classList.toggle("timeline__item--reached", item.getBoundingClientRect().top < line);
    });
  }

  function updateActiveLink() {
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    var scrollY = atBottom ? sections[sections.length - 1].offsetTop : window.scrollY + 100;
    sections.forEach(function (section) {
      var top = section.offsetTop;
      var height = section.offsetHeight;
      var id = section.getAttribute("id");
      var link = document.querySelector('.nav__link[href="#' + id + '"]');
      if (link) {
        link.classList.toggle("nav__link--active", scrollY >= top && scrollY < top + height);
      }
    });
  }

  window.addEventListener("scroll", function () {
    nav.classList.toggle("nav--scrolled", window.scrollY > 50);
    updateActiveLink();
    updateTimeline();
  }, { passive: true });

  function toggleMenu(open) {
    mobileToggle.classList.toggle("nav__mobile-toggle--active", open);
    navMenu.classList.toggle("nav__menu--open", open);
    mobileToggle.setAttribute("aria-expanded", open);
  }

  mobileToggle.addEventListener("click", function () {
    toggleMenu(!navMenu.classList.contains("nav__menu--open"));
  });

  navMenu.querySelectorAll(".nav__link").forEach(function (link) {
    link.addEventListener("click", function () { toggleMenu(false); });
  });

  document.addEventListener("click", function (e) {
    if (!nav.contains(e.target)) toggleMenu(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && navMenu.classList.contains("nav__menu--open")) {
      toggleMenu(false);
      mobileToggle.focus();
    }
  });

  document.getElementById("langToggle").addEventListener("click", function () {
    var i = langs.indexOf(currentLang);
    setLanguage(langs[(i + 1) % langs.length]);
  });

  var observer = new IntersectionObserver(function (entries) {
    var order = 0;
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.style.animationDelay = Math.min(order++ * 80, 480) + "ms";
        entry.target.classList.add("fade-up--visible");
        if (!reducedMotion) entry.target.querySelectorAll("[data-count]").forEach(countUp);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });

  document.querySelectorAll(".fade-up").forEach(function (el) { observer.observe(el); });

  var copyButton = document.getElementById("copyEmail");
  copyButton.addEventListener("click", function () {
    navigator.clipboard.writeText(copyButton.dataset.email).then(function () {
      copyButton.classList.add("contact__copy--done");
      document.getElementById("copyStatus").textContent = copyButton.querySelector("span.contact__copy-done").textContent;
      setTimeout(function () {
        copyButton.classList.remove("contact__copy--done");
        document.getElementById("copyStatus").textContent = "";
      }, 2000);
    }, function () {
      location.href = "mailto:" + copyButton.dataset.email;
    });
  });

  document.querySelectorAll(".project-card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var box = card.getBoundingClientRect();
      card.style.setProperty("--x", e.clientX - box.left + "px");
      card.style.setProperty("--y", e.clientY - box.top + "px");
    });
  });

  setLanguage(currentLang);
  updateActiveLink();
  updateTimeline();
})();