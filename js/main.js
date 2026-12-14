(function () {
  "use strict";

  /** First moment together — count-up runs from this instant (local time). */
  var COUNTUP_START = new Date("2026-10-27T00:00:00");

  var loader = document.getElementById("loader");
  var cakeIntro = document.getElementById("cake-intro");
  var siteMain = document.getElementById("site-main");
  var header = document.getElementById("header");
  var introParticles = document.getElementById("intro-particles");
  var heartsLayer = document.getElementById("hearts-layer");
  var cursorGlow = document.getElementById("cursor-glow");
  var cursorDot = document.getElementById("cursor-dot");
  var musicToggle = document.getElementById("music-toggle");
  var bgMusic = document.getElementById("bg-music");
  var menuToggle = document.getElementById("menu-toggle");
  var mobileNav = document.getElementById("mobile-nav");
  var heroTyping = document.getElementById("hero-typing");
  var yearEl = document.getElementById("year");

  var cakeDismissed = false;
  var touchStartY = 0;
  var memoriesSwiper = null;

  function isTouchDevice() {
    return (
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      matchMedia("(hover: none) and (pointer: coarse)").matches
    );
  }

  if (isTouchDevice()) {
    document.body.classList.add("is-touch");
  }

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  function initSiteMedia() {
    var M = window.SITE_MEDIA;
    if (!M) return;

    if (bgMusic && M.audio && M.audio.length) {
      bgMusic.innerHTML = "";
      M.audio.forEach(function (entry) {
        if (!entry || !entry.src) return;
        var s = document.createElement("source");
        s.src = entry.src;
        if (entry.type) s.type = entry.type;
        bgMusic.appendChild(s);
      });
      bgMusic.load();
    }

    var spot = document.getElementById("site-photo-spotlight");
    if (spot && M.spotlight) spot.src = M.spotlight;

    var vid = document.getElementById("site-video-main");
    if (vid && M.video) {
      var vsrc = vid.querySelector("source");
      if (vsrc) vsrc.src = M.video;
      if (M.videoPoster) vid.setAttribute("poster", M.videoPoster);
      else vid.removeAttribute("poster");
      vid.load();
    }

    document.querySelectorAll(".slide-inner__img[data-memory-index]").forEach(function (img) {
      var i = parseInt(img.getAttribute("data-memory-index"), 10);
      if (!isNaN(i) && M.memories && M.memories[i]) img.src = M.memories[i];
    });

    document.querySelectorAll(".gallery-item__img[data-gallery-index]").forEach(function (img) {
      var i = parseInt(img.getAttribute("data-gallery-index"), 10);
      if (!isNaN(i) && M.gallery && M.gallery[i]) img.src = M.gallery[i];
    });
  }

  function audioHasSource(audioEl) {
    if (!audioEl) return false;
    return Array.prototype.some.call(audioEl.querySelectorAll("source"), function (s) {
      var u = s.getAttribute("src");
      return u && u.length > 4;
    });
  }

  initSiteMedia();

  /* ——— Loading screen ——— */
  function hideLoader() {
    if (!loader) return;
    loader.classList.add("is-hidden");
    setTimeout(function () {
      if (loader.parentNode) loader.setAttribute("aria-hidden", "true");
    }, 1000);
  }

  window.addEventListener("load", function () {
    setTimeout(hideLoader, 900);
  });
  setTimeout(hideLoader, 3200);

  /* ——— Intro floating particles ——— */
  function spawnIntroParticles() {
    if (!introParticles) return;
    var count = 42;
    for (var i = 0; i < count; i++) {
      var p = document.createElement("span");
      var size = 4 + Math.random() * 10;
      p.style.cssText =
        "position:absolute;left:" +
        Math.random() * 100 +
        "%;top:" +
        Math.random() * 100 +
        "%;width:" +
        size +
        "px;height:" +
        size +
        "px;border-radius:50%;background:rgba(255,255,255," +
        (0.35 + Math.random() * 0.45) +
        ");box-shadow:0 0 " +
        (8 + Math.random() * 20) +
        "px rgba(251,182,193,0.8);filter:blur(" +
        (0 + Math.random() * 1.5) +
        "px);animation:intro-float " +
        (10 + Math.random() * 14) +
        "s ease-in-out infinite;animation-delay:-" +
        Math.random() * 8 +
        "s;";
      introParticles.appendChild(p);
    }
  }

  var styleIntro = document.createElement("style");
  styleIntro.textContent =
    "@keyframes intro-float{0%,100%{transform:translate(0,0) scale(1);opacity:.35}50%{transform:translate(" +
    "12px,-18px) scale(1.15);opacity:.95}}";
  document.head.appendChild(styleIntro);
  spawnIntroParticles();

  /* ——— Floating hearts ——— */
  function spawnHearts() {
    if (!heartsLayer) return;
    var chars = ["♥", "♡", "💕"];
    var n = 18;
    for (var i = 0; i < n; i++) {
      var h = document.createElement("span");
      h.className = "heart";
      h.textContent = chars[i % chars.length];
      h.style.left = Math.random() * 100 + "%";
      h.style.animationDuration = 12 + Math.random() * 18 + "s";
      h.style.animationDelay = "-" + Math.random() * 20 + "s";
      heartsLayer.appendChild(h);
    }
  }
  spawnHearts();

  /* ——— Cake intro: scroll / swipe to dismiss ——— */
  function dismissCake() {
    if (cakeDismissed || !cakeIntro) return;
    cakeDismissed = true;
    cakeIntro.classList.add("is-away");
    if (siteMain) siteMain.classList.add("is-visible");
    document.body.style.overflow = "";
    if (typeof AOS !== "undefined") {
      AOS.refresh();
    }
    cakeIntro.setAttribute("aria-hidden", "true");
    try {
      sessionStorage.setItem("cakeSeen", "1");
    } catch (e) { }
    if (memoriesSwiper) {
      requestAnimationFrame(function () {
        memoriesSwiper.update();
      });
    }
  }

  document.body.style.overflow = "hidden";

  if (sessionStorage.getItem("cakeSeen") === "1") {
    cakeDismissed = true;
    if (cakeIntro) {
      cakeIntro.classList.add("is-away");
      cakeIntro.setAttribute("aria-hidden", "true");
    }
    if (siteMain) siteMain.classList.add("is-visible");
    document.body.style.overflow = "";
  }

  if (cakeIntro) {
    cakeIntro.addEventListener("click", function () {
      dismissCake();
    });
    cakeIntro.addEventListener(
      "wheel",
      function (e) {
        if (e.deltaY > 8) {
          e.preventDefault();
          dismissCake();
        }
      },
      { passive: false }
    );

    cakeIntro.addEventListener("touchstart", function (e) {
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    cakeIntro.addEventListener("touchmove", function (e) {
      var y = e.touches[0].clientY;
      if (touchStartY - y > 40) {
        dismissCake();
      }
    }, { passive: true });

    cakeIntro.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        dismissCake();
      }
    });
    cakeIntro.setAttribute("tabindex", "-1");
  }

  /* ——— Custom cursor ——— */
  if (!document.body.classList.contains("is-touch") && cursorGlow && cursorDot) {
    var cursorRaf = null;
    var mx = 0,
      my = 0;
    var gx = 0,
      gy = 0;

    function onMouseMove(e) {
      mx = e.clientX;
      my = e.clientY;
      cursorDot.style.left = mx + "px";
      cursorDot.style.top = my + "px";
      cursorDot.classList.add("is-active");
      if (!cursorRaf) {
        cursorRaf = requestAnimationFrame(smoothCursor);
      }
    }

    function smoothCursor() {
      gx += (mx - gx) * 0.12;
      gy += (my - gy) * 0.12;
      cursorGlow.style.left = gx + "px";
      cursorGlow.style.top = gy + "px";
      cursorGlow.classList.add("is-active");
      if (Math.abs(mx - gx) > 0.3 || Math.abs(my - gy) > 0.3) {
        cursorRaf = requestAnimationFrame(smoothCursor);
      } else {
        cursorRaf = null;
      }
    }

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseleave", function () {
      cursorGlow.classList.remove("is-active");
      cursorDot.classList.remove("is-active");
    });
  }

  /* ——— Parallax on [data-parallax] ——— */
  var parallaxEls = document.querySelectorAll("[data-parallax]");
  function onParallaxMove(e) {
    var cx = window.innerWidth / 2;
    var cy = window.innerHeight / 2;
    var dx = (e.clientX - cx) / cx;
    var dy = (e.clientY - cy) / cy;
    parallaxEls.forEach(function (el) {
      var s = parseFloat(el.getAttribute("data-parallax")) || 0.05;
      el.style.transform =
        "translate(" + (dx * s * 28).toFixed(2) + "px," + (dy * s * 28).toFixed(2) + "px)";
    });
  }
  if (parallaxEls.length && !document.body.classList.contains("is-touch")) {
    window.addEventListener("mousemove", onParallaxMove, { passive: true });
  }

  /* ——— Header shadow on scroll ——— */
  function onScrollHeader() {
    if (!header) return;
    if (window.scrollY > 24) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled");
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ——— Mobile menu ——— */
  function closeMenu() {
    if (!menuToggle || !mobileNav) return;
    menuToggle.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    mobileNav.classList.remove("is-open");
    mobileNav.setAttribute("inert", "");
    document.body.classList.remove("menu-open");
  }

  function openMenu() {
    if (!menuToggle || !mobileNav) return;
    menuToggle.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close menu");
    mobileNav.classList.add("is-open");
    mobileNav.removeAttribute("inert");
    document.body.classList.add("menu-open");
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      if (mobileNav.classList.contains("is-open")) closeMenu();
      else openMenu();
    });
    mobileNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }

  /* ——— Music toggle ——— */
  if (musicToggle && bgMusic) {
    musicToggle.addEventListener("click", function () {
      if (!audioHasSource(bgMusic)) {
        musicToggle.setAttribute("title", "ضيف ملف صوت في مجلد audio وعدّل js/media-config.js");
        return;
      }
      if (bgMusic.paused) {
        bgMusic
          .play()
          .then(function () {
            musicToggle.setAttribute("aria-pressed", "true");
          })
          .catch(function () { });
      } else {
        bgMusic.pause();
        musicToggle.setAttribute("aria-pressed", "false");
      }
    });
  }

  /* ——— Hero typing ——— */
  var phrases = [
    "بصي على اجمل موقع عملتو فمهنتي لحد دلوقتي وبعدين لازم الجامد للجامده 😘",
    "الموقع دا معمول علشان احب فيكي بسس 😂❤.",
    "هتفضلي دايما فبالي",
  ];
  var pi = 0,
    ci = 0,
    deleting = false;

  function tickType() {
    if (!heroTyping) return;
    var full = phrases[pi];
    if (!deleting) {
      heroTyping.innerHTML =
        full.slice(0, ci + 1) + '<span class="cursor-blink" aria-hidden="true"></span>';
      ci++;
      if (ci === full.length) {
        deleting = true;
        setTimeout(tickType, 2200);
        return;
      }
    } else {
      heroTyping.innerHTML =
        full.slice(0, ci - 1) + '<span class="cursor-blink" aria-hidden="true"></span>';
      ci--;
      if (ci === 0) {
        deleting = false;
        pi = (pi + 1) % phrases.length;
      }
    }
    var delay = deleting ? 28 : 42;
    setTimeout(tickType, delay);
  }
  if (heroTyping) {
    setTimeout(tickType, 600);
  }

  /* ——— Together timer (count-up from COUNTUP_START) ——— */
  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function tickTogetherTimer() {
    var now = Date.now();
    var t = now - COUNTUP_START.getTime();
    var dEl = document.getElementById("cd-days");
    var hEl = document.getElementById("cd-hours");
    var mEl = document.getElementById("cd-mins");
    var sEl = document.getElementById("cd-secs");
    if (!dEl || !hEl || !mEl || !sEl) return;
    if (t < 0) {
      dEl.textContent = "0";
      hEl.textContent = "00";
      mEl.textContent = "00";
      sEl.textContent = "00";
      return;
    }
    var sec = Math.floor(t / 1000);
    var days = Math.floor(sec / 86400);
    var hours = Math.floor((sec % 86400) / 3600);
    var mins = Math.floor((sec % 3600) / 60);
    var secs = sec % 60;
    dEl.textContent = String(days);
    hEl.textContent = pad(hours);
    mEl.textContent = pad(mins);
    sEl.textContent = pad(secs);
  }
  tickTogetherTimer();
  setInterval(tickTogetherTimer, 1000);

  /* ——— Swiper ——— */
  if (typeof Swiper !== "undefined") {
    memoriesSwiper = new Swiper(".memories-slider", {
      slidesPerView: 1.15,
      spaceBetween: 20,
      centeredSlides: true,
      loop: true,
      speed: 700,
      grabCursor: true,
      pagination: {
        el: ".swiper-pagination",
        clickable: true,
      },
      breakpoints: {
        640: { slidesPerView: 1.35, spaceBetween: 24 },
        900: { slidesPerView: 2.1, spaceBetween: 28 },
      },
    });
    (function bindMemoryImgResize() {
      function refreshMemoriesLayout() {
        if (memoriesSwiper) memoriesSwiper.update();
      }
      document.querySelectorAll(".slide-inner__img").forEach(function (im) {
        if (!im.getAttribute("src")) return;
        if (im.complete) refreshMemoriesLayout();
        else {
          im.addEventListener("load", refreshMemoriesLayout, { once: true });
          im.addEventListener("error", refreshMemoriesLayout, { once: true });
        }
      });
    })();
  }

  /* ——— AOS ——— */
  if (typeof AOS !== "undefined") {
    AOS.init({
      duration: 900,
      easing: "ease-out-cubic",
      once: true,
      offset: 60,
      disable: function () {
        return matchMedia("(prefers-reduced-motion: reduce)").matches;
      },
    });
    window.addEventListener(
      "resize",
      function () {
        AOS.refresh();
      },
      { passive: true }
    );
    if (cakeDismissed) {
      requestAnimationFrame(function () {
        AOS.refresh();
      });
    }
  }

})();
