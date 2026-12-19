// 3D animated background (Three.js) — particle sphere, torus knot & floating shapes
(function () {
  "use strict";
  var canvas = document.getElementById("bg3d");
  if (!canvas || typeof THREE === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(58, 1, 0.1, 100);
  camera.position.set(0, 0, 15);

  var group = new THREE.Group();
  scene.add(group);

  // Glowing particle sphere
  var COUNT = 650;
  var positions = new Float32Array(COUNT * 3);
  var colors = new Float32Array(COUNT * 3);
  var palette = [new THREE.Color(0x6d5cff), new THREE.Color(0x00d4ff), new THREE.Color(0xff5ca8)];
  for (var i = 0; i < COUNT; i++) {
    var r = 4.6 + Math.random() * 1.6;
    var theta = Math.random() * Math.PI * 2;
    var phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
    var c = palette[i % 3];
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  var pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  var particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    size: 0.05, vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false
  }));
  particles.position.x = 4.4;
  group.add(particles);

  // Milky Way galaxy: dense star band just around the photo
  var MW = 2600;
  var mPos = new Float32Array(MW * 3);
  var mCol = new Float32Array(MW * 3);
  var mwPalette = [new THREE.Color(0xffffff), new THREE.Color(0xfff3d6),
    new THREE.Color(0x9fd8ff), new THREE.Color(0xffb3d9), new THREE.Color(0xb7a6ff)];
  for (var k = 0; k < MW; k++) {
    var ang = Math.random() * Math.PI * 2;
    var rad = Math.pow(Math.random(), 0.55) * 5.2;
    var armOffset = Math.sin(ang * 2 + rad * 0.9) * 0.35;
    var band = (Math.random() - 0.5) * (0.25 + rad * 0.22);
    mPos[k * 3] = Math.cos(ang) * rad;
    mPos[k * 3 + 1] = Math.sin(ang) * rad * 0.62 + armOffset * 0.4 + band;
    mPos[k * 3 + 2] = -1.5 - Math.random() * 2.5;
    var mc = mwPalette[k % 5];
    mCol[k * 3] = mc.r; mCol[k * 3 + 1] = mc.g; mCol[k * 3 + 2] = mc.b;
  }
  var mGeo = new THREE.BufferGeometry();
  mGeo.setAttribute("position", new THREE.BufferAttribute(mPos, 3));
  mGeo.setAttribute("color", new THREE.BufferAttribute(mCol, 3));
  var milkyway = new THREE.Points(mGeo, new THREE.PointsMaterial({
    size: 0.045, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false
  }));
  milkyway.position.x = 4.4;
  milkyway.rotation.z = -0.35;
  scene.add(milkyway);


  // Wireframe torus knot core
  var knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.35, 0.4, 160, 22),
    new THREE.MeshStandardMaterial({ color: 0x6d5cff, wireframe: true, transparent: true, opacity: 0.32 })
  );
  knot.position.x = 4.4;
  group.add(knot);

  // Orbit rings
  function ring(radius, color, tilt) {
    var m = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.02, 8, 160),
      new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.55 })
    );
    m.position.x = 4.4;
    m.rotation.x = tilt;
    group.add(m);
    return m;
  }
  var ring1 = ring(3.4, 0x00d4ff, Math.PI / 2.4);
  var ring2 = ring(3.9, 0xff5ca8, Math.PI / 1.7);

  // Floating geometric shapes across the scene
  var shapes = [];
  var geos = [
    new THREE.IcosahedronGeometry(0.42, 0),
    new THREE.OctahedronGeometry(0.5, 0),
    new THREE.TetrahedronGeometry(0.55, 0),
    new THREE.TorusGeometry(0.42, 0.16, 12, 32)
  ];
  var mats = [0x6d5cff, 0x00d4ff, 0xff5ca8, 0x2ee59d].map(function (col) {
    return new THREE.MeshStandardMaterial({
      color: col, wireframe: true, transparent: true, opacity: 0.45
    });
  });
  for (var s = 0; s < 7; s++) {
    var mesh = new THREE.Mesh(geos[s % geos.length], mats[s % mats.length]);
    // keep floating shapes on the empty right side, away from the text
    mesh.position.set(
      5.5 + Math.random() * 6,
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 5 - 2.5
    );
    mesh.userData = {
      speed: 0.25 + Math.random() * 0.7,
      offset: Math.random() * Math.PI * 2,
      baseY: mesh.position.y
    };
    shapes.push(mesh);
    group.add(mesh);
  }

  scene.add(new THREE.AmbientLight(0x8899ff, 0.9));
  var light1 = new THREE.PointLight(0x00d4ff, 1.6, 40); light1.position.set(8, 5, 8); scene.add(light1);
  var light2 = new THREE.PointLight(0xff5ca8, 1.2, 40); light2.position.set(-8, -4, 6); scene.add(light2);

  var mouseX = 0, mouseY = 0, targetX = 0, targetY = 0;
  window.addEventListener("pointermove", function (e) {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  function resize() {
    var w = canvas.clientWidth || window.innerWidth;
    var h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    var mobile = w < 860;
    particles.position.x = knot.position.x = ring1.position.x = ring2.position.x = milkyway.position.x = mobile ? 0 : 4.4;
    group.position.y = mobile ? -3.4 : 0;
    group.position.x = 0;
    var sc = mobile ? 0.5 : 1;
    group.scale.set(sc, sc, sc);
    canvas.style.opacity = mobile ? "0.45" : "1";
  }
  window.addEventListener("resize", resize);
  resize();

  var clock = new THREE.Clock();
  var running = true;
  document.addEventListener("visibilitychange", function () { running = !document.hidden; });
  window.addEventListener("scroll", function () {
    running = !document.hidden && window.scrollY < window.innerHeight * 1.15;
  }, { passive: true });

  (function animate() {
    requestAnimationFrame(animate);
    if (!running) return;
    var t = clock.getElapsedTime();

    particles.rotation.y = t * 0.07;
    milkyway.rotation.z = -0.35 + t * 0.02;
    particles.rotation.x = Math.sin(t * 0.18) * 0.16;
    knot.rotation.x = t * 0.32;
    knot.rotation.y = t * 0.45;
    ring1.rotation.z = t * 0.28;
    ring2.rotation.z = -t * 0.2;

    shapes.forEach(function (mesh) {
      mesh.rotation.x = t * mesh.userData.speed;
      mesh.rotation.y = t * mesh.userData.speed * 1.3;
      mesh.position.y = mesh.userData.baseY + Math.sin(t * 0.9 + mesh.userData.offset) * 0.45;
    });

    mouseX += (targetX - mouseX) * 0.045;
    mouseY += (targetY - mouseY) * 0.045;
    group.rotation.y = mouseX * 0.22;
    group.rotation.x = mouseY * 0.14;
    camera.position.x = mouseX * 1.1;
    camera.position.y = -mouseY * 0.8;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  })();
})();
