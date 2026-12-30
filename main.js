/**
 * Syed Ridwan Ahmed Fahim — Portfolio Core Engine
 * Architecture:
 * 1. Theme Management (Sync with localStorage & system preference)
 * 2. Sliding Capsule Navigation & Active Section Spy
 * 3. Interactive WebGL Liquid Background Engine (#bg-canvas)
 * 4. Daiki Fujita 3D Prismatic Crystal Shard with Shatter & Rebuild Engine (#crystal-canvas)
 * 5. 3D Project Rotunda (#work) — Reference Architecture & Kinematics
 * 6. Disciplines Hover & Editorial Interactions (#what-i-do)
 * 7. Interactive CLI Terminal (#terminal)
 * 8. Contact Section Interactions (#contact)
 */

(function () {
  'use strict';

  // Global reduced motion query
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Global crystal shatter trigger handle
  let globalTriggerShatter = null;

  // ==========================================================================
  // 1. THEME MANAGEMENT
  // ==========================================================================
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = document.documentElement.classList.toggle('dark');
      try {
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
      } catch (e) {}
    });
  }

  // ==========================================================================
  // 2. SLIDING CAPSULE NAVIGATION & SCROLL SPY
  // ==========================================================================
  const navCapsule = document.getElementById('navCapsule');
  const navInd = document.getElementById('navInd');
  const navLinks = navCapsule ? Array.from(navCapsule.querySelectorAll('.nav-link')) : [];
  const navToggle = document.getElementById('navToggle');
  const mobileNav = document.getElementById('mobileNav');

  function moveIndicatorTo(el) {
    if (!navInd || !el || !navCapsule) return;
    const navRect = navCapsule.getBoundingClientRect();
    const linkRect = el.getBoundingClientRect();
    const left = linkRect.left - navRect.left;
    const width = linkRect.width;
    navInd.style.transform = `translateX(${left}px)`;
    navInd.style.width = `${width}px`;
    navInd.style.opacity = '1';
  }

  function resetIndicatorToActive() {
    const active = navLinks.find(link => link.classList.contains('active')) || navLinks[0];
    if (active) moveIndicatorTo(active);
  }

  navLinks.forEach(link => {
    link.addEventListener('mouseenter', () => moveIndicatorTo(link));
    link.addEventListener('focus', () => moveIndicatorTo(link));
    link.addEventListener('click', () => {
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      moveIndicatorTo(link);
      if (globalTriggerShatter) globalTriggerShatter(1.2);
    });
  });

  if (navCapsule) {
    navCapsule.addEventListener('mouseleave', resetIndicatorToActive);
  }

  // Mobile navigation drawer toggle
  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobileNav.setAttribute('aria-hidden', open ? 'false' : 'true');
    });

    mobileNav.querySelectorAll('.m-link').forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
        if (globalTriggerShatter) globalTriggerShatter(1.2);
      });
    });
  }

  // Scroll Spy with Section Boundary Shatter Triggers
  const sections = Array.from(document.querySelectorAll('section[id]'));
  let lastActiveSectionId = '';

  function onScroll() {
    const scrollPos = window.scrollY + 200;
    let currentId = '';

    for (let i = sections.length - 1; i >= 0; i--) {
      const s = sections[i];
      if (s.offsetTop <= scrollPos) {
        currentId = s.id;
        break;
      }
    }

    if (currentId && currentId !== lastActiveSectionId) {
      lastActiveSectionId = currentId;
      navLinks.forEach(link => {
        const href = link.getAttribute('href') || '';
        const match = href === `#${currentId}`;
        link.classList.toggle('active', match);
      });
      resetIndicatorToActive();

      // Trigger crystal shatter & rebuilding on entering each new section!
      if (globalTriggerShatter) {
        globalTriggerShatter(1.0);
      }
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('load', () => {
    onScroll();
    resetIndicatorToActive();
  });

  // Global click triggers crystal shatter & rebuilding (skip interactive controls/project links)!
  window.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('a, button, input, textarea, select, label, .hall-card, .hall-title, .hall-nav')) {
      return;
    }
    if (globalTriggerShatter) {
      globalTriggerShatter(1.3);
    }
  });

  // ==========================================================================
  // 3. INTERACTIVE WEBGL LIQUID BACKGROUND (#bg-canvas)
  // ==========================================================================
  function initLiquidBg() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false }) ||
               canvas.getContext('experimental-webgl', { alpha: true, antialias: false, depth: false });
    if (!gl) return;

    const vsSource = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = (a_pos + 1.0) * 0.5;
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision mediump float;
      uniform vec2 u_res;
      uniform vec2 u_mouse;
      uniform float u_time;
      uniform float u_scroll;
      varying vec2 v_uv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i + vec2(0.0,0.0)), hash(i + vec2(1.0,0.0)), u.x),
                   mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), u.x), u.y);
      }

      float fbm(vec2 p) {
        float val = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          val += amp * noise(p);
          p *= 2.05;
          amp *= 0.5;
        }
        return val;
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_res;
        float aspect = u_res.x / u_res.y;
        vec2 aspect_uv = vec2(uv.x * aspect, uv.y);
        vec2 m = vec2(u_mouse.x * aspect, u_mouse.y);

        float t = u_time * 0.22;
        vec2 q = vec2(fbm(aspect_uv + t * 0.3), fbm(aspect_uv + vec2(1.0) - t * 0.2));

        float dist = distance(aspect_uv, m);
        float mouseWave = exp(-dist * 3.2) * sin(dist * 24.0 - u_time * 4.0);
        q += (aspect_uv - m) * mouseWave * 0.25;

        vec2 r = vec2(
          fbm(aspect_uv + 3.0 * q + vec2(1.7, 9.2) + 0.15 * t + vec2(0.0, u_scroll * 0.0003)),
          fbm(aspect_uv + 3.0 * q + vec2(8.3, 2.8) + 0.126 * t)
        );

        float f = fbm(aspect_uv + 3.5 * r);

        vec3 colA = vec3(0.024, 0.035, 0.063); // #060910
        vec3 colB = vec3(0.06, 0.14, 0.35);    // #0f2459
        vec3 colC = vec3(0.133, 0.827, 0.933); // #22d3ee
        vec3 colD = vec3(0.42, 0.28, 0.91);    // #6c48e8

        vec3 color = mix(colA, colB, clamp(f * f * 2.2, 0.0, 1.0));
        color = mix(color, colD, clamp(length(q) * 0.45, 0.0, 1.0));
        color = mix(color, colC, clamp(length(r.x) * f * 0.6, 0.0, 1.0));

        float bloom = exp(-dist * 5.0) * 0.22;
        color += colC * bloom;

        gl_FragColor = vec4(color, 0.38);
      }
    `;

    function createShader(type, src) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vs = createShader(gl.VERTEX_SHADER, vsSource);
    const fs = createShader(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const quad = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_res');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uScroll = gl.getUniformLocation(program, 'u_scroll');

    let mouseX = 0.5, mouseY = 0.5;
    let targetMouseX = 0.5, targetMouseY = 0.5;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();

    window.addEventListener('pointermove', (e) => {
      targetMouseX = e.clientX / window.innerWidth;
      targetMouseY = 1.0 - (e.clientY / window.innerHeight);
    }, { passive: true });

    let startTime = performance.now();
    function render() {
      mouseX += (targetMouseX - mouseX) * 0.08;
      mouseY += (targetMouseY - mouseY) * 0.08;

      const elapsed = (performance.now() - startTime) * 0.001;
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, mouseX, mouseY);
      gl.uniform1f(uScroll, window.scrollY || 0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
  }
  try {
    initLiquidBg();
  } catch (err) {
    console.error('Liquid bg error:', err);
  }

  // ==========================================================================
  // 4. DAIKI FUJITA 3D PRISMATIC CRYSTAL SHARD & SHATTER/HEAL ENGINE (#crystal-canvas)
  // ==========================================================================
  function initDaikiCrystal() {
    const canvas = document.getElementById('crystal-canvas');
    if (!canvas) return;

    const THREE = window.THREE;
    if (!THREE) {
      console.warn('[WebGL] Three.js not found, skipping 3D crystal.');
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      console.warn('[WebGL] Failed to initialize WebGLRenderer:', e);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const cameraDist = 1600;
    const camera = new THREE.PerspectiveCamera(30, window.innerWidth / window.innerHeight, 10, 6000);
    camera.position.set(0, 0, cameraDist);

    function updateCamera() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = (2 * Math.atan(h / 2 / cameraDist) * 180) / Math.PI;
      camera.updateProjectionMatrix();
    }
    updateCamera();
    window.addEventListener('resize', updateCamera, { passive: true });

    // 1. Shaders with Daiki Fujita exact formulas
    const uniforms = {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uCrackGlow: { value: 0 },
      uView: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
    };

    const vertexShader = `
      varying vec3 vN;
      varying vec3 vVP;
      varying vec3 vObj;
      varying vec3 vWorldPos;

      void main() {
        vObj = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vVP = mv.xyz;
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `;

    const fragmentShader = `
      precision highp float;

      uniform vec2 uView;
      uniform float uTime;
      uniform float uHover;
      uniform float uCrackGlow;

      varying vec3 vN;
      varying vec3 vVP;
      varying vec3 vObj;
      varying vec3 vWorldPos;

      vec3 rainbow(float t) {
        return 0.5 + 0.5 * cos(6.2831853 * (t + vec3(0.0, 0.33, 0.67)));
      }

      float box(vec3 R, vec3 c, vec2 s, float soft) {
        c = normalize(c);
        float d = dot(R, c);
        if (d <= 0.0) return 0.0;
        vec3 u = normalize(cross(c, vec3(0.0, 1.0, 0.001)));
        vec3 v = cross(u, c);
        vec2 p = vec2(dot(R, u), dot(R, v)) / d;
        vec2 q = abs(p) - s;
        return smoothstep(soft, 0.0, max(q.x, q.y)) * (1.0 - 0.55 * smoothstep(0.0, 1.0, length(p / s)));
      }

      vec3 envLight(vec3 R, float t) {
        vec3 dayC = mix(vec3(0.03, 0.05, 0.1), vec3(0.15, 0.25, 0.4), smoothstep(-0.5, 0.4, R.y));
        dayC = mix(dayC, vec3(0.9, 0.95, 1.0), smoothstep(0.2, 0.85, R.y));

        float e = 0.0;
        e += 4.5 * box(R, vec3(-0.45 + 0.22 * sin(t * 0.21), 0.62 + 0.08 * cos(t * 0.17), 0.65), vec2(0.26, 0.09), 0.05);
        e += 6.5 * box(R, vec3(0.7 + 0.12 * sin(t * 0.13 + 1.0), 0.15, 0.7), vec2(0.02, 0.85), 0.015);
        e += 4.0 * box(R, vec3(-0.75, -0.2, 0.62), vec2(0.015, 0.6), 0.01);

        return dayC * 0.35 + vec3(e) * 0.55;
      }

      void main() {
        vec3 V = normalize(vVP);
        vec3 N = normalize(vN);
        float ndv = clamp(dot(N, -V), 0.0, 1.0);

        float F = pow(1.0 - ndv, 3.0);

        float etaR = 1.0 / 1.48;
        float etaG = 1.0 / 1.52;
        float etaB = 1.0 / 1.56;

        vec3 refrR = refract(V, N, etaR);
        vec3 refrG = refract(V, N, etaG);
        vec3 refrB = refract(V, N, etaB);

        float t = uTime;
        vec3 envR = envLight(refrR, t);
        vec3 envG = envLight(refrG, t);
        vec3 envB = envLight(refrB, t);
        vec3 interiorCol = vec3(envR.r, envG.g, envB.b);

        vec3 crystalCore = mix(vec3(0.02, 0.05, 0.09), vec3(0.133, 0.827, 0.933), 0.18);
        vec3 col = mix(crystalCore, interiorCol, 0.68);

        vec3 refl = reflect(V, N);
        vec3 specEnv = envLight(refl, t);
        col += specEnv * (0.35 + F * 0.75);

        vec3 rimRainbow = rainbow(dot(vObj, vec3(1.7, 1.1, 0.9)) + ndv * 2.8 + t * 0.15);
        col += (mix(rimRainbow, vec3(0.8, 0.9, 1.0), 0.35) * 0.65 + vec3(0.66, 0.56, 1.0) * 0.35) * F * (0.85 + uHover * 0.5);

        // Flash along seam cracks upon healing
        col += vec3(0.8, 0.95, 1.0) * uCrackGlow * 1.5;

        vec3 L1 = normalize(vec3(-0.45, 0.65, 0.7));
        vec3 L2 = normalize(vec3(0.6, 0.3, 0.8));
        float sp1 = pow(max(dot(refl, L1), 0.0), 110.0);
        float sp2 = pow(max(dot(refl, L2), 0.0), 160.0);
        col += vec3(1.0) * (sp1 * 0.85 + sp2 * 1.3);

        float facetAngle = sin(dot(vObj, vec3(4.2, 5.1, 3.8)) + t * 0.5);
        col += rainbow(facetAngle * 0.5 + t * 0.05) * 0.08 * (1.0 - ndv);

        float alpha = clamp(0.75 + F * 0.25, 0.0, 0.98);
        gl_FragColor = vec4(col, alpha);
      }
    `;

    const crystalMaterial = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      side: THREE.DoubleSide
    });

    // 2. Sculpt Solid Unified Crystal
    const baseGeo = new THREE.IcosahedronGeometry(95, 0);
    const pos = baseGeo.attributes.position;
    const p = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i);
      p.y *= 1.35;
      p.x *= 0.88 - Math.abs(p.y) * 0.0015;
      p.z *= 0.76 + p.x * 0.001;

      if (p.x > 20 && p.y > 10) { p.x *= 1.1; p.z *= 0.85; }
      if (p.x < -15 && p.y < -10) { p.x *= 1.05; p.y *= 1.12; }
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    baseGeo.computeVertexNormals();

    const solidCrystal = new THREE.Mesh(baseGeo, crystalMaterial);
    scene.add(solidCrystal);

    // 3. Build Shatter Shard Polyhedrons (16 geometric pieces)
    const shardGroup = new THREE.Group();
    scene.add(shardGroup);
    shardGroup.visible = false;

    const numShards = 16;
    const shards = [];

    for (let i = 0; i < numShards; i++) {
      const shardGeo = new THREE.TetrahedronGeometry(22 + (i % 4) * 6, 0);
      const sPos = shardGeo.attributes.position;
      const sp = new THREE.Vector3();
      for (let j = 0; j < sPos.count; j++) {
        sp.fromBufferAttribute(sPos, j);
        sp.x *= 0.9 + (i % 3) * 0.2;
        sp.y *= 1.2 + (i % 2) * 0.3;
        sp.z *= 0.8;
        sPos.setXYZ(j, sp.x, sp.y, sp.z);
      }
      shardGeo.computeVertexNormals();

      const phi = Math.acos(-1 + (2 * i) / numShards);
      const theta = Math.sqrt(numShards * Math.PI) * phi;
      const r = 45 + (i % 3) * 15;

      const homePos = new THREE.Vector3(
        r * Math.cos(theta) * Math.sin(phi) * 0.8,
        r * Math.cos(phi) * 1.3,
        r * Math.sin(theta) * Math.sin(phi) * 0.7
      );

      const homeQuat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler((i * 0.7) % Math.PI, (i * 1.1) % Math.PI, (i * 0.5) % Math.PI)
      );

      const shardMesh = new THREE.Mesh(shardGeo, crystalMaterial);
      shardMesh.position.copy(homePos);
      shardMesh.quaternion.copy(homeQuat);
      shardGroup.add(shardMesh);

      shards.push({
        mesh: shardMesh,
        homePos,
        homeQuat,
        currentPos: new THREE.Vector3().copy(homePos),
        currentQuat: new THREE.Quaternion().copy(homeQuat),
        vel: new THREE.Vector3(),
        angVel: new THREE.Vector3()
      });
    }

    // 4. Spark Glint Particle System (Caustic flecks on shatter)
    const sparkCount = 48;
    const sparkGeo = new THREE.BufferGeometry();
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkVel = [];
    for (let i = 0; i < sparkCount; i++) {
      sparkPos[i * 3] = 0;
      sparkPos[i * 3 + 1] = 0;
      sparkPos[i * 3 + 2] = 0;
      sparkVel.push(new THREE.Vector3());
    }
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));

    const sparkMat = new THREE.PointsMaterial({
      color: 0x67e8f9,
      size: 4,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending
    });
    const sparks = new THREE.Points(sparkGeo, sparkMat);
    scene.add(sparks);

    // 5. Shatter & Heal State Machine
    let shatterState = 'SOLID'; // 'SOLID', 'EXPLODING', 'GATHERING'
    let shatterTimer = 0;
    let crackGlow = 0;

    function triggerShatter(forceMultiplier = 1.0) {
      if (prefersReducedMotion) return;
      shatterState = 'EXPLODING';
      shatterTimer = 0;
      crackGlow = 1.0;

      solidCrystal.visible = false;
      shardGroup.visible = true;
      shardGroup.position.copy(solidCrystal.position);
      shardGroup.rotation.copy(solidCrystal.rotation);

      // Give explosive 3D velocity to shards
      shards.forEach((s) => {
        s.currentPos.copy(s.homePos);
        const dir = new THREE.Vector3().copy(s.homePos).normalize();
        dir.x += (Math.random() - 0.5) * 0.7;
        dir.y += (Math.random() - 0.5) * 0.7;
        dir.z += (Math.random() - 0.5) * 0.9;
        dir.normalize();

        const speed = (280 + Math.random() * 380) * forceMultiplier;
        s.vel.copy(dir).multiplyScalar(speed);
        s.angVel.set(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14
        );
      });

      // Launch spark particle burst
      sparkMat.opacity = 0.9;
      const posAttr = sparkGeo.attributes.position;
      for (let i = 0; i < sparkCount; i++) {
        posAttr.setXYZ(i, solidCrystal.position.x, solidCrystal.position.y, solidCrystal.position.z);
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const spd = (120 + Math.random() * 260) * forceMultiplier;
        sparkVel[i].set(
          Math.sin(phi) * Math.cos(theta) * spd,
          Math.sin(phi) * Math.sin(theta) * spd,
          Math.cos(phi) * spd
        );
      }
      posAttr.needsUpdate = true;
    }

    // Expose globally so navigation & rotunda can trigger it
    globalTriggerShatter = triggerShatter;

    // 6. Physics & Dynamic Motion:
    //    - Follows cursor at original speed while preserving momentum/direction (magnetic pull)
    //    - When cursor stops moving, keeps the same speed until the first wall bounce
    //    - On first wall bounce while idle, reduces speed by 3x and glides/bounces like a DVD logo
    let posX = 0, posY = 0;
    let velX = 145, velY = 108;
    let cursorX = 0, cursorY = 0;
    let lastCursorMoveMs = -Infinity;
    let wasCursorMoving = false;
    let hasBouncedAfterStop = false;
    let rotX = 0, rotY = 0, rotZ = 0;
    let hoverState = 0;
    let targetHover = 0;
    let isCrystalLocked = false;

    const crystalLockBtn = document.getElementById('crystalLockBtn');
    function updateCrystalLockUI() {
      if (!crystalLockBtn) return;
      crystalLockBtn.classList.toggle('is-locked', isCrystalLocked);
      crystalLockBtn.setAttribute('aria-pressed', isCrystalLocked ? 'true' : 'false');
      crystalLockBtn.setAttribute('title', isCrystalLocked ? 'Unlock crystal' : 'Lock crystal to bottom-left');
      crystalLockBtn.setAttribute('aria-label', isCrystalLocked ? 'Unlock crystal' : 'Lock crystal to bottom-left');
      const lbl = crystalLockBtn.querySelector('.lock-label');
      if (lbl) lbl.textContent = isCrystalLocked ? 'Locked' : 'Lock Crystal';
    }

    if (crystalLockBtn) {
      let lastLockToggleMs = 0;
      const toggleCrystalLock = (e) => {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        const now = performance.now();
        if (now - lastLockToggleMs < 250) return;
        lastLockToggleMs = now;

        isCrystalLocked = !isCrystalLocked;
        updateCrystalLockUI();

        if (!isCrystalLocked) {
          hasBouncedAfterStop = false;
          lastCursorMoveMs = -Infinity;
        }
      };

      crystalLockBtn.addEventListener('click', toggleCrystalLock);
      crystalLockBtn.addEventListener('touchend', toggleCrystalLock, { passive: false });
    }

    const CURSOR_MOVING_WINDOW_MS = 140; // Considered actively moving for 140ms after pointermove
    const MIN_PREBOUNCE_SPEED = 145;     // Minimum coast speed before hitting the first wall
    const MAX_COAST_SPEED = 390;         // Keeps post-bounce speed (speed / 3) smooth & calm
    const MAX_FOLLOW_SPEED = 780;        // Brisk responsiveness while cursor moves (just like before)

    window.addEventListener('pointermove', (e) => {
      cursorX = e.clientX - window.innerWidth / 2;
      cursorY = -(e.clientY - window.innerHeight / 2);
      lastCursorMoveMs = performance.now();
      hasBouncedAfterStop = false;
    }, { passive: true });

    document.addEventListener('mouseover', (e) => {
      const isInteract = e.target.closest('a, button, [role="button"], .hall-card, .term-chip, [data-discrow]');
      targetHover = isInteract ? 1.0 : 0.0;
    });

    // 7. Animation Loop
    let clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const nowMs = performance.now();

      if (isCrystalLocked) {
        const isSmallViewport = window.innerWidth <= 640;
        const marginX = isSmallViewport ? Math.min(72, window.innerWidth * 0.2) : Math.min(115, window.innerWidth * 0.22);
        const marginY = isSmallViewport ? Math.min(92, window.innerHeight * 0.18) : Math.min(130, window.innerHeight * 0.22);
        const lockX = -window.innerWidth / 2 + marginX;
        const lockY = -window.innerHeight / 2 + marginY;
        const lockEase = prefersReducedMotion ? 1 : Math.min(1, delta * 7.5);
        posX += (lockX - posX) * lockEase;
        posY += (lockY - posY) * lockEase;
        velX *= 0.85;
        velY *= 0.85;
      } else if (!prefersReducedMotion) {
        const isCursorMoving = (nowMs - lastCursorMoveMs) < CURSOR_MOVING_WINDOW_MS;

        if (isCursorMoving) {
          // Brisk cursor-following speed (like 0.075/frame @ 60fps => ~4.5/s), blended with existing velocity so it keeps curving smoothly along its motion direction
          const dx = cursorX - posX;
          const dy = cursorY - posY;
          let desiredVx = dx * 4.5;
          let desiredVy = dy * 4.5;
          const desiredSpd = Math.hypot(desiredVx, desiredVy);
          if (desiredSpd > MAX_FOLLOW_SPEED) {
            const k = MAX_FOLLOW_SPEED / desiredSpd;
            desiredVx *= k;
            desiredVy *= k;
          }

          // Preserve momentum direction while magnetically pulling toward cursor
          const magnetBlend = Math.min(1, delta * 7.0);
          velX += (desiredVx - velX) * magnetBlend;
          velY += (desiredVy - velY) * magnetBlend;
          wasCursorMoving = true;
        } else {
          // Cursor just stopped moving: lock in current direction & speed until the first wall hit
          if (wasCursorMoving) {
            wasCursorMoving = false;
            const curSpd = Math.hypot(velX, velY);
            if (curSpd < MIN_PREBOUNCE_SPEED) {
              // Preserve direction toward cursor (or current heading) at a clean cruise speed
              const dirX = curSpd > 1 ? velX / curSpd : (Math.abs(cursorX - posX) > 2 ? Math.sign(cursorX - posX) : 0.8);
              const dirY = curSpd > 1 ? velY / curSpd : (Math.abs(cursorY - posY) > 2 ? Math.sign(cursorY - posY) : 0.6);
              const norm = Math.hypot(dirX, dirY) || 1;
              velX = (dirX / norm) * MIN_PREBOUNCE_SPEED;
              velY = (dirY / norm) * MIN_PREBOUNCE_SPEED;
            } else if (curSpd > MAX_COAST_SPEED) {
              const k = MAX_COAST_SPEED / curSpd;
              velX *= k;
              velY *= k;
            }
          }
          // Otherwise keep exact same velX, velY until hitting the wall (or after first bounce, stay at the 3x slowed speed!)
        }

        // Advance position
        posX += velX * delta;
        posY += velY * delta;

        // Classic DVD-style screen edge bounce inside viewport bounds
        const padX = Math.min(95, window.innerWidth * 0.22);
        const padY = Math.min(115, window.innerHeight * 0.22);
        const boundX = Math.max(40, window.innerWidth / 2 - padX);
        const boundY = Math.max(40, window.innerHeight / 2 - padY);

        let bouncedThisFrame = false;
        if (posX >= boundX) {
          posX = boundX;
          velX = -Math.abs(velX);
          bouncedThisFrame = true;
        } else if (posX <= -boundX) {
          posX = -boundX;
          velX = Math.abs(velX);
          bouncedThisFrame = true;
        }

        if (posY >= boundY) {
          posY = boundY;
          velY = -Math.abs(velY);
          bouncedThisFrame = true;
        } else if (posY <= -boundY) {
          posY = -boundY;
          velY = Math.abs(velY);
          bouncedThisFrame = true;
        }

        // On first wall bounce while idle, slow speed down by 3x and keep moving smoothly at that slowed speed
        if (bouncedThisFrame && !isCursorMoving && !hasBouncedAfterStop) {
          hasBouncedAfterStop = true;
          velX /= 3;
          velY /= 3;

          // Prevent dead-straight single-axis bounce while preserving exact (speed / 3) magnitude
          const spd = Math.hypot(velX, velY);
          if (spd > 0.5) {
            const minAxis = spd * 0.25;
            if (Math.abs(velX) < minAxis || Math.abs(velY) < minAxis) {
              const sx = velX >= 0 ? 1 : -1;
              const sy = velY >= 0 ? 1 : -1;
              const ax = Math.max(Math.abs(velX), minAxis);
              const ay = Math.max(Math.abs(velY), minAxis);
              const norm = Math.hypot(ax, ay);
              velX = (sx * ax / norm) * spd;
              velY = (sy * ay / norm) * spd;
            }
          }
        }
      }

      // Floating organic breathing motion
      const floatY = Math.sin(elapsed * 1.5) * 6.0;
      solidCrystal.position.set(posX, posY + floatY, 0);

      // Dynamic tilt based on momentum and continuous ethereal spin
      const targetRotX = -velY * 0.0012 + Math.sin(elapsed * 0.8) * 0.15;
      const targetRotY = velX * 0.0012 + elapsed * 0.35;
      const targetRotZ = -velX * 0.0007;

      rotX += (targetRotX - rotX) * 0.08;
      rotY += (targetRotY - rotY) * 0.08;
      rotZ += (targetRotZ - rotZ) * 0.08;
      solidCrystal.rotation.set(rotX, rotY, rotZ);

      // Smooth hover scale & glint pulse
      hoverState += (targetHover - hoverState) * 0.1;
      const baseScale = 1.0 + hoverState * 0.16;
      solidCrystal.scale.set(baseScale, baseScale, baseScale);

      // Shard & Shatter Kinematics Loop
      if (shatterState !== 'SOLID') {
        shatterTimer += delta;
        shardGroup.position.set(posX, posY + floatY, 0);

        if (shatterTimer > 0.45) {
          shatterState = 'GATHERING';
        }

        shards.forEach((s) => {
          if (shatterState === 'EXPLODING') {
            s.currentPos.addScaledVector(s.vel, delta);
            s.vel.multiplyScalar(0.92);
            s.mesh.position.copy(s.currentPos);
            s.mesh.rotation.x += s.angVel.x * delta;
            s.mesh.rotation.y += s.angVel.y * delta;
            s.mesh.rotation.z += s.angVel.z * delta;
          } else if (shatterState === 'GATHERING') {
            // Magnetic pull back toward home slot
            s.currentPos.lerp(s.homePos, 0.14);
            s.mesh.position.copy(s.currentPos);
            s.mesh.quaternion.slerp(s.homeQuat, 0.14);
          }
        });

        // Update spark particles
        if (sparkMat.opacity > 0.02) {
          sparkMat.opacity *= 0.94;
          const posAttr = sparkGeo.attributes.position;
          for (let i = 0; i < sparkCount; i++) {
            const px = posAttr.getX(i) + sparkVel[i].x * delta;
            const py = posAttr.getY(i) + sparkVel[i].y * delta;
            const pz = posAttr.getZ(i) + sparkVel[i].z * delta;
            sparkVel[i].multiplyScalar(0.95);
            posAttr.setXYZ(i, px, py, pz);
          }
          posAttr.needsUpdate = true;
        }

        // Rebuild / Heal complete
        if (shatterTimer > 1.15) {
          shatterState = 'SOLID';
          solidCrystal.visible = true;
          shardGroup.visible = false;
          crackGlow = 1.5; // Caustic heal flash!
        }
      }

      // Fade crack glow
      crackGlow = Math.max(0, crackGlow - delta * 2.5);
      uniforms.uCrackGlow.value = crackGlow;
      uniforms.uTime.value = elapsed;
      uniforms.uHover.value = hoverState;
      uniforms.uView.value.set(window.innerWidth, window.innerHeight);

      renderer.render(scene, camera);
    }
    animate();
  }

  function safeInitDaikiCrystal() {
    try {
      initDaikiCrystal();
    } catch (err) {
      console.error('Daiki crystal error:', err);
    }
    try {
      initCrystalIntro();
    } catch (err) {
      console.error('Crystal intro error:', err);
    }
  }

  // ==========================================================================
  // 4.5 DAIKI FUJITA FULLSCREEN CRYSTAL INTRO (#crystal-intro)
  // ==========================================================================
  function initCrystalIntro() {
    const introEl = document.getElementById('crystal-intro');
    const introCanvas = document.getElementById('crystal-intro-canvas');
    const smokeCanvas = document.getElementById('crystal-smoke-canvas');
    const scrollHint = document.getElementById('crystalScrollHint');
    if (!introEl || !introCanvas) return;

    // --- 1. SCROLL & TRANSITION HANDLER ---
    let isExited = false;
    function updateScrollState() {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const threshold = window.innerHeight * 0.85;
      const progress = Math.min(scrollY / threshold, 1);

      introEl.style.opacity = String(Math.max(0, 1 - progress));
      if (progress >= 0.96) {
        if (!isExited) {
          isExited = true;
          introEl.classList.add('exited');
        }
      } else {
        if (isExited) {
          isExited = false;
          introEl.classList.remove('exited');
        }
      }
    }

    window.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();

    if (scrollHint) {
      scrollHint.addEventListener('click', () => {
        window.scrollTo({
          top: window.innerHeight,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      });
    }

    // --- 2. PURPLE SMOKE CURSOR TRAIL (2D CANVAS) ---
    let smokeCtx = null;
    let smokeParticles = [];
    if (smokeCanvas) {
      smokeCtx = smokeCanvas.getContext('2d');
      const resizeSmoke = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        smokeCanvas.width = window.innerWidth * dpr;
        smokeCanvas.height = window.innerHeight * dpr;
        if (smokeCtx) smokeCtx.scale(dpr, dpr);
      };
      resizeSmoke();
      window.addEventListener('resize', resizeSmoke, { passive: true });

      window.addEventListener('mousemove', (e) => {
        if (isExited) return;
        const count = 3;
        for (let i = 0; i < count; i++) {
          smokeParticles.push({
            x: e.clientX + (Math.random() - 0.5) * 14,
            y: e.clientY + (Math.random() - 0.5) * 14,
            vx: (Math.random() - 0.5) * 1.8,
            vy: (Math.random() - 0.5) * 1.8 - 0.45,
            radius: 20 + Math.random() * 28,
            life: 0,
            maxLife: 42 + Math.random() * 26,
            hue: 265 + Math.random() * 45 // 265 to 310 (purple to magenta)
          });
        }
        if (smokeParticles.length > 80) {
          smokeParticles.splice(0, smokeParticles.length - 80);
        }
      }, { passive: true });
    }

    function renderSmoke() {
      if (!smokeCtx || isExited) return;
      smokeCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      smokeCtx.globalCompositeOperation = 'screen';

      for (let i = smokeParticles.length - 1; i >= 0; i--) {
        const p = smokeParticles[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.radius += 0.5;

        const progress = p.life / p.maxLife;
        if (progress >= 1) {
          smokeParticles.splice(i, 1);
          continue;
        }

        const alpha = Math.sin(progress * Math.PI) * 0.45;
        const grad = smokeCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        grad.addColorStop(0, `hsla(${p.hue}, 92%, 70%, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.45, `hsla(${p.hue + 15}, 85%, 52%, ${(alpha * 0.5).toFixed(3)})`);
        grad.addColorStop(1, `hsla(${p.hue}, 80%, 35%, 0)`);

        smokeCtx.fillStyle = grad;
        smokeCtx.beginPath();
        smokeCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        smokeCtx.fill();
      }
    }

    // --- 3. THREE.JS 3D BISMUTH CRYSTAL & SHATTER/REJOIN ENGINE ---
    const THREE = window.THREE;
    if (!THREE) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: introCanvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      console.warn('[Intro WebGL] Failed WebGLRenderer:', e);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, window.innerWidth / window.innerHeight, 10, 5000);
    camera.position.set(0, 0, 1050);

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize, { passive: true });

    // Bismuth & Prismatic Shader
    const introUniforms = {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uCrackGlow: { value: 0 }
    };

    const introVert = `
      varying vec3 vN;
      varying vec3 vVP;
      varying vec3 vObj;
      varying vec3 vWorld;
      void main() {
        vObj = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vVP = mv.xyz;
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `;

    const introFrag = `
      precision highp float;
      uniform float uTime;
      uniform float uHover;
      uniform float uCrackGlow;
      varying vec3 vN;
      varying vec3 vVP;
      varying vec3 vObj;
      varying vec3 vWorld;

      vec3 rainbow(float t) {
        return 0.5 + 0.5 * cos(6.2831853 * (t + vec3(0.0, 0.33, 0.67)));
      }

      void main() {
        vec3 V = normalize(vVP);
        vec3 N = normalize(vN);
        float ndv = clamp(dot(N, -V), 0.0, 1.0);
        float F = pow(1.0 - ndv, 3.2);

        // Bismuth terraced iridescent thin-film banding
        float bands = sin(dot(vWorld, vec3(0.04, 0.07, 0.03)) * 4.2 + uTime * 0.35);
        vec3 iridRainbow = rainbow(bands * 1.5 + dot(vObj, vec3(0.012, 0.015, 0.01)) + uTime * 0.08);

        // Metallic silver core
        vec3 baseSilver = mix(vec3(0.72, 0.74, 0.8), vec3(0.96, 0.98, 1.0), F);
        vec3 col = mix(baseSilver, iridRainbow * 1.45, F * 0.72);

        // Multiple studio specular panels
        vec3 refl = reflect(V, N);
        vec3 L1 = normalize(vec3(-0.55, 0.7, 0.75));
        vec3 L2 = normalize(vec3(0.65, 0.25, 0.8));
        vec3 L3 = normalize(vec3(0.0, -0.8, 0.6));
        float sp1 = pow(max(dot(refl, L1), 0.0), 90.0);
        float sp2 = pow(max(dot(refl, L2), 0.0), 140.0);
        float sp3 = pow(max(dot(refl, L3), 0.0), 60.0);
        col += vec3(1.0) * (sp1 * 0.85 + sp2 * 1.2 + sp3 * 0.4);

        // Violet ambient backlight
        col += vec3(0.65, 0.4, 0.95) * (0.2 + uHover * 0.4) * (1.0 - ndv);

        // Crack healing glow
        col += vec3(0.7, 0.9, 1.0) * uCrackGlow * 2.0;

        gl_FragColor = vec4(col, 0.92);
      }
    `;

    const bismuthMaterial = new THREE.ShaderMaterial({
      uniforms: introUniforms,
      vertexShader: introVert,
      fragmentShader: introFrag,
      transparent: true,
      side: THREE.DoubleSide
    });

    // Unified Solid Crystal (Faceted Bismuth Hopper Geometry)
    const baseGeo = new THREE.IcosahedronGeometry(165, 1);
    const pos = baseGeo.attributes.position;
    const p = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i);
      // Terraced stepped sculpture
      p.y *= 1.3;
      p.x *= 0.92 - Math.abs(p.y) * 0.0012;
      p.z *= 0.84 + p.x * 0.0008;
      if (p.x > 30 && p.y > 20) { p.x *= 1.15; p.z *= 0.88; }
      if (p.x < -20 && p.y < -20) { p.x *= 1.08; p.z *= 1.14; }
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    baseGeo.computeVertexNormals();

    const solidCrystal = new THREE.Mesh(baseGeo, bismuthMaterial);
    scene.add(solidCrystal);

    // 24 Geometric Shards for Shatter / Rebuild
    const shardGroup = new THREE.Group();
    scene.add(shardGroup);
    shardGroup.visible = false;

    const numShards = 24;
    const shards = [];
    for (let i = 0; i < numShards; i++) {
      const sGeo = new THREE.TetrahedronGeometry(30 + (i % 5) * 8, 0);
      const sPos = sGeo.attributes.position;
      const sp = new THREE.Vector3();
      for (let j = 0; j < sPos.count; j++) {
        sp.fromBufferAttribute(sPos, j);
        sp.x *= 0.9 + (i % 3) * 0.2;
        sp.y *= 1.25 + (i % 2) * 0.25;
        sPos.setXYZ(j, sp.x, sp.y, sp.z);
      }
      sGeo.computeVertexNormals();

      const phi = Math.acos(-1 + (2 * i) / numShards);
      const theta = Math.sqrt(numShards * Math.PI) * phi;
      const r = 85 + (i % 4) * 25;

      const homePos = new THREE.Vector3(
        r * Math.cos(theta) * Math.sin(phi) * 0.85,
        r * Math.cos(phi) * 1.28,
        r * Math.sin(theta) * Math.sin(phi) * 0.8
      );

      const shardMesh = new THREE.Mesh(sGeo, bismuthMaterial);
      shardMesh.position.copy(homePos);
      shardGroup.add(shardMesh);

      const burstDir = homePos.clone().normalize().add(
        new THREE.Vector3((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5)
      ).normalize();

      shards.push({
        mesh: shardMesh,
        homePos: homePos.clone(),
        homeRot: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0),
        burstDir: burstDir,
        speed: 1.4 + Math.random() * 1.8,
        rotSpeed: new THREE.Vector3((Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.1)
      });
    }

    // Shatter State Machine
    let crystalState = 'SOLID'; // 'SOLID', 'EXPLODING', 'GATHERING'
    let stateTime = 0;
    const EXPLODE_DURATION = 1.35;
    const GATHER_DURATION = 1.05;

    function triggerIntroShatter() {
      if (crystalState === 'EXPLODING') return;
      crystalState = 'EXPLODING';
      stateTime = 0;
      solidCrystal.visible = false;
      shardGroup.visible = true;
      shardGroup.position.copy(solidCrystal.position);
      shardGroup.rotation.copy(solidCrystal.rotation);

      shards.forEach(s => {
        s.mesh.position.copy(s.homePos);
      });
    }

    // Raycast interaction — shatter when cursor passes through crystal
    const raycaster = new THREE.Raycaster();
    const mouseNorm = new THREE.Vector2(-999, -999);
    window.addEventListener('mousemove', (e) => {
      if (isExited) return;
      mouseNorm.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseNorm.y = -(e.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouseNorm, camera);
      const hits = raycaster.intersectObject(solidCrystal);
      if (hits.length > 0) {
        introUniforms.uHover.value = 1.0;
        if (crystalState === 'SOLID') {
          triggerIntroShatter();
        }
      } else {
        introUniforms.uHover.value = Math.max(0, introUniforms.uHover.value - 0.05);
      }
    }, { passive: true });

    // Also trigger shatter on click
    window.addEventListener('click', (e) => {
      if (!isExited && crystalState === 'SOLID') {
        triggerIntroShatter();
      }
    });

    // Animation Loop
    let clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (isExited) return;

      const delta = clock.getDelta();
      const time = clock.getElapsedTime();
      introUniforms.uTime.value = time;

      // Render smoke overlay
      renderSmoke();

      // Crystal floating bob & rotation
      if (crystalState === 'SOLID') {
        solidCrystal.rotation.y += 0.005;
        solidCrystal.rotation.x += 0.0018;
        solidCrystal.position.y = Math.sin(time * 1.3) * 14;
      } else if (crystalState === 'EXPLODING') {
        stateTime += delta;
        const progress = Math.min(stateTime / EXPLODE_DURATION, 1.0);
        const ease = 1 - Math.pow(1 - progress, 3);

        shardGroup.rotation.y += 0.003;
        shardGroup.position.y = Math.sin(time * 1.3) * 14;

        shards.forEach(s => {
          const dist = s.speed * ease * 180;
          s.mesh.position.copy(s.homePos).addScaledVector(s.burstDir, dist);
          s.mesh.rotation.x += s.rotSpeed.x;
          s.mesh.rotation.y += s.rotSpeed.y;
          s.mesh.rotation.z += s.rotSpeed.z;
        });

        if (stateTime >= EXPLODE_DURATION) {
          crystalState = 'GATHERING';
          stateTime = 0;
        }
      } else if (crystalState === 'GATHERING') {
        stateTime += delta;
        const progress = Math.min(stateTime / GATHER_DURATION, 1.0);

        shardGroup.rotation.y += 0.004;
        shardGroup.position.y = Math.sin(time * 1.3) * 14;

        shards.forEach(s => {
          s.mesh.position.lerp(s.homePos, 0.12);
        });

        // Flash healing crack seam as it nears finish
        if (progress > 0.65) {
          introUniforms.uCrackGlow.value = (1 - (progress - 0.65) / 0.35) * 1.4;
        }

        if (stateTime >= GATHER_DURATION) {
          crystalState = 'SOLID';
          solidCrystal.visible = true;
          shardGroup.visible = false;
          solidCrystal.position.copy(shardGroup.position);
          solidCrystal.rotation.copy(shardGroup.rotation);
          introUniforms.uCrackGlow.value = 0;
        }
      }

      renderer.render(scene, camera);
    }

    animate();
  }


  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', safeInitDaikiCrystal);
  } else {
    safeInitDaikiCrystal();
  }

  // ==========================================================================
  // 5. 3D PROJECT CAROUSEL (#work) — FLAT ARC DESIGN MATCHING REFERENCE
  // ==========================================================================
  function initRotunda() {
    const hall      = document.getElementById('projectHall');
    const track     = document.getElementById('hallTrack');
    const prevBtn   = document.getElementById('hallPrev');
    const nextBtn   = document.getElementById('hallNext');
    const titleEl   = document.getElementById('hallTitle');
    const countEl   = document.getElementById('hallCount');
    const primaryBtn = document.getElementById('hallPrimaryBtn');
    const dotsWrap  = document.getElementById('hallDots');

    if (!hall || !track) return;

    const cards = Array.from(track.querySelectorAll('.hall-card'));
    const dots  = dotsWrap ? Array.from(dotsWrap.querySelectorAll('button')) : [];
    const s = cards.length;
    if (!s) return;

    const projectData = [
      { title: 'Nexus Gear',       url: 'https://nexus-gear.onrender.com' },
      { title: 'Brick Smasher 67', url: 'https://brick67.vercel.app' },
      { title: 'Retro Racing',     url: 'https://retro-racing-game.vercel.app' },
      { title: 'Chat-EXE',         url: 'https://chat-exe.onrender.com' },
      { title: 'Neon Snake',       url: 'https://neon-snake-swart-beta.vercel.app' },
      { title: 'UNO Online',       url: 'https://uno-six-iota.vercel.app' },
      { title: 'DeskBuddy',        url: 'Projects/DeskBuddy.html' },
      { title: 'Lunaria',          url: 'Projects/lunaria-showcase.html' },
      { title: 'Gear Club',        url: 'Projects/Gear%20club.html' },
      { title: 'Wireless Monitor', url: 'Projects/Wireless.html' }
    ];

    // Keep card href attributes synchronized with projectData
    cards.forEach((card, i) => {
      if (projectData[i] && projectData[i].url) {
        card.setAttribute('href', projectData[i].url);
      }
    });

    // --- State ---
    let current  = 0;   // target index (integer)
    let pos      = 0;   // smoothly interpolated float position
    let rafId    = null;
    let isHovered = false;
    let isPointerDown = false, isDragging = false, suppressClick = false;
    let dragStartX = 0, dragStartPos = 0, dragDelta = 0;
    let lastLayoutPos = NaN;
    let forceLayout = true;

    // Clamp to circular index
    const wrap = (i) => ((i % s) + s) % s;

    // --- Layout constants (Tuned to match reference photo) ---
    // Gap between card centers as a fraction of card width
    const GAP_RATIO = 1.16;
    // Per-step Y-axis rotation for side cards (degrees)
    const TILT_DEG  = 28;
    // Per-step Z-translate (depth curve)
    const DEPTH_PX  = 120;
    // Scale falloff per step from center
    const SCALE_STEP = 0.06;
    // Opacity at side cards
    const FAR_OPACITY = 0.75;

    function getCardWidth() {
      const c = cards[0];
      return (c && c.offsetWidth > 0) ? c.offsetWidth : 260;
    }

    function applyLayout(smoothPos) {
      const cw = getCardWidth();
      const gap = cw * GAP_RATIO;

      cards.forEach((card, i) => {
        // Offset from center in card-units
        const raw = i - smoothPos;
        // Wrap to range [-s/2, s/2]
        const halfS = s / 2;
        let d = ((raw + halfS) % s + s) % s - halfS;

        const absD = Math.abs(d);

        // Visibility: smooth fade at screen edges (visible up to 3.2 slots)
        if (absD > 3.2) {
          card.style.opacity = '0';
          card.style.pointerEvents = 'none';
          card.style.zIndex = '0';
          card.classList.remove('front');
          return;
        }

        // Translate X: linear spacing
        const tx = d * gap;

        // Rotation: tilt inward toward center
        const ry = -d * TILT_DEG;

        // Depth: push back as distance increases
        const tz = -absD * DEPTH_PX;

        // Scale: shrink as distance increases
        const sc = Math.max(0.68, 1 - absD * SCALE_STEP);

        // Opacity: fade far cards
        const op = absD > 2.0
          ? Math.max(0, FAR_OPACITY - (absD - 2.0) * 0.55)
          : 1 - absD * 0.12;

        card.style.transform  = `translateX(${tx.toFixed(1)}px) translateZ(${tz.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        card.style.opacity    = Math.max(0, Math.min(1, op)).toFixed(3);
        card.style.zIndex     = String(Math.round(100 - absD * 15));
        card.style.pointerEvents = absD > 2.8 ? 'none' : 'auto';
        card.classList.toggle('front', absD < 0.5);
      });
    }

    function updateMeta(idx) {
      const p = projectData[idx] || projectData[0];
      if (!p) return;

      if (countEl) {
        countEl.innerHTML = `<b>${String(idx + 1).padStart(2, '0')}</b> / ${String(s).padStart(2, '0')}`;
      }
      if (titleEl) {
        titleEl.textContent = p.title.toUpperCase();
        if (titleEl.style && typeof titleEl.style.setProperty === 'function') {
          titleEl.style.setProperty('--len', String(p.title.length));
        }
      }
      if (primaryBtn) {
        primaryBtn.href = p.url;
      }
      dots.forEach((dot, i) => {
        const active = i === idx;
        dot.classList.toggle('on', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    // Animation loop — smooth lerp toward target
    let lastMeta = -1;
    function loop() {
      const ease = prefersReducedMotion ? 1 : 0.1;
      pos += (current - pos) * ease;
      if (isNaN(pos)) pos = current;

      if (forceLayout || isNaN(lastLayoutPos) || Math.abs(pos - lastLayoutPos) > 0.0005) {
        applyLayout(pos);
        lastLayoutPos = pos;
        forceLayout = false;
      }

      const snapped = wrap(Math.round(pos));
      if (snapped !== lastMeta) {
        lastMeta = snapped;
        updateMeta(snapped);
      }
      rafId = requestAnimationFrame(loop);
    }

    window.addEventListener('resize', () => {
      forceLayout = true;
    }, { passive: true });

    // Navigate to index (shortest circular path)
    function goTo(targetIdx) {
      const halfS = s / 2;
      const diff = ((targetIdx - current + halfS * 10) % s + s) % s;
      // Choose shortest direction
      current += diff <= halfS ? diff : diff - s;
      if (typeof globalTriggerShatter === 'function') {
        globalTriggerShatter(0.75);
      }
    }

    function step(dir) {
      goTo(wrap(Math.round(current) + dir));
    }

    // --- Button listeners ---
    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); step(-1); });
      prevBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); step(1); });
      nextBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    }

    // --- Dot listeners ---
    dots.forEach((dot, i) => {
      dot.addEventListener('click', (e) => { e.preventDefault(); goTo(i); });
    });

    // --- Drag / swipe (never call setPointerCapture on pointerdown so desktop clicks hit <a> cards!) ---
    hall.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('.hall-nav') || e.target.closest('[role="tablist"] button')) return;
      isPointerDown = true;
      isDragging = false;
      suppressClick = false;
      dragDelta = 0;
      dragStartX = e.clientX;
      dragStartPos = current;
      isHovered = true;
      hall.dataset.dragged = '';
    });

    window.addEventListener('pointermove', (e) => {
      if (!isPointerDown) return;
      const dx = e.clientX - dragStartX;
      dragDelta = Math.max(dragDelta, Math.abs(dx));
      if (dragDelta > 8) {
        isDragging = true;
        hall.dataset.dragged = '1';
      }
      if (!isDragging) return;
      const cw = Math.max(160, getCardWidth());
      current = dragStartPos - dx / (cw * GAP_RATIO);
    }, { passive: true });

    const endDrag = () => {
      if (!isPointerDown) return;
      isPointerDown = false;
      if (isDragging) {
        isDragging = false;
        current = Math.round(current);
        suppressClick = true;
        setTimeout(() => {
          suppressClick = false;
          hall.dataset.dragged = '';
          dragDelta = 0;
        }, 120);
      } else {
        hall.dataset.dragged = '';
        dragDelta = 0;
      }
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // Click on a project card:
    // If it's the front card → open its project link cleanly via native <a> or smooth anchor!
    // If it's a side card → rotate smoothly to bring it front!
    cards.forEach((card, i) => {
      card.addEventListener('click', (e) => {
        if (suppressClick || hall.dataset.dragged === '1' || dragDelta > 8) {
          e.preventDefault();
          return;
        }

        const p = projectData[i];
        if (!p || !p.url) return;

        const isFront = card.classList.contains('front') || i === wrap(Math.round(current));
        if (isFront) {
          e.stopPropagation();
          if (p.url.startsWith('#')) {
            e.preventDefault();
            const targetEl = document.querySelector(p.url);
            if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
          }
          // For external URLs, let the native <a href="..." target="_blank" rel="noopener noreferrer"> navigate!
        } else {
          e.preventDefault();
          e.stopPropagation();
          goTo(i);
        }
      });
    });

    // Also allow clicking the active project title to open its link
    if (titleEl) {
      titleEl.style.cursor = 'pointer';
      titleEl.setAttribute('role', 'button');
      titleEl.setAttribute('tabindex', '0');
      titleEl.setAttribute('title', 'Click to open project');

      const openActiveProject = (e) => {
        if (e) e.preventDefault();
        const activeIdx = wrap(Math.round(current));
        const p = projectData[activeIdx];
        if (!p || !p.url) return;
        if (p.url.startsWith('#')) {
          const targetEl = document.querySelector(p.url);
          if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.open(p.url, '_blank', 'noopener,noreferrer');
        }
      };

      titleEl.addEventListener('click', openActiveProject);
      titleEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          openActiveProject(e);
        }
      });
    }

    // Keyboard
    hall.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });

    hall.addEventListener('pointerenter', () => { isHovered = true; });
    hall.addEventListener('pointerleave', () => { isHovered = false; });

    // Auto-advance every 5 s when idle
    setInterval(() => {
      if (!isHovered && !isDragging && !document.hidden) {
        const rect = hall.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) step(1);
      }
    }, 5000);

    updateMeta(0);
    rafId = requestAnimationFrame(loop);
  }
  try {
    initRotunda();
  } catch (err) {
    console.error('Rotunda initialization error:', err);
  }

  // ==========================================================================
  // 6. ORBITAL CAPABILITIES STAGE (#what-i-do)
  // ==========================================================================
  function initOrbitalCapabilities() {
    const runway = document.getElementById('what-i-do');
    const solarSystem = document.getElementById('capSolarSystem');
    const nodeButtons = Array.from(document.querySelectorAll('.cap-orbit-node'));
    const topicCards = Array.from(document.querySelectorAll('.cap-topic-card'));
    const prevBtn = document.getElementById('capPrevBtn');
    const nextBtn = document.getElementById('capNextBtn');
    const coreIndexEl = document.getElementById('capCoreIndex');
    const ctrlCounterEl = document.getElementById('capCtrlCounter');
    const ctrlFillEl = document.getElementById('capCtrlFill');
    const scrollCueEl = document.getElementById('capScrollCue');
    const auraCyanEl = document.getElementById('capAuraCyan');
    const auraVioletEl = document.getElementById('capAuraViolet');

    if (!runway || !solarSystem || !nodeButtons.length || !topicCards.length) return;

    const TOTAL = topicCards.length;
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduceMotion = reducedMotionQuery.matches;
    reducedMotionQuery.addEventListener('change', (e) => {
      reduceMotion = e.matches;
    });

    let targetProgress = 0;
    let currentProgress = 0;
    let lastActiveIndex = -1;

    let targetCursorX = 0;
    let targetCursorY = 0;
    let auraX = 0;
    let auraY = 0;

    window.addEventListener('pointermove', (e) => {
      if (reduceMotion) return;
      targetCursorX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      targetCursorY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    }, { passive: true });

    function computeScrollProgress() {
      const rect = runway.getBoundingClientRect();
      const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
      const scrolled = Math.min(Math.max(-rect.top, 0), scrollable);
      return (scrolled / scrollable) * (TOTAL - 1);
    }

    function scrollToIndex(index) {
      const clamped = Math.max(0, Math.min(TOTAL - 1, index));
      const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
      const targetY = runwayTop + (clamped / (TOTAL - 1)) * scrollable;

      window.scrollTo({
        top: targetY,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
    }

    window.addEventListener('scroll', () => {
      targetProgress = computeScrollProgress();
    }, { passive: true });

    window.addEventListener('resize', () => {
      targetProgress = computeScrollProgress();
    }, { passive: true });

    function renderOrbitalStage(p) {
      const sysRect = solarSystem.getBoundingClientRect();
      const rx = (sysRect.width || 360) * 0.44;
      const ry = (sysRect.height || 280) * 0.34;
      const tiltRad = (-14 * Math.PI) / 180;
      const cosTilt = Math.cos(tiltRad);
      const sinTilt = Math.sin(tiltRad);

      const frontAngle = Math.PI / 2;
      const stepAngle = (Math.PI * 2) / TOTAL;

      nodeButtons.forEach((btn, i) => {
        const angle = frontAngle + (i - p) * stepAngle;
        const ex = Math.cos(angle) * rx;
        const ey = Math.sin(angle) * ry;
        const tx = ex * cosTilt - ey * sinTilt;
        const ty = ex * sinTilt + ey * cosTilt;

        const depth = Math.sin(angle);
        const scale = 0.8 + (depth + 1) * 0.16;
        const dist = Math.abs(i - p);
        const opacity = Math.max(0.3, 1 - dist * 0.28);

        btn.style.transform = `translate(-50%, -50%) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        btn.style.opacity = opacity.toFixed(3);
        btn.style.zIndex = String(Math.round(25 + depth * 15));
        btn.classList.toggle('is-active', dist < 0.45);
      });

      const isMobile = window.innerWidth <= 900;
      const verticalSpacing = isMobile ? 108 : 134;

      topicCards.forEach((card, i) => {
        const d = i - p;
        const absD = Math.abs(d);

        let opacity = 0;
        if (absD <= 1) {
          opacity = 1 - absD * 0.78; // 1.0 -> 0.22
        } else if (absD < 1.65) {
          opacity = Math.max(0, 0.22 * (1 - (absD - 1) / 0.65));
        }

        const ty = d * verticalSpacing;
        const tx = (d * d) * 14;
        const scale = Math.max(0.84, 1 - absD * 0.09);

        card.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(Math.round(50 - absD * 10));
        card.style.pointerEvents = absD > 1.35 ? 'none' : 'auto';
        card.classList.toggle('is-active', absD < 0.45);
      });

      const activeIdx = Math.max(0, Math.min(TOTAL - 1, Math.round(p)));
      if (activeIdx !== lastActiveIndex) {
        lastActiveIndex = activeIdx;
        const label = String(activeIdx + 1).padStart(2, '0');
        if (coreIndexEl) coreIndexEl.textContent = label;
        if (ctrlCounterEl) ctrlCounterEl.innerHTML = `<b>${label}</b> / ${String(TOTAL).padStart(2, '0')}`;

        nodeButtons.forEach((btn, idx) => {
          btn.setAttribute('aria-selected', idx === activeIdx ? 'true' : 'false');
        });

        if (prevBtn) prevBtn.disabled = activeIdx === 0;
        if (nextBtn) nextBtn.disabled = activeIdx === TOTAL - 1;
      }

      if (ctrlFillEl) {
        const pct = (p / (TOTAL - 1)) * 100;
        ctrlFillEl.style.width = `${pct.toFixed(1)}%`;
      }

      if (scrollCueEl) {
        scrollCueEl.style.opacity = p > 0.15 ? '0.45' : '1';
      }
    }

    function tick() {
      const ease = reduceMotion ? 1 : 0.12;
      currentProgress += (targetProgress - currentProgress) * ease;
      renderOrbitalStage(currentProgress);

      if (!reduceMotion) {
        auraX += (targetCursorX - auraX) * 0.06;
        auraY += (targetCursorY - auraY) * 0.06;
        if (auraCyanEl) {
          auraCyanEl.style.transform = `translate3d(${(auraX * 42).toFixed(1)}px, ${(auraY * 32).toFixed(1)}px, 0)`;
        }
        if (auraVioletEl) {
          auraVioletEl.style.transform = `translate3d(${(-auraX * 36).toFixed(1)}px, ${(-auraY * 28).toFixed(1)}px, 0)`;
        }
      }

      requestAnimationFrame(tick);
    }

    nodeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.index || 0);
        scrollToIndex(idx);
        if (globalTriggerShatter) globalTriggerShatter(0.75);
      });
    });

    topicCards.forEach((card) => {
      card.addEventListener('click', () => {
        const idx = Number(card.dataset.topic || 0);
        if (idx !== lastActiveIndex) {
          scrollToIndex(idx);
          if (globalTriggerShatter) globalTriggerShatter(0.75);
        }
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        scrollToIndex(lastActiveIndex - 1);
        if (globalTriggerShatter) globalTriggerShatter(0.75);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        scrollToIndex(lastActiveIndex + 1);
        if (globalTriggerShatter) globalTriggerShatter(0.75);
      });
    }

    // Scoped Left/Right keyboard support when focus is inside #what-i-do
    runway.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' && lastActiveIndex < TOTAL - 1) {
        e.preventDefault();
        scrollToIndex(lastActiveIndex + 1);
      } else if (e.key === 'ArrowLeft' && lastActiveIndex > 0) {
        e.preventDefault();
        scrollToIndex(lastActiveIndex - 1);
      }
    });

    targetProgress = computeScrollProgress();
    currentProgress = targetProgress;
    renderOrbitalStage(currentProgress);
    requestAnimationFrame(tick);
  }
  initOrbitalCapabilities();

  // ==========================================================================
  // 7. INTERACTIVE CLI TERMINAL (#terminal)
  // ==========================================================================
  function initTerminal() {
    const termWindow = document.getElementById('termWindow');
    const termBody = document.getElementById('termBody');
    const termHistory = document.getElementById('termHistory');
    const termInput = document.getElementById('termInput');
    const chips = document.querySelectorAll('.term-chip');

    if (!termWindow || !termInput || !termHistory) return;

    if (termBody) {
      termBody.addEventListener('click', (e) => {
        if (!e.target.closest('a')) {
          termInput.focus();
        }
      });
    }

    const commands = {
      help: () => [
        { type: 'info', text: 'Available commands:' },
        { type: 'muted', text: '  about     - Background, research focus & engineering experience' },
        { type: 'muted', text: '  skills    - Complete technical stack and tooling' },
        { type: 'muted', text: '  projects  - Featured web systems and ML implementations' },
        { type: 'muted', text: '  contact   - Reach out directly for collaboration' },
        { type: 'muted', text: '  clear     - Wipe terminal history' }
      ],
      about: () => [
        { type: 'highlight', text: 'Syed Ridwan Ahmed Fahim — Custom Web Developer & UI Designer' },
        { type: 'text', text: 'CSE graduate shipping bespoke websites and UI systems with a Data Science foundation. Client work: responsive, maintainable frontends. Side builds: DeskBuddy (Electron + Win32), Lunaria (Android + Windows), Gear Club (ARM64 IL2CPP). Highlights: 10+ end-to-end builds · 15+ client sites · 3+ research papers · 100+ AI-assisted dev sessions.' }
      ],
      skills: () => [
        { type: 'highlight', text: 'Technical Proficiencies:' },
        { type: 'text', text: '• Web & UI Design: Custom Websites, UI Systems, React, Node.js, HTML5/CSS3, WebGL/Three.js' },
        { type: 'text', text: '• Desktop & Native: Electron, PixiJS v8, Win32 (koffi), uiohook-napi, Kotlin, Jetpack Compose, Media3' },
        { type: 'text', text: '• Systems & Patching: ARM64 Assembly, Smali / Dalvik, Unity IL2CPP, Apktool, ADB' },
        { type: 'text', text: '• Data Science & AI: Python, Pandas, NumPy, Scikit-learn, Agentic AI Workflows' }
      ],
      projects: () => [
        { type: 'highlight', text: 'Selected Works (Scroll to #work to explore the 3D Carousel):' },
        { type: 'link', text: '• Nexus Gear — E-Commerce Platform', url: 'https://nexus-gear.onrender.com' },
        { type: 'link', text: '• Brick Smasher 67 — Canvas Arcade Game', url: 'https://brick67.vercel.app' },
        { type: 'link', text: '• Retro Racing — Arcade Driving Simulation', url: 'https://retro-racing-game.vercel.app' },
        { type: 'link', text: '• Chat-EXE — Real-Time Chat Platform', url: 'https://chat-exe.onrender.com' },
        { type: 'link', text: '• Neon Snake — Modernized Classic Game', url: 'https://neon-snake-swart-beta.vercel.app' },
        { type: 'link', text: '• UNO Online — Interactive Multiplayer Logic', url: 'https://uno-six-iota.vercel.app' },
        { type: 'link', text: '• DeskBuddy — Electron + Win32 Desktop Companion', url: 'Projects/DeskBuddy.html' },
        { type: 'link', text: '• Lunaria v3.0.2 — Android + Windows Music Ecosystem', url: 'Projects/lunaria-showcase.html' },
        { type: 'link', text: '• Gear Club — Android 17 Smali & ARM64 IL2CPP Patch', url: 'Projects/Gear%20club.html' },
        { type: 'link', text: '• Wireless Monitor — Windows Peripheral Battery Dashboard', url: 'Projects/Wireless.html' }
      ],
      contact: () => [
        { type: 'info', text: 'Direct channels:' },
        { type: 'link', text: '• Email: Fahimrr3@gmail.com', url: 'mailto:Fahimrr3@gmail.com' },
        { type: 'link', text: '• GitHub: github.com/DragonzEMP', url: 'https://github.com/DragonzEMP' },
        { type: 'link', text: '• Facebook: facebook.com/profile.php?id=61565551984635', url: 'https://www.facebook.com/profile.php?id=61565551984635' }
      ],
      clear: () => '__CLEAR__'
    };

    function appendOutput(lines, cmd) {
      const block = document.createElement('div');
      block.className = 'term-entry';

      const promptLine = document.createElement('div');
      promptLine.className = 'term-line term-prompt-line';
      promptLine.innerHTML = `<span class="term-ps1">$</span> <span class="term-cmd-text">${escapeHtml(cmd)}</span>`;
      block.appendChild(promptLine);

      if (lines && lines.length > 0) {
        lines.forEach(item => {
          const outLine = document.createElement('div');
          outLine.className = `term-line term-${item.type || 'text'}`;
          if (item.url) {
            outLine.innerHTML = `<a href="${item.url}" target="_blank" rel="noopener" class="term-link">${escapeHtml(item.text)}</a>`;
          } else {
            outLine.textContent = item.text;
          }
          block.appendChild(outLine);
        });
      }

      termHistory.appendChild(block);
      if (termBody) termBody.scrollTop = termBody.scrollHeight;
    }

    function execute(rawCmd) {
      const clean = (rawCmd || '').trim().toLowerCase();
      if (!clean) return;

      if (clean === 'clear') {
        termHistory.innerHTML = '';
        termInput.value = '';
        return;
      }

      const fn = commands[clean];
      if (fn) {
        const res = fn();
        appendOutput(res, clean);
      } else {
        appendOutput([
          { type: 'error', text: `command not found: ${clean}` },
          { type: 'muted', text: "type 'help' to inspect available system commands." }
        ], clean);
      }
      termInput.value = '';
      if (globalTriggerShatter) globalTriggerShatter(1.1);
    }

    termInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        execute(termInput.value);
      }
    });

    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        const cmd = chip.dataset.cmd || chip.textContent.trim();
        execute(cmd);
        termInput.focus();
      });
    });

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
  }
  initTerminal();

  // ==========================================================================
  // 8. CONTACT FORM INTERACTION (#contact)
  // ==========================================================================
  function initContact() {
    const form = document.getElementById('contactForm');
    const toast = document.getElementById('contactToast');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('.contact-submit');
      if (submitBtn) {
        submitBtn.disabled = true;
        const origText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span>Sending...</span>';

        if (globalTriggerShatter) globalTriggerShatter(1.6);

        setTimeout(() => {
          form.reset();
          submitBtn.disabled = false;
          submitBtn.innerHTML = origText;

          if (toast) {
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 5000);
          }
        }, 1200);
      }
    });
  }
  initContact();

})();
