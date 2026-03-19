(function () {
  "use strict";
  var langs = ["es", "en", "pt"];
  var currentLang = localStorage.getItem("lang") || "es";

  function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("lang", lang);
    document.documentElement.setAttribute("data-lang", lang);
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-es][data-en][data-pt]").forEach(function (el) {
      el.textContent = el.getAttribute("data-" + lang);
    });
    document.querySelectorAll(".lang-toggle__option").forEach(function (opt) {
      opt.classList.toggle("lang-toggle__option--active", opt.getAttribute("data-value") === lang);
    });
  }

  var nav = document.getElementById("nav");
  var mobileToggle = document.getElementById("mobileToggle");
  var navMenu = document.getElementById("navMenu");
  var sections = document.querySelectorAll("section[id]");

  function updateActiveLink() {
    var scrollY = window.scrollY + 100;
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
  });

  mobileToggle.addEventListener("click", function () {
    mobileToggle.classList.toggle("nav__mobile-toggle--active");
    navMenu.classList.toggle("nav__menu--open");
  });

  navMenu.querySelectorAll(".nav__link").forEach(function (link) {
    link.addEventListener("click", function () {
      mobileToggle.classList.remove("nav__mobile-toggle--active");
      navMenu.classList.remove("nav__menu--open");
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && navMenu.classList.contains("nav__menu--open")) {
      mobileToggle.classList.remove("nav__mobile-toggle--active");
      navMenu.classList.remove("nav__menu--open");
      mobileToggle.focus();
    }
  });

  document.getElementById("langToggle").addEventListener("click", function () {
    var i = langs.indexOf(currentLang);
    setLanguage(langs[(i + 1) % langs.length]);
  });

  var legacyToggle = document.getElementById("legacyToggle");
  var legacyContent = document.getElementById("legacyContent");
  legacyToggle.addEventListener("click", function () {
    var isOpen = legacyContent.classList.toggle("legacy__content--open");
    legacyToggle.classList.toggle("legacy__toggle--active");
    legacyToggle.setAttribute("aria-expanded", isOpen);
  });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("fade-up--visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });

  document.querySelectorAll(".fade-up").forEach(function (el) { observer.observe(el); });

  setLanguage(currentLang);
  updateActiveLink();
})();