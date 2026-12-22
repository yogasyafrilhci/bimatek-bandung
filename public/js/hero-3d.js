import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function hasWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function createRoundedPanelGeometry(width, height, depth, radius = 0.16) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 4,
    curveSegments: 12
  });
  geo.center();
  return geo;
}

export function initHero3D() {
  const heroSection = document.querySelector('.hero');
  const container = document.getElementById('hero-canvas-wrap');
  if (!heroSection || !container) return;

  if (prefersReducedMotion() || !hasWebGLSupport()) {
    heroSection.classList.add('hero--fallback');
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    heroSection.classList.add('hero--fallback');
    return;
  }

  const isMobile = window.innerWidth < 768;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / Math.max(container.clientHeight, 1),
    0.1,
    100
  );
  camera.position.set(0, 0, isMobile ? 10.5 : 8.8);

  // Studio reflection environment for crisp frosted-violet crystal glass on light canvas
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const ambient = new THREE.AmbientLight(0xffffff, 1.1);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
  keyLight.position.set(5, 7, 8);
  scene.add(keyLight);

  const purpleLight = new THREE.PointLight(0x5b21b6, 22, 24, 1.5);
  purpleLight.position.set(3.4, 1.6, 3.6);
  scene.add(purpleLight);

  const blueRim = new THREE.PointLight(0xa78bfa, 14, 22, 1.6);
  blueRim.position.set(-3.8, -1.8, 2.8);
  scene.add(blueRim);

  // Light-editorial frosted crystal & deep-purple translucent monoliths
  const smokedGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xede9fe),
    metalness: 0.06,
    roughness: 0.14,
    transmission: 0.72,
    thickness: 0.85,
    ior: 1.48,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    attenuationColor: new THREE.Color(0x5b21b6),
    attenuationDistance: 2.6,
    transparent: true
  });

  const purpleTintGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x4c1d95),
    metalness: 0.14,
    roughness: 0.12,
    transmission: 0.56,
    thickness: 0.8,
    ior: 1.5,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    attenuationColor: new THREE.Color(0x7c3aed),
    attenuationDistance: 1.8,
    transparent: true
  });

  const edgeLineMat = new THREE.LineBasicMaterial({
    color: 0x6d28d9,
    transparent: true,
    opacity: 0.24
  });

  const group = new THREE.Group();
  // Position slightly right on desktop so left side holds typography cleanly
  group.position.set(isMobile ? 0 : 1.7, isMobile ? -0.3 : 0.1, 0);
  scene.add(group);

  const specs = isMobile
    ? [
        { w: 2.3, h: 3.0, d: 0.18, pos: [0.4, 0.3, 0], rot: [0.15, -0.35, -0.14], mat: smokedGlassMat, speed: 0.65 },
        { w: 1.5, h: 2.0, d: 0.14, pos: [-1.1, -0.8, 0.7], rot: [-0.1, 0.4, 0.18], mat: purpleTintGlassMat, speed: 0.9 },
        { w: 1.1, h: 1.4, d: 0.12, pos: [1.5, -1.1, 1.1], rot: [0.22, -0.25, 0.12], mat: smokedGlassMat, speed: 1.1 }
      ]
    : [
        { w: 2.6, h: 3.4, d: 0.22, pos: [0.5, 0.25, 0], rot: [0.14, -0.36, -0.12], mat: smokedGlassMat, speed: 0.55 },
        { w: 1.75, h: 2.3, d: 0.16, pos: [-1.45, -0.75, 0.85], rot: [-0.12, 0.42, 0.16], mat: purpleTintGlassMat, speed: 0.8 },
        { w: 1.35, h: 1.85, d: 0.14, pos: [2.15, -1.15, 0.9], rot: [0.24, -0.22, 0.1], mat: smokedGlassMat, speed: 0.95 },
        { w: 1.15, h: 1.5, d: 0.12, pos: [2.35, 1.45, -0.5], rot: [-0.18, -0.45, -0.22], mat: purpleTintGlassMat, speed: 0.72 },
        { w: 0.95, h: 1.25, d: 0.1, pos: [-1.75, 1.4, -0.7], rot: [0.2, 0.32, 0.28], mat: smokedGlassMat, speed: 1.05 }
      ];

  const panels = specs.map((s, idx) => {
    const geo = createRoundedPanelGeometry(s.w, s.h, s.d, 0.18);
    const mesh = new THREE.Mesh(geo, s.mat);
    mesh.position.set(...s.pos);
    mesh.rotation.set(...s.rot);

    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 22), edgeLineMat);
    mesh.add(edges);

    group.add(mesh);
    return {
      mesh,
      basePos: new THREE.Vector3(...s.pos),
      baseRot: new THREE.Euler(...s.rot),
      speed: s.speed,
      phase: idx * 1.35
    };
  });

  // Subtle floating dust / micro-light particles
  const particleCount = isMobile ? 40 : 85;
  const pPositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 14;
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 9;
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 6;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xc4b5fd,
    size: 0.032,
    transparent: true,
    opacity: 0.55
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // Pointer interaction (smooth damped tilt)
  const targetPointer = { x: 0, y: 0 };
  const currentPointer = { x: 0, y: 0 };
  let hoverBoost = 0;

  window.addEventListener(
    'pointermove',
    (e) => {
      targetPointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetPointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true }
  );

  document.querySelectorAll('.hero .btn').forEach((btn) => {
    btn.addEventListener('mouseenter', () => {
      hoverBoost = 1;
    });
    btn.addEventListener('mouseleave', () => {
      hoverBoost = 0;
    });
  });

  // Pause rendering when hero is scrolled out of view
  let isVisible = true;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(heroSection);
  }

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    const t = clock.getElapsedTime();
    currentPointer.x += (targetPointer.x - currentPointer.x) * 0.05;
    currentPointer.y += (targetPointer.y - currentPointer.y) * 0.05;

    group.rotation.y = currentPointer.x * 0.24;
    group.rotation.x = -currentPointer.y * 0.16;

    const boostScale = 1 + hoverBoost * 0.03;
    group.scale.lerp(new THREE.Vector3(boostScale, boostScale, boostScale), 0.06);

    purpleLight.intensity = 18 + Math.sin(t * 1.4) * 3 + hoverBoost * 6;
    purpleLight.position.x = 3.2 + currentPointer.x * 1.2;
    purpleLight.position.y = 1.4 + currentPointer.y * 0.9;

    for (const p of panels) {
      p.mesh.position.y = p.basePos.y + Math.sin(t * p.speed + p.phase) * 0.18;
      p.mesh.rotation.z = p.baseRot.z + Math.cos(t * p.speed * 0.7 + p.phase) * 0.04;
      p.mesh.rotation.y = p.baseRot.y + Math.sin(t * p.speed * 0.5 + p.phase) * 0.06;
    }

    particles.rotation.y = t * 0.025;
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });
}

