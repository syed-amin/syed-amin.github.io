// Contact Earth — night globe with swirling blue/pink ribbon rings (Three.js)
(function () {
  "use strict";
  var canvas = document.getElementById("contactEarth");
  if (!canvas || typeof THREE === "undefined") return;
  var stage = canvas.parentElement;
  var wrap = canvas.closest(".contact-earth-wrap");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.4, 11.5);

  scene.add(new THREE.AmbientLight(0x8899ff, 0.85));
  var sun = new THREE.DirectionalLight(0xffffff, 1.15);
  sun.position.set(5, 3, 6); scene.add(sun);
  var rim = new THREE.PointLight(0xff7ab8, 1.1, 40);
  rim.position.set(-6, 4, 4); scene.add(rim);
  var blueGlow = new THREE.PointLight(0x3b82f6, 1.0, 40);
  blueGlow.position.set(6, -4, 4); scene.add(blueGlow);

  var world = new THREE.Group();
  world.rotation.z = -0.18;
  scene.add(world);

  /* ---- canvas-generated night-earth texture ---- */
  function earthTexture() {
    var W = 1024, H = 512;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var x = c.getContext("2d");
    var ocean = x.createLinearGradient(0, 0, 0, H);
    ocean.addColorStop(0, "#0a2a4a"); ocean.addColorStop(0.5, "#06203d");
    ocean.addColorStop(1, "#04162c");
    x.fillStyle = ocean; x.fillRect(0, 0, W, H);

    // rough continent blobs (equirectangular-ish)
    var lands = [
      // North America
      [[60,90],[210,60],[300,95],[285,150],[235,175],[215,220],[180,250],[150,215],[110,190],[70,150]],
      // South America
      [[225,265],[285,255],[320,300],[300,380],[265,445],[240,400],[225,330]],
      // Africa
      [[470,190],[560,175],[600,230],[575,330],[535,405],[500,340],[465,270]],
      // Europe
      [[455,95],[545,70],[590,105],[555,150],[500,160],[460,140]],
      // Asia
      [[590,70],[800,55],[905,95],[880,160],[800,185],[760,240],[705,215],[660,255],[625,190],[590,140]],
      // SE Asia / Indonesia
      [[745,275],[820,265],[870,300],[820,330],[760,320]],
      // Australia
      [[815,345],[905,335],[935,385],[880,425],[825,405]]
    ];
    function blob(pts, fill) {
      x.beginPath();
      x.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) {
        var p = pts[i], q = pts[(i + 1) % pts.length];
        x.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
      }
      x.closePath(); x.fillStyle = fill; x.fill();
    }
    lands.forEach(function (pts) {
      blob(pts, "#0d3b2e");
      // inner lighter green patch
      var cx = 0, cy = 0;
      pts.forEach(function (p) { cx += p[0]; cy += p[1]; });
      cx /= pts.length; cy /= pts.length;
      blob(pts.map(function (p) { return [cx + (p[0] - cx) * 0.72, cy + (p[1] - cy) * 0.72]; }), "#14532d");
    });
    // ice caps
    x.fillStyle = "rgba(220,240,255,.9)";
    x.fillRect(0, 0, W, 16); x.fillRect(0, H - 26, W, 26);

    // golden city lights clustered on land
    function inLand(px, py) {
      for (var k = 0; k < lands.length; k++) {
        var pts = lands[k], inside = false;
        for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) return true;
      }
      return false;
    }
    var seed = 42;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var n = 0; n < 5200; n++) {
      var px = rnd() * W, py = 30 + rnd() * (H - 70);
      if (!inLand(px, py)) continue;
      var r = rnd() * 1.7 + 0.4;
      x.fillStyle = rnd() > 0.25 ? "rgba(255,190,90,.95)" : "rgba(255,230,170,.95)";
      x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
      if (rnd() > 0.93) { // bright city glow
        var g = x.createRadialGradient(px, py, 0, px, py, 9);
        g.addColorStop(0, "rgba(255,180,80,.55)"); g.addColorStop(1, "rgba(255,180,80,0)");
        x.fillStyle = g; x.beginPath(); x.arc(px, py, 9, 0, 7); x.fill();
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  var earth = new THREE.Mesh(
    new THREE.SphereGeometry(2.55, 64, 48),
    new THREE.MeshPhongMaterial({ map: earthTexture(), shininess: 18, specular: new THREE.Color(0x224466) })
  );
  earth.rotation.y = -0.7;
  world.add(earth);

  // atmosphere glow shell
  var atmo = new THREE.Mesh(
    new THREE.SphereGeometry(2.72, 48, 36),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.14, side: THREE.BackSide, depthWrite: false })
  );
  world.add(atmo);
  var halo = new THREE.Mesh(
    new THREE.SphereGeometry(2.95, 48, 36),
    new THREE.MeshBasicMaterial({ color: 0x7c5cff, transparent: true, opacity: 0.06, side: THREE.BackSide, depthWrite: false })
  );
  world.add(halo);

  /* ---- swirling ribbon rings: flattened torus arcs, blue -> pink ---- */
  var rings = new THREE.Group();
  world.add(rings);
  var ringCols = [0x2f6df6, 0x3b82f6, 0x5b8cff, 0x8b7cf6, 0xc084fc, 0xf0a6c8, 0xf9c5d5, 0x60a5fa, 0x818cf8, 0xe879c6];
  for (var i = 0; i < 11; i++) {
    var radius = 3.05 + (i % 4) * 0.22 + Math.random() * 0.12;
    var arc = Math.PI * (1.15 + Math.random() * 0.75);
    var geo = new THREE.TorusGeometry(radius, 0.085 + Math.random() * 0.05, 10, 90, arc);
    var mat = new THREE.MeshPhongMaterial({
      color: ringCols[i % ringCols.length], shininess: 90,
      specular: new THREE.Color(0xaaccff), transparent: true, opacity: 0.96
    });
    var ring = new THREE.Mesh(geo, mat);
    ring.scale.set(1, 1, 0.32); // flatten tube -> ribbon feel
    ring.rotation.set(
      Math.PI / 2 + (Math.random() - 0.5) * 0.85,
      (Math.random() - 0.5) * 0.7,
      Math.random() * Math.PI * 2
    );
    ring.position.y = (i - 5) * 0.34;
    ring.userData = { spin: (0.12 + Math.random() * 0.22) * (i % 2 ? 1 : -1), baseY: ring.position.y, phase: Math.random() * 7 };
    rings.add(ring);
  }
  rings.rotation.x = 0.42;
  rings.rotation.z = -0.28;

  /* ---- stars ---- */
  var starCount = 650, pos = new Float32Array(starCount * 3);
  for (var s = 0; s < starCount; s++) {
    var th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), rr = 16 + Math.random() * 14;
    pos[s * 3] = rr * Math.sin(ph) * Math.cos(th);
    pos[s * 3 + 1] = rr * Math.sin(ph) * Math.sin(th) * 0.7;
    pos[s * 3 + 2] = -Math.abs(rr * Math.cos(ph)) - 4;
  }
  var starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  var stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: 0xcfe4ff, size: 0.07, transparent: true, opacity: 0.85, depthWrite: false
  }));
  scene.add(stars);

  /* ---- sizing / visibility / parallax ---- */
  function resize() {
    var w = stage.clientWidth || 480, h = stage.clientHeight || 480;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 420 ? 13.5 : 11.5;
    camera.updateProjectionMatrix();
  }
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  window.addEventListener("resize", resize);

  var visible = true;
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.04 }).observe(stage);
  }

  var tx = 0, ty = 0, mx = 0, my = 0;
  if (wrap && window.matchMedia("(hover:hover) and (pointer:fine)").matches && !reduced) {
    wrap.addEventListener("pointermove", function (e) {
      var r = wrap.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 0.5;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 0.35;
    });
    wrap.addEventListener("pointerleave", function () { tx = 0; ty = 0; });
  }

  var clock = new THREE.Clock();
  function frame() {
    var t = clock.getElapsedTime();
    earth.rotation.y += 0.0016;
    rings.children.forEach(function (ring) {
      ring.rotation.z += ring.userData.spin * 0.008;
      ring.position.y = ring.userData.baseY + Math.sin(t * 0.7 + ring.userData.phase) * 0.07;
    });
    rings.rotation.y = Math.sin(t * 0.16) * 0.22;
    world.position.y = Math.sin(t * 0.55) * 0.14;
    stars.rotation.z = t * 0.004;
    mx += (tx - mx) * 0.045; my += (ty - my) * 0.045;
    world.rotation.y = mx;
    world.rotation.x = my;
    renderer.render(scene, camera);
  }
  if (reduced) { frame(); return; }
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    frame();
  })();
})();
