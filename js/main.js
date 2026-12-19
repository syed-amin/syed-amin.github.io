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

  /* Typing effect */
  var roles = [
    "Inventory Executive",
    "Digital Marketing Specialist",
    "SEO Specialist"
  ];
  var typedEl = document.getElementById("typed");
  if (typedEl) {
    var role = 0, char = 0, deleting = false;
    (function type() {
      var word = roles[role];
      typedEl.textContent = word.slice(0, char);
      var delay = deleting ? 42 : 82;
      if (!deleting && char === word.length) { delay = 1700; deleting = true; }
      else if (deleting && char === 0) { deleting = false; role = (role + 1) % roles.length; delay = 380; }
      else { char += deleting ? -1 : 1; }
      setTimeout(type, delay);
    })();
  }

  /* Scroll reveal + skill bars */
  var revealEls = document.querySelectorAll(".reveal, .skill-card");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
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
    var start = null, duration = 1400;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (p === 1 && target >= 10 ? "" : "");
      if (p < 1) requestAnimationFrame(step);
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

  /* Project filter */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var cards = document.querySelectorAll(".project-card");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var f = btn.getAttribute("data-filter");
      cards.forEach(function (card) {
        var cat = card.getAttribute("data-cat");
        var show = (f === "all" && cat !== "games") || cat === f;
        card.classList.toggle("hide", !show);
        if (show) card.classList.add("in");
      });
    });
  });

  /* Contact form -> opens the visitor's email app with the message ready */
  var form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("cfName").value.trim();
      var email = document.getElementById("cfEmail").value.trim();
      var subject = document.getElementById("cfSubject").value.trim();
      var message = document.getElementById("cfMessage").value.trim();
      var body = message + "\n\n— " + name + " (" + email + ")";
      window.location.href =
        "mailto:sahsipon@gmail.com?subject=" +
        encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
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
    modal.classList.add("open");
    document.body.classList.add("cv-open");
  }
  function closeCV() {
    var modal = document.getElementById("cvModal");
    if (modal) modal.classList.remove("open");
    document.body.classList.remove("cv-open");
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

  /* Mouse-move glow animation */
  if (window.matchMedia("(hover: hover)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var glow = document.createElement("div"); glow.className = "cursor-glow";
    var dot = document.createElement("div"); dot.className = "cursor-dot";
    document.body.appendChild(glow); document.body.appendChild(dot);
    var mx = innerWidth / 2, my = innerHeight / 2, gx = mx, gy = my, shown = false;
    var lastSparkle = 0;
    window.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      var now = performance.now();
      if (now - lastSparkle > 55) {
        lastSparkle = now;
        var sp = document.createElement("div");
        sp.className = "sparkle";
        var size = 5 + Math.random() * 7;
        sp.style.width = size + "px"; sp.style.height = size + "px";
        sp.style.left = (mx + (Math.random() - 0.5) * 22) + "px";
        sp.style.top = (my + (Math.random() - 0.5) * 22) + "px";
        document.body.appendChild(sp);
        setTimeout(function () { sp.remove(); }, 820);
      }
      dot.style.left = mx + "px"; dot.style.top = my + "px";
      if (!shown) { shown = true; glow.style.opacity = "1"; dot.style.opacity = "1"; }
    }, { passive: true });
    (function follow() {
      gx += (mx - gx) * 0.4; gy += (my - gy) * 0.4;
      glow.style.left = gx + "px"; glow.style.top = gy + "px";
      requestAnimationFrame(follow);
    })();
    document.querySelectorAll("a, button, .tilt").forEach(function (el) {
      el.addEventListener("pointerenter", function () {
        dot.style.transform = "translate(-50%,-50%) scale(2)";
      });
      el.addEventListener("pointerleave", function () {
        dot.style.transform = "translate(-50%,-50%) scale(1)";
      });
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

  /* Bangladesh live clock + date + Sylhet weather */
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

  /* Footer year */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
