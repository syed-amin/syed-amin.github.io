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
    "an Inventory Executive",
    "a Digital Marketing Specialist",
    "an SEO Specialist"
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

  /* Project filter + See more (show first 6, reveal the rest) */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".project-card"));
  var seeMoreBtn = document.getElementById("seeMoreBtn");
  var seeMoreLabel = document.getElementById("seeMoreLabel");
  var seeMoreIcon = document.getElementById("seeMoreIcon");
  var currentFilter = "all";
  var projectsExpanded = false;
  var PROJECT_LIMIT = 6;
  function applyProjects(animateIn) {
    var matching = cards.filter(function (card) {
      var cat = card.getAttribute("data-cat");
      return (currentFilter === "all" && cat !== "games") || cat === currentFilter;
    });
    cards.forEach(function (card) { card.classList.add("hide"); card.classList.remove("pop-in"); });
    matching.forEach(function (card, i) {
      if (projectsExpanded || i < PROJECT_LIMIT) {
        card.classList.remove("hide");
        card.classList.add("in");
        card.style.transitionDelay = "0s";
        if (animateIn && i >= PROJECT_LIMIT) {
          void card.offsetWidth;
          card.classList.add("pop-in");
        }
      }
    });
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
      applyProjects(false);
    });
  });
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

  /* Mouse animation: lagging dark dot with soft fading trail (like reference video) */
  if (window.matchMedia("(hover: hover)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var dot = document.createElement("div"); dot.className = "cursor-dot";
    document.body.appendChild(dot);
    var mx = innerWidth / 2, my = innerHeight / 2, dx = mx, dy = my, shown = false;
    var lastTrail = 0;
    window.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; dx = mx; dy = my; dot.style.opacity = "1"; }
    }, { passive: true });
    (function follow() {
      dx += (mx - dx) * 0.38; dy += (my - dy) * 0.38;
      dot.style.left = dx + "px"; dot.style.top = dy + "px";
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

  /* Testimonials slider: slide+fade, progress bar, swipe */
  var track = document.getElementById("reviewsTrack");
  if (track) {
    var slides = track.children.length;
    var dotsWrap = document.getElementById("revDots");
    var progress = document.getElementById("revProgress");
    var cur = 0, timer = null;
    var AUTOPLAY_MS = 5000;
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
    function go(n) {
      cur = (n + slides) % slides;
      track.style.transform = "translateX(-" + cur * 100 + "%)";
      Array.prototype.forEach.call(track.children, function (card, i) {
        card.classList.toggle("active", i === cur);
      });
      if (dotsWrap) Array.prototype.forEach.call(dotsWrap.children, function (d, i) {
        d.classList.toggle("active", i === cur);
      });
    }
    function stopAuto() {
      if (timer) { clearInterval(timer); timer = null; }
      if (progress) progress.classList.add("paused");
    }
    function restart() {
      stopAuto();
      if (progress) progress.classList.remove("paused");
      runProgress();
      if (!reducedMotion) timer = setInterval(function () { go(cur + 1); runProgress(); }, AUTOPLAY_MS);
    }
    var prevBtn = document.querySelector(".rev-prev");
    var nextBtn = document.querySelector(".rev-next");
    if (prevBtn) prevBtn.addEventListener("click", function () { go(cur - 1); restart(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(cur + 1); restart(); });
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
        if (Math.abs(dx) > 42) { go(cur + (dx < 0 ? 1 : -1)); restart(); }
      });
      sliderEl.addEventListener("pointercancel", function () { touchX = null; });
    }
    go(0); restart();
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

    var SYSTEM = "You are the friendly AI assistant on Syed Amin Hussain's portfolio website. " +
      "Always reply in the same language and script the visitor uses: Bangla script if they write Bangla, " +
      "Roman Bangla (Banglish) if they write Roman Bangla, English if they write English. " +
      "You may also answer general questions helpfully, like a general AI assistant. Keep answers concise and warm. " +
      "Facts about Syed Amin Hussain: Inventory Executive at Imperium Cable (HT Wires and Cables), USA, since April 2026; " +
      "previously Digital Marketing Specialist at LINK PULLER (2022-2024); SEO certified by Semrush and HubSpot; " +
      "BSc in Computer Science & Engineering from Metropolitan University; based in Sylhet, Bangladesh; " +
      "email sahsipon@gmail.com; phone/WhatsApp +8801642922444; projects include Mobile Bazar BD, Shoe Bazar BD and Food Bazar BD " +
      "e-commerce websites; web development is an extra skill he learned through courses, not his main profession. " +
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
          addMsg("Assalamu alaikum! \u{1F44B} I'm Syed Amin's AI assistant. Ask me anything about him, his services or projects \u2014 Bangla or English.\n\n\u0986\u09B8\u09B8\u09BE\u09B2\u09BE\u09AE\u09C1 \u0986\u09B2\u09BE\u0987\u0995\u09C1\u09AE! \u0986\u09AE\u09BF \u09B8\u09BF\u09AF\u09BC\u09C7\u09A6 \u0986\u09AE\u09BF\u09A8\u09C7\u09B0 AI \u0985\u09CD\u09AF\u09BE\u09B8\u09BF\u09B8\u09CD\u099F\u09CD\u09AF\u09BE\u09A8\u09CD\u099F\u0964 \u09AC\u09BE\u0982\u09B2\u09BE \u09AC\u09BE English\u2014\u09AF\u09C7\u0995\u09CB\u09A8\u09CB \u09AD\u09BE\u09B7\u09BE\u09AF\u09BC \u09AA\u09CD\u09B0\u09B6\u09CD\u09A8 \u0995\u09B0\u09C1\u09A8\u0964", "bot");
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
      if (/free limit reached|rate.?limit|too many requests/i.test(t)) return "";
      if (t.charAt(0) === "{") {
        try {
          var j = JSON.parse(t);
          if (j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) {
            return String(j.choices[0].message.content).trim();
          }
          return ""; /* JSON error payload, not a reply */
        } catch (e) { /* plain text that starts with {, keep it */ }
      }
      return t;
    }

    function askAI() {
      var messages = [{ role: "system", content: SYSTEM }].concat(history.slice(-10));
      return fetchWithTimeout("https://text.pollinations.ai/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: messages, model: "openai-fast" })
      }, 60000).then(function (r) { return r.text(); }).then(function (text) {
        var reply = cleanReply(text);
        if (reply) return reply;
        throw new Error("empty");
      }).catch(function () {
        /* Fallback: GET endpoint with a compact transcript */
        var transcript = SYSTEM + "\n\nConversation so far:\n" + history.slice(-6).map(function (m) {
          return (m.role === "user" ? "Visitor: " : "Assistant: ") + m.content;
        }).join("\n") + "\nAssistant:";
        if (transcript.length > 3500) transcript = transcript.slice(transcript.length - 3500);
        return fetchWithTimeout(
          "https://text.pollinations.ai/" + encodeURIComponent(transcript) +
          "?model=openai-fast&seed=" + Math.floor(Math.random() * 1000000),
          {}, 60000
        ).then(function (r) { return r.text(); }).then(function (text) {
          var reply = cleanReply(text);
          if (reply) return reply;
          throw new Error("empty");
        });
      });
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
      askAI().catch(function () {
        /* Anonymous tier can rate-limit briefly: wait, then retry once */
        return new Promise(function (resolve) { setTimeout(resolve, 16000); }).then(askAI);
      }).then(function (reply) {
        typing.remove();
        addMsg(reply, "bot");
        history.push({ role: "assistant", content: reply });
      }).catch(function () {
        typing.remove();
        history.pop(); /* let the visitor retry the same question */
        addMsg("Sorry, the AI is not responding right now \u{1F64F} Please wait a few seconds and try again \u2014 or message Syed Amin directly on WhatsApp: +8801642922444.\n\n\u09A6\u09C1\u0983\u0996\u09BF\u09A4, AI \u098F\u0996\u09A8 \u09B8\u09BE\u09DC\u09BE \u09A6\u09BF\u099A\u09CD\u099B\u09C7 \u09A8\u09BE\u0964 \u0995\u09BF\u099B\u09C1\u0995\u09CD\u09B7\u09A3 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964", "bot", true);
      }).then(function () {
        busy = false;
        sendBtn.disabled = false;
        if (window.innerWidth > 640) input.focus();
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = input.value;
      input.value = "";
      send(v);
    });
    if (chips) {
      chips.querySelectorAll("button").forEach(function (chip) {
        chip.addEventListener("click", function () { send(chip.textContent); });
      });
    }
  }

  /* main.js loads before the chat markup, so wait for the DOM */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
