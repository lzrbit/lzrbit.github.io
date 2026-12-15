/* Homepage behaviour: mobile menu, section highlighting in the sidebar,
   the news toggle and the back-to-top button. The hero's typed line and the
   eased scrolling are the original effects (typed.js, jQuery easing, AOS). */
(function () {
  "use strict";

  // Hero: typed line.
  var typedEl = document.querySelector(".typed");
  if (typedEl && window.Typed) {
    new Typed(".typed", {
      strings: typedEl.getAttribute("data-typed-items").split(","),
      loop: true,
      typeSpeed: 40,
      backSpeed: 20,
      backDelay: 1400
    });
  }

  // Eased scrolling for the sidebar menu and the back-to-top button.
  function scrollToTarget(hash) {
    var target = document.querySelector(hash);
    if (!target) return false;
    var top = target.getBoundingClientRect().top + window.pageYOffset;
    if (window.jQuery && jQuery.easing && jQuery.easing.easeInOutExpo) {
      jQuery("html, body").stop().animate({ scrollTop: top }, 1500, "easeInOutExpo");
    } else {
      window.scrollTo(0, top);
    }
    return true;
  }

  Array.prototype.forEach.call(document.querySelectorAll(".nav-menu a, .back-to-top, .profile .name a"), function (link) {
    link.addEventListener("click", function (event) {
      if (scrollToTarget(link.getAttribute("href"))) event.preventDefault();
    });
  });

  if (window.AOS) {
    AOS.init({ duration: 500, easing: "ease-in-out-back", once: true });
  }

  var body = document.body;
  var toggle = document.querySelector(".mobile-nav-toggle");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-menu a"));

  function setMenu(open) {
    body.classList.toggle("mobile-nav-active", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close the menu" : "Open the menu");
    toggle.querySelector("i").className = open ? "bx bx-x" : "bx bx-menu";
  }

  toggle.addEventListener("click", function () {
    setMenu(!body.classList.contains("mobile-nav-active"));
  });

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () { setMenu(false); });
  });

  document.addEventListener("click", function (event) {
    if (!body.classList.contains("mobile-nav-active")) return;
    if (event.target.closest("#header") || event.target.closest(".mobile-nav-toggle")) return;
    setMenu(false);
  });

  // Highlight the section being read.
  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);
  var backToTop = document.querySelector(".back-to-top");

  function onScroll() {
    var position = window.scrollY + window.innerHeight * 0.3;
    var current = sections[0];
    sections.forEach(function (section) {
      if (section.offsetTop <= position) current = section;
    });
    navLinks.forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("href") === "#" + current.id);
    });
    backToTop.classList.toggle("show", window.scrollY > 100);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // News: show the latest items first, the rest on request.
  var newsList = document.getElementById("news-list");
  var newsToggle = document.getElementById("news-toggle");
  if (newsList && newsToggle) {
    newsToggle.addEventListener("click", function () {
      var collapsed = newsList.classList.toggle("collapsed");
      newsToggle.setAttribute("aria-expanded", String(!collapsed));
      newsToggle.textContent = collapsed ? "Show earlier news" : "Show fewer";
    });
  }

  // Only one highlight video plays at a time.
  var videos = Array.prototype.slice.call(document.querySelectorAll(".highlight video"));
  videos.forEach(function (video) {
    video.addEventListener("play", function () {
      videos.forEach(function (other) { if (other !== video) other.pause(); });
    });
  });
  // Stats: count up from zero when the row scrolls into view.
  var counters = Array.prototype.slice.call(document.querySelectorAll(".stat b[data-count]"));
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function runCounter(node) {
    var target = parseFloat(node.getAttribute("data-count"));
    var prefix = node.getAttribute("data-prefix") || "";
    var suffix = node.getAttribute("data-suffix") || "";
    var duration = 1400;
    var start = null;
    function frame(now) {
      if (start === null) start = now;
      var t = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      node.textContent = prefix + Math.round(target * eased) + suffix;
      if (t < 1) window.requestAnimationFrame(frame);
    }
    node.textContent = prefix + "0" + suffix;
    window.requestAnimationFrame(frame);
  }
  if (counters.length && !reduceMotion && "IntersectionObserver" in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          counterObserver.unobserve(entry.target);
          runCounter(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (node) { counterObserver.observe(node); });
  }
})();
