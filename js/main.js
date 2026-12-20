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
      var bn = document.documentElement.lang === "bn";
      if (status) { status.textContent = bn ? "পাঠানো হচ্ছে…" : "Sending…"; status.className = "form-status"; }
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
          status.textContent = bn ? "ধন্যবাদ! আপনার message পাঠানো হয়েছে।" : "Thank you! Your message has been sent.";
          status.className = "form-status ok";
        }
        showToast(bn ? "Message পাঠানো হয়েছে ✓" : "Message sent ✓");
        form.reset();
      }).catch(function () {
        if (status) {
          status.textContent = bn
            ? "সরাসরি পাঠানো যায়নি — আপনার email app খোলা হচ্ছে…"
            : "Direct send failed — opening your email app instead…";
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
      dx += (mx - dx) * 0.16; dy += (my - dy) * 0.16;
      dot.style.left = dx + "px"; dot.style.top = dy + "px";
      var now = performance.now();
      if (shown && now - lastTrail > 28 && Math.hypot(mx - dx, my - dy) > 2) {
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

  /* 6 Testimonials slider */
  var track = document.getElementById("reviewsTrack");
  if (track) {
    var slides = track.children.length;
    var dotsWrap = document.getElementById("revDots");
    var cur = 0, timer = null;
    for (var di = 0; di < slides; di++) {
      var dotBtn = document.createElement("button");
      dotBtn.type = "button";
      dotBtn.setAttribute("aria-label", "Go to review " + (di + 1));
      (function (n) { dotBtn.addEventListener("click", function () { go(n); restart(); }); })(di);
      if (dotsWrap) dotsWrap.appendChild(dotBtn);
    }
    function go(n) {
      cur = (n + slides) % slides;
      track.style.transform = "translateX(-" + cur * 100 + "%)";
      if (dotsWrap) Array.prototype.forEach.call(dotsWrap.children, function (d, i) {
        d.classList.toggle("active", i === cur);
      });
    }
    function restart() {
      if (timer) clearInterval(timer);
      if (!reducedMotion) timer = setInterval(function () { go(cur + 1); }, 5000);
    }
    var prevBtn = document.querySelector(".rev-prev");
    var nextBtn = document.querySelector(".rev-next");
    if (prevBtn) prevBtn.addEventListener("click", function () { go(cur - 1); restart(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(cur + 1); restart(); });
    var sliderEl = document.querySelector(".reviews-slider");
    if (sliderEl) {
      sliderEl.addEventListener("pointerenter", function () { if (timer) clearInterval(timer); });
      sliderEl.addEventListener("pointerleave", restart);
    }
    go(0); restart();
  }

  /* 7 FAQ accordion */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    if (!q || !a) return;
    q.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      q.setAttribute("aria-expanded", open ? "true" : "false");
      a.style.maxHeight = open ? a.scrollHeight + "px" : "0px";
    });
  });

  /* 8 Blog article reader */
  var ARTICLES = {
    seo: {
      title: "5 SEO Basics Every Small Business Should Fix First",
      body: "<p>Many small businesses spend on ads before fixing the free foundations that make Google trust their website. In my SEO work at LINK PULLER, these five fixes consistently came first.</p>" +
        "<h3>1. Match search intent</h3><p>Each page should answer one clear question a customer actually searches. If the page does not match the intent behind the keyword, no amount of backlinks will save it.</p>" +
        "<h3>2. Titles and meta descriptions</h3><p>Write a unique title with the main keyword near the front, and a meta description that earns the click. This is the first thing Google and visitors see.</p>" +
        "<h3>3. Speed and mobile</h3><p>Most visitors come from phones. Compress images, avoid heavy scripts, and test with PageSpeed Insights until the page feels instant.</p>" +
        "<h3>4. Internal links</h3><p>Link your important pages from your homepage and related articles with descriptive anchor text, so both visitors and crawlers find them easily.</p>" +
        "<h3>5. Google Business Profile</h3><p>For a local business, a complete profile with photos, hours and reviews often brings more calls than the website itself.</p>" +
        "<p>Fix these first, measure with Google Analytics and Search Console, then invest in content and quality backlinks.</p>"
    },
    inventory: {
      title: "How Accurate Stock Counts Save a Warehouse Money",
      body: "<p>Working with wire and cable inventory at Imperium Cable taught me a simple truth: small counting errors quietly become big money problems.</p>" +
        "<h3>The hidden cost of wrong numbers</h3><p>When the system says 50 coils but the shelf holds 42, orders get promised that cannot ship. When it says 10 but there are really 60, cash sits frozen in dead stock.</p>" +
        "<h3>Cycle counting beats yearly counting</h3><ul><li>Count a small section every day instead of everything once a year.</li><li>Count fast-moving items more often than slow ones.</li><li>Investigate every mismatch the same day, while the cause is still findable.</li></ul>" +
        "<h3>Keep the system honest</h3><p>Record every movement the moment it happens — receiving, picking, returns — in tools like QuickBooks and structured Excel sheets. A count is only as good as the last transaction someone forgot to enter.</p>" +
        "<p>Accurate stock means fewer emergency orders, happier customers, and reports management can actually trust.</p>"
    },
    marketing: {
      title: "From Clicks to Customers: Reading Your Analytics",
      body: "<p>Traffic reports look impressive, but clicks do not pay bills — customers do. Here is how I read Google Analytics with a business eye.</p>" +
        "<h3>Start with conversions, not sessions</h3><p>Define what a customer action is — a call, a form submit, a purchase — and judge every channel by that, not by raw visits.</p>" +
        "<h3>Find the pages that assist</h3><p>Some articles never sell directly but bring the visitors who later convert. Cutting them because they show no last-click sales is a classic mistake.</p>" +
        "<h3>Watch behaviour, not just volume</h3><ul><li>Where do mobile visitors drop off?</li><li>Which landing pages hold attention longest?</li><li>What search terms bring buyers instead of browsers?</li></ul>" +
        "<h3>Test one change at a time</h3><p>Change a headline or a call-to-action, measure for a fair period, and keep what works. Small, measured improvements compound faster than big guesses.</p>"
    }
  };
  function articleModalEl(){return document.getElementById("articleModal");}
  function closeArticle() {
    var articleModal = articleModalEl();
    if (!articleModal || articleModal.hidden) return;
    articleModal.hidden = true;
    document.body.style.overflow = "";
  }
  document.querySelectorAll("[data-article]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var art = ARTICLES[btn.getAttribute("data-article")];
      var articleModal = articleModalEl();
      if (!art || !articleModal) return;
      document.getElementById("articleTitle").textContent = art.title;
      document.getElementById("articleBody").innerHTML = art.body;
      articleModal.hidden = false;
      document.body.style.overflow = "hidden";
    });
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-article-close]")) closeArticle();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeArticle();
  });

  /* 14 Bangla / English language switch */
  var I18N = {
    en: {
      navHome: "Home", navAbout: "About", navSkills: "Skills", navServices: "Services",
      navExperience: "Experience", navProjects: "Projects", navContact: "Contact",
      hireMe: "Hire Me", heroEyebrow: "Available for new opportunities",
      heroDesc: "Inventory Management professional and Digital Marketing Specialist — experienced in warehouse management, inventory control, order processing and data-driven reporting, plus SEO and digital strategies that grow brands online.",
      viewCv: "View CV", myExperience: "My Experience",
      aboutEyebrow: "About Me", skillsEyebrow: "My Skills", journeyEyebrow: "Journey",
      projectsEyebrow: "Course & Extra Projects", reviewsEyebrow: "Reviews", contactEyebrow: "Contact",
      servicesEyebrow: "Services", blogEyebrow: "Blog / Insights", faqEyebrow: "FAQ",
      svcInvTitle: "Inventory Management",
      svcInvText: "Stock control, warehouse inventory levels, order processing and accurate reporting with QuickBooks & Excel.",
      svcSeoTitle: "SEO Services",
      svcSeoText: "Keyword research, on-page & off-page SEO, guest posts and quality link building that grow Google visibility.",
      svcDmTitle: "Digital Marketing",
      svcDmText: "Data-driven campaigns and analytics with Google Analytics & SEMrush to grow your brand online.",
      svcWebTitle: "Web Development",
      svcWebText: "Clean, responsive websites with HTML, CSS & JavaScript — an extra skill I learned through courses.",
      svcCta: "Get in touch", readMore: "Read more", sendMessage: "Send Message", visitors: "Visitors",
      faq1q: "What services do you offer?",
      faq1a: "Inventory management and stock control, SEO (on-page & off-page, guest posts, link building), digital marketing campaigns with analytics — plus responsive websites as an extra course skill.",
      faq2q: "Where are you based? Do you work remotely?",
      faq2a: "I am based in Sylhet, Bangladesh, and currently work as an Inventory Executive for Imperium Cable (HT Wires and Cables), USA. I am comfortable working remotely across time zones.",
      faq3q: "What is your experience?",
      faq3a: "Inventory Executive at Imperium Cable, USA since April 2026, and previously Digital Marketing Specialist at LINK PULLER (May 2022 – May 2024). I also hold SEO certifications from Semrush Academy and HubSpot Academy.",
      faq4q: "Can I see or download your CV?",
      faq4a: "Yes — use the View CV button to read the full CV on this website, or Download CV to save the PDF.",
      faq5q: "How can I contact you?",
      faq5a: "Email sahsipon@gmail.com, call or WhatsApp +880 1642-922444, or send a message with the contact form below. I usually reply within a day.",
      faq6q: "Are you available for new opportunities?",
      faq6a: "Yes, I am open to discussing suitable inventory, SEO and digital marketing opportunities. Send me a message and let's talk."
    },
    bn: {
      navHome: "হোম", navAbout: "আমার সম্পর্কে", navSkills: "দক্ষতা", navServices: "সার্ভিস",
      navExperience: "অভিজ্ঞতা", navProjects: "প্রজেক্ট", navContact: "যোগাযোগ",
      hireMe: "হায়ার করুন", heroEyebrow: "নতুন সুযোগের জন্য প্রস্তুত",
      heroDesc: "ইনভেন্টরি ম্যানেজমেন্ট পেশাদার ও ডিজিটাল মার্কেটিং স্পেশালিস্ট — ওয়্যারহাউস ম্যানেজমেন্ট, স্টক কন্ট্রোল, অর্ডার প্রসেসিং ও ডেটা-ভিত্তিক রিপোর্টিংয়ে অভিজ্ঞ, পাশাপাশি SEO ও ডিজিটাল কৌশলে ব্র্যান্ড বাড়াই অনলাইনে।",
      viewCv: "CV দেখুন", myExperience: "আমার অভিজ্ঞতা",
      aboutEyebrow: "আমার সম্পর্কে", skillsEyebrow: "আমার দক্ষতা", journeyEyebrow: "যাত্রা",
      projectsEyebrow: "কোর্স ও অতিরিক্ত প্রজেক্ট", reviewsEyebrow: "রিভিউ", contactEyebrow: "যোগাযোগ",
      servicesEyebrow: "সার্ভিস", blogEyebrow: "ব্লগ / ইনসাইট", faqEyebrow: "সাধারণ প্রশ্ন",
      svcInvTitle: "ইনভেন্টরি ম্যানেজমেন্ট",
      svcInvText: "QuickBooks ও Excel দিয়ে স্টক কন্ট্রোল, ওয়্যারহাউস ইনভেন্টরি, অর্ডার প্রসেসিং ও নির্ভুল রিপোর্টিং।",
      svcSeoTitle: "SEO সার্ভিস",
      svcSeoText: "কীওয়ার্ড রিসার্চ, অন-পেজ ও অফ-পেজ SEO, গেস্ট পোস্ট ও মানসম্মত লিংক বিল্ডিং — Google-এ দৃশ্যমানতা বাড়াতে।",
      svcDmTitle: "ডিজিটাল মার্কেটিং",
      svcDmText: "Google Analytics ও SEMrush দিয়ে ডেটা-ভিত্তিক ক্যাম্পেইন ও অ্যানালিটিক্স, আপনার ব্র্যান্ড বাড়াতে অনলাইনে।",
      svcWebTitle: "ওয়েব ডেভেলপমেন্ট",
      svcWebText: "HTML, CSS ও JavaScript দিয়ে পরিষ্কার, রেসপন্সিভ ওয়েবসাইট — কোর্স থেকে শেখা আমার অতিরিক্ত দক্ষতা।",
      svcCta: "যোগাযোগ করুন", readMore: "আরও পড়ুন", sendMessage: "Message পাঠান", visitors: "ভিজিটর",
      faq1q: "আপনি কী কী সার্ভিস দেন?",
      faq1a: "ইনভেন্টরি ম্যানেজমেন্ট ও স্টক কন্ট্রোল, SEO (অন-পেজ ও অফ-পেজ, গেস্ট পোস্ট, লিংক বিল্ডিং), অ্যানালিটিক্সসহ ডিজিটাল মার্কেটিং ক্যাম্পেইন — আর অতিরিক্ত কোর্স-দক্ষতা হিসেবে রেসপন্সিভ ওয়েবসাইট।",
      faq2q: "আপনি কোথায় থাকেন? রিমোট কাজ করেন?",
      faq2a: "আমি সিলেট, বাংলাদেশে থাকি এবং বর্তমানে Imperium Cable (HT Wires and Cables), USA-তে Inventory Executive হিসেবে কাজ করছি। বিভিন্ন টাইম জোনে রিমোট কাজে আমি স্বচ্ছন্দ।",
      faq3q: "আপনার অভিজ্ঞতা কী?",
      faq3a: "এপ্রিল ২০২৬ থেকে Imperium Cable, USA-তে Inventory Executive, তার আগে LINK PULLER-এ Digital Marketing Specialist (মে ২০২২ – মে ২০২৪)। Semrush Academy ও HubSpot Academy থেকে SEO সার্টিফিকেশনও আছে।",
      faq4q: "আপনার CV দেখা বা download করা যাবে?",
      faq4a: "হ্যাঁ — View CV বাটনে এই ওয়েবসাইটেই পুরো CV পড়তে পারবেন, অথবা Download CV দিয়ে PDF সেভ করতে পারবেন।",
      faq5q: "কীভাবে যোগাযোগ করব?",
      faq5a: "Email: sahsipon@gmail.com, কল বা WhatsApp: +880 1642-922444, অথবা নিচের contact form-এ message পাঠান। সাধারণত এক দিনের মধ্যে উত্তর দিই।",
      faq6q: "নতুন সুযোগের জন্য কি আপনি available?",
      faq6a: "হ্যাঁ, উপযুক্ত ইনভেন্টরি, SEO ও ডিজিটাল মার্কেটিং সুযোগ নিয়ে আলোচনায় আমি আগ্রহী। Message পাঠান, কথা বলি।"
    }
  };
  var I18N_HTML = {
    en: {
      aboutTitle: 'Operations mind, <span class="gradient-text">creative heart</span>',
      skillsTitle: 'What I do <span class="gradient-text">best</span>',
      journeyTitle: 'Experience &amp; <span class="gradient-text">Education</span>',
      projectsTitle: 'Things I built <span class="gradient-text">while learning</span>',
      reviewsTitle: 'What people <span class="gradient-text">say</span>',
      contactTitle: 'Let\'s build something <span class="gradient-text">great together</span>',
      servicesTitle: 'How I can <span class="gradient-text">help you</span>',
      blogTitle: 'Thoughts &amp; <span class="gradient-text">tips</span>',
      faqTitle: 'Common <span class="gradient-text">questions</span>'
    },
    bn: {
      aboutTitle: 'অপারেশনের মন, <span class="gradient-text">সৃজনশীল হৃদয়</span>',
      skillsTitle: 'আমি যা <span class="gradient-text">সবচেয়ে ভালো পারি</span>',
      journeyTitle: 'অভিজ্ঞতা ও <span class="gradient-text">শিক্ষা</span>',
      projectsTitle: 'শেখার সময় <span class="gradient-text">যা বানিয়েছি</span>',
      reviewsTitle: 'মানুষ যা <span class="gradient-text">বলেন</span>',
      contactTitle: 'চলুন একসাথে <span class="gradient-text">দারুণ কিছু বানাই</span>',
      servicesTitle: 'আমি কীভাবে <span class="gradient-text">সাহায্য করতে পারি</span>',
      blogTitle: 'ভাবনা ও <span class="gradient-text">টিপস</span>',
      faqTitle: 'সাধারণ <span class="gradient-text">প্রশ্ন</span>'
    }
  };
  var langBtn = document.getElementById("langToggle");
  function applyLang(lang) {
    var dict = I18N[lang] || I18N.en;
    var htmlDict = I18N_HTML[lang] || I18N_HTML.en;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      if (htmlDict[key]) el.innerHTML = htmlDict[key];
    });
    document.documentElement.lang = lang;
    if (langBtn) langBtn.textContent = lang === "bn" ? "EN" : "বাং";
    try { localStorage.setItem("lang", lang); } catch (e) {}
  }
  var savedLang = "en";
  try { savedLang = localStorage.getItem("lang") || "en"; } catch (e) {}
  if (savedLang === "bn") applyLang("bn");
  if (langBtn) {
    langBtn.addEventListener("click", function () {
      applyLang(document.documentElement.lang === "bn" ? "en" : "bn");
    });
  }

})();

  /* Visitor counter */
  (function(){
    var el=document.getElementById("visitorNum");
    if(!el) return;
    fetch("https://api.countapi.xyz/hit/syedamin-portfolio/visits")
      .then(function(r){return r.json();})
      .then(function(d){ if(d&&d.value) el.textContent=d.value.toLocaleString(); })
      .catch(function(){});
  })();
