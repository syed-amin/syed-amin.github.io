// Syed Amin Hussain — Portfolio interactions (vanilla JS, no dependencies)
(function () {
  "use strict";

  /* Mobile navigation */
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.innerHTML = open
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-bars"></i>';
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
      });
    });
  }

  /* Text scramble effect: letters scramble, then settle into each role */
  var roles = [
    "an Inventory Executive",
    "a Digital Marketing Specialist",
    "an SEO Specialist"
  ];
  var typedEl = document.getElementById("typed");
  if (typedEl) {
    var scrambleReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (scrambleReduced) {
      var staticRole = 0;
      typedEl.textContent = roles[0];
      setInterval(function () {
        staticRole = (staticRole + 1) % roles.length;
        typedEl.textContent = roles[staticRole];
      }, 3500);
    } else {
      var glyphs = "!<>-_\\/[]{}=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
      var roleIdx = 0;
      function scrambleTo(text, done) {
        var frame = 0;
        var queue = text.split("").map(function (ch, i) {
          return { ch: ch, start: Math.floor(i * 1.6), end: Math.floor(i * 1.6) + 10 + Math.floor(Math.random() * 14) };
        });
        (function update() {
          var out = "", settled = 0;
          queue.forEach(function (q) {
            if (q.ch === " ") { out += " "; settled++; }
            else if (frame >= q.end) { out += q.ch; settled++; }
            else if (frame >= q.start) { out += glyphs[Math.floor(Math.random() * glyphs.length)]; }
            else { out += "\u00A0"; }
          });
          typedEl.textContent = out;
          frame++;
          if (settled < queue.length) { setTimeout(update, 32); }
          else { typedEl.textContent = text; done(); }
        })();
      }
      (function loopRoles() {
        scrambleTo(roles[roleIdx], function () {
          setTimeout(function () {
            roleIdx = (roleIdx + 1) % roles.length;
            loopRoles();
          }, 2100);
        });
      })();
    }
  }

  /* Scroll reveal + skill bars */
  var revealEls = document.querySelectorAll(".reveal, .skill-card");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion) {
    var staggerGroups = {};
    revealEls.forEach(function (el) {
      var parent = el.parentElement;
      var key = parent ? (parent.className || parent.tagName) : "root";
      staggerGroups[key] = (staggerGroups[key] || 0) + 1;
      var idx = Math.min(staggerGroups[key] - 1, 6);
      if (idx > 0) el.style.transitionDelay = (idx * 0.09) + "s";
    });
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
          /* clear stagger delay so card hover lift is instant afterwards */
          setTimeout(function () { entry.target.style.transitionDelay = ""; }, 1400);
        }
      });
    }, { threshold: 0.14 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* Animated counters */
  var counters = document.querySelectorAll("[data-count]");
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var start = null, duration = 1800;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var suffix = el.getAttribute("data-suffix") || "";
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else if (el.parentElement) el.parentElement.classList.add("counted");
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { animateCount(entry.target); cio.unobserve(entry.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* Active nav link on scroll */
  var sections = document.querySelectorAll("section[id]");
  var navAnchors = document.querySelectorAll(".nav-links a");
  if ("IntersectionObserver" in window) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navAnchors.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
          });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (s) { sio.observe(s); });
  }

  /* Project filter + See more (show first 4, reveal the rest) */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".project-card"));
  var seeMoreBtn = document.getElementById("seeMoreBtn");
  var seeMoreLabel = document.getElementById("seeMoreLabel");
  var seeMoreIcon = document.getElementById("seeMoreIcon");
  var currentFilter = "all";
  var projectsExpanded = false;
  var PROJECT_LIMIT = 4;
  function animateProjectCards(list) {
    list.forEach(function (card, i) {
      card.style.setProperty("--proj-delay", (i * 0.06) + "s");
      card.classList.remove("proj-in");
      void card.offsetWidth;
      card.classList.add("proj-in");
    });
  }
  /* Development filter order only: Calculator, Calendar & Clock,
     Emergency Hotline. All/other filters keep DOM order
     (thesis card is Web Design, first in All and Web Design). */
  var DEV_ORDER = {
    "Calculator": 0,
    "Calendar & Clock": 1,
    "Emergency Hotline": 2
  };
  function applyProjects(animateIn) {
    var matching = cards.filter(function (card) {
      var cat = card.getAttribute("data-cat");
      return (currentFilter === "all" && cat !== "games") || cat === currentFilter;
    });
    if (currentFilter === "development") {
      matching.sort(function (a, b) {
        var ta = a.querySelector("h3"), tb = b.querySelector("h3");
        var pa = ta && DEV_ORDER.hasOwnProperty(ta.textContent.trim()) ? DEV_ORDER[ta.textContent.trim()] : 99;
        var pb = tb && DEV_ORDER.hasOwnProperty(tb.textContent.trim()) ? DEV_ORDER[tb.textContent.trim()] : 99;
        return pa - pb;
      });
    }
    cards.forEach(function (card) { card.style.order = ""; });
    if (currentFilter === "development") {
      matching.forEach(function (card, i) { card.style.order = String(i); });
    }
    cards.forEach(function (card) { card.classList.add("hide"); card.classList.remove("pop-in"); card.classList.remove("proj-in"); });
    var visible = [];
    matching.forEach(function (card, i) {
      if (projectsExpanded || i < PROJECT_LIMIT) {
        card.classList.remove("hide");
        card.classList.add("in");
        card.style.transitionDelay = "0s";
        visible.push(card);
        if (animateIn && i >= PROJECT_LIMIT) {
          void card.offsetWidth;
          card.classList.add("pop-in");
        }
      }
    });
    if (animateIn === "all") animateProjectCards(visible);
    else if (animateIn) animateProjectCards(visible.slice(PROJECT_LIMIT));
    if (seeMoreBtn) {
      seeMoreBtn.style.display = matching.length > PROJECT_LIMIT ? "" : "none";
      seeMoreBtn.setAttribute("aria-expanded", projectsExpanded ? "true" : "false");
      if (seeMoreLabel) seeMoreLabel.textContent = projectsExpanded ? "See less" : "See more";
      if (seeMoreIcon) seeMoreIcon.className =
        "fa-solid " + (projectsExpanded ? "fa-chevron-up" : "fa-chevron-down");
    }
  }
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      currentFilter = btn.getAttribute("data-filter");
      projectsExpanded = false;
      applyProjects("all");
      moveFilterPill(btn);
    });
  });
  /* Sliding pill indicator behind active filter button */
  var filtersBar = document.querySelector(".filters");
  var filterPill = null;
  function moveFilterPill(btn) {
    if (!filterPill || !btn) return;
    filterPill.style.width = btn.offsetWidth + "px";
    filterPill.style.height = btn.offsetHeight + "px";
    filterPill.style.transform = "translate(" + btn.offsetLeft + "px," + btn.offsetTop + "px)";
    filterPill.classList.add("ready");
  }
  if (filtersBar && filterBtns.length) {
    filterPill = document.createElement("span");
    filterPill.className = "filter-pill";
    filterPill.setAttribute("aria-hidden", "true");
    filtersBar.insertBefore(filterPill, filtersBar.firstChild);
    var placePill = function () { moveFilterPill(document.querySelector(".filter-btn.active")); };
    requestAnimationFrame(placePill);
    window.addEventListener("resize", placePill);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(placePill);
  }
  /* Soft staggered entrance first time Projects scrolls into view */
  var projectsGrid = document.getElementById("projectsGrid");
  if (projectsGrid && "IntersectionObserver" in window) {
    var pio = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        animateProjectCards(cards.filter(function (c) { return !c.classList.contains("hide"); }));
        pio.disconnect();
      }
    }, { threshold: 0.12 });
    pio.observe(projectsGrid);
  }
  if (seeMoreBtn) {
    seeMoreBtn.addEventListener("click", function () {
      projectsExpanded = !projectsExpanded;
      applyProjects(projectsExpanded);
    });
  }
  applyProjects(false);

  /* Contact form -> direct email via FormSubmit AJAX (mailto fallback) */
  function showToast(msg) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(function () { toast.classList.remove("show"); }, 4200);
  }
  var form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("cfName").value.trim();
      var email = document.getElementById("cfEmail").value.trim();
      var subject = document.getElementById("cfSubject").value.trim();
      var message = document.getElementById("cfMessage").value.trim();
      var status = document.getElementById("formStatus");
      var submitBtn = document.getElementById("cfSubmit");
      if (status) { status.textContent = "Sending…"; status.className = "form-status"; }
      if (submitBtn) submitBtn.disabled = true;
      fetch("https://formsubmit.co/ajax/sahsipon@gmail.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          name: name, email: email, _subject: subject,
          message: message, _template: "table", _captcha: "false"
        })
      }).then(function (r) {
        if (!r.ok) throw new Error("send failed");
        return r.json();
      }).then(function () {
        if (status) {
          status.textContent = "Thank you! Your message has been sent.";
          status.className = "form-status ok";
        }
        showToast("Message sent ✓");
        form.reset();
      }).catch(function () {
        if (status) {
          status.textContent = "Direct send failed — opening your email app instead…";
          status.className = "form-status err";
        }
        var body = message + "\n\n— " + name + " (" + email + ")";
        window.location.href =
          "mailto:sahsipon@gmail.com?subject=" +
          encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      }).finally(function () {
        if (submitBtn) submitBtn.disabled = false;
      });
    });
  }

  /* 3D tilt on cards */
  if (window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".tilt").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "perspective(900px) rotateY(" + (x * 12).toFixed(2) + "deg) rotateX(" +
          (-y * 12).toFixed(2) + "deg) translateY(-6px)";
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
  }

  /* CV viewer: click opens the full CV in a scrollable modal */
  var cvBlobUrl = null;
  function withCV(cb) {
    function ready() {
      if (!cvBlobUrl) {
        var bin = atob(window.CV_PDF_BASE64);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        cvBlobUrl = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      }
      cb(cvBlobUrl);
    }
    if (window.CV_PDF_BASE64) { ready(); return; }
    var script = document.createElement("script");
    script.src = "assets/cv-data.js";
    script.onload = ready;
    script.onerror = function () { window.location.href = "mailto:sahsipon@gmail.com?subject=CV%20Request"; };
    document.body.appendChild(script);
  }
  function openCV() {
    var modal = document.getElementById("cvModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "cvModal";
      modal.className = "cv-modal";
      modal.innerHTML =
        '<div class="cv-backdrop" data-cv-close></div>' +
        '<div class="cv-box" role="dialog" aria-label="Curriculum Vitae of Syed Amin Hussain">' +
          '<div class="cv-head"><strong>Curriculum Vitae — Syed Amin Hussain</strong>' +
          '<span class="cv-zoom"><button type="button" id="cvZoomOut" aria-label="Zoom out">−</button>' +
          '<button type="button" id="cvZoomIn" aria-label="Zoom in">+</button></span>' +
          '<button class="btn" id="cvDownload" type="button"><i class="fa-solid fa-download"></i> Download</button>' +
          '<button class="cv-close" type="button" data-cv-close aria-label="Close CV"><i class="fa-solid fa-xmark"></i></button></div>' +
          '<div class="cv-pages" id="cvPages">' +
            '<img src="assets/cv-page1.svg" alt="CV page 1">' +
            '<img src="assets/cv-page2.svg" alt="CV page 2" loading="lazy">' +
            '<img src="assets/cv-page3.svg" alt="CV page 3" loading="lazy">' +
          '</div>' +
        '</div>';
      document.body.appendChild(modal);
      modal.querySelectorAll("[data-cv-close]").forEach(function (el) {
        el.addEventListener("click", closeCV);
      });
      document.getElementById("cvDownload").addEventListener("click", function () {
        withCV(function (url) {
          var a = document.createElement("a");
          a.href = url;
          a.download = "Curriculum_Vitae_of_Syed_Amin_Hussain.pdf";
          document.body.appendChild(a); a.click(); a.remove();
        });
      });
      var zoom = 100;
      function setZoom(z) {
        zoom = Math.max(60, Math.min(300, z));
        document.querySelectorAll("#cvPages img").forEach(function (im) {
          im.style.width = zoom + "%";
        });
      }
      document.getElementById("cvZoomIn").addEventListener("click", function () { setZoom(zoom + 25); });
      document.getElementById("cvZoomOut").addEventListener("click", function () { setZoom(zoom - 25); });
    }
    modal.classList.remove("closing");
    modal.classList.add("open");
    document.body.classList.add("cv-open");
  }
  function closeCV() {
    var modal = document.getElementById("cvModal");
    if (!modal || !modal.classList.contains("open")) {
      document.body.classList.remove("cv-open");
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      modal.classList.remove("open", "closing");
      document.body.classList.remove("cv-open");
      return;
    }
    if (modal.classList.contains("closing")) return;
    modal.classList.add("closing");
    setTimeout(function () {
      modal.classList.remove("open", "closing");
      document.body.classList.remove("cv-open");
    }, 300);
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeCV();
  });
  document.querySelectorAll("[data-download-cv]").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); openCV(); });
  });
  document.querySelectorAll("[data-cv-download]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      withCV(function (url) {
        var a = document.createElement("a");
        a.href = url;
        a.download = "Curriculum_Vitae_of_Syed_Amin_Hussain.pdf";
        document.body.appendChild(a); a.click(); a.remove();
      });
    });
  });

  /* Mouse animation: lagging dark dot with soft fading trail (like reference video) */
  if (window.matchMedia("(hover: hover)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var dot = document.createElement("div"); dot.className = "cursor-dot";
    document.body.appendChild(dot);
    var glow = null;
    if (window.matchMedia("(pointer: fine)").matches) {
      glow = document.createElement("div");
      glow.className = "cursor-glow";
      glow.setAttribute("aria-hidden", "true");
      document.body.appendChild(glow);
    }
    var mx = innerWidth / 2, my = innerHeight / 2, dx = mx, dy = my, gx = mx, gy = my, shown = false;
    var lastTrail = 0;
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      mx = e.clientX; my = e.clientY;
      if (!shown) {
        shown = true; dx = mx; dy = my; gx = mx; gy = my;
        dot.style.opacity = "1";
        if (glow) glow.classList.add("show");
      }
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", function () {
      if (glow) glow.classList.remove("show");
      shown = false;
    });
    window.addEventListener("blur", function () {
      if (glow) glow.classList.remove("show");
      shown = false;
    });
    (function follow() {
      dx += (mx - dx) * 0.38; dy += (my - dy) * 0.38;
      dot.style.left = dx + "px"; dot.style.top = dy + "px";
      if (glow) {
        gx += (mx - gx) * 0.075; gy += (my - gy) * 0.075;
        glow.style.transform = "translate3d(" + gx + "px," + gy + "px,0) translate(-50%,-50%)";
      }
      var now = performance.now();
      if (shown && now - lastTrail > 16 && Math.hypot(mx - dx, my - dy) > 2) {
        lastTrail = now;
        var tr = document.createElement("div");
        tr.className = "cursor-trail";
        tr.style.left = dx + "px"; tr.style.top = dy + "px";
        document.body.appendChild(tr);
        setTimeout(function () { tr.remove(); }, 650);
      }
      requestAnimationFrame(follow);
    })();
    document.querySelectorAll("a, button, .tilt").forEach(function (el) {
      el.addEventListener("pointerenter", function () { dot.classList.add("cursor-big"); });
      el.addEventListener("pointerleave", function () { dot.classList.remove("cursor-big"); });
    });
  }
  /* Light / Dark theme toggle */
  var themeBtn = document.getElementById("themeToggle");
  function syncThemeIcon() {
    var light = document.documentElement.getAttribute("data-theme") === "light";
    if (themeBtn) {
      themeBtn.innerHTML = light
        ? '<i class="fa-solid fa-moon"></i>'
        : '<i class="fa-solid fa-sun"></i>';
      themeBtn.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
    }
  }
  syncThemeIcon();
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var light = document.documentElement.getAttribute("data-theme") === "light";
      if (light) {
        document.documentElement.removeAttribute("data-theme");
        try { localStorage.setItem("theme", "dark"); } catch (e) {}
      } else {
        document.documentElement.setAttribute("data-theme", "light");
        try { localStorage.setItem("theme", "light"); } catch (e) {}
      }
      syncThemeIcon();
    });
  }

  /* Certificate viewer */
  document.querySelectorAll("[data-cert]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var certModal = document.getElementById("certModal");
      var certImg = document.getElementById("certImg");
      var certTitle = document.getElementById("certTitle");
      if (!certModal || !certImg) return;
      certImg.src = btn.getAttribute("data-cert");
      if (certTitle) certTitle.textContent = btn.getAttribute("data-cert-title") || "Certificate";
      certModal.hidden = false;
      document.body.style.overflow = "hidden";
    });
  });
  function closeCert() {
    var certModal = document.getElementById("certModal");
    var certImg = document.getElementById("certImg");
    if (!certModal || certModal.hidden) return;
    certModal.hidden = true;
    if (certImg) certImg.removeAttribute("src");
    document.body.style.overflow = "";
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-cert-close]")) closeCert();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeCert();
  });

  /* Games overlay open */
  var openGamesBtn = document.getElementById("openGamesBtn");
  if (openGamesBtn) {
    openGamesBtn.addEventListener("click", function () {
      if (window.openGames) window.openGames();
    });
  }

  /* Bangladesh live clock + date + Sylhet weather.
     Clock markup sits AFTER this script tag, so init must wait for DOM. */
  function initBDClock() {
  var bdTime = document.getElementById("bdTime");
  var bdDate = document.getElementById("bdDate");
  var bdWeather = document.getElementById("bdWeather");
  function tickBD() {
    if (!bdTime) return;
    var now = new Date();
    bdTime.textContent = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true
    }).format(now).toUpperCase() + " BD";
    if (bdDate) {
      bdDate.textContent = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Dhaka", day: "2-digit", month: "short", year: "numeric"
      }).format(now);
    }
  }
  tickBD();
  setInterval(tickBD, 1000);
  function loadWeather() {
    if (!bdWeather) return;
    fetch("https://api.open-meteo.com/v1/forecast?latitude=24.8949&longitude=91.8687&current=temperature_2m,weather_code&timezone=Asia%2FDhaka")
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var t = d && d.current && d.current.temperature_2m;
        if (typeof t === "number") bdWeather.textContent = "Sylhet " + Math.round(t) + "\u00B0C";
      })
      .catch(function () {});
  }
  loadWeather();
  setInterval(loadWeather, 15 * 60 * 1000);

  /* Clock icon above chatbot: hover shows BD time box, touch tap toggles */
  var clockBtn = document.getElementById("clockToggle");
  var bdWidget = document.getElementById("bdWidget");
  var clockFab = document.getElementById("clockFab");
  if (clockBtn && bdWidget && clockFab) {
    var hoverCapable = window.matchMedia("(hover: hover) and (pointer: fine)");
    var clockPinned = false;
    function setClockBox(open) {
      bdWidget.classList.toggle("show", open);
      bdWidget.setAttribute("aria-hidden", open ? "false" : "true");
      clockBtn.classList.toggle("active", open);
      clockBtn.setAttribute("aria-expanded", open ? "true" : "false");
      clockBtn.setAttribute("aria-label", open ? "Hide Bangladesh time" : "Show Bangladesh time");
    }
    clockFab.addEventListener("mouseenter", function () {
      if (hoverCapable.matches) setClockBox(true);
    });
    clockFab.addEventListener("mouseleave", function () {
      if (hoverCapable.matches && !clockPinned) setClockBox(false);
    });
    clockFab.addEventListener("focusin", function () { setClockBox(true); });
    clockFab.addEventListener("focusout", function (e) {
      if (!clockFab.contains(e.relatedTarget) && !clockPinned) setClockBox(false);
    });
    clockBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!hoverCapable.matches) {
        clockPinned = !clockPinned;
        setClockBox(clockPinned);
      }
    });
    bdWidget.addEventListener("click", function (e) { e.stopPropagation(); });
    document.addEventListener("click", function () {
      if (clockPinned) { clockPinned = false; setClockBox(false); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && bdWidget.classList.contains("show")) {
        clockPinned = false;
        setClockBox(false);
        clockBtn.blur();
      }
    });
    /* v121: let the scroll swap close the box + reset pinned state */
    window.__saCloseClockBox = function () {
      clockPinned = false;
      setClockBox(false);
    };
  }

  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initBDClock);
  else initBDClock();

  /* Footer year */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* 13 Loading screen */
  var loader = document.getElementById("loader");
  if (loader) {
    var hideLoader = function () { loader.classList.add("done"); };
    if (reducedMotion) hideLoader();
    else {
      window.addEventListener("load", function () { setTimeout(hideLoader, 350); });
      setTimeout(hideLoader, 1200);
    }
  }

  /* Testimonials slider: 3D flip, progress bar, swipe */
  var track = document.getElementById("reviewsTrack");
  if (track) {
    var slides = track.children.length;
    var dotsWrap = document.getElementById("revDots");
    var progress = document.getElementById("revProgress");
    var cur = 0, timer = null, flipping = false, pending = null, started = false;
    var AUTOPLAY_MS = 5000;
    var viewport = track.parentElement;
    /* Split each quote into word spans for word-by-word fade-up */
    Array.prototype.forEach.call(track.children, function (card) {
      var q = card.querySelector("p");
      if (!q || q.dataset.split) return;
      q.dataset.split = "1";
      var words = q.textContent.trim().split(/\s+/);
      q.textContent = "";
      words.forEach(function (w, i) {
        var sp = document.createElement("span");
        sp.className = "rw";
        sp.style.setProperty("--i", i);
        sp.textContent = w;
        q.appendChild(sp);
        q.appendChild(document.createTextNode(" "));
      });
    });
    for (var di = 0; di < slides; di++) {
      var dotBtn = document.createElement("button");
      dotBtn.type = "button";
      dotBtn.setAttribute("aria-label", "Go to review " + (di + 1));
      (function (n) { dotBtn.addEventListener("click", function () { go(n); restart(); }); })(di);
      if (dotsWrap) dotsWrap.appendChild(dotBtn);
    }
    function runProgress() {
      if (!progress || reducedMotion) return;
      progress.classList.remove("run", "paused");
      void progress.offsetWidth;
      progress.style.animationDuration = AUTOPLAY_MS + "ms";
      progress.classList.add("run");
    }
    function setSlide(n) {
      cur = (n + slides) % slides;
      track.style.transform = "translateX(-" + cur * 100 + "%)";
      Array.prototype.forEach.call(track.children, function (card, i) {
        card.classList.toggle("active", i === cur);
      });
      if (dotsWrap) Array.prototype.forEach.call(dotsWrap.children, function (d, i) {
        d.classList.toggle("active", i === cur);
      });
    }
    function go(n, dir) {
      var target = ((n % slides) + slides) % slides;
      if (!started || reducedMotion || !viewport) { started = true; setSlide(target); return; }
      if (target === cur && !flipping) return;
      if (flipping) { pending = { n: target, dir: dir || 1 }; return; }
      flipping = true;
      var d = dir || (target > cur ? 1 : -1);
      viewport.classList.add("is-flipping", d > 0 ? "flip-out-next" : "flip-out-prev");
      setTimeout(function () {
        setSlide(target);
        viewport.classList.remove("flip-out-next", "flip-out-prev");
        void viewport.offsetWidth;
        viewport.classList.add(d > 0 ? "flip-in-next" : "flip-in-prev");
        setTimeout(function () {
          viewport.classList.remove("flip-in-next", "flip-in-prev", "is-flipping");
          flipping = false;
          if (pending) { var p = pending; pending = null; go(p.n, p.dir); }
        }, 520);
      }, 460);
    }
    function stopAuto() {
      if (timer) { clearInterval(timer); timer = null; }
      if (progress) progress.classList.add("paused");
    }
    function restart() {
      stopAuto();
      if (progress) progress.classList.remove("paused");
      runProgress();
      if (!reducedMotion) timer = setInterval(function () { go(cur + 1, 1); runProgress(); }, AUTOPLAY_MS);
    }
    var prevBtn = document.querySelector(".rev-prev");
    var nextBtn = document.querySelector(".rev-next");
    if (prevBtn) prevBtn.addEventListener("click", function () { go(cur - 1, -1); restart(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(cur + 1, 1); restart(); });
    var sliderEl = document.querySelector(".reviews-slider");
    if (sliderEl) {
      sliderEl.addEventListener("pointerenter", stopAuto);
      sliderEl.addEventListener("pointerleave", restart);
      sliderEl.addEventListener("focusin", stopAuto);
      sliderEl.addEventListener("focusout", restart);
      var touchX = null;
      sliderEl.addEventListener("pointerdown", function (e) { touchX = e.clientX; });
      sliderEl.addEventListener("pointerup", function (e) {
        if (touchX === null) return;
        var dx = e.clientX - touchX;
        touchX = null;
        if (Math.abs(dx) > 42) { go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); restart(); }
      });
      sliderEl.addEventListener("pointercancel", function () { touchX = null; });
    }
    go(0); restart();
    /* First time the Reviews section scrolls into view, flip once so the
       animation is clearly seen, then keep normal autoplay. */
    if (sliderEl && !reducedMotion && "IntersectionObserver" in window) {
      var seenOnce = false;
      var revIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !seenOnce) {
            seenOnce = true;
            revIO.disconnect();
            setTimeout(function () { go(cur + 1, 1); restart(); }, 1100);
          }
        });
      }, { threshold: 0.45 });
      revIO.observe(sliderEl);
    }
  }

})();

  /* Visitor counter: designed pill + small details panel */
  (function () {
    var wrap = document.getElementById("visitorCount");
    var pill = document.getElementById("visitorPill");
    var panel = document.getElementById("visitorPanel");
    var numEl = document.getElementById("visitorNum");
    var totalEl = document.getElementById("visitorTotal");
    var mineEl = document.getElementById("visitorMine");
    var lastEl = document.getElementById("visitorLast");
    if (!wrap || !pill || !panel || !numEl) return;

    /* This device: count once per session, remember previous visit */
    function store(op, key, val) {
      try {
        if (op === "get") return window.localStorage.getItem(key);
        if (op === "set") window.localStorage.setItem(key, val);
      } catch (e) {}
      return null;
    }
    var prevLast = store("get", "sa_last_visit");
    var myVisits = parseInt(store("get", "sa_visit_count") || "0", 10) || 0;
    var counted = false;
    try { counted = window.sessionStorage.getItem("sa_session_counted") === "1"; } catch (e) {}
    if (!counted) {
      myVisits += 1;
      store("set", "sa_visit_count", String(myVisits));
      store("set", "sa_last_visit", new Date().toISOString());
      try { window.sessionStorage.setItem("sa_session_counted", "1"); } catch (e) {}
    }
    if (mineEl) mineEl.textContent = myVisits.toLocaleString();
    if (lastEl && prevLast) {
      var d = new Date(prevLast);
      if (!isNaN(d.getTime())) {
        lastEl.textContent = d.toLocaleString(undefined, {
          day: "numeric", month: "short", year: "numeric",
          hour: "numeric", minute: "2-digit"
        });
      }
    }

    /* Total: parse the hits.sh badge; it sends no CORS header, so if the
       browser blocks reading it, fall back to a CORS-enabled counter
       (offset = hits.sh total carried over on 20 Dec 2026). */
    function showTotal(n) {
      if (!n || isNaN(n)) return;
      if (totalEl) totalEl.textContent = n.toLocaleString();
      var start = null, dur = 700;
      function step(ts) {
        if (!start) start = ts;
        var t = Math.min(1, (ts - start) / dur);
        numEl.textContent = Math.round(n * (1 - Math.pow(1 - t, 3))).toLocaleString();
        if (t < 1) window.requestAnimationFrame(step);
      }
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        numEl.textContent = n.toLocaleString();
      } else {
        window.requestAnimationFrame(step);
      }
    }
    function fallbackTotal() {
      fetch("https://countapi.mileshilliard.com/api/v1/hit/syedamin-portfolio-visits")
        .then(function (r) { return r.json(); })
        .then(function (d) { if (d && d.value) showTotal(d.value + 12); })
        .catch(function () { /* keep the dash */ });
    }
    fetch("https://hits.sh/syed-amin.github.io.svg")
      .then(function (r) { return r.text(); })
      .then(function (svg) {
        var m = svg.match(/hits:\s*([\d,]+)/i);
        if (m) showTotal(parseInt(m[1].replace(/,/g, ""), 10));
        else fallbackTotal();
      })
      .catch(fallbackTotal);

    /* Panel toggle: click pill, outside click / Esc closes */
    function setOpen(open) {
      panel.hidden = !open;
      wrap.classList.toggle("open", open);
      pill.setAttribute("aria-expanded", open ? "true" : "false");
    }
    pill.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(panel.hidden);
    });
    document.addEventListener("click", function (e) {
      if (!panel.hidden && !wrap.contains(e.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) { setOpen(false); pill.focus(); }
    });
  })();

