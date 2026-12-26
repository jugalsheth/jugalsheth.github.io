/* Live Apple-grade sculptural WebGL scenes for jugalsheth.com
   1) Hero Titanium & Smoked-Glass Copper Conduit (#heroConduitCanvas)
   2) Act III Three-Plane Frosted-Glass Parity Prism (#parityPrismCanvas)
   Lazy-loads /assets/three.min.js only when WebGL is available and reduced motion is off. */
(function () {
  'use strict';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var testCanvas = document.createElement('canvas');
  var gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
  if (!gl) return;

  var heroHost = document.getElementById('heroConduitCanvas');
  var prismHost = document.getElementById('parityPrismCanvas');
  if (!heroHost && !prismHost) return;

  var pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener(
    'pointermove',
    function (e) {
      pointer.tx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointer.ty = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    },
    { passive: true }
  );

  function mountHeroConduit(THREE, host) {
    var w = host.clientWidth || 720;
    var h = host.clientHeight || 260;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 100);
    camera.position.set(0, 0.15, 9.2);

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    host.appendChild(renderer.domElement);

    // Studio lighting: crisp titanium rim + warm copper core glow
    scene.add(new THREE.AmbientLight(0xd8dce8, 0.45));
    var keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(3, 6, 5);
    scene.add(keyLight);

    var rimLight = new THREE.DirectionalLight(0x9fb4cc, 1.4);
    rimLight.position.set(-5, -4, -3);
    scene.add(rimLight);

    var copperGlow = new THREE.PointLight(0xd4653a, 5.5, 12, 1.6);
    copperGlow.position.set(0, 0, 1.1);
    scene.add(copperGlow);

    var rig = new THREE.Group();
    scene.add(rig);

    var titanium = new THREE.MeshStandardMaterial({
      color: 0x62646a,
      metalness: 0.92,
      roughness: 0.24,
    });
    var titaniumDark = new THREE.MeshStandardMaterial({
      color: 0x26272b,
      metalness: 0.88,
      roughness: 0.32,
    });
    var smokedGlass = new THREE.MeshStandardMaterial({
      color: 0x16181c,
      metalness: 0.12,
      roughness: 0.08,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    var copperCoreMat = new THREE.MeshBasicMaterial({
      color: 0xff9a68,
    });
    var copperHaloMat = new THREE.MeshBasicMaterial({
      color: 0xd4653a,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });

    // Main smoked-glass outer tube (horizontal)
    var outerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 6.2, 48, 1, true), smokedGlass);
    outerTube.rotation.z = Math.PI / 2;
    rig.add(outerTube);

    // Inner precision glass sleeve
    var innerSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 5.6, 36, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x2a2c32,
        metalness: 0.2,
        roughness: 0.14,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    innerSleeve.rotation.z = Math.PI / 2;
    rig.add(innerSleeve);

    // Warm copper optical core filament + soft halo
    var core = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 5.8, 24), copperCoreMat);
    core.rotation.z = Math.PI / 2;
    rig.add(core);

    var halo = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 5.7, 24), copperHaloMat);
    halo.rotation.z = Math.PI / 2;
    rig.add(halo);

    // Traveling optical pulse beads inside core
    var pulses = [];
    for (var p = 0; p < 3; p++) {
      var bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffd2b3, transparent: true, opacity: 0.9 })
      );
      bead.scale.set(2.4, 0.75, 0.75);
      bead.userData.offset = p * (5.2 / 3);
      rig.add(bead);
      pulses.push(bead);
    }

    // Precision-machined titanium end caps + ribbed collars
    [-3.35, 3.35].forEach(function (xPos) {
      var sign = xPos < 0 ? -1 : 1;
      var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.86, 48), titanium);
      cap.rotation.z = Math.PI / 2;
      cap.position.x = xPos;
      rig.add(cap);

      var bevel = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.84, 0.2, 48), titaniumDark);
      bevel.rotation.z = Math.PI / 2;
      bevel.position.x = xPos + sign * 0.52;
      rig.add(bevel);

      var innerRing = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.24, 40), titaniumDark);
      innerRing.rotation.z = Math.PI / 2;
      innerRing.position.x = xPos - sign * 0.54;
      rig.add(innerRing);

      // Machined cooling ribs on left internal coupler
      if (sign < 0) {
        for (var r = 0; r < 6; r++) {
          var rib = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.032, 12, 32), titanium);
          rib.rotation.y = Math.PI / 2;
          rib.position.x = -2.45 + r * 0.11;
          rig.add(rib);
        }
      }
    });

    var visible = true;
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    });
    io.observe(host);

    function resize() {
      var nw = host.clientWidth || 720;
      var nh = host.clientHeight || 260;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    }
    window.addEventListener('resize', resize, { passive: true });

    var clock = new THREE.Clock();
    host.classList.add('webgl-ready');

    function animate() {
      requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      var t = clock.getElapsedTime();
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      var scrollProgress = Math.min(1, window.scrollY / Math.max(window.innerHeight, 1));
      rig.rotation.y = pointer.x * 0.18 + Math.sin(t * 0.45) * 0.04;
      rig.rotation.x = pointer.y * 0.12 + scrollProgress * 0.22;
      rig.position.y = Math.sin(t * 0.7) * 0.06 - scrollProgress * 0.28;

      copperGlow.intensity = 5.0 + Math.sin(t * 2.2) * 0.8 + scrollProgress * 2.0;
      copperHaloMat.opacity = 0.24 + Math.sin(t * 2.2) * 0.06;

      pulses.forEach(function (b) {
        var pos = ((t * 1.45 + b.userData.offset) % 5.2) - 2.6;
        b.position.x = pos;
        var edgeFade = 1 - Math.pow(Math.abs(pos) / 2.7, 3);
        b.material.opacity = Math.max(0, edgeFade * 0.92);
      });

      renderer.render(scene, camera);
    }
    animate();
  }

  function mountParityPrism(THREE, host) {
    var w = host.clientWidth || 520;
    var h = host.clientHeight || 380;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
    camera.position.set(0.4, 0.35, 8.6);

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.35));
    var dir = new THREE.DirectionalLight(0xfff6ec, 1.6);
    dir.position.set(4, 6, 5);
    scene.add(dir);

    var beamLight = new THREE.PointLight(0xd4653a, 2.8, 8);
    beamLight.position.set(0.6, 0, 1.2);
    scene.add(beamLight);

    var rig = new THREE.Group();
    rig.rotation.y = -0.52;
    rig.rotation.x = 0.08;
    scene.add(rig);

    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xeae8e3,
      metalness: 0.08,
      roughness: 0.14,
      transparent: true,
      opacity: 0.46,
    });
    var edgeMat = new THREE.LineBasicMaterial({ color: 0x9c9891, transparent: true, opacity: 0.7 });

    var planes = [];
    [-1.45, 0, 1.45].forEach(function (zPos, idx) {
      var geo = new THREE.BoxGeometry(2.75, 2.95, 0.09);
      var mesh = new THREE.Mesh(geo, glassMat);
      mesh.position.set(idx * 0.05, 0, zPos);
      var edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      mesh.add(edges);
      rig.add(mesh);
      planes.push({ mesh: mesh, baseZ: zPos });
    });

    // Terracotta optical parity beam passing through all 3 planes
    var beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 5.4, 20),
      new THREE.MeshBasicMaterial({ color: 0xd4653a })
    );
    beam.rotation.x = Math.PI / 2;
    beam.position.z = -0.35;
    rig.add(beam);

    var beamGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 5.4, 20),
      new THREE.MeshBasicMaterial({ color: 0xd4653a, transparent: true, opacity: 0.2, depthWrite: false })
    );
    beamGlow.rotation.x = Math.PI / 2;
    beamGlow.position.z = -0.35;
    rig.add(beamGlow);

    // Focal contact point on front glass plane
    var focusDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffb18a })
    );
    focusDot.position.set(0.1, 0, 1.52);
    rig.add(focusDot);

    var visible = false;
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    });
    io.observe(host);

    function resize() {
      var nw = host.clientWidth || 520;
      var nh = host.clientHeight || 380;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    }
    window.addEventListener('resize', resize, { passive: true });

    var clock = new THREE.Clock();
    host.classList.add('webgl-ready');

    function animate() {
      requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      var t = clock.getElapsedTime();
      rig.rotation.y = -0.52 + pointer.x * 0.2 + Math.sin(t * 0.5) * 0.04;
      rig.rotation.x = 0.08 + pointer.y * 0.1;

      var spread = 1 + Math.sin(t * 0.8) * 0.06;
      planes.forEach(function (p) {
        p.mesh.position.z = p.baseZ * spread;
      });
      var s = 1 + Math.sin(t * 2.4) * 0.22;
      focusDot.scale.set(s, s, s);

      renderer.render(scene, camera);
    }
    animate();
  }

  function boot() {
    if (!window.THREE) return;
    try {
      if (heroHost) mountHeroConduit(window.THREE, heroHost);
      if (prismHost) mountParityPrism(window.THREE, prismHost);
    } catch (e) {}
  }

  if (window.THREE) {
    boot();
  } else {
    var sc = document.createElement('script');
    sc.src = '/assets/three.min.js';
    sc.async = true;
    sc.onload = boot;
    document.head.appendChild(sc);
  }
})();