export function initAmbient3D(containerId = 'ambient-3d-wrap') {
  const container = document.getElementById(containerId);
  if (!container || prefersReducedMotion() || !hasWebGLSupport() || window.innerWidth < 768) {
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / Math.max(container.clientHeight, 1),
    0.1,
    50
  );
  camera.position.z = 6;

  const light1 = new THREE.PointLight(0x8b5cf6, 14, 18);
  light1.position.set(3, 2, 4);
  scene.add(light1);

  const light2 = new THREE.PointLight(0x38bdf8, 8, 18);
  light2.position.set(-3, -2, 3);
  scene.add(light2);

  const geo = new THREE.OctahedronGeometry(1.55, 0);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x161428,
    roughness: 0.12,
    metalness: 0.35,
    clearcoat: 1,
    wireframe: false
  });
  const prism = new THREE.Mesh(geo, mat);
  prism.position.set(2.4, 0, -1);
  const wire = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.45 })
  );
  prism.add(wire);
  scene.add(prism);

  let visible = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.05 }
    ).observe(container);
  }

  const clock = new THREE.Clock();
  function tick() {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = clock.getElapsedTime();
    prism.rotation.y = t * 0.25;
    prism.rotation.x = Math.sin(t * 0.35) * 0.25;
    prism.position.y = Math.sin(t * 0.7) * 0.2;
    renderer.render(scene, camera);
  }
  tick();
}