/* ===== v67: AI chat assistant (Pollinations free API, no login) ===== */
(function () {
  "use strict";
  function init() {
    var btn = document.getElementById("aiBtn");
    var panel = document.getElementById("aiChatPanel");
    var closeBtn = document.getElementById("aiClose");
    var form = document.getElementById("aiForm");
    var input = document.getElementById("aiInput");
    var sendBtn = document.getElementById("aiSend");
    var box = document.getElementById("aiMessages");
    var chips = document.getElementById("aiChips");
    if (!btn || !panel || !form || !input || !box) return;

    var SYSTEM = "You are a friendly AI assistant on Syed Amin Hussain's portfolio website. Always introduce yourself only as an AI assistant, never as Syed Amin himself. " +
      "Always reply in the same language and script the visitor uses: Bangla script if they write Bangla, " +
      "Roman Bangla (Banglish) if they write Roman Bangla, English if they write English. " +
      "You may also answer general questions helpfully, like a general AI assistant. Keep answers concise and warm. " +
      "Facts about Syed Amin Hussain: Inventory Executive at Imperium Cable (HT Wires and Cables), USA, since April 2026; " +
      "previously Digital Marketing Specialist at LINK PULLER (2022-2024); SEO certified by Semrush and HubSpot; " +
      "BSc in Computer Science & Engineering from Metropolitan University; based in Sylhet, Bangladesh; " +
      "email sahsipon@gmail.com; phone/WhatsApp +8801642922444; his first project is his BSc thesis Rice Leaf Disease Classification (Hybrid Tri-Backbone CNN + Transformer, 97.66% validation, 96.10% external, live at https://syed-amin.github.io/rice-leaf-disease-hybrid-tribackbone/); other projects include four e-commerce shops Mobile Bazar BD, Shoe Bazar BD, Food Bazar BD and GadgetKart BD, plus Bangladesh Explorer animated map (64 districts, tourism, search, quiz), CalcSuite calculator and Calendar & Clock app (2027 calendar, Bangla calendar, Ramadan timetable, govt holidays, sticky notes and to-do) " +
      "AI tools he uses: ChatGPT, Claude, Gemini, Copilot, Perplexity AI and Muse AI, plus Grok, Meta AI, Microsoft Designer, NotebookLM, Google Flow and AI Studio; web development is an extra skill he learned through courses, not his main profession. " +
      "Do not invent facts about him beyond these. For hiring or work inquiries, direct visitors to WhatsApp (+8801642922444), " +
      "email (sahsipon@gmail.com) or the contact form on this site.";

    var history = []; /* {role, content} user/assistant turns, in memory only */
    var greeted = false;
    var busy = false;

    function scrollDown() { box.scrollTop = box.scrollHeight; }

    function renderText(el, text) {
      /* Minimal safe formatting: **bold** only, everything else plain text */
      var parts = String(text).split(/\*\*([^*]+)\*\*/g);
      parts.forEach(function (part, i) {
        if (!part) return;
        if (i % 2 === 1) {
          var b = document.createElement("strong");
          b.textContent = part;
          el.appendChild(b);
        } else {
          el.appendChild(document.createTextNode(part));
        }
      });
    }

    function addMsg(text, who, isErr) {
      var el = document.createElement("div");
      el.className = "ai-msg " + who + (isErr ? " err" : "");
      renderText(el, text);
      box.appendChild(el);
      scrollDown();
      return el;
    }

    function addTyping() {
      var el = document.createElement("div");
      el.className = "ai-msg bot ai-typing";
      el.setAttribute("aria-label", "AI is typing");
      el.innerHTML = "<i></i><i></i><i></i>";
      box.appendChild(el);
      scrollDown();
      return el;
    }

    function setOpen(open) {
      panel.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        panel.classList.remove("open");
        void panel.offsetWidth; /* restart pop animation */
        panel.classList.add("open");
        if (!greeted) {
          greeted = true;
          addMsg("Assalamu alaikum! I'm your AI assistant. Ask me anything about Syed Amin, his services or projects.", "bot");
        }
        if (window.innerWidth > 640) input.focus();
      } else {
        btn.focus();
      }
    }

    btn.addEventListener("click", function () { setOpen(panel.hidden); });
    if (closeBtn) closeBtn.addEventListener("click", function () { setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) setOpen(false);
    });
    /* Deliberately no outside-click close, so typing is never interrupted */

    function fetchWithTimeout(url, opts, ms) {
      if (typeof AbortController === "undefined") return fetch(url, opts);
      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, ms);
      opts = opts || {};
      opts.signal = ctrl.signal;
      return fetch(url, opts).then(function (r) {
        clearTimeout(timer);
        return r;
      }, function (err) {
        clearTimeout(timer);
        throw err;
      });
    }

    function cleanReply(text) {
      if (!text) return "";
      var t = String(text).trim();
      if (!t) return "";
      if (/free limit reached|rate.?limit|too many requests|^404\b|not found|invalid model|quota|insufficient/i.test(t)) return "";
      if (t.charAt(0) === "{" || t.charAt(0) === "[") {
        try {
          var j = JSON.parse(t);
          if (j && j.error) return ""; /* error payload, not a reply */
          var c = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
          if (Array.isArray(c)) {
            c = c.map(function (part) { return (part && (part.text || part.content)) || ""; }).join("");
          }
          if (c) {
            var out = String(c).trim();
            if (/free limit reached|rate.?limit|too many requests|^404\b|not found|invalid model|quota|insufficient/i.test(out)) return "";
            return out;
          }
          return ""; /* JSON without a reply */
        } catch (e) { /* plain text that starts with {, keep it */ }
      }
      return t;
    }

    function detectLang(text) {
      var t = String(text || "");
      if (/[\u0980-\u09FF]/.test(t)) return "bn";
      var words = t.toLowerCase().replace(/[^a-z\s]/g, " ").split(/\s+/);
      var roman = ["tumi","apni","kemon","acho","achen","ache","ki","kore","koro","koren","korte","chai","lagbe","bolo","bolen","bolun","nam","kothay","koto","dam","kaj","seba","service","dibe","diben","parbe","parben","hobe","asa","assalamu","alaikum","dhonnobad","bhai","vai","amar","tomar","apnar","tar","se","uni","ke","keno","kokhon","kivabe","kibhabe","somporke","bepare","jante","janate","dao","den","pathao","dekhao","bolte","chaile","jogajog","thikana","bari","porashona","chakri","obiggota","oviggota","prokolpo","banano","toiri"];
      var hits = 0;
      words.forEach(function (w) { if (roman.indexOf(w) !== -1) hits++; });
      return hits >= 1 ? "rb" : "en";
    }

    function localFallback() {
      var last = "";
      for (var i = history.length - 1; i >= 0; i--) {
        if (history[i].role === "user") { last = history[i].content; break; }
      }
      var lang = detectLang(last);
      var t = " " + String(last).toLowerCase() + " ";
      function has(list) {
        return list.some(function (k) { return t.indexOf(k) !== -1; });
      }
      var topic = "generic";
      if (has(["hire","contact","price","cost","rate","quote","budget","whatsapp","email","phone","number","jogajog","dam","koto taka","koto lagbe","যোগাযোগ","দাম","খরচ","নম্বর","হোয়াটসঅ্যাপ","ইমেইল","কাজ দিতে","নিয়োগ"])) topic = "hire";
      else if (has([" cv","resume","curriculum","সিভি","রিজিউম"])) topic = "cv";
      else if (has(["ai tool","tools","chatgpt","claude","gemini","copilot","perplexity","grok","notebooklm","টুল","এআই"])) topic = "tools";
      else if (has(["thesis","rice leaf","project","map","bangladesh explorer","bazar","website","portfolio","shop","store","ecommerce","e-commerce","prokolpo","banano","প্রজেক্ট","বাজার","ওয়েবসাইট","দোকান"])) topic = "projects";
      else if (has(["service","offer","seba","ki ki kore","ki kore","কি করে","কী করে","সেবা","সার্ভিস","কাজ কী","কাজ কি"])) topic = "services";
      else if (has(["experience","job","work history","career","chakri","obiggota","oviggota","অভিজ্ঞতা","চাকরি","কোথায় কাজ"])) topic = "experience";
      else if (has(["education","study","degree","university","college","porashona","শিক্ষা","পড়াশোনা","বিশ্ববিদ্যালয়","ডিগ্রি"])) topic = "education";
      else if (has(["seo","google rank","ranking","keyword","এসইও","গুগল"])) topic = "seo";
      else if (has(["inventory","stock","warehouse","quickbooks","ইনভেন্টরি","স্টক","গুদাম"])) topic = "inventory";
      else if (has(["where","location","based","live","address","kothay","thikana","bari","কোথায়","ঠিকানা","থাকে","বাসা"])) topic = "location";
      else if (has(["who","about","syed","amin","ke ","tumi ke","apni ke","কে","সম্পর্কে","পরিচয়","নাম কী","নাম কি"])) topic = "who";
      else if (has(["hello","hi ","hey","assalamu","salam","kemon acho","kemon achen","হ্যালো","আসসালামু","সালাম","কেমন আছো","কেমন আছেন"])) topic = "hello";

      var R = {
        hello: {
          en: "Hello! Ask me anything about Syed Amin, his services or his projects.",
          rb: "Assalamu alaikum! Syed Amin, tar service ba project niye ja jante chan, jiggesh korun.",
          bn: "আসসালামু আলাইকুম! সৈয়দ আমিন, তাঁর সেবা বা প্রজেক্ট সম্পর্কে যা জানতে চান, জিজ্ঞেস করুন।"
        },
        who: {
          en: "Syed Amin Hussain is an Inventory Executive at Imperium Cable (HT Wires and Cables), USA, and a Digital Marketing Specialist. He is SEO certified by Semrush and HubSpot, and holds a BSc in Computer Science & Engineering from Metropolitan University. He is based in Sylhet, Bangladesh.",
          rb: "Syed Amin Hussain Imperium Cable (HT Wires and Cables), USA-te Inventory Executive, ar Digital Marketing Specialist. Tini Semrush o HubSpot theke SEO certified, Metropolitan University theke CSE-te BSc korechen. Tini Sylhet, Bangladesh-e thaken.",
          bn: "সৈয়দ আমিন হোসেন Imperium Cable (HT Wires and Cables), USA-তে Inventory Executive এবং Digital Marketing Specialist। তিনি Semrush ও HubSpot থেকে SEO certified, Metropolitan University থেকে CSE-তে BSc করেছেন। তিনি সিলেট, বাংলাদেশে থাকেন।"
        },
        services: {
          en: "He offers inventory management (stock control, warehouse inventory, order processing, QuickBooks & Excel reporting), SEO services, and digital marketing with analytics. Web development is an extra course skill. For work inquiries: WhatsApp +8801642922444 or sahsipon@gmail.com.",
          rb: "Tini inventory management (stock control, warehouse inventory, order processing, QuickBooks o Excel reporting), SEO service, ar analytics shoho digital marketing koren. Web development tar extra course skill. Kajer jonno WhatsApp +8801642922444 ba sahsipon@gmail.com.",
          bn: "তিনি inventory management (stock control, warehouse inventory, order processing, QuickBooks ও Excel reporting), SEO service এবং analytics-সহ digital marketing করেন। Web development তাঁর extra course skill। কাজের জন্য WhatsApp +8801642922444 বা sahsipon@gmail.com।"
        },
        hire: {
          en: "You can reach Syed Amin directly on WhatsApp: +8801642922444, by email: sahsipon@gmail.com, or through the contact form on this site. Please share your project details there and he will reply with a quote.",
          rb: "Syed Amin-ke sorasori WhatsApp-e paben: +8801642922444, email: sahsipon@gmail.com, ba ei site-er contact form diye. Project-er details pathale tini quote shoho reply diben.",
          bn: "সৈয়দ আমিনকে সরাসরি WhatsApp-এ পাবেন: +8801642922444, email: sahsipon@gmail.com, অথবা এই site-এর contact form দিয়ে। Project-এর details পাঠালে তিনি quote-সহ reply দেবেন।"
        },
        cv: {
          en: "You can view and download his CV in the My CV section on this page — scroll to the CV section or tap View CV at the top.",
          rb: "Ei page-er My CV section-e tar CV dekha o download kora jabe — CV section-e scroll korun ba upore View CV te click korun.",
          bn: "এই page-এর My CV section-এ তাঁর CV দেখা ও download করা যাবে — CV section-এ scroll করুন বা উপরে View CV-তে click করুন।"
        },
        projects: {
          en: "His first project is his BSc thesis Rice Leaf Disease Classification — Hybrid Tri-Backbone (CNN + Transformer), 97.66% validation and 96.10% external accuracy, live at https://syed-amin.github.io/rice-leaf-disease-hybrid-tribackbone/ — plus four e-commerce shops: Mobile Bazar BD, Shoe Bazar BD, Food Bazar BD and GadgetKart BD — with cart, checkout and BDT prices — plus Bangladesh Explorer animated map with 64 districts, tourism places, search and quiz, CalcSuite calculator and Calendar & Clock with Bangla calendar, Ramadan timetable, holidays, notes and to-do. You can open them from the Projects section on this page.",
          rb: "Tar prothom project tar BSc thesis Rice Leaf Disease Classification — Hybrid Tri-Backbone (CNN + Transformer), 97.66% validation o 96.10% external accuracy, live https://syed-amin.github.io/rice-leaf-disease-hybrid-tribackbone/ — aro ache 4ta e-commerce shop: Mobile Bazar BD, Shoe Bazar BD, Food Bazar BD ar GadgetKart BD — cart, checkout o BDT price shoho — aro Bangladesh Explorer animated map (64 jela, tourism, search, quiz), CalcSuite calculator ar Calendar & Clock. Ei page-er Projects section theke khulte parben.",
          bn: "তাঁর প্রথম project তাঁর BSc thesis Rice Leaf Disease Classification — Hybrid Tri-Backbone (CNN + Transformer), 97.66% validation ও 96.10% external accuracy, live https://syed-amin.github.io/rice-leaf-disease-hybrid-tribackbone/ — আরও আছে ৪টা e-commerce shop: Mobile Bazar BD, Shoe Bazar BD, Food Bazar BD ও GadgetKart BD — cart, checkout ও BDT price-সহ — আরও Bangladesh Explorer animated map (৬৪ জেলা, পর্যটন, search, quiz), CalcSuite calculator ও Calendar & Clock। এই page-এর Projects section থেকে খুলতে পারবেন।"
        },
        tools: {
          en: "AI tools he uses: ChatGPT, Claude, Gemini, Copilot, Perplexity AI and Muse AI — plus Grok, Meta AI, Microsoft Designer, NotebookLM, Google Flow and AI Studio. See the AI Tools I Use section on this page.",
          rb: "Tini je AI tool use koren: ChatGPT, Claude, Gemini, Copilot, Perplexity AI ar Muse AI — aro Grok, Meta AI, Microsoft Designer, NotebookLM, Google Flow ar AI Studio. Ei page-er AI Tools I Use section-e dekhun.",
          bn: "তিনি যে AI tool use করেন: ChatGPT, Claude, Gemini, Copilot, Perplexity AI ও Muse AI — আরও Grok, Meta AI, Microsoft Designer, NotebookLM, Google Flow ও AI Studio। এই page-এর AI Tools I Use section-এ দেখুন।"
        },
        experience: {
          en: "He has worked as an Inventory Executive at Imperium Cable (HT Wires and Cables), USA since April 2026. Before that he was a Digital Marketing Specialist at LINK PULLER (2022–2024), specialising in SEO.",
          rb: "Tini April 2026 theke Imperium Cable (HT Wires and Cables), USA-te Inventory Executive hishebe kaj korchen. Tar age LINK PULLER-e (2022–2024) Digital Marketing Specialist chilen, SEO-te specialist.",
          bn: "তিনি April 2026 থেকে Imperium Cable (HT Wires and Cables), USA-তে Inventory Executive হিসেবে কাজ করছেন। তার আগে LINK PULLER-এ (2022–2024) Digital Marketing Specialist ছিলেন, SEO-তে specialist।"
        },
        education: {
          en: "He completed a BSc in Computer Science & Engineering from Metropolitan University. He is also SEO certified by Semrush and HubSpot — you can view the certificates in the Experience section.",
          rb: "Tini Metropolitan University theke Computer Science & Engineering-e BSc korechen. Semrush o HubSpot theke SEO certified-o — certificate Experience section-e dekha jabe.",
          bn: "তিনি Metropolitan University থেকে Computer Science & Engineering-এ BSc করেছেন। Semrush ও HubSpot থেকে SEO certified-ও — certificate Experience section-এ দেখা যাবে।"
        },
        seo: {
          en: "Yes, SEO is one of his specialities — he is certified by Semrush and HubSpot, with experience in keyword research, on-page & off-page SEO and link building. For SEO work: WhatsApp +8801642922444.",
          rb: "Ha, SEO tar ekta speciality — Semrush o HubSpot certified, keyword research, on-page o off-page SEO ar link building-e obiggota ache. SEO kajer jonno WhatsApp +8801642922444.",
          bn: "হ্যাঁ, SEO তাঁর একটা speciality — Semrush ও HubSpot certified, keyword research, on-page ও off-page SEO আর link building-এ অভিজ্ঞতা আছে। SEO কাজের জন্য WhatsApp +8801642922444।"
        },
        inventory: {
          en: "Inventory management is his main profession: stock control, warehouse inventory levels, order processing and accurate reporting with QuickBooks & Excel at Imperium Cable, USA.",
          rb: "Inventory management-i tar main profession: Imperium Cable, USA-te stock control, warehouse inventory, order processing ar QuickBooks o Excel diye accurate reporting koren.",
          bn: "Inventory management-ই তাঁর main profession: Imperium Cable, USA-তে stock control, warehouse inventory, order processing আর QuickBooks ও Excel দিয়ে accurate reporting করেন।"
        },
        location: {
          en: "He is based in Sylhet-3100, Bangladesh, and works remotely with clients online. WhatsApp: +8801642922444.",
          rb: "Tini Sylhet-3100, Bangladesh-e thaken, ar online-e remote kaj koren. WhatsApp: +8801642922444.",
          bn: "তিনি সিলেট-৩১০০, বাংলাদেশে থাকেন, আর online-এ remote কাজ করেন। WhatsApp: +8801642922444।"
        },
        generic: {
          en: "I can help with questions about Syed Amin, his services (inventory, SEO, digital marketing) and his projects. For anything else, message him directly on WhatsApp: +8801642922444.",
          rb: "Ami Syed Amin, tar service (inventory, SEO, digital marketing) ar project niye prosner uttor dite pari. Onno kichur jonno sorasori WhatsApp korun: +8801642922444.",
          bn: "আমি সৈয়দ আমিন, তাঁর service (inventory, SEO, digital marketing) আর project নিয়ে প্রশ্নের উত্তর দিতে পারি। অন্য কিছুর জন্য সরাসরি WhatsApp করুন: +8801642922444।"
        }
      };
      return R[topic][lang];
    }

    function askAI() {
      var messages = [{ role: "system", content: SYSTEM }].concat(history.slice(-10));
      var transcript = SYSTEM + "\n\nConversation so far:\n" + history.slice(-6).map(function (m) {
        return (m.role === "user" ? "Visitor: " : "Assistant: ") + m.content;
      }).join("\n") + "\nAssistant:";
      if (transcript.length > 3500) transcript = transcript.slice(transcript.length - 3500);

      var providers = [
        function () { /* 1. LLM7 (no auth, OpenAI-style) */
          return fetchWithTimeout("https://api.llm7.io/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model: "default", messages: messages })
          }, 30000);
        },
        function () { /* 2. Pollinations gen */
          return fetchWithTimeout("https://gen.pollinations.ai/text/" + encodeURIComponent(transcript), {}, 25000);
        },
        function () { /* 3. Pollinations text */
          return fetchWithTimeout(
            "https://text.pollinations.ai/" + encodeURIComponent(transcript) +
            "?model=openai-fast&seed=" + Math.floor(Math.random() * 1000000), {}, 25000);
        }
      ];

      function attempt(i) {
        if (i >= providers.length) return Promise.resolve(localFallback());
        return providers[i]()
          .then(function (r) { return r.text(); })
          .then(function (text) {
            var reply = cleanReply(text);
            if (reply) return reply;
            throw new Error("empty");
          })
          .catch(function () { return attempt(i + 1); });
      }
      return attempt(0);
    }

    function send(text) {
      text = String(text || "").trim();
      if (!text || busy) return;
      busy = true;
      sendBtn.disabled = true;
      addMsg(text, "user");
      history.push({ role: "user", content: text });
      if (chips) chips.style.display = "none";
      var typing = addTyping();
      askAI().then(function (reply) {
        typing.remove();
        addMsg(reply, "bot");
        history.push({ role: "assistant", content: reply });
      }).catch(function () {
        /* Should not happen (local fallback), but never show a dead error */
        typing.remove();
        var reply = localFallback();
        addMsg(reply, "bot");
        history.push({ role: "assistant", content: reply });
      }).then(function () {
        busy = false;
        sendBtn.disabled = false;
        if (window.innerWidth > 640) input.focus();
      });
    }


    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = input.value;
      input.value = "";
      send(text);
    });

    if (chips) {
      chips.querySelectorAll("button").forEach(function (chip) {
        chip.addEventListener("click", function () {
          send(chip.textContent.trim());
        });
      });
    }
  }

  function initRolesModal() {
    var trigger = document.getElementById("rolesStat");
    var modal = document.getElementById("rolesModal");
    if (!trigger || !modal) return;
    var closeBtn = modal.querySelector(".dm-close");
    var closing = false;
    function openRoles() {
      if (!modal.hidden) return;
      closing = false;
      modal.classList.remove("closing");
      modal.hidden = false;
      modal.classList.remove("open");
      void modal.offsetWidth;
      modal.classList.add("open");
      trigger.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }
    function closeRoles() {
      if (modal.hidden || closing) return;
      closing = true;
      modal.classList.add("closing");
      trigger.setAttribute("aria-expanded", "false");
      setTimeout(function () {
        modal.hidden = true;
        modal.classList.remove("open", "closing");
        document.body.style.overflow = "";
        closing = false;
        trigger.focus();
      }, 280);
    }
    trigger.addEventListener("click", openRoles);
    modal.querySelectorAll("[data-roles-close]").forEach(function (el) {
      el.addEventListener("click", closeRoles);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeRoles();
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* ===== v81: scroll progress bar + floating back-to-top ring ===== */
(function () {
  "use strict";
  function init() {
    var bar = document.getElementById("scrollProgress");
    var toTop = document.getElementById("toTop");
    var ring = document.getElementById("toTopBar");
    var clockFab = document.getElementById("clockFab");
    var bdWidget = document.getElementById("bdWidget");
    if (!bar && !toTop) return;
    var CIRC = 163.36; /* 2 * pi * r(26) */
    var ticking = false;
    function update() {
      ticking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var y = window.scrollY || doc.scrollTop || 0;
      var pct = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
      if (bar) bar.style.width = (pct * 100).toFixed(2) + "%";
      if (ring) ring.style.strokeDashoffset = (CIRC * (1 - pct)).toFixed(2);
      var scrolled = y > 600;
      if (toTop) toTop.classList.toggle("show", scrolled);
      /* v121: one spot bottom-left — clock at top, back-to-top when scrolled */
      if (clockFab) clockFab.classList.toggle("swap-hidden", scrolled);
      if (scrolled && bdWidget && bdWidget.classList.contains("show") &&
          typeof window.__saCloseClockBox === "function") {
        window.__saCloseClockBox();
      }
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* Sound effects toggle (default off) */
(function () {
  var btn = document.getElementById("soundToggle");
  if (!btn) return;
  var on = false;
  try { on = localStorage.getItem("sa-sound-off-removed") === "on"; } catch (e) {}
  var ctx = null;
  function paint() {
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", on ? "Turn sound effects off" : "Turn sound effects on");
    btn.innerHTML = '<i class="fa-solid ' + (on ? "fa-volume-high" : "fa-volume-xmark") + '"></i>';
  }
  function blip(freq) {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = "sine"; o.frequency.setValueAtTime(freq || 660, t);
      o.frequency.exponentialRampToValueAtTime((freq || 660) * 0.72, t + 0.12);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.06, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.18);
    } catch (e) {}
  }
  btn.addEventListener("click", function () {
    on = !on;
    try { localStorage.setItem("sa-sound-off-removed", on ? "on" : "off"); } catch (e) {}
    paint();
    if (on) { blip(660); setTimeout(function () { blip(880); }, 90); }
  });
  document.addEventListener("click", function (e) {
    if (!on) return;
    var el = e.target.closest("a,button,.chip,.filter-btn");
    if (!el || el === btn) return;
    blip(660);
  }, true);
  paint();
})();

/* Copy email buttons */
(function(){
  function toast(msg){var t=document.getElementById("toast");if(!t)return;t.textContent=msg;t.classList.add("show");setTimeout(function(){t.classList.remove("show")},2600);}
  function fallback(text){var ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy")}catch(e){}ta.remove();}
  document.querySelectorAll("[data-copy-email]").forEach(function(btn){
    btn.addEventListener("click",function(e){
      e.preventDefault();e.stopPropagation();
      var email=btn.getAttribute("data-copy-email");
      function done(){btn.classList.add("copied");btn.innerHTML='<i class="fa-solid fa-check"></i>';toast("Email copied");setTimeout(function(){btn.classList.remove("copied");btn.innerHTML='<i class="fa-regular fa-copy"></i>'},2000);}
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(email).then(done,function(){fallback(email);done();});}
      else{fallback(email);done();}
    });
  });
})();

/* Copy email buttons */
(function(){
  function toast(msg){var t=document.getElementById("toast");if(!t)return;t.textContent=msg;t.classList.add("show");setTimeout(function(){t.classList.remove("show")},2600);}
  function fallback(text){var ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy")}catch(e){}ta.remove();}
  document.querySelectorAll("[data-copy-email]").forEach(function(btn){
    btn.addEventListener("click",function(e){
      e.preventDefault();e.stopPropagation();
      var email=btn.getAttribute("data-copy-email");
      function done(){btn.classList.add("copied");btn.innerHTML='<i class="fa-solid fa-check"></i>';toast("Email copied");setTimeout(function(){btn.classList.remove("copied");btn.innerHTML='<i class="fa-regular fa-copy"></i>'},2000);}
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(email).then(done,function(){fallback(email);done();});}
      else{fallback(email);done();}
    });
  });
})();


/* LINK PULLER experience popup from the 2 Years stat.
   Modal markup sits after this script tag, so init waits for DOM. */
(function () {
  function initDmModal() {
    var trigger = document.getElementById("dmStat");
    var modal = document.getElementById("dmModal");
    if (!trigger || !modal) return;
    var closeBtn = modal.querySelector(".dm-close");
    var closing = false;
    function openDm() {
      if (!modal.hidden) return;
      closing = false;
      modal.classList.remove("closing");
      modal.hidden = false;
      /* restart the pop/text animations on every open */
      modal.classList.remove("open");
      void modal.offsetWidth;
      modal.classList.add("open");
      trigger.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }
    function closeDm() {
      if (modal.hidden || closing) return;
      closing = true;
      modal.classList.add("closing");
      trigger.setAttribute("aria-expanded", "false");
      setTimeout(function () {
        modal.hidden = true;
        modal.classList.remove("open", "closing");
        document.body.style.overflow = "";
        closing = false;
        trigger.focus();
      }, 280);
    }
    trigger.addEventListener("click", openDm);
    modal.querySelectorAll("[data-dm-close]").forEach(function (el) {
      el.addEventListener("click", closeDm);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeDm();
    });
  }
  function initThesisModal() {
    var trigger = document.getElementById("thesisStat");
    var modal = document.getElementById("thesisModal");
    if (!trigger || !modal) return;
    var closeBtn = modal.querySelector(".dm-close");
    var closing = false;
    function openThesis() {
      if (!modal.hidden) return;
      closing = false;
      modal.classList.remove("closing");
      modal.hidden = false;
      modal.classList.remove("open");
      void modal.offsetWidth;
      modal.classList.add("open");
      trigger.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }
    function closeThesis() {
      if (modal.hidden || closing) return;
      closing = true;
      modal.classList.add("closing");
      trigger.setAttribute("aria-expanded", "false");
      setTimeout(function () {
        modal.hidden = true;
        modal.classList.remove("open", "closing");
        document.body.style.overflow = "";
        closing = false;
        trigger.focus();
      }, 280);
    }
    trigger.addEventListener("click", openThesis);
    modal.querySelectorAll("[data-thesis-close]").forEach(function (el) {
      el.addEventListener("click", closeThesis);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeThesis();
    });
  }

  function initStatModal(triggerId, modalId, closeAttr) {
    var trigger = document.getElementById(triggerId);
    var modal = document.getElementById(modalId);
    if (!trigger || !modal) return;
    var closeBtn = modal.querySelector(".dm-close");
    var closing = false;
    function openModal() {
      if (!modal.hidden) return;
      closing = false;
      modal.classList.remove("closing");
      modal.hidden = false;
      modal.classList.remove("open");
      void modal.offsetWidth;
      modal.classList.add("open");
      trigger.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }
    function closeModal() {
      if (modal.hidden || closing) return;
      closing = true;
      modal.classList.add("closing");
      trigger.setAttribute("aria-expanded", "false");
      setTimeout(function () {
        modal.hidden = true;
        modal.classList.remove("open", "closing");
        document.body.style.overflow = "";
        closing = false;
        trigger.focus();
      }, 280);
    }
    trigger.addEventListener("click", openModal);
    modal.querySelectorAll("[" + closeAttr + "]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }
  function initSkillModal() {
    var modal = document.getElementById("skillModal");
    var cards = document.querySelectorAll(".skill-card[data-skill]");
    if (!modal || !cards.length) return;
    var SKILLS = [
      {title:"Inventory Management",pct:92,tag:"QUICKBOOKS \u00B7 STOCK ACCURACY",icon:"fa-boxes-stacked",role:"Inventory Executive \u00B7 Imperium Cable, USA",
       t1:"I keep <strong>warehouse inventory levels</strong> accurate every day \u2014 tracking stock in and out with <strong>QuickBooks</strong>, checking quantities and fixing mismatches before they become problems.",
       t2:"Careful <strong>stock control</strong> means orders never wait for missing items, and management always sees the <strong>real stock position</strong> for every wire & cable product.",
       hi:[["92%","Skill Level"],["QuickBooks","Inventory System"],["Daily","Stock Accuracy"]],
       chips:["Inventory Control","QuickBooks","Stock Accuracy","Stock Levels","Cycle Counting","SKU Tracking","Reorder Planning","Warehouse Stock"]},
      {title:"Order Processing & Stock Control",pct:90,tag:"WIRE & CABLE ORDERS \u00B7 END TO END",icon:"fa-truck-ramp-box",role:"Order Processing \u00B7 Imperium Cable, USA",
       t1:"I maintain and process <strong>wire & cable orders</strong> efficiently from start to finish \u2014 checking stock, preparing quantities and keeping every order on track.",
       t2:"With tight <strong>stock control</strong> behind each order, customers get the right items on time and the warehouse never promises what it does not have.",
       hi:[["90%","Skill Level"],["End to End","Order Handling"],["On Time","Order Delivery"]],
       chips:["Order Processing","Stock Control","Order Tracking","Quantity Checking","Dispatch Support","Customer Orders","Stock Reservation","Delivery Coordination"]},
      {title:"Reporting & Data Analysis",pct:92,tag:"EXCEL REPORTS \u00B7 COMPANY DATA",icon:"fa-chart-line",role:"Reporting \u00B7 Imperium Cable, USA",
       t1:"I prepare clear <strong>inventory reports</strong> and analyse <strong>company data</strong> so decisions are based on real numbers, not guesses.",
       t2:"My <strong>Excel-based price & stock sheets</strong> keep quantities, prices and totals exact \u2014 checked carefully, formatted cleanly and easy for the team to use.",
       hi:[["92%","Skill Level"],["Excel","Price & Stock Sheets"],["Exact","Verified Numbers"]],
       chips:["Inventory Reporting","Data Analysis","Microsoft Excel","Price Sheets","Stock Sheets","Quantity Checking","Data Accuracy","Business Decisions"]},
      {title:"Warehouse & Supply Chain",pct:88,tag:"WAREHOUSE OPERATIONS \u00B7 DAILY COORDINATION",icon:"fa-warehouse",role:"Warehouse Operations \u00B7 Imperium Cable, USA",
       t1:"I support smooth <strong>warehouse management</strong> \u2014 organised stock, clear locations and daily operations that run without confusion.",
       t2:"Through <strong>supply chain coordination</strong> with the team, incoming and outgoing stock stays balanced, so daily work keeps moving on schedule.",
       hi:[["88%","Skill Level"],["Daily","Warehouse Operations"],["Team","Supply Coordination"]],
       chips:["Warehouse Management","Supply Chain","Stock Organisation","Daily Operations","Team Coordination","Goods In & Out","Storage Planning","Process Support"]},
      {title:"SEO \u2014 On-page & Off-page",pct:95,tag:"GOOGLE RANKING \u00B7 LINK PULLER",icon:"fa-magnifying-glass-chart",role:"SEO Specialist \u00B7 May 2022 \u2014 May 2024",
       t1:"As an <strong>SEO Specialist</strong> at LINK PULLER, I helped websites <strong>rank higher on Google</strong> with complete <strong>on-page and off-page SEO</strong>.",
       t2:"My work covered <strong>keyword research</strong>, meta optimization, <strong>guest post services</strong> and high-quality <strong>backlink building</strong> \u2014 tracked with Google Analytics and SEMrush, and certified by <strong>Semrush & HubSpot</strong>.",
       hi:[["95%","Skill Level"],["Google","Ranking"],["Certified","Semrush & HubSpot"]],
       chips:["On-Page SEO","Off-Page SEO","Keyword Research","Meta Optimization","Guest Posting","Backlink Building","Google Analytics","SEMrush"]},
      {title:"Digital Campaigns & Analytics",pct:90,tag:"CAMPAIGNS \u00B7 ANALYTICS \u00B7 WORDPRESS",icon:"fa-bullhorn",role:"Digital Marketing Specialist \u00B7 LINK PULLER",
       t1:"I develop <strong>digital marketing campaigns</strong> that reach the right audience \u2014 including <strong>email marketing</strong>, social media and content marketing.",
       t2:"Results are measured with <strong>Google Analytics</strong> and <strong>SEMrush</strong>, and I also handle <strong>WordPress customization</strong>, <strong>Shopify</strong> store marketing and smart <strong>AI tools</strong> to work faster.",
       hi:[["90%","Skill Level"],["Analytics","Google & SEMrush"],["WordPress","Shopify & Email"]],
       chips:["Digital Campaigns","Google Analytics","SEMrush","Email Marketing","Social Media Marketing","Content Marketing","WordPress Customizer","Shopify","AI Tools"]}
    ];
    var closeBtn = modal.querySelector(".dm-close");
    var closing = false, lastCard = null;
    function set(id, html){ var el=document.getElementById(id); if(el) el.innerHTML=html; }
    function openSkill(card) {
      var s = SKILLS[+card.getAttribute("data-skill")];
      if (!s || !modal.hidden) return;
      lastCard = card; closing = false;
      set("skillPercent", s.pct + "% Skill Level");
      set("skillTitle", s.title);
      set("skillTag", s.tag);
      set("skillRole", '<i class="fa-solid ' + s.icon + '" aria-hidden="true"></i> ' + s.role);
      set("skillText1", s.t1); set("skillText2", s.t2);
      set("skillHighlights", s.hi.map(function(h){return "<div><strong>"+h[0]+"</strong><span>"+h[1]+"</span></div>";}).join(""));
      set("skillChips", s.chips.map(function(c){return "<span>"+c+"</span>";}).join(""));
      var fill = document.getElementById("skillBarFill");
      if (fill) { fill.style.width = "0"; requestAnimationFrame(function(){ requestAnimationFrame(function(){ fill.style.width = s.pct + "%"; }); }); }
      modal.classList.remove("closing");
      modal.hidden = false;
      modal.classList.remove("open"); void modal.offsetWidth; modal.classList.add("open");
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }
    function closeSkill() {
      if (modal.hidden || closing) return;
      closing = true; modal.classList.add("closing");
      setTimeout(function(){
        modal.hidden = true; modal.classList.remove("open","closing");
        document.body.style.overflow = ""; closing = false;
        if (lastCard) lastCard.focus();
      }, 280);
    }
    cards.forEach(function(card){
      card.addEventListener("click", function(){ openSkill(card); });
      card.addEventListener("keydown", function(e){
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openSkill(card); }
      });
    });
    modal.querySelectorAll("[data-skill-close]").forEach(function(el){
      el.addEventListener("click", closeSkill);
    });
    document.addEventListener("keydown", function(e){
      if (e.key === "Escape" && !modal.hidden) closeSkill();
    });
  }

  function initAiModal() {
    var modal = document.getElementById("aiModal");
    var moreModal = document.getElementById("aiMoreModal");
    var badges = document.querySelectorAll(".ai-badge[data-ai]");
    var moreBtn = document.getElementById("aiMoreBtn");
    if (!modal || !badges.length) return;
    var AI = [
      {name:"ChatGPT",tag:"OPENAI \u00B7 IDEAS & WRITING",url:"https://chatgpt.com",
       text:"I use <strong>ChatGPT</strong> for quick <strong>ideas, writing help</strong> and explaining difficult topics in simple words \u2014 from SEO content drafts to everyday problem solving.",
       chips:["Ideas","Writing Help","SEO Content","Explanations"]},
      {name:"Claude",tag:"ANTHROPIC \u00B7 LONG TEXT & CODING",url:"https://claude.ai",
       text:"I use <strong>Claude</strong> for <strong>long documents, careful writing</strong> and <strong>coding help</strong> when I need detailed, well-structured answers.",
       chips:["Long Documents","Writing","Coding Help","Analysis"]},
      {name:"Gemini",tag:"GOOGLE \u00B7 SEARCH & GOOGLE TOOLS",url:"https://gemini.google.com",
       text:"I use <strong>Gemini</strong> for <strong>Google-connected research</strong>, quick summaries and help with <strong>Docs, Sheets and everyday Google tasks</strong>.",
       chips:["Research","Summaries","Google Tools","Brainstorming"]},
      {name:"Copilot",tag:"MICROSOFT \u00B7 OFFICE & WINDOWS",url:"https://copilot.microsoft.com",
       text:"I use <strong>Copilot</strong> inside <strong>Microsoft Office</strong> \u2014 helping with <strong>Excel, Word and PowerPoint</strong> work, formulas and document drafting.",
       chips:["Excel Help","Word & PowerPoint","Formulas","Drafting"]},
      {name:"Perplexity AI",tag:"AI SEARCH \u00B7 SOURCES & FACTS",url:"https://www.perplexity.ai",
       text:"I use <strong>Perplexity AI</strong> for <strong>fast research with sources</strong> \u2014 checking facts, comparing options and finding <strong>up-to-date information</strong> quickly.",
       chips:["Research","Fact Checking","Sources","Comparisons"]},
      {name:"Muse AI",tag:"MY AI ASSISTANT \u00B7 WEBSITES & WORK",url:"https://muse.ai",
       text:"I use <strong>Muse AI</strong> as my personal assistant to <strong>build and update my websites</strong>, check <strong>inventory sheets</strong> and prepare documents and designs.",
       chips:["Websites","Inventory Sheets","Documents","Design Help"]}
    ];
    function set(id, html){ var el=document.getElementById(id); if(el) el.innerHTML=html; }
    function wire(m, closeAttr, getTrigger) {
      var closeBtn = m.querySelector(".dm-close");
      var closing = false, lastTrigger = null;
      function open(trigger) {
        if (!m.hidden) return;
        lastTrigger = trigger || getTrigger();
        closing = false;
        m.classList.remove("closing");
        m.hidden = false;
        m.classList.remove("open"); void m.offsetWidth; m.classList.add("open");
        document.body.style.overflow = "hidden";
        if (closeBtn) closeBtn.focus();
      }
      function close() {
        if (m.hidden || closing) return;
        closing = true; m.classList.add("closing");
        setTimeout(function(){
          m.hidden = true; m.classList.remove("open","closing");
          document.body.style.overflow = ""; closing = false;
          if (lastTrigger) lastTrigger.focus();
        }, 280);
      }
      m.querySelectorAll("[" + closeAttr + "]").forEach(function(el){
        el.addEventListener("click", close);
      });
      document.addEventListener("keydown", function(e){
        if (e.key === "Escape" && !m.hidden) close();
      });
      return open;
    }
    var openAi = wire(modal, "data-ai-close", function(){ return badges[0]; });
    badges.forEach(function(badge){
      badge.addEventListener("click", function(){
        var a = AI[+badge.getAttribute("data-ai")];
        if (!a) return;
        set("aiTitle", a.name);
        set("aiTag", a.tag);
        set("aiText", a.text);
        set("aiChips", a.chips.map(function(c){return "<span>"+c+"</span>";}).join(""));
        var go = document.getElementById("aiGoBtn");
        if (go) go.href = a.url;
        openAi(badge);
      });
    });
    if (moreModal && moreBtn) {
      var openMore = wire(moreModal, "data-ai-more-close", function(){ return moreBtn; });
      moreBtn.addEventListener("click", function(){ openMore(moreBtn); });
    }
  }
  function initAllStatModals(){initAiModal();initSkillModal();initDmModal();initThesisModal();initStatModal("rolesStat","rolesModal","data-roles-close");initStatModal("seoStat","seoModal","data-seo-close");}
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAllStatModals);
  } else {
    initAllStatModals();
  }
})();

/* Popup down-arrow hint: shows at the side blank area only while a
   .dm-box can still scroll down; hides at the bottom / when it fits. */
(function () {
  function setup(box) {
    if (box.dataset.scrollArrow) return; box.dataset.scrollArrow = "1";
    var wrap = document.createElement("div");
    wrap.className = "dm-scroll-arrow-wrap";
    wrap.setAttribute("aria-hidden", "true");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dm-scroll-arrow";
    btn.tabIndex = -1;
    btn.setAttribute("aria-label", "Scroll down");
    btn.innerHTML = '<i class="fa-solid fa-chevron-down" aria-hidden="true"></i>';
    wrap.appendChild(btn);
    var modalEl = box.closest(".dm-modal");
    (modalEl || box).appendChild(wrap);

    function update() {
      var oy = window.getComputedStyle(box).overflowY;
      var scrollable = (oy === "auto" || oy === "scroll") &&
        box.scrollHeight > box.clientHeight + 4;
      var atBottom = box.scrollTop + box.clientHeight >= box.scrollHeight - 6;
      var show = scrollable && !atBottom;
      box.classList.toggle("show-scroll-arrow", show);
      wrap.classList.toggle("show-scroll-arrow", show);
      if (show) {
        var r = box.getBoundingClientRect();
        if (window.innerWidth <= 700) {
          wrap.style.left = Math.round(r.right - 48) + "px";
        } else {
          wrap.style.left = Math.round(r.right + 14) + "px";
        }
        wrap.style.top = Math.round(r.bottom - 58) + "px";
      }
    }
    function updateSoon() {
      requestAnimationFrame(update);
      setTimeout(update, 120);
      setTimeout(update, 450);
      setTimeout(update, 750);
    }
    btn.addEventListener("click", function () {
      box.scrollBy({ top: Math.round(box.clientHeight * 0.6), behavior: "smooth" });
    });
    box.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", updateSoon, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(updateSoon).observe(box);
    var modal = box.closest(".dm-modal");
    if (modal && window.MutationObserver) {
      new MutationObserver(updateSoon).observe(modal, {
        attributes: true, attributeFilter: ["hidden", "class"]
      });
      /* skill/AI popups swap content before opening */
      new MutationObserver(updateSoon).observe(box, { childList: true, subtree: true });
    }
    updateSoon();
  }
  function init() {
    document.querySelectorAll(".dm-box").forEach(setup);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* ===== v155 features: availability, radar, magnetic, marquee, thesis slider, vCard, scroll timeline ===== */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Live availability badge (BD + USA time, updates every minute) */
  var badge = document.getElementById("availBadge");
  if (badge) {
    var statusEl = document.getElementById("availStatus");
    var bdEl = document.getElementById("availBd");
    var usEl = document.getElementById("availUs");
    function timeIn(tz) {
      try {
        return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(new Date());
      } catch (e) { return "--:--"; }
    }
    function bdHour() {
      try {
        var parts = new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: "Asia/Dhaka" }).formatToParts(new Date());
        for (var i = 0; i < parts.length; i++) {
          if (parts[i].type === "hour") return parseInt(parts[i].value, 10) % 24;
        }
      } catch (e) {}
      return 12;
    }
    function updateAvail() {
      var h = bdHour();
      var online = h >= 8 && h < 23;
      badge.classList.toggle("away", !online);
      if (statusEl) statusEl.textContent = online ? "Available for work · Online" : "Replies within a few hours";
      if (bdEl) bdEl.textContent = timeIn("Asia/Dhaka");
      if (usEl) usEl.textContent = timeIn("America/New_York");
    }
    updateAvail();
    setInterval(updateAvail, 60000);
  }

  /* 2. Skill radar: draw in on scroll into view */
  var radar = document.getElementById("skillRadar");
  if (radar) {
    if (reduced || !("IntersectionObserver" in window)) {
      radar.classList.add("in");
    } else {
      var radarIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { radar.classList.add("in"); radarIO.disconnect(); }
        });
      }, { threshold: 0.3 });
      radarIO.observe(radar);
    }
  }

  /* 3. Magnetic buttons (desktop fine pointer only, max ~6px) */
  if (!reduced && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".magnetic").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
        var y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        btn.classList.remove("magnetic-back");
        btn.style.transition = "transform .15s ease-out, box-shadow .25s";
        btn.style.transform = "translate(" + (x * 6).toFixed(1) + "px," + (y * 6).toFixed(1) + "px)";
      });
      btn.addEventListener("mouseleave", function () {
        btn.classList.add("magnetic-back");
        btn.style.transition = "";
        btn.style.transform = "";
      });
    });
  }

  /* 5. Tools marquee: duplicate each row for a seamless loop.
     Runs immediately (before DOMContentLoaded) so the existing AI
     popup wiring also binds the duplicated AI pills. */
  document.querySelectorAll(".tools-row.marquee, .extra-marquee.marquee").forEach(function (row) {
    var group = document.createElement("div");
    group.className = "marquee-group";
    while (row.firstChild) group.appendChild(row.firstChild);
    if (row.classList.contains("extra-marquee")) {
      /* repeat chips inside the group so the loop never shows a gap */
      Array.prototype.slice.call(group.children).forEach(function (el) {
        var c = el.cloneNode(true); c.setAttribute("aria-hidden", "true"); group.appendChild(c);
      });
    }
    var clone = group.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("[id]").forEach(function (el) { el.removeAttribute("id"); });
    clone.querySelectorAll("button, a").forEach(function (el) { el.tabIndex = -1; });
    var track = document.createElement("div");
    track.className = "marquee-track";
    track.appendChild(group);
    track.appendChild(clone);
    row.appendChild(track);
    /* duplicated etc button opens the same popup via the original */
    var origMore = document.getElementById("aiMoreBtn");
    clone.querySelectorAll(".ai-more-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { if (origMore) origMore.click(); });
    });
    /* pause on touch so pills are easy to tap */
    row.addEventListener("touchstart", function () { row.classList.add("marquee-paused"); }, { passive: true });
    row.addEventListener("touchend", function () {
      setTimeout(function () { row.classList.remove("marquee-paused"); }, 2500);
    }, { passive: true });
  });

  /* 6. Thesis before/after slider (mouse + touch + keyboard) */
  var compare = document.getElementById("leafCompare");
  var range = document.getElementById("leafRange");
  if (compare && range) {
    function setSplit(v) {
      v = Math.max(4, Math.min(96, v));
      compare.style.setProperty("--split", v + "%");
      range.value = v;
    }
    range.addEventListener("input", function () { setSplit(+range.value); });
    function fromPointer(e) {
      var r = compare.getBoundingClientRect();
      setSplit(((e.clientX - r.left) / r.width) * 100);
    }
    var dragging = false;
    compare.addEventListener("pointerdown", function (e) { dragging = true; fromPointer(e); });
    window.addEventListener("pointermove", function (e) { if (dragging) fromPointer(e); }, { passive: true });
    window.addEventListener("pointerup", function () { dragging = false; });
    window.addEventListener("pointercancel", function () { dragging = false; });
  }

  /* 7. Digital visiting card: download .vcf */
  var vcardBtn = document.getElementById("vcardBtn");
  if (vcardBtn) {
    vcardBtn.addEventListener("click", function () {
      var vcf = [
        "BEGIN:VCARD", "VERSION:3.0",
        "FN:Syed Amin Hussain",
        "TITLE:Inventory Executive | Digital Marketing Specialist",
        "TEL;TYPE=CELL:+8801642922444",
        "EMAIL:sahsipon@gmail.com",
        "URL:https://syed-amin.github.io/",
        "END:VCARD"
      ].join("\r\n");
      var blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "Syed-Amin-Hussain.vcf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    });
  }

  /* 8. Scroll story timeline: line draws with scroll progress */
  var timelines = document.querySelectorAll(".scroll-timeline");
  if (timelines.length) {
    var ticking = false;
    function updateTimelines() {
      ticking = false;
      var mid = window.innerHeight * 0.72;
      timelines.forEach(function (tl) {
        var r = tl.getBoundingClientRect();
        var p = r.height > 0 ? (mid - r.top) / r.height : 0;
        p = Math.max(0, Math.min(1, p));
        tl.style.setProperty("--line-progress", p.toFixed(3));
      });
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(updateTimelines); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateTimelines();
  }
})();
