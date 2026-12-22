/* ==========================================================================
   BIMATEK — Interactive Shared WebGL GLB Viewer for Bento Grid 3D Assets
   Uses ONE shared Three.js WebGLRenderer & cached GLB models for 60fps hover
   rotation, gentle floating motion, and zero idle GPU overhead.
   ========================================================================== */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function shouldEnableInteractiveGLB() {
  if (window.innerWidth < 900) return false;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

let sharedRenderer = null;
let sharedScene = null;
let sharedCamera = null;
let sharedLoader = null;
let activeStage = null;
let activeModel = null;
let rafId = null;
let clock = null;
const modelCache = new Map();
const loadingPromises = new Map();
const pointerOffset = { x: 0, y: 0, targetX: 0, targetY: 0 };

function ensureRenderer() {
  if (sharedRenderer) return true;
  try {
    sharedRenderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    return false;
  }
  sharedRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  sharedRenderer.toneMappingExposure = 1.12;
  sharedRenderer.outputColorSpace = THREE.SRGBColorSpace;
  sharedRenderer.domElement.className = 'bento-3d-webgl-canvas';

  sharedScene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(sharedRenderer);
  sharedScene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const ambient = new THREE.AmbientLight(0xffffff, 0.85);
  sharedScene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
  keyLight.position.set(-3.2, 4.2, 3.8);
  sharedScene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xeef2ff, 0.9);
  fillLight.position.set(3.5, 2.2, 2.5);
  sharedScene.add(fillLight);

  const purpleRim = new THREE.DirectionalLight(0x8b5cf6, 1.45);
  purpleRim.position.set(2.2, 2.8, -3.5);
  sharedScene.add(purpleRim);

  sharedCamera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  sharedCamera.position.set(0, 0.85, 3.6);
  sharedCamera.lookAt(0, 0, 0);

  sharedLoader = new GLTFLoader();
  clock = new THREE.Clock();
  return true;
}

function loadGlbModel(url) {
  if (modelCache.has(url)) return Promise.resolve(modelCache.get(url));
  if (loadingPromises.has(url)) return loadingPromises.get(url);

  const promise = new Promise((resolve, reject) => {
    sharedLoader.load(
      url,
      (gltf) => {
        const wrapper = new THREE.Group();
        const root = gltf.scene;

        // Normalize bounding box & center cleanly
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const scale = 1.65 / maxDim;
        root.scale.setScalar(scale);
        root.position.sub(center.multiplyScalar(scale));

        wrapper.add(root);
        // Consistent 3/4 initial viewing angle matching Blender studio renders
        wrapper.userData.baseRotY = -0.58;
        wrapper.userData.baseRotX = 0.08;
        modelCache.set(url, wrapper);
        loadingPromises.delete(url);
        resolve(wrapper);
      },
      undefined,
      (err) => {
        loadingPromises.delete(url);
        reject(err);
      }
    );
  });

  loadingPromises.set(url, promise);
  return promise;
}

function stopLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function renderLoop() {
  if (!activeStage || !activeModel || !sharedRenderer) {
    stopLoop();
    return;
  }
  rafId = requestAnimationFrame(renderLoop);

  const t = clock.getElapsedTime();
  pointerOffset.x += (pointerOffset.targetX - pointerOffset.x) * 0.08;
  pointerOffset.y += (pointerOffset.targetY - pointerOffset.y) * 0.08;

  // Gentle continuous turntable sway + pointer-reactive tilt + soft floating
  activeModel.rotation.y =
    activeModel.userData.baseRotY + Math.sin(t * 1.15) * 0.28 + pointerOffset.x * 0.45;
  activeModel.rotation.x =
    activeModel.userData.baseRotX + pointerOffset.y * 0.22;
  activeModel.position.y = Math.sin(t * 2.1) * 0.045;

  sharedRenderer.render(sharedScene, sharedCamera);
}

async function activateStage(stageEl) {
  const glbUrl = stageEl.dataset.glb;
  const host = stageEl.querySelector('.bento-3d-canvas-host');
  if (!glbUrl || !host) return;
  if (!ensureRenderer()) return;

  activeStage = stageEl;
  pointerOffset.targetX = 0;
  pointerOffset.targetY = 0;

  try {
    const model = await loadGlbModel(glbUrl);
    if (activeStage !== stageEl) return;

    // Clear previous model from scene
    if (activeModel && activeModel.parent === sharedScene) {
      sharedScene.remove(activeModel);
    }

    activeModel = model;
    sharedScene.add(activeModel);

    const w = Math.max(host.clientWidth || stageEl.clientWidth || 180, 120);
    const h = Math.max(host.clientHeight || stageEl.clientHeight || 180, 120);
    sharedRenderer.setSize(w, h, false);
    sharedCamera.aspect = w / h;
    sharedCamera.updateProjectionMatrix();

    if (sharedRenderer.domElement.parentNode !== host) {
      host.innerHTML = '';
      host.appendChild(sharedRenderer.domElement);
    }

    clock.start();
    sharedRenderer.render(sharedScene, sharedCamera);
    stageEl.classList.add('is-glb-active');
    stopLoop();
    renderLoop();
  } catch {
    // Graceful fallback: keep crisp Blender studio WebP visible
    stageEl.classList.remove('is-glb-active');
  }
}

function deactivateStage(stageEl) {
  if (activeStage === stageEl) {
    activeStage = null;
    stopLoop();
  }
  stageEl.classList.remove('is-glb-active');
}

function bindBentoStages() {
  if (!shouldEnableInteractiveGLB()) return;

  document.querySelectorAll('.bento-tile--has-3d').forEach((tile) => {
    if (tile.dataset.glbBound === '1') return;
    const stage = tile.querySelector('.bento-tile__media-3d[data-glb]');
    if (!stage) return;
    tile.dataset.glbBound = '1';

    tile.addEventListener('mouseenter', () => {
      activateStage(stage);
    });

    tile.addEventListener('mousemove', (e) => {
      if (activeStage !== stage) return;
      const rect = tile.getBoundingClientRect();
      pointerOffset.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerOffset.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });

    tile.addEventListener('mouseleave', () => {
      deactivateStage(stage);
    });
  });
}

export function initBento3D() {
  bindBentoStages();
  window.addEventListener('bimatek:bento-ready', bindBentoStages);
}
