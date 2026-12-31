/**
 * Syed Ridwan Ahmed Fahim — Portfolio Core Engine
 * Architecture:
 * 1. Theme Management (Sync with localStorage & system preference)
 * 2. Sliding Capsule Navigation & Active Section Spy
 * 3. Interactive WebGL Liquid Background Engine (#bg-canvas)
 * 4. Daiki Fujita 3D Prismatic Crystal Shard with Shatter & Rebuild Engine (#crystal-canvas)
 * 5. 3D Project Rotunda (#work) — Reference Architecture & Kinematics
 * 6. Spine + Glass Skill Cluster (#what-i-do)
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
      if (typeof document !== 'undefined') {
        document.body.classList.toggle('in-cap-stage', currentId === 'what-i-do');
      }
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
      { title: 'Wireless Monitor', url: 'Projects/Wireless.html' },
      { title: 'Athena',           url: 'Projects/athena-showcase.html' }
    ];

    // Keep card href attributes synchronized with projectData
    cards.forEach((card, i) => {
      if (projectData[i] && projectData[i].url) {
        card.setAttribute('href', projectData[i].url);
      }
    });

    // Floor reflections: keep .hall-mirror synced with .hall-img (same asset, both must load)
    cards.forEach((card) => {
      const mainImg = card.querySelector('img.hall-img');
      const mirrorImg = card.querySelector('img.hall-mirror');
      const frame = card.querySelector('.hall-frame');
      if (!mainImg || !mirrorImg || !frame) return;

      let mirrorClone = card.querySelector('.hall-mirror-clone');

      function showImgMirror() {
        card.classList.remove('mirror-art-fallback');
        if (mirrorClone) mirrorClone.hidden = true;
        mirrorImg.style.display = '';
      }

      function showArtMirror() {
        if (!mirrorClone) {
          mirrorClone = document.createElement('div');
          mirrorClone.className = 'hall-mirror-clone';
          mirrorClone.setAttribute('aria-hidden', 'true');
          mirrorImg.insertAdjacentElement('afterend', mirrorClone);
        }
        mirrorClone.innerHTML = frame.innerHTML;
        mirrorClone.hidden = false;
        mirrorImg.style.display = 'none';
        card.classList.add('mirror-art-fallback');
      }

      function syncMirror() {
        const src = mainImg.currentSrc || mainImg.src;
        if (mainImg.naturalWidth > 0 && src) {
          if (mirrorImg.getAttribute('src') !== src) mirrorImg.setAttribute('src', src);
          showImgMirror();
          return;
        }
        showArtMirror();
      }

      mainImg.addEventListener('load', syncMirror);
      mainImg.addEventListener('error', syncMirror);
      mirrorImg.addEventListener('error', () => showArtMirror());
      if (mainImg.complete) syncMirror();
      else mirrorImg.addEventListener('load', () => showImgMirror(), { once: true });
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
  // 6. BONE + CHAIN CAPABILITIES STAGE (#what-i-do)
  // ==========================================================================
  function initBoneCapabilities() {
    const boneStage = document.querySelector('#what-i-do.cap-bone-stage');
    const runway = document.getElementById('what-i-do');
    const topicCards = Array.from(document.querySelectorAll('#capSkillHud .cap-topic-card'));
    const prevBtn = document.getElementById('capPrevBtn');
    const nextBtn = document.getElementById('capNextBtn');
    const coreIndexEl = document.getElementById('capCoreIndex');
    const ctrlCounterEl = document.getElementById('capCtrlCounter');
    const ctrlFillEl = document.getElementById('capCtrlFill');
    const scrollCueEl = document.getElementById('capScrollCue');
    const boneCanvas = document.getElementById('capBoneCanvas');

    if (!runway || !topicCards.length) return;

    const TOTAL = topicCards.length;
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduceMotion = reducedMotionQuery.matches;

    function syncReducedMotion() {
      reduceMotion = reducedMotionQuery.matches;
      if (boneStage) boneStage.classList.toggle('is-reduced-motion', reduceMotion);
    }
    syncReducedMotion();
    reducedMotionQuery.addEventListener('change', syncReducedMotion);

    let targetProgress = 0;
    let currentProgress = 0;
    let lastActiveIndex = -1;
    let targetCursorX = 0;
    let targetCursorY = 0;
    let parallaxX = 0;
    let parallaxY = 0;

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
      resizeBoneCanvas();
    }, { passive: true });

    let boneRenderer = null;
    let boneScene = null;
    let boneCamera = null;
    let boneGroup = null;
    let spineGroup = null;
    let panelGroup = null;
    let auraPoints = null;
    let auraMat = null;
    let boneAnimating = false;
    let cubeCam = null;
    let studioTex = null;
    let envReady = false;
    let frameCount = 0;
    let fittedSpineHeight = 3.84;
    let fittedSpineFrontZ = 0.55;
    const PANEL_SPINE_Z_MARGIN = 0.14;
    const PANEL_RENDER_ORDER = 10;
    const SPINE_RENDER_ORDER = 0;
    const REF_FOV = 32;
    const CAM_Z = 6.2;
    const liquidMats = [];
    const skillItems = [];
    const boneStart = performance.now();

    const liquidVertexShader = `
      uniform float uTime;
      uniform float uFlow;
      uniform float uDisp;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      float hash(vec3 p) {
        return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
      }
      float noise(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i), hash(i + vec3(1,0,0)), u.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), u.x), u.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), u.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), u.x), u.y), u.z);
      }
      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.02;
          a *= 0.5;
        }
        return v;
      }
      void main() {
        vec3 pos = position;
        float disp = (fbm(pos * 2.2 + vec3(0.0, uTime * uFlow, uTime * uFlow * 0.6)) - 0.5) * uDisp;
        pos += normal * disp;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vWorldPos = (modelMatrix * vec4(pos, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const liquidFragmentShader = `
      uniform samplerCube uEnvMap;
      uniform float uHasEnv;
      uniform float uTime;
      uniform float uFlow;
      uniform float uActive;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vec3 n = normalize(vWorldNormal);
        vec3 viewW = normalize(cameraPosition - vWorldPos);
        float ndv = max(dot(n, viewW), 0.0);
        float fresnel = pow(1.0 - ndv, 2.4);
        fresnel = mix(fresnel, min(1.0, fresnel * 1.35), uActive);

        vec3 refl = reflect(-viewW, n);
        vec3 refr = refract(-viewW, n, 0.66);
        vec3 envR = mix(vec3(0.08), vec3(0.78), refl.y * 0.5 + 0.5);
        vec3 envT = mix(vec3(0.06), vec3(0.30), n.y * 0.5 + 0.5);
        if (uHasEnv > 0.5) {
          envR = textureCube(uEnvMap, refl).rgb;
          envT = textureCube(uEnvMap, refr).rgb;
        }

        vec3 base = vec3(0.16, 0.16, 0.18);
        vec3 col = mix(base, envT, 0.62);
        col = mix(col, envR, fresnel * 0.92);

        vec3 l1 = normalize(vec3(0.45, 0.78, 0.52));
        vec3 l2 = normalize(vec3(-0.55, 0.22, 0.72));
        float spec = pow(max(dot(n, normalize(l1 + viewW)), 0.0), 64.0) * 0.72;
        spec += pow(max(dot(n, normalize(l2 + viewW)), 0.0), 18.0) * 0.22;
        col += vec3(0.95, 0.95, 0.97) * spec;
        col += vec3(0.025) * sin(uTime * 0.55 + vWorldPos.y * 4.0) * uFlow;

        float alpha = mix(0.86, 0.97, fresnel);
        gl_FragColor = vec4(col, alpha);
      }
    `;

    const iridFragmentShader = `
      uniform samplerCube uEnvMap;
      uniform float uHasEnv;
      uniform float uTime;
      uniform float uFlow;
      uniform float uActive;
      uniform float uIor;
      uniform float uRipple;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      float hash(vec3 p) {
        return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
      }
      float noise(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i), hash(i + vec3(1,0,0)), u.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), u.x), u.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), u.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), u.x), u.y), u.z);
      }
      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.02;
          a *= 0.5;
        }
        return v;
      }
      float rippleA(vec3 p) {
        return fbm(p * 3.4 + vec3(0.0, uTime * 0.11, uTime * 0.07) * uFlow);
      }
      float rippleB(vec3 p) {
        return fbm(p * 7.8 + vec3(uTime * 0.09, 0.0, -uTime * 0.13) * uFlow);
      }
      float liquidField(vec3 p) {
        return rippleA(p) * 0.62 + rippleB(p) * 0.38;
      }
      vec3 safeRefract(vec3 viewW, vec3 n, float eta, vec3 fallback) {
        vec3 r = refract(-viewW, n, eta);
        return dot(r, r) < 1e-5 ? fallback : r;
      }
      void main() {
        float r1 = rippleA(vWorldPos);
        float r2 = rippleB(vWorldPos);
        float eps = 0.035;
        float f0 = liquidField(vWorldPos);
        vec3 rippleGrad = vec3(
          liquidField(vWorldPos + vec3(eps, 0.0, 0.0)) - f0,
          liquidField(vWorldPos + vec3(0.0, eps, 0.0)) - f0,
          liquidField(vWorldPos + vec3(0.0, 0.0, eps)) - f0
        ) / eps;
        vec3 n = normalize(vWorldNormal + rippleGrad * uRipple * uFlow);
        vec3 viewW = normalize(cameraPosition - vWorldPos);
        float ndv = max(dot(n, viewW), 0.0);
        float fresnel = pow(1.0 - ndv, 4.2);
        fresnel = mix(fresnel, min(1.0, fresnel * 1.22), uActive);

        vec3 refl = reflect(-viewW, n);
        vec3 refrR = safeRefract(viewW, n, uIor - 0.018, refl);
        vec3 refrG = safeRefract(viewW, n, uIor, refl);
        vec3 refrB = safeRefract(viewW, n, uIor + 0.022, refl);
        vec3 envR = mix(vec3(0.02), vec3(0.86), refl.y * 0.5 + 0.5);
        vec3 envT = mix(vec3(0.015), vec3(0.12), n.y * 0.5 + 0.5);
        if (uHasEnv > 0.5) {
          envR = textureCube(uEnvMap, refl).rgb;
          envT = vec3(
            textureCube(uEnvMap, refrR).r,
            textureCube(uEnvMap, refrG).g,
            textureCube(uEnvMap, refrB).b
          );
        }

        vec3 transmit = envT * vec3(0.78, 0.90, 0.96);
        vec3 col = mix(transmit, envR, fresnel);
        col *= mix(0.72, 1.0, fresnel);

        vec3 l1 = normalize(vec3(0.45, 0.78, 0.52));
        vec3 l2 = normalize(vec3(-0.55, 0.22, 0.72));
        float spec = pow(max(dot(n, normalize(l1 + viewW)), 0.0), 180.0) * 0.92;
        spec += pow(max(dot(n, normalize(l2 + viewW)), 0.0), 48.0) * 0.18;
        col += vec3(0.97, 0.98, 1.0) * spec;

        float caustic = pow(abs(r1 * 2.0 - 1.0), 6.0) * pow(abs(r2 * 2.0 - 1.0), 4.0);
        col += vec3(0.97, 0.98, 1.0) * caustic * (0.35 + fresnel * 0.65);

        float rim = pow(fresnel, 1.65);
        float film = rim * 1.35 + (r1 - r2) * 0.55 + n.y * 0.12;
        vec3 cyan = vec3(0.22, 0.78, 0.84);
        vec3 pink = vec3(0.86, 0.32, 0.68);
        vec3 violet = vec3(0.52, 0.30, 0.90);
        float wA = 0.5 + 0.5 * sin(film * 6.2831853);
        float wB = 0.5 + 0.5 * sin(film * 6.2831853 + 2.094);
        vec3 fringe = mix(cyan, pink, wA);
        fringe = mix(fringe, violet, wB * 0.72);
        float fringeAmt = min(0.14, rim * (0.08 + abs(envT.b - envT.r) * 0.55));
        col += fringe * fringeAmt;
        col += vec3(0.94, 0.96, 1.0) * rim * 0.42;

        float alpha = mix(0.34, 0.90, fresnel);
        gl_FragColor = vec4(col, alpha);
      }
    `;

    const auraVertexShader = `
      attribute float aSeed;
      attribute float aSize;
      attribute vec3 aColor;
      uniform float uTime;
      uniform float uDrift;
      varying vec3 vColor;
      varying float vSeed;
      void main() {
        vColor = aColor;
        vSeed = aSeed;
        vec3 pos = position;
        vec3 radial = vec3(position.x, 0.0, position.z);
        float rlen = length(radial);
        radial = rlen > 0.0001 ? radial / rlen : vec3(1.0, 0.0, 0.0);
        float t = uTime * (0.28 + aSeed * 0.22) + aSeed * 6.2831853;
        pos += radial * (0.028 + aSeed * 0.13) * (0.45 + 0.55 * sin(t)) * uDrift;
        pos.y += sin(t * 1.27 + aSeed * 4.0) * 0.045 * uDrift;
        pos += vec3(sin(t * 0.7), cos(t * 0.53), sin(t * 0.91)) * 0.018 * uDrift;
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = aSize * (6.4 / max(0.85, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `;

    const auraFragmentShader = `
      varying vec3 vColor;
      varying float vSeed;
      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.04, d);
        float core = smoothstep(0.18, 0.0, d);
        vec3 col = vColor * (0.78 + core * 0.85);
        float alpha = glow * (0.52 + vSeed * 0.42);
        gl_FragColor = vec4(col, alpha);
      }
    `;

    const glassFragmentShader = `
      uniform samplerCube uEnvMap;
      uniform float uHasEnv;
      uniform float uTime;
      uniform float uFlow;
      uniform float uActive;
      uniform float uDim;
      uniform float uIor;
      uniform float uRipple;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      float hash(vec3 p) {
        return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
      }
      float noise(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i), hash(i + vec3(1,0,0)), u.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), u.x), u.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), u.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), u.x), u.y), u.z);
      }
      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.02;
          a *= 0.5;
        }
        return v;
      }
      float rippleA(vec3 p) {
        return fbm(p * 3.4 + vec3(0.0, uTime * 0.11, uTime * 0.07) * uFlow);
      }
      float rippleB(vec3 p) {
        return fbm(p * 7.8 + vec3(uTime * 0.09, 0.0, -uTime * 0.13) * uFlow);
      }
      float liquidField(vec3 p) {
        return rippleA(p) * 0.62 + rippleB(p) * 0.38;
      }
      vec3 safeRefract(vec3 viewW, vec3 n, float eta, vec3 fallback) {
        vec3 r = refract(-viewW, n, eta);
        return dot(r, r) < 1e-5 ? fallback : r;
      }
      void main() {
        float r1 = rippleA(vWorldPos);
        float r2 = rippleB(vWorldPos);
        float eps = 0.035;
        float f0 = liquidField(vWorldPos);
        vec3 rippleGrad = vec3(
          liquidField(vWorldPos + vec3(eps, 0.0, 0.0)) - f0,
          liquidField(vWorldPos + vec3(0.0, eps, 0.0)) - f0,
          liquidField(vWorldPos + vec3(0.0, 0.0, eps)) - f0
        ) / eps;
        vec3 n = normalize(vWorldNormal + rippleGrad * uRipple * uFlow);
        vec3 viewW = normalize(cameraPosition - vWorldPos);
        float ndv = max(dot(n, viewW), 0.0);
        float fresnel = pow(1.0 - ndv, 2.35);
        fresnel = mix(fresnel, min(1.0, fresnel * 1.22), uActive);

        vec3 refl = reflect(-viewW, n);
        vec3 refrR = safeRefract(viewW, n, uIor - 0.018, refl);
        vec3 refrG = safeRefract(viewW, n, uIor, refl);
        vec3 refrB = safeRefract(viewW, n, uIor + 0.022, refl);
        vec3 envR = mix(vec3(0.03), vec3(0.78), refl.y * 0.5 + 0.5);
        vec3 envT = mix(vec3(0.02), vec3(0.14), n.y * 0.5 + 0.5);
        if (uHasEnv > 0.5) {
          envR = textureCube(uEnvMap, refl).rgb;
          envT = vec3(
            textureCube(uEnvMap, refrR).r,
            textureCube(uEnvMap, refrG).g,
            textureCube(uEnvMap, refrB).b
          );
        }

        vec3 frost = vec3(0.012, 0.014, 0.020);
        vec3 transmit = mix(frost, envT * vec3(0.92, 0.97, 1.0), 0.26);
        vec3 col = mix(transmit, envR, fresnel * 0.96);
        col *= mix(0.90, 1.0, fresnel);

        vec3 l1 = normalize(vec3(0.45, 0.78, 0.52));
        vec3 l2 = normalize(vec3(-0.55, 0.22, 0.72));
        float spec = pow(max(dot(n, normalize(l1 + viewW)), 0.0), 180.0) * 0.92;
        spec += pow(max(dot(n, normalize(l2 + viewW)), 0.0), 42.0) * 0.18;
        col += vec3(0.97, 0.98, 1.0) * spec * (0.78 + uActive * 0.28);

        float caustic = pow(abs(r1 * 2.0 - 1.0), 6.0) * pow(abs(r2 * 2.0 - 1.0), 4.0);
        col += vec3(0.97, 0.98, 1.0) * caustic * (0.22 + fresnel * 0.48);

        float sheenAxis = clamp(ndv * 0.35 + n.y * 0.28 + 0.42, 0.0, 1.0);
        float sheen = smoothstep(0.22, 0.58, sheenAxis) * smoothstep(0.96, 0.62, sheenAxis);
        col += vec3(0.98, 0.99, 1.0) * sheen * (0.10 + fresnel * 0.08);

        float rim = pow(fresnel, 1.18);
        float film = rim * 1.35 + (r1 - r2) * 0.45 + n.x * 0.10;
        vec3 cyan = vec3(0.22, 0.78, 0.84);
        vec3 pink = vec3(0.86, 0.32, 0.68);
        vec3 violet = vec3(0.52, 0.30, 0.90);
        float wA = 0.5 + 0.5 * sin(film * 6.2831853);
        float wB = 0.5 + 0.5 * sin(film * 6.2831853 + 2.094);
        vec3 fringe = mix(cyan, pink, wA);
        fringe = mix(fringe, violet, wB * 0.72);
        float fringeAmt = min(0.16, rim * (0.08 + abs(envT.b - envT.r) * 0.55));
        col += fringe * fringeAmt;
        col += vec3(0.98, 0.99, 1.0) * rim * (0.96 + uActive * 0.18);

        float alpha = mix(0.04, 0.88, pow(fresnel, 0.82)) * uDim;
        alpha = mix(alpha, min(0.94, alpha + 0.04), uActive);
        gl_FragColor = vec4(col, alpha);
      }
    `;

    function makeStudioCube(THREE) {
      const size = 64;
      const faces = [];
      for (let i = 0; i < 6; i++) {
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 0, size);
        g.addColorStop(0, '#9a9aa2');
        g.addColorStop(0.38, '#1c1c22');
        g.addColorStop(1, '#050506');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
        const rg = ctx.createRadialGradient(size * 0.32, size * 0.24, 2, size * 0.32, size * 0.24, size * 0.42);
        rg.addColorStop(0, 'rgba(236,236,238,0.5)');
        rg.addColorStop(1, 'rgba(236,236,238,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, size, size);
        faces.push(c);
      }
      const tex = new THREE.CubeTexture(faces);
      tex.needsUpdate = true;
      return tex;
    }

    function makeLiquidMat(THREE, envMap) {
      const uniforms = {
        uTime: { value: 0 },
        uFlow: { value: reduceMotion ? 0 : 1 },
        uEnvMap: { value: envMap },
        uHasEnv: { value: envMap ? 1 : 0 },
        uActive: { value: 0 },
        uDisp: { value: 0.012 }
      };
      const mat = new THREE.ShaderMaterial({
        uniforms: uniforms,
        vertexShader: liquidVertexShader,
        fragmentShader: liquidFragmentShader,
        lights: false,
        transparent: true,
        depthWrite: true
      });
      liquidMats.push(mat);
      return mat;
    }

    function makeIridMat(THREE, envMap) {
      const uniforms = {
        uTime: { value: 0 },
        uFlow: { value: reduceMotion ? 0 : 1 },
        uEnvMap: { value: envMap },
        uHasEnv: { value: envMap ? 1 : 0 },
        uActive: { value: 0 },
        uDisp: { value: 0.004 },
        uIor: { value: 0.70 },
        uRipple: { value: 0.085 }
      };
      const mat = new THREE.ShaderMaterial({
        uniforms: uniforms,
        vertexShader: liquidVertexShader,
        fragmentShader: iridFragmentShader,
        lights: false,
        transparent: true,
        depthWrite: true
      });
      liquidMats.push(mat);
      return mat;
    }

    function makeGlassMat(THREE, envMap) {
      const uniforms = {
        uTime: { value: 0 },
        uFlow: { value: reduceMotion ? 0 : 1 },
        uEnvMap: { value: envMap },
        uHasEnv: { value: envMap ? 1 : 0 },
        uActive: { value: 0 },
        uDim: { value: 1 },
        uDisp: { value: 0.0 },
        uIor: { value: 0.70 },
        uRipple: { value: 0.055 }
      };
      const mat = new THREE.ShaderMaterial({
        uniforms: uniforms,
        vertexShader: liquidVertexShader,
        fragmentShader: glassFragmentShader,
        lights: false,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        side: THREE.DoubleSide
      });
      liquidMats.push(mat);
      return mat;
    }

    const VERTEBRA_SPECS = {
      L: {
        halfW: 0.236, halfD: 0.168, bodyH: 0.128, discH: 0.032,
        pedR: 0.036, pedLen: 0.112, archR: 0.034, archZ: 0.292,
        transLen: 0.228, transR: 0.036, transSweep: 0.12,
        spinLen: 0.188, spinR: 0.036, spinPitch: 0.18,
        facet: 0.040
      },
      T: {
        halfW: 0.176, halfD: 0.134, bodyH: 0.100, discH: 0.024,
        pedR: 0.028, pedLen: 0.098, archR: 0.028, archZ: 0.252,
        transLen: 0.214, transR: 0.028, transSweep: 0.32,
        spinLen: 0.262, spinR: 0.028, spinPitch: 0.78,
        facet: 0.030
      },
      C: {
        halfW: 0.128, halfD: 0.100, bodyH: 0.078, discH: 0.018,
        pedR: 0.022, pedLen: 0.078, archR: 0.022, archZ: 0.196,
        transLen: 0.132, transR: 0.022, transSweep: 0.18,
        spinLen: 0.118, spinR: 0.022, spinPitch: 0.28,
        facet: 0.024
      }
    };

    function regionKeyForIndex(i) {
      if (i < 5) return 'L';
      if (i < 17) return 'T';
      return 'C';
    }

    function levelScaleForIndex(i) {
      if (i <= 4) return 1.06 - (i / 4) * 0.10;
      if (i <= 16) return 1.04 - ((i - 5) / 11) * 0.12;
      return 1.02 - ((i - 17) / 6) * 0.14;
    }

    function spineCurveZ(u) {
      const g = (c, w) => Math.exp(-Math.pow((u - c) / w, 2));
      return -0.30 * g(0.12, 0.13) + 0.36 * g(0.48, 0.20) - 0.26 * g(0.86, 0.13);
    }

    function makeKidneyShape(THREE, halfW, halfD) {
      const shape = new THREE.Shape();
      const n = 36;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        let x = Math.cos(a) * halfW;
        let y = Math.sin(a) * halfD;
        if (y > 0) {
          const k = y / halfD;
          const indent = Math.exp(-Math.pow(x / (halfW * 0.42), 2)) * 0.40 * halfD * k;
          y -= indent;
          y *= 0.86;
          x *= 1 - 0.08 * k;
        } else {
          y *= 1.08;
          x *= 1.02;
        }
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();
      return shape;
    }

    function orientExtrudeY(geo) {
      geo.rotateX(Math.PI / 2);
      geo.computeBoundingBox();
      const bb = geo.boundingBox;
      geo.translate(
        -(bb.min.x + bb.max.x) * 0.5,
        -(bb.min.y + bb.max.y) * 0.5,
        -(bb.min.z + bb.max.z) * 0.5
      );
    }

    function sculptVertebralBody(THREE, geo, halfH) {
      const pos = geo.attributes.position;
      const v = new THREE.Vector3();
      geo.computeBoundingBox();
      const maxR = Math.max(
        Math.abs(geo.boundingBox.max.x),
        Math.abs(geo.boundingBox.max.z),
        1e-5
      );
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const ny = Math.max(-1, Math.min(1, v.y / Math.max(1e-5, halfH)));
        const waist = 1 - 0.16 * (1 - ny * ny);
        v.x *= waist;
        v.z *= waist;
        const r = Math.sqrt(v.x * v.x + v.z * v.z);
        const rim = Math.max(0, Math.abs(ny) - 0.70) / 0.30;
        if (rim > 0) {
          const dish = rim * rim * halfH * 0.16 * (1 - Math.min(1, r / maxR));
          v.y -= Math.sign(v.y || 1) * dish;
        }
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    }

    function makeBodyGeometry(THREE, spec) {
      const bevel = spec.bodyH * 0.09;
      const geo = new THREE.ExtrudeGeometry(makeKidneyShape(THREE, spec.halfW, spec.halfD), {
        depth: Math.max(0.012, spec.bodyH - bevel * 2),
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: Math.min(spec.halfW, spec.halfD) * 0.08,
        bevelSegments: 2,
        curveSegments: 20,
        steps: 1
      });
      orientExtrudeY(geo);
      sculptVertebralBody(THREE, geo, spec.bodyH * 0.5);
      return geo;
    }

    function makeDiscGeometry(THREE, spec) {
      const geo = new THREE.ExtrudeGeometry(
        makeKidneyShape(THREE, spec.halfW * 0.92, spec.halfD * 0.92),
        {
          depth: spec.discH * 0.72,
          bevelEnabled: true,
          bevelThickness: spec.discH * 0.14,
          bevelSize: Math.min(spec.halfW, spec.halfD) * 0.04,
          bevelSegments: 1,
          curveSegments: 18,
          steps: 1
        }
      );
      orientExtrudeY(geo);
      return geo;
    }

    function mergeGroupGeometry(THREE, root) {
      root.updateMatrixWorld(true);
      const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
      const positions = [];
      const normals = [];
      const v = new THREE.Vector3();
      const n = new THREE.Vector3();
      const nm = new THREE.Matrix3();
      const localMat = new THREE.Matrix4();
      root.traverse((child) => {
        if (!child.isMesh || !child.geometry) return;
        let geo = child.geometry;
        if (geo.index) geo = geo.toNonIndexed();
        if (!geo.attributes.normal) geo.computeVertexNormals();
        localMat.multiplyMatrices(invRoot, child.matrixWorld);
        nm.getNormalMatrix(localMat);
        const pos = geo.attributes.position;
        const nor = geo.attributes.normal;
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(localMat);
          positions.push(v.x, v.y, v.z);
          n.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize();
          normals.push(n.x, n.y, n.z);
        }
      });
      const merged = new THREE.BufferGeometry();
      merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      merged.computeBoundingSphere();
      return merged;
    }

    function buildVertebraParts(THREE, mat, spec) {
      const group = new THREE.Group();
      group.add(new THREE.Mesh(makeBodyGeometry(THREE, spec), mat));

      const pedGeo = new THREE.CylinderGeometry(spec.pedR * 0.92, spec.pedR * 1.12, spec.pedLen, 10);
      const pedX = spec.halfW * 0.42;
      const pedZ = spec.halfD * 0.42 + spec.pedLen * 0.35;
      [-1, 1].forEach((side) => {
        const ped = new THREE.Mesh(pedGeo, mat);
        ped.rotation.x = Math.PI / 2;
        ped.position.set(side * pedX, 0, pedZ);
        group.add(ped);
      });

      const z0 = spec.halfD * 0.55;
      const z1 = spec.archZ;
      const archCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-pedX, 0.000, z0),
        new THREE.Vector3(-pedX * 1.08, 0.004, (z0 + z1) * 0.52),
        new THREE.Vector3(-pedX * 0.62, 0.006, z1 * 0.92),
        new THREE.Vector3(0, 0.008, z1),
        new THREE.Vector3(pedX * 0.62, 0.006, z1 * 0.92),
        new THREE.Vector3(pedX * 1.08, 0.004, (z0 + z1) * 0.52),
        new THREE.Vector3(pedX, 0.000, z0)
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 28, spec.archR, 8, false), mat));

      const laminaGeo = new THREE.SphereGeometry(spec.archR * 1.35, 10, 8);
      [-1, 1].forEach((side) => {
        const lamina = new THREE.Mesh(laminaGeo, mat);
        lamina.scale.set(1.35, 0.42, 1.15);
        lamina.position.set(side * pedX * 0.55, 0.004, (z0 + z1) * 0.62);
        group.add(lamina);
      });

      const blade = new THREE.Shape();
      blade.moveTo(0, -spec.transR);
      blade.lineTo(spec.transLen, -spec.transR * 0.42);
      blade.quadraticCurveTo(spec.transLen + spec.transR * 0.7, 0, spec.transLen, spec.transR * 0.42);
      blade.lineTo(0, spec.transR);
      blade.closePath();
      const transGeo = new THREE.ExtrudeGeometry(blade, {
        depth: spec.transR * 0.85,
        bevelEnabled: true,
        bevelThickness: spec.transR * 0.18,
        bevelSize: spec.transR * 0.12,
        bevelSegments: 1,
        curveSegments: 6,
        steps: 1
      });
      transGeo.translate(0, 0, -spec.transR * 0.42);
      [-1, 1].forEach((side) => {
        const trans = new THREE.Mesh(transGeo, mat);
        trans.rotation.y = side * spec.transSweep;
        trans.rotation.z = side < 0 ? Math.PI : 0;
        trans.position.set(side * spec.halfW * 0.92, 0.002, spec.halfD * 0.22);
        group.add(trans);
      });

      const spinShape = new THREE.Shape();
      spinShape.moveTo(-spec.spinR * 0.55, 0);
      spinShape.lineTo(-spec.spinR * 0.28, spec.spinLen);
      spinShape.quadraticCurveTo(0, spec.spinLen + spec.spinR * 0.55, spec.spinR * 0.28, spec.spinLen);
      spinShape.lineTo(spec.spinR * 0.55, 0);
      spinShape.closePath();
      const spinGeo = new THREE.ExtrudeGeometry(spinShape, {
        depth: spec.spinR * 0.70,
        bevelEnabled: true,
        bevelThickness: spec.spinR * 0.16,
        bevelSize: spec.spinR * 0.10,
        bevelSegments: 1,
        curveSegments: 6,
        steps: 1
      });
      spinGeo.translate(0, 0, -spec.spinR * 0.35);
      const spinous = new THREE.Mesh(spinGeo, mat);
      spinous.rotation.x = -Math.PI / 2 + spec.spinPitch;
      spinous.position.set(
        0,
        -Math.sin(spec.spinPitch) * spec.spinLen * 0.22,
        spec.archZ * 0.92
      );
      group.add(spinous);

      const facetGeo = new THREE.SphereGeometry(spec.facet, 10, 8);
      const facetZ = spec.halfD * 0.50;
      [
        [-1, 1],
        [1, 1],
        [-1, -1],
        [1, -1]
      ].forEach((pair) => {
        const facet = new THREE.Mesh(facetGeo, mat);
        facet.scale.set(1.05, 0.32, 0.72);
        facet.position.set(pair[0] * spec.halfW * 0.48, pair[1] * spec.bodyH * 0.42, facetZ);
        facet.rotation.x = pair[1] * 0.35;
        group.add(facet);
      });

      return group;
    }

    function makeSacrumGeometry(THREE) {
      const shape = new THREE.Shape();
      shape.moveTo(-0.236, 0.148);
      shape.lineTo(-0.164, -0.194);
      shape.quadraticCurveTo(0, -0.236, 0.164, -0.194);
      shape.lineTo(0.236, 0.148);
      shape.quadraticCurveTo(0.076, 0.102, 0, 0.084);
      shape.quadraticCurveTo(-0.076, 0.102, -0.236, 0.148);
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.024,
        bevelSize: 0.016,
        bevelSegments: 2,
        curveSegments: 12,
        steps: 1
      });
      orientExtrudeY(geo);
      const pos = geo.attributes.position;
      const v = new THREE.Vector3();
      geo.computeBoundingBox();
      const yMin = geo.boundingBox.min.y;
      const yMax = geo.boundingBox.max.y;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const t = (v.y - yMin) / Math.max(1e-5, yMax - yMin);
        const taper = 0.62 + 0.38 * t;
        v.x *= taper;
        v.z *= 0.78 + 0.22 * t;
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      return geo;
    }

    function buildSpineColumn(THREE, mat) {
      const spine = new THREE.Group();
      const vertebraTemplates = {};
      const discTemplates = {};
      ['L', 'T', 'C'].forEach((key) => {
        const spec = VERTEBRA_SPECS[key];
        vertebraTemplates[key] = mergeGroupGeometry(THREE, buildVertebraParts(THREE, mat, spec));
        discTemplates[key] = makeDiscGeometry(THREE, spec);
      });
      const sacrumGeo = makeSacrumGeometry(THREE);

      const sacrumH = 0.292;
      const heights = [];
      let totalH = sacrumH;
      for (let i = 0; i < 24; i++) {
        const spec = VERTEBRA_SPECS[regionKeyForIndex(i)];
        const sc = levelScaleForIndex(i);
        const bodyH = spec.bodyH * sc;
        const discH = i < 23 ? spec.discH * sc : 0;
        heights.push({ bodyH: bodyH, discH: discH, scale: sc, key: regionKeyForIndex(i) });
        totalH += bodyH + discH;
      }

      let y = -totalH * 0.5;
      const sacrum = new THREE.Mesh(sacrumGeo, mat);
      const sacrumU = 0;
      sacrum.position.set(0, y + sacrumH * 0.5, spineCurveZ(sacrumU) - 0.01);
      sacrum.rotation.x = Math.atan2(spineCurveZ(0.04) - spineCurveZ(0), 0.08);
      spine.add(sacrum);
      y += sacrumH * 0.92;

      for (let i = 0; i < 24; i++) {
        const info = heights[i];
        const u = i / 23;
        const z = spineCurveZ(u);
        const u2 = Math.min(1, (i + 0.5) / 23);
        const z2 = spineCurveZ(u2);
        const vertebra = new THREE.Mesh(vertebraTemplates[info.key], mat);
        vertebra.scale.setScalar(info.scale);
        vertebra.position.set(0, y + info.bodyH * 0.5, z);
        vertebra.rotation.x = Math.atan2(z2 - z, Math.max(0.02, info.bodyH * 0.5));
        spine.add(vertebra);
        y += info.bodyH;

        if (i < 23) {
          const next = heights[i + 1];
          const discKey = info.key === 'L' && next.key !== 'L' ? 'T' : (info.key === 'T' && next.key !== 'T' ? 'C' : info.key);
          const disc = new THREE.Mesh(discTemplates[discKey], mat);
          const discScale = (info.scale + next.scale) * 0.5;
          disc.scale.setScalar(discScale);
          const uD = (i + 0.5) / 23;
          disc.position.set(0, y + info.discH * 0.5, spineCurveZ(uD));
          disc.rotation.x = Math.atan2(spineCurveZ(Math.min(1, uD + 0.03)) - spineCurveZ(uD), 0.04);
          spine.add(disc);
          y += info.discH;
        }
      }
      spine.scale.setScalar(1);
      return spine;
    }

    function referenceFrustumHeight() {
      const dist = boneCamera ? Math.abs(boneCamera.position.z) : CAM_Z;
      return 2 * Math.tan((REF_FOV * Math.PI) / 360) * dist;
    }

    function currentViewFrac() {
      if (!boneCamera) return 0.30;
      return boneCamera.aspect < 0.85 ? 0.35 : 0.30;
    }

    function spineFocusY(scrollNorm) {
      const H = Math.max(0.001, fittedSpineHeight);
      const w = H * currentViewFrac() * 0.5;
      return (H * 0.5 - w) + ((-H * 0.5 + w) - (H * 0.5 - w)) * scrollNorm;
    }

    function spinePanY(scrollNorm) {
      return -spineFocusY(scrollNorm);
    }

    function cardRestY(index) {
      const level = index / Math.max(1, TOTAL - 1);
      return spineFocusY(level);
    }

    function fitSpineToViewport() {
      if (!spineGroup || !boneCamera) return;
      const aura = auraPoints;
      if (aura && aura.parent) aura.parent.remove(aura);
      spineGroup.scale.setScalar(1);
      spineGroup.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(spineGroup);
      const height = Math.max(0.001, box.max.y - box.min.y);
      const target = referenceFrustumHeight() * 1.08;
      spineGroup.scale.setScalar(target / height);
      spineGroup.updateMatrixWorld(true);
      fittedSpineHeight = target;
      const spineZBox = new THREE.Box3().setFromObject(spineGroup);
      fittedSpineFrontZ = spineZBox.max.z + target * 0.022;
      if (aura) spineGroup.add(aura);

      const closeH = fittedSpineHeight * currentViewFrac();
      const dist = Math.max(0.001, Math.abs(boneCamera.position.z));
      boneCamera.fov = (2 * Math.atan((closeH * 0.5) / dist) * 180) / Math.PI;
      boneCamera.updateProjectionMatrix();
    }

    function buildSpineAura(THREE, spine) {
      const count = window.innerWidth < 700 ? 12000 : 14800;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const seeds = new Float32Array(count);
      const sizes = new Float32Array(count);
      const palette = [
        [0.22, 0.94, 0.98],
        [0.98, 0.32, 0.74],
        [0.64, 0.36, 1.00],
        [1.00, 0.84, 0.42],
        [0.96, 0.97, 1.00]
      ];
      const meshes = [];
      spine.updateMatrixWorld(true);
      spine.traverse((child) => {
        if (child.isMesh && child.geometry && child.geometry.attributes.position) {
          meshes.push(child);
        }
      });
      const local = new THREE.Vector3();
      const world = new THREE.Vector3();
      const invSpine = new THREE.Matrix4().copy(spine.matrixWorld).invert();
      for (let i = 0; i < count; i++) {
        const mesh = meshes[i % Math.max(1, meshes.length)];
        if (mesh) {
          const attr = mesh.geometry.attributes.position;
          const vi = (Math.random() * attr.count) | 0;
          world.fromBufferAttribute(attr, vi).applyMatrix4(mesh.matrixWorld);
          local.copy(world).applyMatrix4(invSpine);
        } else {
          local.set((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 0.4);
        }
        const radial = new THREE.Vector3(local.x, 0, local.z);
        if (radial.lengthSq() < 1e-6) radial.set(Math.random() - 0.5, 0, Math.random() - 0.5);
        radial.normalize();
        const layer = Math.random();
        let outward;
        if (layer < 0.58) outward = 0.004 + Math.random() * 0.038;
        else if (layer < 0.86) outward = 0.042 + Math.random() * 0.11;
        else outward = 0.14 + Math.random() * 0.24;
        local.addScaledVector(radial, outward);
        local.x += (Math.random() - 0.5) * 0.04;
        local.y += (Math.random() - 0.5) * 0.04;
        local.z += (Math.random() - 0.5) * 0.04;
        positions[i * 3] = local.x;
        positions[i * 3 + 1] = local.y;
        positions[i * 3 + 2] = local.z;
        const whiteSpeck = Math.random() < 0.14;
        const swatch = whiteSpeck ? palette[4] : palette[i % 4];
        const lift = whiteSpeck ? 1.05 + Math.random() * 0.18 : 0.88 + Math.random() * 0.28;
        colors[i * 3] = Math.min(1, swatch[0] * lift);
        colors[i * 3 + 1] = Math.min(1, swatch[1] * lift);
        colors[i * 3 + 2] = Math.min(1, swatch[2] * lift);
        seeds[i] = Math.random();
        sizes[i] = whiteSpeck
          ? 1.4 + Math.random() * 1.8
          : (layer < 0.58 ? 2.2 + Math.random() * 3.4 : 3.4 + Math.random() * 5.2);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
      geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
      geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
      auraMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uDrift: { value: reduceMotion ? 0 : 1 }
        },
        vertexShader: auraVertexShader,
        fragmentShader: auraFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      auraPoints = new THREE.Points(geo, auraMat);
      auraPoints.frustumCulled = false;
      return auraPoints;
    }

    const PANEL_W = 2.42;
    const PANEL_H = 1.056;
    const PANEL_R = 0.046;

    function roundedRectShape(THREE, w, h, r) {
      const shape = new THREE.Shape();
      const x = -w * 0.5;
      const y = -h * 0.5;
      const rr = Math.min(r, w * 0.5, h * 0.5);
      shape.moveTo(x + rr, y);
      shape.lineTo(x + w - rr, y);
      shape.quadraticCurveTo(x + w, y, x + w, y + rr);
      shape.lineTo(x + w, y + h - rr);
      shape.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      shape.lineTo(x + rr, y + h);
      shape.quadraticCurveTo(x, y + h, x, y + h - rr);
      shape.lineTo(x, y + rr);
      shape.quadraticCurveTo(x, y, x + rr, y);
      return shape;
    }

    function wrapCanvasText(ctx, text, maxWidth) {
      const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ');
      const lines = [];
      let line = '';
      words.forEach((word) => {
        const test = line ? line + ' ' + word : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      });
      if (line) lines.push(line);
      return lines;
    }

    function readSkillCopy(card) {
      const num = card.querySelector('.cap-topic-num');
      const sub = card.querySelector('.cap-topic-sub');
      const title = card.querySelector('.cap-topic-title');
      const desc = card.querySelector('.cap-topic-desc');
      const tags = Array.from(card.querySelectorAll('.cap-topic-tags span')).map((el) => el.textContent.trim());
      return {
        num: num ? num.textContent.trim() : '',
        sub: sub ? sub.textContent.trim() : '',
        title: title ? title.textContent.trim() : '',
        desc: desc ? desc.textContent.replace(/\s+/g, ' ').trim() : '',
        tags: tags
      };
    }

    function canvasRoundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
    }

    function balanceTagRows(items, maxW, gapX) {
      if (!items.length) return [];
      function rowWidth(row) {
        return row.reduce((sum, item, i) => sum + item.w + (i ? gapX : 0), 0);
      }
      if (items.length < 5 && rowWidth(items) <= maxW) return [items];
      let bestSplit = -1;
      let bestScore = Infinity;
      for (let i = 1; i < items.length; i++) {
        const left = items.slice(0, i);
        const right = items.slice(i);
        const leftW = rowWidth(left);
        const rightW = rowWidth(right);
        if (leftW > maxW || rightW > maxW) continue;
        const score = Math.abs(left.length - right.length) * 1000 + Math.abs(leftW - rightW);
        if (score < bestScore) {
          bestScore = score;
          bestSplit = i;
        }
      }
      if (bestSplit > 0) return [items.slice(0, bestSplit), items.slice(bestSplit)];
      const rows = [[]];
      items.forEach((item) => {
        const row = rows[rows.length - 1];
        const next = row.concat([item]);
        if (row.length && rowWidth(next) > maxW) rows.push([item]);
        else row.push(item);
      });
      return rows;
    }

    function paintSkillCanvas(canvas, copy) {
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      const hair = Math.max(2.4, w / 680);
      const radius = Math.round(h * 0.043);
      const padX = Math.round(w * 0.05);
      const padY = Math.round(h * 0.046);
      const innerW = w - padX * 2;
      const bodyMax = Math.round(innerW * 0.90);
      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      canvasRoundRect(ctx, 0, 0, w, h, radius);
      ctx.save();
      ctx.clip();

      ctx.fillStyle = 'rgba(10, 10, 14, 0.42)';
      ctx.fillRect(0, 0, w, h);

      const sheen = ctx.createLinearGradient(0, 0, w, h * 0.92);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.20)');
      sheen.addColorStop(0.14, 'rgba(255, 255, 255, 0.07)');
      sheen.addColorStop(0.40, 'rgba(255, 255, 255, 0.015)');
      sheen.addColorStop(0.72, 'rgba(186, 214, 230, 0.02)');
      sheen.addColorStop(1, 'rgba(255, 255, 255, 0.06)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, w, h);

      const band = ctx.createLinearGradient(w * 0.02, 0, w * 0.70, h);
      band.addColorStop(0, 'rgba(255, 255, 255, 0)');
      band.addColorStop(0.38, 'rgba(255, 255, 255, 0.05)');
      band.addColorStop(0.48, 'rgba(255, 255, 255, 0.12)');
      band.addColorStop(0.58, 'rgba(255, 255, 255, 0.03)');
      band.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = band;
      ctx.fillRect(0, 0, w, h);

      const indexLabel = String(copy.num || '').replace(/[^\d]/g, '') || '01';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.font = '700 ' + Math.round(h * 0.58) + 'px "Inter Tight", Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(indexLabel, w - Math.round(w * 0.038), h - Math.round(h * 0.055));
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = hair * 1.05;
      ctx.lineCap = 'butt';
      const tick = Math.round(h * 0.028);
      const inset = Math.round(h * 0.028);
      [[inset, inset, 1, 1], [w - inset, inset, -1, 1], [inset, h - inset, 1, -1], [w - inset, h - inset, -1, -1]].forEach((c) => {
        ctx.beginPath();
        ctx.moveTo(c[0], c[1] + c[3] * tick);
        ctx.lineTo(c[0], c[1]);
        ctx.lineTo(c[0] + c[2] * tick, c[1]);
        ctx.stroke();
        const cx = c[0] + c[2] * Math.round(tick * 0.42);
        const cy = c[1] + c[3] * Math.round(tick * 0.42);
        const arm = Math.round(tick * 0.28);
        ctx.beginPath();
        ctx.moveTo(cx - arm, cy);
        ctx.lineTo(cx + arm, cy);
        ctx.moveTo(cx, cy - arm);
        ctx.lineTo(cx, cy + arm);
        ctx.stroke();
      });

      function measureLayout(scale) {
        const titleSize = Math.max(40, Math.round(94 * scale));
        const bodySize = Math.max(28, Math.round(54 * scale));
        const badgeSize = Math.max(20, Math.round(42 * scale));
        const subSize = Math.max(16, Math.round(32 * scale));
        const tagSize = Math.max(18, Math.round(38 * scale));
        const titleLH = Math.round(titleSize * 1.04);
        const bodyLH = Math.round(bodySize * 1.34);
        const barH = Math.round(badgeSize * 1.48);
        const tagH = Math.round(tagSize + 30 * scale);
        const tagPadX = Math.round(22 * scale + 8);
        const tagGapX = Math.round(16 * scale + 8);
        const tagGapY = Math.round(12 * scale + 6);

        ctx.font = '700 ' + titleSize + 'px "Inter Tight", Inter, sans-serif';
        if ('letterSpacing' in ctx) ctx.letterSpacing = (-titleSize * 0.03).toFixed(2) + 'px';
        const titleLines = wrapCanvasText(ctx, copy.title, innerW);
        if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

        ctx.font = '400 ' + bodySize + 'px Inter, sans-serif';
        const descLines = wrapCanvasText(ctx, copy.desc, bodyMax);

        ctx.font = '500 ' + tagSize + 'px "JetBrains Mono", monospace';
        const tagItems = (copy.tags || []).map((tag) => ({
          tag: tag,
          w: ctx.measureText(tag).width + tagPadX * 2
        }));
        const tagRows = balanceTagRows(tagItems, innerW, tagGapX);

        const minGaps = {
          afterBar: Math.round(12 * scale),
          afterHair: Math.round(16 * scale),
          afterTitle: Math.round(14 * scale),
          beforeTags: Math.round(16 * scale)
        };
        const contentH =
          padY + barH + minGaps.afterBar + hair + minGaps.afterHair +
          titleLines.length * titleLH + minGaps.afterTitle +
          descLines.length * bodyLH + minGaps.beforeTags +
          tagRows.length * tagH + Math.max(0, tagRows.length - 1) * tagGapY +
          padY;

        return {
          titleSize: titleSize,
          bodySize: bodySize,
          badgeSize: badgeSize,
          subSize: subSize,
          tagSize: tagSize,
          titleLH: titleLH,
          bodyLH: bodyLH,
          barH: barH,
          tagH: tagH,
          tagPadX: tagPadX,
          tagGapX: tagGapX,
          tagGapY: tagGapY,
          titleLines: titleLines,
          descLines: descLines,
          tagRows: tagRows,
          minGaps: minGaps,
          contentH: contentH
        };
      }

      let scale = 1;
      let layout = measureLayout(scale);
      while ((layout.contentH > h || layout.tagRows.length > 2) && scale > 0.74) {
        scale -= 0.025;
        layout = measureLayout(scale);
      }

      let slack = Math.max(0, h - layout.contentH);
      const lineCount = Math.max(1, layout.descLines.length);
      const leadCap = Math.round(layout.bodySize * 0.34);
      const leadAdd = Math.min(leadCap, Math.floor((slack * 0.46) / lineCount));
      layout.bodyLH += leadAdd;
      slack -= leadAdd * lineCount;
      const titleLeadAdd = Math.min(8, Math.floor(slack * 0.08));
      layout.titleLH += titleLeadAdd;
      slack -= titleLeadAdd * layout.titleLines.length;
      layout.minGaps.afterBar += Math.round(slack * 0.10);
      layout.minGaps.afterHair += Math.round(slack * 0.16);
      layout.minGaps.afterTitle += Math.round(slack * 0.22);
      layout.minGaps.beforeTags += Math.round(slack * 0.36);

      let y = padY;
      const badge = copy.num || '(01)';
      ctx.font = '600 ' + layout.badgeSize + 'px "JetBrains Mono", monospace';
      const badgeTextW = ctx.measureText(badge).width;
      const badgePadX = Math.round(layout.badgeSize * 0.48);
      const badgeW = badgeTextW + badgePadX * 2;
      canvasRoundRect(ctx, padX, y, badgeW, layout.barH, Math.round(layout.barH * 0.28));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.lineWidth = hair;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textBaseline = 'middle';
      ctx.fillText(badge, padX + badgePadX, y + layout.barH * 0.52);

      const splitX = padX + badgeW + Math.round(layout.badgeSize * 0.55);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = hair;
      ctx.beginPath();
      ctx.moveTo(splitX, y + layout.barH * 0.18);
      ctx.lineTo(splitX, y + layout.barH * 0.82);
      ctx.stroke();

      ctx.fillStyle = '#f2f2f6';
      ctx.font = '500 ' + layout.subSize + 'px "JetBrains Mono", monospace';
      ctx.fillText(copy.sub || '', splitX + Math.round(layout.badgeSize * 0.55), y + layout.barH * 0.54);
      ctx.textBaseline = 'top';

      y += layout.barH + layout.minGaps.afterBar;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = hair;
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(w - padX, y);
      ctx.stroke();

      y += layout.minGaps.afterHair;
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 ' + layout.titleSize + 'px "Inter Tight", Inter, sans-serif';
      if ('letterSpacing' in ctx) ctx.letterSpacing = (-layout.titleSize * 0.03).toFixed(2) + 'px';
      layout.titleLines.forEach((line) => {
        ctx.fillText(line, padX, y);
        y += layout.titleLH;
      });
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

      y += layout.minGaps.afterTitle;
      const tagBlockH = layout.tagRows.length * layout.tagH + Math.max(0, layout.tagRows.length - 1) * layout.tagGapY;
      const tagY = h - padY - tagBlockH;
      const bodyLimit = tagY - layout.minGaps.beforeTags;
      const maxBodyLH = layout.descLines.length
        ? Math.max(layout.bodySize + 4, Math.floor((bodyLimit - y) / layout.descLines.length))
        : layout.bodyLH;
      const bodyLH = Math.min(layout.bodyLH, maxBodyLH);
      const bodyBlockH = layout.descLines.length * bodyLH;
      const bodyFree = Math.max(0, bodyLimit - y - bodyBlockH);
      y += Math.round(bodyFree * 0.28);

      ctx.fillStyle = '#f4f4f6';
      ctx.font = '400 ' + layout.bodySize + 'px Inter, sans-serif';
      layout.descLines.forEach((line) => {
        ctx.fillText(line, padX, y);
        y += bodyLH;
      });

      ctx.font = '500 ' + layout.tagSize + 'px "JetBrains Mono", monospace';
      ctx.textBaseline = 'middle';
      let rowY = tagY;
      layout.tagRows.forEach((row) => {
        let tagX = padX;
        row.forEach((item) => {
          canvasRoundRect(ctx, tagX, rowY, item.w, layout.tagH, layout.tagH * 0.5);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(248, 250, 255, 0.72)';
          ctx.lineWidth = hair;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.fillText(item.tag, tagX + layout.tagPadX, rowY + layout.tagH * 0.54);
          tagX += item.w + layout.tagGapX;
        });
        rowY += layout.tagH + layout.tagGapY;
      });
      ctx.textBaseline = 'top';

      ctx.restore();

      canvasRoundRect(ctx, hair * 0.5, hair * 0.5, w - hair, h - hair, Math.max(2, radius - hair * 0.4));
      ctx.strokeStyle = 'rgba(244, 248, 252, 0.78)';
      ctx.lineWidth = hair * 1.15;
      ctx.stroke();
    }

    function makeSkillPanel(THREE, envMap, card, index) {
      const copy = readSkillCopy(card);
      const canvas = document.createElement('canvas');
      canvas.width = 1760;
      canvas.height = 768;
      paintSkillCanvas(canvas, copy);
      const texture = new THREE.CanvasTexture(canvas);
      texture.needsUpdate = true;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;

      const group = new THREE.Group();
      const glassMat = makeGlassMat(THREE, envMap);
      const glassGeo = new THREE.ExtrudeGeometry(roundedRectShape(THREE, PANEL_W, PANEL_H, PANEL_R), {
        depth: 0.018,
        bevelEnabled: false,
        curveSegments: 16,
        steps: 1
      });
      glassGeo.translate(0, 0, -0.012);
      const glass = new THREE.Mesh(glassGeo, glassMat);
      glass.renderOrder = PANEL_RENDER_ORDER;
      group.add(glass);

      const textMat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        opacity: 1
      });
      const text = new THREE.Mesh(new THREE.PlaneGeometry(PANEL_W, PANEL_H), textMat);
      text.position.z = 0.012;
      text.renderOrder = PANEL_RENDER_ORDER + 1;
      group.add(text);

      group.userData.topicIndex = index;
      group.traverse((child) => {
        child.userData.topicIndex = index;
      });

      return {
        group: group,
        glassMat: glassMat,
        textMat: textMat,
        canvas: canvas,
        texture: texture,
        copy: copy,
        topicIndex: index
      };
    }

    function panelWorldSize() {
      if (!boneCamera) {
        return { w: PANEL_W, h: PANEL_H, visW: 4, visH: 2.2, panelZ: 1.58, orbitRadius: 0.5 };
      }
      const narrow = boneCamera.aspect < 0.85;
      const distSeed = Math.max(0.8, boneCamera.position.z - (fittedSpineFrontZ + PANEL_SPINE_Z_MARGIN + 0.9));
      const visHSeed = 2 * Math.tan((boneCamera.fov * Math.PI) / 360) * distSeed;
      const visWSeed = visHSeed * boneCamera.aspect;
      const orbitRadius = narrow
        ? Math.max(visWSeed * 1.18, 0.54)
        : visWSeed * 0.50;
      const panelZ = fittedSpineFrontZ + PANEL_SPINE_Z_MARGIN + orbitRadius;
      const dist = Math.max(0.8, boneCamera.position.z - panelZ);
      const visH = 2 * Math.tan((boneCamera.fov * Math.PI) / 360) * dist;
      const visW = visH * boneCamera.aspect;
      const aspect = PANEL_H / PANEL_W;
      const w = narrow
        ? Math.min(visW * 0.90, (visH * 0.48) / aspect)
        : Math.min(visW * 0.54, (visH * 0.46) / aspect, 2.42);
      const h = w * aspect;
      return { w: w, h: h, visW: visW, visH: visH, panelZ: panelZ, orbitRadius: orbitRadius };
    }

    function panelFitScale() {
      return panelWorldSize().w / PANEL_W;
    }

    function repaintSkillPanels() {
      skillItems.forEach((item) => {
        if (!item.canvas || !item.texture) return;
        paintSkillCanvas(item.canvas, item.copy);
        item.texture.needsUpdate = true;
      });
    }

    function buildBoneScene() {
      if (!boneCanvas || typeof window.THREE === 'undefined') return false;
      const THREE = window.THREE;
      try {
        boneRenderer = new THREE.WebGLRenderer({
          canvas: boneCanvas,
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance'
        });
        boneRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        boneRenderer.setClearColor(0x000000, 0);

        boneScene = new THREE.Scene();
        boneCamera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
        boneCamera.position.set(0, 0, 6.2);

        studioTex = makeStudioCube(THREE);
        let envMap = studioTex;
        try {
          const cubeRT = new THREE.WebGLCubeRenderTarget(128, {
            format: THREE.RGBFormat,
            generateMipmaps: true,
            minFilter: THREE.LinearMipmapLinearFilter
          });
          cubeCam = new THREE.CubeCamera(0.25, 24, cubeRT);
          boneScene.add(cubeCam);
          envMap = cubeRT.texture;
          envReady = true;
        } catch (err) {
          cubeCam = null;
          envMap = studioTex;
        }

        const spineMat = makeIridMat(THREE, envMap);
        spineMat.side = THREE.DoubleSide;
        boneGroup = new THREE.Group();
        boneGroup.position.set(0, 0, 0);

        spineGroup = buildSpineColumn(THREE, spineMat);
        spineGroup.traverse((child) => {
          if (child.isMesh) child.renderOrder = SPINE_RENDER_ORDER;
        });
        boneGroup.add(spineGroup);
        fitSpineToViewport();
        const aura = buildSpineAura(THREE, spineGroup);
        if (aura) aura.renderOrder = SPINE_RENDER_ORDER;
        spineGroup.add(aura);

        panelGroup = new THREE.Group();
        topicCards.forEach((card, i) => {
          const panel = makeSkillPanel(THREE, envMap, card, i);
          panelGroup.add(panel.group);
          skillItems.push(panel);
        });
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(repaintSkillPanels).catch(() => {});
        }

        boneScene.add(boneGroup);
        boneScene.add(panelGroup);
        resizeBoneCanvas();
        updateCubeEnv();
        return true;
      } catch (err) {
        console.warn('[Bone stage] WebGL init failed:', err);
        boneRenderer = null;
        return false;
      }
    }

    function updateCubeEnv() {
      if (!cubeCam || !boneRenderer || !boneScene || !studioTex) return;
      const wasVisible = boneGroup ? boneGroup.visible : true;
      if (boneGroup) boneGroup.visible = false;
      boneScene.background = studioTex;
      cubeCam.update(boneRenderer, boneScene);
      boneScene.background = null;
      if (boneGroup) boneGroup.visible = wasVisible;
    }

    function resizeBoneCanvas() {
      if (!boneRenderer || !boneCamera || !boneCanvas) return;
      const parent = boneCanvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      const width = Math.max(1, Math.floor(w));
      const height = Math.max(1, Math.floor(h));
      boneRenderer.setSize(width, height, false);
      boneCamera.aspect = width / height;
      boneCamera.updateProjectionMatrix();
      fitSpineToViewport();
    }

    function updateSkillPose(p, t) {
      if (!boneCamera || !panelGroup) return;
      panelGroup.visible = !reduceMotion;
      if (reduceMotion) return;
      const layout = panelWorldSize();
      const fit = layout.w / PANEL_W;
      const narrow = boneCamera.aspect < 0.85;
      const angleStep = 1.25;
      const orbitRadius = layout.orbitRadius;
      const panelOrbitCenterZ = layout.panelZ;
      const scrollNorm = p / Math.max(1, TOTAL - 1);
      const panY = spinePanY(scrollNorm);
      const unplaced = skillItems.length && skillItems[0].group.position.z === 0;
      const ease = unplaced ? 1 : 0.12;
      skillItems.forEach((s, i) => {
        const slot = i - p;
        const abs = Math.abs(slot);
        const theta = slot * angleStep;
        const frontness = Math.cos(theta);
        const activeMix = Math.max(0, 1 - abs);
        const behind = Math.max(0, -frontness);
        const dim = Math.max(0.10, (1 - abs * 0.38) * (1 - behind * 0.58));
        const targetX = Math.sin(theta) * orbitRadius;
        const targetY = cardRestY(i) + panY + Math.sin(t * 0.42 + i * 0.7) * 0.012 * activeMix;
        const targetZ = panelOrbitCenterZ + Math.cos(theta) * orbitRadius;
        const faceCam = Math.max(0, frontness);
        const targetYaw = theta * (1 - faceCam * 0.78);
        const targetPitch = slot * 0.03;
        const targetScale = fit * (narrow ? 1.04 : 1.0) * (0.84 + Math.max(0, frontness) * 0.20);
        s.group.position.x += (targetX - s.group.position.x) * ease;
        s.group.position.y += (targetY - s.group.position.y) * ease;
        s.group.position.z += (targetZ - s.group.position.z) * ease;
        s.group.rotation.y += (targetYaw - s.group.rotation.y) * ease;
        s.group.rotation.x += (targetPitch - s.group.rotation.x) * ease;
        s.group.scale.x += (targetScale - s.group.scale.x) * ease;
        s.group.scale.y += (targetScale - s.group.scale.y) * ease;
        s.group.scale.z += (targetScale - s.group.scale.z) * ease;
        s.group.visible = abs < 2.65;
        s.group.renderOrder = PANEL_RENDER_ORDER;
        if (s.glassMat) {
          s.glassMat.uniforms.uActive.value = activeMix;
          s.glassMat.uniforms.uDim.value = dim;
          s.glassMat.depthTest = false;
        }
        if (s.textMat) {
          s.textMat.opacity = dim;
          s.textMat.depthTest = false;
        }
      });
    }

    function renderBoneFrame() {
      if (!boneRenderer || !boneScene || !boneCamera || !boneGroup || !boneAnimating) return;
      const t = (performance.now() - boneStart) * 0.001;
      const flow = reduceMotion ? 0 : 1;
      for (let i = 0; i < liquidMats.length; i++) {
        liquidMats[i].uniforms.uTime.value = t;
        liquidMats[i].uniforms.uFlow.value = flow;
      }
      boneGroup.rotation.y = parallaxX * 0.22;
      boneGroup.rotation.x = parallaxY * 0.08;
      if (spineGroup) {
        const scrollNorm = currentProgress / Math.max(1, TOTAL - 1);
        spineGroup.position.y = spinePanY(scrollNorm);
        if (reduceMotion) {
          spineGroup.rotation.y = 0;
          spineGroup.rotation.x = 0;
        } else {
          spineGroup.rotation.y = scrollNorm * Math.PI * 2 * 0.35;
          spineGroup.rotation.x = 0.03 + (-0.05 - 0.03) * scrollNorm;
        }
      }
      if (auraMat) {
        auraMat.uniforms.uTime.value = t;
        auraMat.uniforms.uDrift.value = reduceMotion ? 0 : 1;
      }
      updateSkillPose(currentProgress, t);
      frameCount += 1;
      if (envReady && frameCount % 3 === 0) updateCubeEnv();
      boneRenderer.render(boneScene, boneCamera);
    }

    const boneBuilt = buildBoneScene();
    if (boneBuilt && boneStage) boneStage.classList.add('is-webgl');
    if (boneStage && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        boneAnimating = entries.some((en) => en.isIntersecting);
        if (boneAnimating) {
          resizeBoneCanvas();
          updateCubeEnv();
        }
      }, { threshold: 0.08 });
      io.observe(boneStage);
    } else {
      boneAnimating = true;
    }

    function renderBoneStage(p) {
      const activeIdx = Math.max(0, Math.min(TOTAL - 1, Math.round(p)));
      if (activeIdx !== lastActiveIndex) {
        lastActiveIndex = activeIdx;
        const label = String(activeIdx + 1).padStart(2, '0');
        if (coreIndexEl) coreIndexEl.textContent = label;
        if (ctrlCounterEl) ctrlCounterEl.innerHTML = `<b>${label}</b> / ${String(TOTAL).padStart(2, '0')}`;
        topicCards.forEach((card, idx) => {
          const on = idx === activeIdx;
          card.classList.toggle('is-active', on);
          card.setAttribute('aria-current', on ? 'true' : 'false');
          card.style.transform = '';
          card.style.opacity = '';
        });
        if (prevBtn) prevBtn.disabled = activeIdx === 0;
        if (nextBtn) nextBtn.disabled = activeIdx === TOTAL - 1;
      }
      if (ctrlFillEl) {
        ctrlFillEl.style.width = `${((p / (TOTAL - 1)) * 100).toFixed(1)}%`;
      }
      if (scrollCueEl) {
        scrollCueEl.style.opacity = p > 0.15 ? '0.45' : '1';
      }
    }

    function tick() {
      const ease = reduceMotion ? 1 : 0.12;
      currentProgress += (targetProgress - currentProgress) * ease;
      renderBoneStage(currentProgress);
      if (!reduceMotion) {
        parallaxX += (targetCursorX - parallaxX) * 0.08;
        parallaxY += (targetCursorY - parallaxY) * 0.08;
      }
      if (boneBuilt) renderBoneFrame();
      requestAnimationFrame(tick);
    }

    if (boneCanvas && typeof window.THREE !== 'undefined') {
      const raycaster = new window.THREE.Raycaster();
      const pointer = new window.THREE.Vector2();
      boneCanvas.addEventListener('click', (e) => {
        if (!boneCamera || !panelGroup || reduceMotion) return;
        const rect = boneCanvas.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
        raycaster.setFromCamera(pointer, boneCamera);
        const hits = raycaster.intersectObjects(panelGroup.children, true);
        for (let i = 0; i < hits.length; i++) {
          const idx = hits[i].object.userData.topicIndex;
          if (typeof idx === 'number' && idx !== lastActiveIndex) {
            scrollToIndex(idx);
            if (globalTriggerShatter) globalTriggerShatter(0.75);
            break;
          }
        }
      });
    }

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

    runway.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' && lastActiveIndex < TOTAL - 1) {
        e.preventDefault();
        scrollToIndex(lastActiveIndex + 1);
        if (globalTriggerShatter) globalTriggerShatter(0.75);
      } else if (e.key === 'ArrowLeft' && lastActiveIndex > 0) {
        e.preventDefault();
        scrollToIndex(lastActiveIndex - 1);
        if (globalTriggerShatter) globalTriggerShatter(0.75);
      }
    });

    targetProgress = computeScrollProgress();
    currentProgress = targetProgress;
    renderBoneStage(currentProgress);
    if (boneBuilt) updateSkillPose(currentProgress, 0);
    requestAnimationFrame(tick);
  }
  initBoneCapabilities();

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
        if (!e.target.closest('a, .term-action')) {
          termInput.focus();
        }
      });
    }

    const SCORE_MIN = 5;
    const SCORE_MIN_SINGLE = 4;
    const SCORE_GAP = 3;
    const STOPWORDS = new Set([
      'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
      'am', 'do', 'does', 'did', 'have', 'has', 'had', 'can', 'could', 'would', 'should',
      'will', 'shall', 'may', 'might', 'must',
      'i', 'you', 'he', 'him', 'his', 'she', 'her', 'hers', 'it', 'its', 'we', 'they', 'them', 'their', 'theirs',
      'me', 'my', 'mine', 'your', 'yours', 'our', 'ours',
      'what', 'who', 'whom', 'whose', 'which', 'when', 'where', 'why', 'how',
      'tell', 'about', 'know', 'please', 'just', 'really', 'any', 'some', 'such',
      'of', 'for', 'to', 'from', 'in', 'on', 'at', 'by', 'with', 'and', 'or', 'nor',
      'if', 'that', 'this', 'these', 'those', 'there', 'here', 'then', 'than',
      'get', 'got', 'give', 'show', 'make', 'made',
      'not', 'no', 'only', 'also', 'too', 'very', 'so', 'up', 'out', 'off', 'down',
      'into', 'over', 'all', 'both', 'each', 'more', 'most', 'own', 'same', 'still', 'yet'
    ]);

    const COMMAND_KEYS = ['help', 'about', 'whoami', 'skills', 'projects', 'contact', 'clear'];

    function levenshtein(a, b) {
      const m = a.length;
      const n = b.length;
      if (!m) return n;
      if (!n) return m;
      const row = new Array(n + 1);
      for (let j = 0; j <= n; j++) row[j] = j;
      for (let i = 1; i <= m; i++) {
        let prev = row[0];
        row[0] = i;
        for (let j = 1; j <= n; j++) {
          const tmp = row[j];
          const cost = a[i - 1] === b[j - 1] ? 0 : 1;
          row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + cost);
          prev = tmp;
        }
      }
      return row[n];
    }

    function fuzzyEqualsToken(token, keyword) {
      if (!token || !keyword) return false;
      if (token === keyword) return true;
      const tLen = token.length;
      const kLen = keyword.length;
      if (tLen < 4 && kLen < 4) return false;
      const ref = tLen >= kLen ? token : keyword;
      const other = tLen >= kLen ? keyword : token;
      const maxDist = ref.length >= 7 ? 2 : 1;
      return levenshtein(token, keyword) <= maxDist;
    }

    function fuzzyCommandKey(key) {
      if (!key || COMMAND_KEYS.includes(key)) return key;
      const first = key.split(/\s+/)[0];
      for (let i = 0; i < COMMAND_KEYS.length; i++) {
        const cmd = COMMAND_KEYS[i];
        if (fuzzyEqualsToken(first, cmd) || fuzzyEqualsToken(key, cmd)) return cmd;
      }
      if (key.startsWith('ls')) return 'projects';
      if (fuzzyEqualsToken(first, 'projects') || fuzzyEqualsToken(first, 'project')) return 'projects';
      if (fuzzyEqualsToken(first, 'contact') || fuzzyEqualsToken(first, 'cotact')) return 'contact';
      if (fuzzyEqualsToken(first, 'skills') || fuzzyEqualsToken(first, 'skils')) return 'skills';
      if (fuzzyEqualsToken(first, 'android') || fuzzyEqualsToken(first, 'andoid')) return null;
      return key;
    }

    function scrollToTarget(target) {
      if (!target) return;
      if (target.startsWith('#')) {
        const el = document.querySelector(target);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (/^https?:\/\//i.test(target)) {
        window.open(target, '_blank', 'noopener');
      } else {
        window.open(target, '_blank', 'noopener noreferrer');
      }
    }

    function withAction(lines, label, target) {
      const out = lines.slice();
      out.push({ type: 'action', label, target });
      return out;
    }

    const commands = {
      help: () => [
        { type: 'info', text: 'Ask in plain English — or use classic commands:' },
        { type: 'muted', text: '  help, about, whoami, skills, projects | ls, contact, clear' },
        { type: 'muted', text: '  Examples: “Who are you?”, “Do you know Android?”, “How can I reach you?”' },
        { type: 'action', label: 'View About →', target: '#about' }
      ],
      about: () => withAction([
        { type: 'highlight', text: 'Syed Ridwan Ahmed Fahim — Custom Web Developer & UI Designer' },
        { type: 'text', text: "I'm a CSE graduate shipping bespoke websites and UI systems on a Data Science foundation. Client work: responsive, maintainable frontends. Side builds: DeskBuddy (Electron + Win32), Lunaria (Android + Windows), Gear Club (ARM64 IL2CPP preservation)." }
      ], 'View About →', '#about'),
      whoami: () => commands.about(),
      skills: () => withAction([
        { type: 'highlight', text: 'Technical stack I work with:' },
        { type: 'text', text: '• Web & UI: custom sites, React, Node.js, HTML/CSS, WebGL / Three.js, WordPress' },
        { type: 'text', text: '• Desktop & native: Electron, PixiJS v8, Win32 (koffi), uiohook-napi, Tauri 2' },
        { type: 'text', text: '• Android: Kotlin, Jetpack Compose, Material 3, Media3' },
        { type: 'text', text: '• Systems: ARM64, Smali / Dalvik, IL2CPP, Apktool, ADB' },
        { type: 'text', text: '• Data & AI: Python, Pandas, NumPy, Scikit-learn, agentic AI workflows' }
      ], 'Explore Capabilities →', '#what-i-do'),
      projects: () => withAction([
        { type: 'highlight', text: 'Selected work — drag the carousel or open a case study:' },
        { type: 'link', text: '• Nexus Gear — E-Commerce', url: 'https://nexus-gear.onrender.com' },
        { type: 'link', text: '• Brick Smasher 67 — Canvas arcade', url: 'https://brick67.vercel.app' },
        { type: 'link', text: '• Retro Racing — 2.5D racer', url: 'https://retro-racing-game.vercel.app' },
        { type: 'link', text: '• Chat-EXE — Real-time chat', url: 'https://chat-exe.onrender.com' },
        { type: 'link', text: '• Neon Snake — WebGL arcade', url: 'https://neon-snake-swart-beta.vercel.app' },
        { type: 'link', text: '• UNO Online — multiplayer cards', url: 'https://uno-six-iota.vercel.app' },
        { type: 'link', text: '• DeskBuddy — Electron + Win32 companion', url: 'Projects/DeskBuddy.html' },
        { type: 'link', text: '• Lunaria v3.0.2 — Android + Windows music', url: 'Projects/lunaria-showcase.html' },
        { type: 'link', text: '• Gear Club — Android 17 / ARM64 patch', url: 'Projects/Gear%20club.html' },
        { type: 'link', text: '• Wireless Monitor — Windows battery dashboard', url: 'Projects/Wireless.html' },
        { type: 'link', text: '• Athena v1.0.3 — Windows visualizer & kinetic lyrics', url: 'Projects/athena-showcase.html' }
      ], 'Open Projects →', '#work'),
      contact: () => withAction([
        { type: 'info', text: 'Reach me directly:' },
        { type: 'link', text: '• Email: Fahimrr3@gmail.com', url: 'mailto:Fahimrr3@gmail.com' },
        { type: 'link', text: '• GitHub: github.com/DragonzEMP', url: 'https://github.com/DragonzEMP' },
        { type: 'link', text: '• Facebook: fb.com/ridwonahmed.fahim', url: 'https://www.facebook.com/ridwonahmed.fahim' },
        { type: 'text', text: 'Based in Dhaka, Bangladesh (UTC+6) · open to remote work & research.' }
      ], 'Go to Contact →', '#contact'),
      clear: () => '__CLEAR__'
    };

    const topics = [
      {
        id: 'identity',
        phrases: [
          ['who', 'are', 'you'], ['who', 'is', 'fahim'], ['introduce', 'yourself'],
          ['about', 'you'], ['your', 'name'], ['whoami']
        ],
        keywords: { fahim: 4, ridwan: 3, developer: 2, designer: 2, portfolio: 2, yourself: 4 },
        reply: () => withAction([
          { type: 'text', text: "I'm Syed Ridwan Ahmed Fahim — a custom web developer & UI designer with a Computer Science & Engineering background and a Data Science focus. I ship client websites and build native/desktop tools on the side." }
        ], 'View About →', '#about')
      },
      {
        id: 'education',
        phrases: [
          ['your', 'education'], ['where', 'study'], ['what', 'degree'],
          ['did', 'study'], ['what', 'study'], ['his', 'major'], ['her', 'major'],
          ['computer', 'science'], ['cse', 'graduate'], ['east', 'west', 'university'],
          ['went', 'university'], ['went', 'college'], ['university', 'degree']
        ],
        keywords: {
          degree: 4, university: 5, college: 5, bachelor: 4, bsc: 5, graduate: 4, education: 4,
          engineering: 3, cse: 6, major: 6, study: 5, studied: 5, campus: 3, academic: 3,
          ewu: 7, science: 3, informatics: 3
        },
        reply: () => withAction([
          { type: 'text', text: "I'm a B.Sc. graduate in Computer Science & Engineering (CSE) — with a strong Data Science focus and a foundation in software engineering. That's the degree line you'll see in my About section, alongside research in analytics, NLP, and health informatics." }
        ], 'View About →', '#about')
      },
      {
        id: 'stats',
        phrases: [
          ['how', 'many', 'projects'], ['years', 'experience'], ['portfolio', 'stats'],
          ['research', 'papers'], ['client', 'sites']
        ],
        keywords: { stats: 4, numbers: 3, experience: 3, builds: 4, papers: 4, research: 3, clients: 3, stacks: 3 },
        reply: () => withAction([
          { type: 'text', text: 'Quick numbers from this portfolio: 10+ end-to-end builds (web, Android, Win32, games), 30+ client sites & UIs delivered, 3+ academic research papers (analytics, NLP & health informatics), and 5+ stacks/platforms I ship on regularly.' }
        ], 'View About →', '#about')
      },
      {
        id: 'location',
        phrases: [
          ['where', 'live'], ['where', 'based'], ['your', 'location'],
          ['time', 'zone'], ['remote', 'work']
        ],
        keywords: { dhaka: 5, bangladesh: 5, location: 4, timezone: 4, utc: 3, remote: 3, based: 2 },
        reply: () => withAction([
          { type: 'text', text: "I'm based in Dhaka, Bangladesh (UTC+6) and work remotely as a web developer — available for freelance projects, collaboration, and research-minded roles." }
        ], 'Go to Contact →', '#contact')
      },
      {
        id: 'contact',
        phrases: [
          ['how', 'reach'], ['how', 'contact'], ['hire', 'you'],
          ['your', 'email'], ['get', 'touch'], ['collaborate']
        ],
        keywords: { contact: 5, cotact: 5, email: 4, hire: 5, reach: 4, message: 3, inbox: 3, github: 3, facebook: 3 },
        reply: () => commands.contact()
      },
      {
        id: 'capabilities',
        phrases: [
          ['what', 'do'], ['what', 'can', 'do'], ['services', 'offer'],
          ['capabilities'], ['what', 'i', 'do']
        ],
        keywords: { capabilities: 5, services: 4, freelance: 3, wordpress: 2, interfaces: 2 },
        reply: () => withAction([
          { type: 'text', text: 'I craft bespoke websites & full-stack platforms, UI systems, Electron/Win32 desktop overlays, native Android apps, systems/reverse-engineering work, and Data Science / ML prototypes — scroll the orbital showcase for all six lanes.' }
        ], 'Explore Capabilities →', '#what-i-do')
      },
      {
        id: 'skills',
        phrases: [
          ['tech', 'stack'], ['what', 'skills'], ['what', 'technologies'],
          ['programming', 'languages'], ['tools', 'use']
        ],
        keywords: { skills: 5, skils: 5, stack: 4, react: 3, python: 3, kotlin: 3, javascript: 3, electron: 3, three: 2, node: 2 },
        reply: () => commands.skills()
      },
      {
        id: 'android',
        phrases: [
          ['know', 'android'], ['android', 'developer'], ['kotlin', 'compose'],
          ['jetpack', 'compose'], ['mobile', 'app']
        ],
        keywords: { android: 6, andoid: 6, kotlin: 5, compose: 4, jetpack: 4, material3: 4, media3: 3, mobile: 2 },
        reply: () => withAction([
          { type: 'text', text: 'Yes — I build native Android with Kotlin, Jetpack Compose, Material 3, Media3, and Clean Architecture. Lunaria is my flagship cross-platform music app (Android + Windows).' },
          { type: 'link', text: '• Lunaria case study', url: 'Projects/lunaria-showcase.html' }
        ], 'Explore Capabilities →', '#what-i-do')
      },
      {
        id: 'desktop',
        phrases: [
          ['desktop', 'apps'], ['desktop', 'applications'], ['built', 'desktop'],
          ['electron', 'apps'], ['windows', 'apps'], ['win32']
        ],
        keywords: { desktop: 6, electron: 5, win32: 5, windows: 3, overlay: 4, tauri: 4, pixijs: 3 },
        reply: () => withAction([
          { type: 'text', text: 'Desktop is a core lane for me: DeskBuddy is an Electron + PixiJS v8 + Win32 (koffi/uiohook) click-through companion; Athena is a Tauri 2 + Rust WASAPI visualizer with kinetic lyrics; Wireless Monitor is a Tauri 2 + React peripheral battery dashboard; Lunaria also ships a Windows desktop build with sync & remote control.' },
          { type: 'link', text: '• DeskBuddy', url: 'Projects/DeskBuddy.html' },
          { type: 'link', text: '• Athena', url: 'Projects/athena-showcase.html' },
          { type: 'link', text: '• Wireless Monitor', url: 'Projects/Wireless.html' }
        ], 'Open Projects →', '#work')
      },
      {
        id: 'data_ml',
        phrases: [
          ['data', 'science'], ['machine', 'learning'], ['ml', 'projects'],
          ['pandas', 'numpy'], ['research', 'focus']
        ],
        keywords: { data: 4, science: 3, ml: 4, machine: 3, learning: 3, sklearn: 4, pandas: 4, nlp: 4, analytics: 3 },
        reply: () => withAction([
          { type: 'text', text: 'My Data Science lane covers Python, Pandas, NumPy, Scikit-learn, and research in predictive analytics, NLP, and health informatics (3+ academic papers). I also use agentic AI IDE workflows daily to ship faster.' }
        ], 'Explore Capabilities →', '#what-i-do')
      },
      {
        id: 'web',
        phrases: [
          ['wordpress'], ['web', 'developer'], ['custom', 'websites'],
          ['full', 'stack'], ['react', 'projects']
        ],
        keywords: { wordpress: 5, website: 4, websites: 4, frontend: 4, webgl: 3, canvas: 2, vercel: 2 },
        reply: () => withAction([
          { type: 'text', text: 'I build custom WordPress themes, responsive marketing sites, React/Node full-stack apps, and playful WebGL/Canvas experiences — Nexus Gear, Chat-EXE, and the arcade titles in my carousel are live examples.' }
        ], 'Open Projects →', '#work')
      },
      {
        id: 'systems',
        phrases: [
          ['reverse', 'engineering'], ['arm64'], ['smali'], ['il2cpp'],
          ['gear', 'club'], ['apk', 'patch']
        ],
        keywords: { reverse: 4, engineering: 3, smali: 5, il2cpp: 5, arm64: 5, apktool: 4, adb: 3, patching: 4 },
        reply: () => withAction([
          { type: 'text', text: 'I diagnose Android runtime issues with ADB, patch Smali/JNI bridges, and work ARM64 / IL2CPP toolchains — Gear Club is a documented Android 17 preservation patch.' },
          { type: 'link', text: '• Gear Club case study', url: 'Projects/Gear%20club.html' }
        ], 'Open Projects →', '#work')
      },
      {
        id: 'projects_overview',
        phrases: [
          ['your', 'projects'], ['show', 'projects'], ['list', 'projects'],
          ['what', 'built'], ['portfolio', 'work'], ['projects', 'build'], ['projects', 'built']
        ],
        keywords: { projects: 5, project: 4, projecs: 5, portfolio: 3, carousel: 3, work: 2, showcases: 3 },
        reply: () => commands.projects()
      },
      {
        id: 'deskbuddy',
        phrases: [['desk', 'buddy'], ['deskbuddy']],
        keywords: { deskbuddy: 8, desk: 2, buddy: 2, pixijs: 2, koffi: 2 },
        reply: () => withAction([
          { type: 'text', text: 'DeskBuddy is my Electron + Vite control panel paired with a native Win32 click-through overlay — PixiJS v8 sprites, koffi DWM transparency, and uiohook-napi for OS-wide input hooks.' },
          { type: 'link', text: '• Open DeskBuddy case study', url: 'Projects/DeskBuddy.html' }
        ], 'Open Projects →', '#work')
      },
      {
        id: 'lunaria',
        phrases: [['lunaria'], ['music', 'app'], ['android', 'windows', 'music']],
        keywords: { lunaria: 8, music: 3, media3: 2, compose: 2 },
        reply: () => withAction([
          { type: 'text', text: 'Lunaria v3.0.2 is my cross-platform music ecosystem — Jetpack Compose + Media3 on Android, Tauri 2 + sync/remote on Windows, Wi-Fi library pairing, and shared neon design tokens.' },
          { type: 'link', text: '• Open Lunaria showcase', url: 'Projects/lunaria-showcase.html' }
        ], 'Open Projects →', '#work')
      },
      {
        id: 'gear_club',
        phrases: [['gear', 'club']],
        keywords: { gear: 4, club: 4, racing: 2 },
        reply: () => withAction([
          { type: 'text', text: 'Gear Club documents an Android 17 compatibility effort — Smali/JNI fixes, ARM64 binary work, and IL2CPP tooling to keep a legacy Unity title playable.' },
          { type: 'link', text: '• Open Gear Club write-up', url: 'Projects/Gear%20club.html' }
        ], 'Open Projects →', '#work')
      },
      {
        id: 'wireless',
        phrases: [['wireless', 'monitor'], ['battery', 'dashboard']],
        keywords: { wireless: 5, monitor: 4, battery: 3, tauri: 3 },
        reply: () => withAction([
          { type: 'text', text: 'Wireless Monitor is a Windows utility that surfaces peripheral battery levels — built with Tauri 2, React, and a C++17 backend.' },
          { type: 'link', text: '• Open Wireless Monitor', url: 'Projects/Wireless.html' }
        ], 'Open Projects →', '#work')
      },
      {
        id: 'athena',
        phrases: [['athena'], ['music', 'visualizer'], ['kinetic', 'lyrics'], ['wasapi']],
        keywords: { athena: 8, visualizer: 4, lyrics: 3, wasapi: 4, lrclib: 3, screensaver: 2 },
        reply: () => withAction([
          { type: 'text', text: 'Athena v1.0.3 is my Windows-only music visualizer — WASAPI loopback audio, neon edge overlay, fullscreen kinetic lyrics (LRCLIB), multi-monitor blackout, and Spotify / YouTube Music bridges. Built with Tauri 2 and Rust.' },
          { type: 'link', text: '• Open Athena showcase', url: 'Projects/athena-showcase.html' }
        ], 'Open Projects →', '#work')
      }
    ];

    function normalizeInput(raw) {
      return String(raw || '')
        .toLowerCase()
        .replace(/[^\w\s+#.-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function tokenize(norm) {
      if (!norm) return [];
      return norm.split(' ').filter(t => t.length > 0 && !STOPWORDS.has(t));
    }

    function normIncludesPhrase(norm, seq) {
      if (!seq.length) return false;
      const words = norm.split(' ').filter(Boolean);
      let i = 0;
      for (let w = 0; w < words.length; w++) {
        if (words[w] === seq[i]) {
          i++;
          if (i === seq.length) return true;
        }
      }
      return false;
    }

    function keywordMatchScore(token, key, weight) {
      if (!token || !key) return 0;
      if (token === key) return weight;
      if (token.includes(key) || key.includes(token)) return Math.max(1, Math.floor(weight * 0.65));
      if (fuzzyEqualsToken(token, key)) return Math.max(2, Math.floor(weight * 0.85));
      return 0;
    }

    function scoreTopic(topic, norm, tokens) {
      let score = 0;

      (topic.phrases || []).forEach(seq => {
        const phrase = seq.join(' ');
        if (phrase.length > 2 && (norm.includes(phrase) || normIncludesPhrase(norm, seq))) {
          score += 12 + seq.length * 2;
        }
      });

      if (topic.id === 'education' && normIncludesPhrase(norm, ['east', 'west'])) {
        score += 14;
      }
      if (topic.id === 'education' && (norm.includes('ewu') || tokens.includes('ewu'))) {
        score += 12;
      }

      Object.keys(topic.keywords || {}).forEach(key => {
        const w = topic.keywords[key];
        if (norm.includes(key)) score += w;
        tokens.forEach(t => {
          score += keywordMatchScore(t, key, w);
        });
      });

      if (topic.id === 'identity' && (norm.includes('who are you') || norm.includes('who is fahim'))) {
        score += 10;
      }
      if (topic.id === 'education' && (normIncludesPhrase(norm, ['study']) || normIncludesPhrase(norm, ['major']))) {
        score += 6;
      }
      if (topic.id === 'contact' && (normIncludesPhrase(norm, ['contact']) || normIncludesPhrase(norm, ['reach']))) {
        score += 5;
      }
      if (topic.id === 'projects_overview' && normIncludesPhrase(norm, ['projects'])) {
        score += 4;
      }
      return score;
    }

    function matchNaturalLanguage(raw) {
      const norm = normalizeInput(raw);
      if (!norm) return null;
      const tokens = tokenize(norm);

      const ranked = topics
        .map(t => ({ topic: t, score: scoreTopic(t, norm, tokens) }))
        .filter(r => r.score > 0)
        .sort((a, b) => b.score - a.score);

      if (!ranked.length) return fallbackReply();

      const best = ranked[0];
      const second = ranked[1];
      const singleIntent = !second || second.score < SCORE_MIN_SINGLE;
      const minRequired = singleIntent ? SCORE_MIN_SINGLE : SCORE_MIN;

      if (best.score < minRequired) return fallbackReply();
      if (second && best.score - second.score < SCORE_GAP && second.score >= minRequired && !singleIntent) {
        return fallbackReply();
      }
      return best.topic.reply();
    }

    function fallbackReply() {
      return [
        { type: 'text', text: "The information you're looking for isn't available here yet, but feel free to contact me directly!" },
        { type: 'action', label: 'Contact Me →', target: '#contact' }
      ];
    }

    function resolveCommandKey(raw) {
      let key = String(raw || '').trim().toLowerCase();
      if (key.startsWith('/')) key = key.slice(1).trim();
      if (key === 'ls' || key === 'ls -la' || key === 'ls -a') return 'projects';
      return fuzzyCommandKey(key) || key;
    }

    function appendOutput(lines, cmd) {
      const block = document.createElement('div');
      block.className = 'term-entry';

      const promptLine = document.createElement('div');
      promptLine.className = 'term-line term-prompt-line';
      promptLine.innerHTML = `<span class="term-ps1">$</span> <span class="term-cmd-text">${escapeHtml(cmd)}</span>`;
      block.appendChild(promptLine);

      if (lines && lines.length > 0) {
        lines.forEach(item => {
          if (item.type === 'action') {
            const row = document.createElement('div');
            row.className = 'term-line term-action-row';
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'term-action';
            btn.textContent = item.label || 'Go →';
            const target = item.target || '#contact';
            btn.addEventListener('click', (e) => {
              e.preventDefault();
              e.stopPropagation();
              scrollToTarget(target);
            });
            row.appendChild(btn);
            block.appendChild(row);
            return;
          }

          const outLine = document.createElement('div');
          outLine.className = `term-line term-${item.type || 'text'}`;
          if (item.url) {
            outLine.innerHTML = `<a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="term-link">${escapeHtml(item.text)}</a>`;
          } else if (item.text) {
            outLine.textContent = item.text;
          }
          block.appendChild(outLine);
        });
      }

      termHistory.appendChild(block);
      if (termBody) termBody.scrollTop = termBody.scrollHeight;
    }

    function execute(rawCmd) {
      const displayCmd = String(rawCmd || '').trim();
      if (!displayCmd) return;

      const key = resolveCommandKey(displayCmd);
      if (key === 'clear') {
        termHistory.innerHTML = '';
        termInput.value = '';
        return;
      }

      let lines;
      if (commands[key]) {
        const res = commands[key]();
        if (res === '__CLEAR__') {
          termHistory.innerHTML = '';
          termInput.value = '';
          return;
        }
        lines = res;
      } else {
        lines = matchNaturalLanguage(displayCmd);
      }

      appendOutput(lines, displayCmd);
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
  const WEB3FORMS_ACCESS_KEY = '';
  const CONTACT_EMAIL = 'Fahimrr3@gmail.com';

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {}
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function initDhakaClock() {
    const el = document.getElementById('localTimeVal');
    if (!el) return;

    function tick() {
      try {
        el.textContent = new Date().toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Dhaka',
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
      } catch (e) {}
    }

    tick();
    setInterval(tick, 1000);
  }
  initDhakaClock();

  function initContact() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const copyBtn = document.getElementById('copyEmailBtn');
    const copyTextEl = document.getElementById('copyText');
    const nameInput = document.getElementById('c-name');
    const emailInput = document.getElementById('c-email');
    const msgInput = document.getElementById('c-msg');
    const agreeInput = document.getElementById('c-agree');
    const countEl = document.getElementById('c-count');
    const flName = document.getElementById('fl-name');
    const flEmail = document.getElementById('fl-email');
    const flMessage = document.getElementById('fl-message');
    const flConsent = document.getElementById('fl-consent');
    const submitBtn = document.getElementById('contactSubmitBtn');
    const resetBtn = document.getElementById('contactResetBtn');
    const submitErr = document.getElementById('contactSubmitErr');

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function hideSubmitErr() {
      if (submitErr) {
        submitErr.style.display = 'none';
        submitErr.textContent = '';
      }
    }

    function showSubmitErr(msg) {
      if (submitErr) {
        submitErr.textContent = msg;
        submitErr.style.display = 'block';
      }
    }

    function updateMsgCount() {
      if (!msgInput || !countEl) return;
      const n = msgInput.value.length;
      countEl.textContent = `${n} / 1000`;
      countEl.classList.toggle('warn', n >= 900);
    }

    function validateForm() {
      let valid = true;

      const nameVal = (nameInput && nameInput.value.trim()) || '';
      const emailVal = (emailInput && emailInput.value.trim()) || '';
      const msgVal = (msgInput && msgInput.value.trim()) || '';
      const agreed = agreeInput && agreeInput.checked;

      if (flName) {
        const bad = nameVal.length < 2;
        flName.classList.toggle('bad', bad);
        if (bad) valid = false;
      }

      if (flEmail) {
        const bad = !EMAIL_RE.test(emailVal);
        flEmail.classList.toggle('bad', bad);
        if (bad) valid = false;
      }

      if (flMessage) {
        const bad = msgVal.length < 10 || msgVal.length > 1000;
        flMessage.classList.toggle('bad', bad);
        if (bad) valid = false;
      }

      if (flConsent) {
        flConsent.classList.toggle('bad', !agreed);
        if (!agreed) valid = false;
      }

      return valid;
    }

    function clearFieldError(field) {
      if (field === 'name' && flName) flName.classList.remove('bad');
      if (field === 'email' && flEmail) flEmail.classList.remove('bad');
      if (field === 'message' && flMessage) flMessage.classList.remove('bad');
      if (field === 'consent' && flConsent) flConsent.classList.remove('bad');
    }

    function openMailtoFallback(name, email, message) {
      const subject = encodeURIComponent(`Portfolio message from ${name}`);
      const body = encodeURIComponent(
        `From: ${name} <${email}>\n\n${message}\n\n---\nSent via portfolio contact form.`
      );
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    }

    async function sendViaWeb3Forms(name, email, message) {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          name,
          email,
          message,
          subject: `Portfolio message from ${name}`
        })
      });
      const data = await res.json().catch(() => ({}));
      return res.ok && data.success === true;
    }

    function finishSuccess() {
      form.classList.add('sent');
      if (globalTriggerShatter) globalTriggerShatter(1.6);
    }

    if (copyBtn && copyTextEl) {
      copyBtn.addEventListener('click', async () => {
        const ok = await copyTextToClipboard(CONTACT_EMAIL);
        if (ok) {
          copyTextEl.textContent = 'Copied!';
          copyBtn.classList.add('done');
          setTimeout(() => {
            copyTextEl.textContent = 'Copy';
            copyBtn.classList.remove('done');
          }, 2000);
        } else {
          copyTextEl.textContent = 'Copy failed';
          setTimeout(() => {
            copyTextEl.textContent = 'Copy';
          }, 2000);
        }
      });
    }

    if (nameInput) nameInput.addEventListener('input', () => clearFieldError('name'));
    if (emailInput) emailInput.addEventListener('input', () => clearFieldError('email'));
    if (msgInput) {
      msgInput.addEventListener('input', () => {
        updateMsgCount();
        clearFieldError('message');
      });
      updateMsgCount();
    }
    if (agreeInput) agreeInput.addEventListener('change', () => clearFieldError('consent'));

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        form.classList.remove('sent');
        form.reset();
        [flName, flEmail, flMessage, flConsent].forEach((el) => {
          if (el) el.classList.remove('bad');
        });
        hideSubmitErr();
        updateMsgCount();
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideSubmitErr();
      if (!validateForm()) return;
      if (!submitBtn) return;

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const msgVal = msgInput.value.trim();

      const origHTML = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Sending...</span>';

      let delivered = false;
      try {
        if (WEB3FORMS_ACCESS_KEY) {
          delivered = await sendViaWeb3Forms(nameVal, emailVal, msgVal);
        }
        if (!delivered) {
          openMailtoFallback(nameVal, emailVal, msgVal);
          delivered = true;
        }
      } catch (err) {
        try {
          openMailtoFallback(nameVal, emailVal, msgVal);
          delivered = true;
        } catch (e2) {
          delivered = false;
        }
      }

      submitBtn.disabled = false;
      submitBtn.innerHTML = origHTML;

      if (delivered) {
        finishSuccess();
      } else {
        showSubmitErr('Could not send your message. Please email Fahimrr3@gmail.com directly.');
      }
    });
  }
  initContact();

})();
