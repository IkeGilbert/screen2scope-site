// Screen2Scope: mobile nav + FAQ accordion
(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  document.querySelectorAll(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var expanded = btn.getAttribute("aria-expanded") === "true";
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
  // Excel preview carousel: tabs, arrows, keyboard, swipe, 5s auto-rotation, tap-to-zoom lightbox
  (function () {
    var root = document.getElementById("excel-preview");
    if (!root) return;
    var INTERVAL = 5000;
    var tabs = Array.prototype.slice.call(root.querySelectorAll(".xp-tab"));
    var slides = Array.prototype.slice.call(root.querySelectorAll(".xp-slide"));
    var stage = root.querySelector(".xp-stage");
    var viewport = root.querySelector(".xp-viewport");
    var caption = document.getElementById("xp-caption");
    var counter = root.querySelector(".xp-counter");
    var playBtn = root.querySelector(".xp-play");
    var playLabel = root.querySelector(".xp-play-label");
    var bar = root.querySelector(".xp-progress-bar");
    var captions = [
      "GUIDE \u2014 Quick-start walkthrough of every tab, plus the color key for editable cells.",
      "Estimate (SOV) \u2014 Internal working estimate with scope lines, pricing, vendors, Base/Optional tags, and project totals.",
      "Client Submittal \u2014 Client-ready proposal that leaves out internal costs, vendors, and margins.",
      "Drywall Takeoff \u2014 Room-by-room drywall SF, ceiling toggles, waste %, 32 SF board count, and sell/margin.",
      "Siding Takeoff \u2014 Elevation takeoffs with waste, opening deductions, and an adjustable $/SF guide rate."
    ];
    var index = 0;
    var timer = null;
    var userPaused = false;
    var hovering = false;
    var focused = false;
    var lightboxOpen = false;
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) userPaused = true;

    function show(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) { s.hidden = n !== index; });
      tabs.forEach(function (t, n) {
        var on = n === index;
        t.setAttribute("aria-selected", String(on));
        t.setAttribute("tabindex", on ? "0" : "-1");
      });
      caption.textContent = captions[index];
      counter.textContent = (index + 1) + " / " + slides.length;
      if (lightboxOpen) syncLightbox();
    }

    function canRun() {
      return !userPaused && !hovering && !focused && !lightboxOpen && !document.hidden;
    }

    function restartBar() {
      bar.classList.remove("is-running", "is-paused");
      void bar.offsetWidth;
      if (!userPaused) {
        bar.classList.add("is-running");
        if (!canRun()) bar.classList.add("is-paused");
      }
    }

    function schedule() {
      if (timer) { clearTimeout(timer); timer = null; }
      if (canRun()) {
        timer = setTimeout(function () {
          timer = null;
          show(index + 1);
          restartBar();
          schedule();
        }, INTERVAL);
      }
    }

    function update() {
      bar.classList.toggle("is-paused", !canRun());
      schedule();
    }

    function manual(i) {
      show(i);
      restartBar();
      schedule();
    }

    function syncPlayButton() {
      playBtn.setAttribute("aria-pressed", String(userPaused));
      playBtn.setAttribute("aria-label", userPaused ? "Play automatic slide rotation" : "Pause automatic slide rotation");
      playLabel.textContent = userPaused ? "Play" : "Pause";
    }

    tabs.forEach(function (t, n) {
      t.addEventListener("click", function () { manual(n); });
    });
    root.querySelector(".xp-prev").addEventListener("click", function () { manual(index - 1); });
    root.querySelector(".xp-next").addEventListener("click", function () { manual(index + 1); });

    root.addEventListener("keydown", function (e) {
      if (lightboxOpen) return;
      var onTab = e.target.getAttribute && e.target.getAttribute("role") === "tab";
      if (e.key === "ArrowRight") { e.preventDefault(); manual(index + 1); if (onTab) tabs[index].focus(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); manual(index - 1); if (onTab) tabs[index].focus(); }
      else if (onTab && e.key === "Home") { e.preventDefault(); manual(0); tabs[0].focus(); }
      else if (onTab && e.key === "End") { e.preventDefault(); manual(tabs.length - 1); tabs[index].focus(); }
    });

    var tx = 0, ty = 0, tracking = false;
    viewport.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { tracking = false; return; }
      tx = e.touches[0].clientX; ty = e.touches[0].clientY; tracking = true;
    }, { passive: true });
    viewport.addEventListener("touchend", function (e) {
      if (!tracking) return;
      tracking = false;
      var t = e.changedTouches[0];
      var dx = t.clientX - tx, dy = t.clientY - ty;
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        manual(dx < 0 ? index + 1 : index - 1);
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 400);
      }
    }, { passive: true });
    var suppressClick = false;

    // Pause while the pointer hovers (mouse only) or while keyboard focus is inside
    root.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hovering = true; update(); } });
    root.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { hovering = false; update(); } });
    root.addEventListener("focusin", function (e) {
      var keyboard = true;
      try { keyboard = e.target.matches(":focus-visible"); } catch (err) {}
      if (keyboard) { focused = true; update(); }
    });
    root.addEventListener("focusout", function (e) {
      if (!root.contains(e.relatedTarget)) { focused = false; update(); }
    });
    document.addEventListener("visibilitychange", update);

    playBtn.addEventListener("click", function () {
      userPaused = !userPaused;
      syncPlayButton();
      restartBar();
      update();
    });

    // Lightbox
    var lb = document.getElementById("excel-lightbox");
    var lbImg = lb.querySelector(".lightbox-img");
    var lbCap = lb.querySelector(".lightbox-caption");
    var lbClose = lb.querySelector(".lightbox-close");
    var lastFocus = null;

    function syncLightbox() {
      var img = slides[index].querySelector("img");
      lbImg.src = slides[index].querySelector(".xp-zoom").getAttribute("data-full");
      lbImg.alt = img.alt;
      lbCap.textContent = captions[index];
      // Very wide sheets are easier to read on phones when shown larger and scrolled sideways
      var iw = img.naturalWidth || Number(img.getAttribute("width")) || 0;
      var ih = img.naturalHeight || Number(img.getAttribute("height")) || 0;
      var wide = iw && ih && iw / ih > 2.6;
      lbImg.classList.toggle("is-wide", !!(wide && window.innerWidth < 760));
      if (wide && window.innerWidth < 760) {
        lbImg.style.width = Math.round(iw * 0.5) + "px";
      } else {
        lbImg.style.width = "";
      }
    }

    function openLightbox(btn) {
      lastFocus = btn;
      lightboxOpen = true;
      syncLightbox();
      lb.hidden = false;
      document.body.classList.add("lb-open");
      update();
      lbClose.focus();
    }

    function closeLightbox() {
      if (!lightboxOpen) return;
      lightboxOpen = false;
      lb.hidden = true;
      document.body.classList.remove("lb-open");
      update();
      if (lastFocus) lastFocus.focus();
    }

    root.querySelectorAll(".xp-zoom").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (suppressClick) return;
        openLightbox(btn);
      });
    });
    lbClose.addEventListener("click", closeLightbox);
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.classList.contains("lightbox-body")) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightboxOpen) return;
      if (e.key === "Escape") { e.preventDefault(); closeLightbox(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); manual(index + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); manual(index - 1); }
      else if (e.key === "Tab") { e.preventDefault(); lbClose.focus(); }
    });

    show(0);
    syncPlayButton();
    restartBar();
    schedule();
  })();
})();
