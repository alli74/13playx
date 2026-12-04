import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface HeroFigurine3DProps {
  imageSrc: string;
  alt: string;
  ariaLabel: string;
  onActivate: () => void;
}

const _dummyObj = new THREE.Object3D();
const _moteColor = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function buildSculptDepthMaps(img: HTMLImageElement): {
  displacementMap: THREE.DataTexture;
  normalMap: THREE.DataTexture;
} {
  const w = 192;
  const h = 288;
  const offscreen = document.createElement('canvas');
  offscreen.width = w;
  offscreen.height = h;
  const ctx = offscreen.getContext('2d');
  if (!ctx) {
    const fallback = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1);
    fallback.needsUpdate = true;
    return { displacementMap: fallback, normalMap: fallback };
  }

  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  const pixels = ctx.getImageData(0, 0, w, h).data;

  const total = w * h;
  const dist = new Float32Array(total);
  const lum = new Float32Array(total);
  const INF = 1e6;

  for (let i = 0; i < total; i++) {
    const idx = i * 4;
    const a = pixels[idx + 3];
    dist[i] = a > 28 ? INF : 0;
    lum[i] = (0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2]) / 255;
  }

  // Two-pass Chamfer 3-4 distance transform for smooth volumetric silhouette inflation
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let d = dist[i];
      if (d === 0) continue;
      if (x > 0) d = Math.min(d, dist[i - 1] + 1);
      if (y > 0) d = Math.min(d, dist[i - w] + 1);
      if (x > 0 && y > 0) d = Math.min(d, dist[i - w - 1] + 1.414);
      if (x < w - 1 && y > 0) d = Math.min(d, dist[i - w + 1] + 1.414);
      dist[i] = d;
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      let d = dist[i];
      if (d === 0) continue;
      if (x < w - 1) d = Math.min(d, dist[i + 1] + 1);
      if (y < h - 1) d = Math.min(d, dist[i + w] + 1);
      if (x < w - 1 && y < h - 1) d = Math.min(d, dist[i + w + 1] + 1.414);
      if (x > 0 && y < h - 1) d = Math.min(d, dist[i + w - 1] + 1.414);
      dist[i] = d;
    }
  }

  // Convert distance to semi-spherical sculptural height + subtle local relief
  const height = new Float32Array(total);
  const maxRadius = 32;
  for (let y = 0; y < h; y++) {
    const vBottomBoost = y > h * 0.78 ? 1.16 : 1.0; // cylindrical speaker base volume
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (dist[i] <= 0) {
        height[i] = 0;
        continue;
      }
      const t = Math.min(1, dist[i] / maxRadius);
      const spherical = Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t)));
      const microRelief = (lum[i] - 0.45) * 0.075;
      height[i] = Math.max(0, Math.min(1.15, spherical * vBottomBoost + microRelief));
    }
  }

  // Smooth 3x3 box pass twice so displaced mesh & normals are silky smooth
  const smoothed = new Float32Array(total);
  for (let pass = 0; pass < 2; pass++) {
    const src = pass === 0 ? height : smoothed;
    const dst = pass === 0 ? smoothed : height;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (dist[i] <= 0) {
          dst[i] = 0;
          continue;
        }
        dst[i] =
          (src[i - w - 1] +
            src[i - w] +
            src[i - w + 1] +
            src[i - 1] +
            src[i] * 2 +
            src[i + 1] +
            src[i + w - 1] +
            src[i + w] +
            src[i + w + 1]) /
          10;
      }
    }
  }

  const dispBytes = new Uint8Array(total * 4);
  const normBytes = new Uint8Array(total * 4);
  const normalStrength = 4.2;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const idx = i * 4;
      const val = Math.round(Math.min(1, height[i]) * 255);
      dispBytes[idx] = val;
      dispBytes[idx + 1] = val;
      dispBytes[idx + 2] = val;
      dispBytes[idx + 3] = 255;

      const xL = x > 0 ? height[i - 1] : height[i];
      const xR = x < w - 1 ? height[i + 1] : height[i];
      const yU = y > 0 ? height[i - w] : height[i];
      const yD = y < h - 1 ? height[i + w] : height[i];

      let nx = (xL - xR) * normalStrength;
      let ny = (yD - yU) * normalStrength;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;

      normBytes[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      normBytes[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      normBytes[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      normBytes[idx + 3] = 255;
    }
  }

  const displacementMap = new THREE.DataTexture(dispBytes, w, h, THREE.RGBAFormat);
  displacementMap.flipY = true;
  displacementMap.minFilter = THREE.LinearFilter;
  displacementMap.magFilter = THREE.LinearFilter;
  displacementMap.needsUpdate = true;

  const normalMap = new THREE.DataTexture(normBytes, w, h, THREE.RGBAFormat);
  normalMap.flipY = true;
  normalMap.minFilter = THREE.LinearFilter;
  normalMap.magFilter = THREE.LinearFilter;
  normalMap.needsUpdate = true;

  return { displacementMap, normalMap };
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
    grad.addColorStop(0.45, 'rgba(168, 240, 0, 0.14)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function HeroFigurine3D({ imageSrc, alt, ariaLabel, onActivate }: HeroFigurine3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onActivateRef = useRef(onActivate);
  onActivateRef.current = onActivate;

  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const interactionRef = useRef({
    targetYaw: 0,
    targetPitch: 0,
    hovering: false,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragStartYaw: 0,
    dragStartPitch: 0,
    movedDist: 0,
  });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    let isSoftwareGl = false;

    try {
      isSoftwareGl = detectSoftwareWebGL();
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.9;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const initWidth = Math.max(120, container.clientWidth);
    const initHeight = Math.max(160, container.clientHeight);
    renderer.setSize(initWidth, initHeight, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Zero-dependency procedural studio environment map (used subtly on metallic pedestal)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, initWidth / initHeight, 0.1, 30);
    camera.position.set(0, 0.04, 5.75);
    camera.lookAt(0, -0.06, 0);

    // Calibrated Studio Lighting Rig (prevents blown-out white highlights)
    const hemiLight = new THREE.HemisphereLight(0xeef2ff, 0x18181b, 0.42);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 0.65);
    keyLight.position.set(2.8, 3.2, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xa8f000, 1.35, 10, 1.6);
    rimLight.position.set(-2.4, 1.1, -2.1);
    scene.add(rimLight);

    // Master showcase group
    const showcaseGroup = new THREE.Group();
    showcaseGroup.position.set(0, 0.06, 0);
    scene.add(showcaseGroup);

    // Composite 3D Studio Turntable Pedestal Group
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, -1.48, -0.02);
    showcaseGroup.add(pedestalGroup);

    const disposables: Array<{ dispose: () => void }> = [envTarget];

    const baseGeo = new THREE.CylinderGeometry(1.06, 1.16, 0.14, 48);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x16161a,
      metalness: 0.88,
      roughness: 0.26,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.07;
    pedestalGroup.add(baseMesh);
    disposables.push(baseGeo, baseMat);

    const deckGeo = new THREE.CylinderGeometry(0.95, 0.98, 0.04, 48);
    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x24242b,
      metalness: 0.72,
      roughness: 0.34,
    });
    const deckMesh = new THREE.Mesh(deckGeo, deckMat);
    deckMesh.position.y = 0.01;
    pedestalGroup.add(deckMesh);
    disposables.push(deckGeo, deckMat);

    const neonRingGeo = new THREE.TorusGeometry(0.99, 0.018, 16, 64);
    const neonRingMat = new THREE.MeshStandardMaterial({
      color: 0xa8f000,
      emissive: 0xa8f000,
      emissiveIntensity: 1.6,
      roughness: 0.2,
      metalness: 0.3,
    });
    const neonRingMesh = new THREE.Mesh(neonRingGeo, neonRingMat);
    neonRingMesh.rotation.x = Math.PI / 2;
    neonRingMesh.position.y = 0.012;
    pedestalGroup.add(neonRingMesh);
    disposables.push(neonRingGeo, neonRingMat);

    // Rotating precision turntable ticks via InstancedMesh
    const tickCount = 36;
    const tickGeo = new THREE.BoxGeometry(0.018, 0.012, 0.065);
    const tickMat = new THREE.MeshStandardMaterial({
      color: 0xa8f000,
      emissive: 0xa8f000,
      emissiveIntensity: 0.65,
      metalness: 0.6,
      roughness: 0.3,
    });
    const tickInstanced = new THREE.InstancedMesh(tickGeo, tickMat, tickCount);
    for (let i = 0; i < tickCount; i++) {
      const ang = (i / tickCount) * Math.PI * 2;
      const r = 1.07;
      _dummyObj.position.set(Math.cos(ang) * r, 0.008, Math.sin(ang) * r);
      _dummyObj.rotation.set(0, -ang, 0);
      _dummyObj.scale.set(1, 1, i % 3 === 0 ? 1.55 : 0.85);
      _dummyObj.updateMatrix();
      tickInstanced.setMatrixAt(i, _dummyObj.matrix);
    }
    tickInstanced.instanceMatrix.needsUpdate = true;
    tickInstanced.computeBoundingSphere();
    pedestalGroup.add(tickInstanced);
    disposables.push(tickGeo, tickMat);

    // Contact shadow plane grounding the pedestal
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(2.9, 2.9);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.145;
    pedestalGroup.add(shadowPlane);
    disposables.push(shadowTex, shadowGeo, shadowMat);

    // Subtle perimeter 3D studio dust motes (kept outside central silhouette)
    const moteCount = 16;
    const moteGeo = new THREE.SphereGeometry(0.018, 8, 8);
    const moteMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.42,
    });
    const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    const moteSeeds = Array.from({ length: moteCount }, (_, i) => ({
      angle: (i / moteCount) * Math.PI * 2,
      radius: 1.28 + (i % 4) * 0.16,
      yOffset: -1.1 + ((i * 0.42) % 2.3),
      speed: (i % 2 === 0 ? 1 : -1) * (0.2 + (i % 4) * 0.06),
      scale: 0.5 + (i % 3) * 0.25,
    }));
    moteSeeds.forEach((s, i) => {
      _moteColor.setHex(i % 3 === 0 ? 0xa8f000 : 0xffe4b5);
      motes.setColorAt(i, _moteColor);
    });
    if (motes.instanceColor) motes.instanceColor.needsUpdate = true;
    motes.frustumCulled = false;
    showcaseGroup.add(motes);
    disposables.push(moteGeo, moteMat);

    // Load figurine image & construct 3D volumetric displacement mesh
    let cancelled = false;
    let sculptMesh: THREE.Mesh | null = null;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;
    img.onload = () => {
      if (cancelled) return;
      const colorTex = new THREE.Texture(img);
      colorTex.colorSpace = THREE.SRGBColorSpace;
      colorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      colorTex.needsUpdate = true;

      const { displacementMap, normalMap } = buildSculptDepthMaps(img);

      // 84x126 mesh keeps silhouette edges crisp while giving silky volumetric extrusion
      const sculptGeo = new THREE.PlaneGeometry(1.92, 2.88, 84, 126);
      const sculptMat = new THREE.MeshStandardMaterial({
        color: 0xd4d4d8,
        map: colorTex,
        emissiveMap: colorTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.42,
        alphaTest: 0.16,
        transparent: true,
        displacementMap,
        displacementScale: 0.34,
        displacementBias: -0.02,
        normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.82,
        metalness: 0.02,
        envMapIntensity: 0.18,
        side: THREE.DoubleSide,
      });

      sculptMesh = new THREE.Mesh(sculptGeo, sculptMat);
      sculptMesh.position.set(0, -0.02, -0.02);
      showcaseGroup.add(sculptMesh);
      disposables.push(colorTex, displacementMap, normalMap, sculptGeo, sculptMat);

      if (!isSoftwareGl) {
        try {
          renderer.compile(scene, camera);
        } catch {
          // Ignore compile prewarm failures on constrained GPUs
        }
      }
      setWebglReady(true);
    };
    img.onerror = () => {
      if (!cancelled) setWebglFailed(true);
    };

    // Context loss & restoration listeners
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglReady(false);
    };
    const onContextRestored = () => {
      setWebglReady(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // ResizeObserver keeps canvas razor-sharp across mobile/tablet/desktop breakpoints
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(100, entry.contentRect.width);
      const h = Math.max(140, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    // Animation loop with software-WebGL pacing & zero GC
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let currentYaw = 0;
    let currentPitch = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (cancelled) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick(now: number) {
      if (cancelled) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += prefersReducedMotion ? 0 : dt;

      const inter = interactionRef.current;
      // Smooth continuous showcase turntable sway even before touch/mouse input
      const autoYaw = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.85) * 0.24;
      const autoPitch = prefersReducedMotion ? 0 : Math.cos(elapsed * 0.65) * 0.05;

      const desiredYaw =
        inter.hovering || inter.dragging ? inter.targetYaw : autoYaw;
      const desiredPitch =
        inter.hovering || inter.dragging ? inter.targetPitch : autoPitch;

      currentYaw = THREE.MathUtils.damp(currentYaw, desiredYaw, 6, dt);
      currentPitch = THREE.MathUtils.damp(currentPitch, desiredPitch, 6, dt);

      showcaseGroup.rotation.y = currentYaw;
      showcaseGroup.rotation.x = currentPitch;
      if (sculptMesh && !prefersReducedMotion) {
        sculptMesh.position.y = -0.02 + Math.sin(elapsed * 1.4) * 0.028;
      }

      // Rotate studio turntable ticks & sweep key light gently for volumetric sheen
      tickInstanced.rotation.y = elapsed * 0.22;
      keyLight.position.x = 2.6 + Math.sin(elapsed * 0.7) * 0.9;
      rimLight.position.x = -2.2 + Math.cos(elapsed * 0.6) * 0.7;

      // Update orbiting 3D motes
      for (let i = 0; i < moteCount; i++) {
        const s = moteSeeds[i];
        const a = s.angle + elapsed * s.speed;
        _dummyObj.position.set(
          Math.cos(a) * s.radius,
          s.yOffset + Math.sin(elapsed * 1.1 + i) * 0.08,
          Math.sin(a) * s.radius * 0.68
        );
        _dummyObj.rotation.set(0, 0, 0);
        const pulse = s.scale * (0.8 + 0.25 * Math.sin(elapsed * 2.2 + i));
        _dummyObj.scale.setScalar(pulse);
        _dummyObj.updateMatrix();
        motes.setMatrixAt(i, _dummyObj.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposables.forEach((d) => {
        try {
          d.dispose();
        } catch {
          // Ignore double-dispose
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [imageSrc]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const inter = interactionRef.current;
    inter.dragging = true;
    inter.dragStartX = e.clientX;
    inter.dragStartY = e.clientY;
    inter.dragStartYaw = inter.targetYaw;
    inter.dragStartPitch = inter.targetPitch;
    inter.movedDist = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const inter = interactionRef.current;
    if (e.pointerType === 'mouse' && !inter.dragging) {
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      inter.hovering = true;
      inter.targetYaw = THREE.MathUtils.clamp(nx * 0.72, -0.38, 0.38);
      inter.targetPitch = THREE.MathUtils.clamp(ny * 0.26, -0.14, 0.14);
      return;
    }

    if (inter.dragging) {
      const dx = e.clientX - inter.dragStartX;
      const dy = e.clientY - inter.dragStartY;
      inter.movedDist = Math.hypot(dx, dy);
      inter.targetYaw = THREE.MathUtils.clamp(inter.dragStartYaw + dx * 0.0045, -0.4, 0.4);
      inter.targetPitch = THREE.MathUtils.clamp(inter.dragStartPitch + dy * 0.0022, -0.15, 0.15);
    }
  };

  const handlePointerUp = () => {
    interactionRef.current.dragging = false;
  };

  const handlePointerLeave = () => {
    const inter = interactionRef.current;
    inter.hovering = false;
    inter.dragging = false;
    inter.targetYaw = 0;
    inter.targetPitch = 0;
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      onClick={() => {
        if (interactionRef.current.movedDist < 7) {
          onActivateRef.current();
        }
        interactionRef.current.movedDist = 0;
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onActivateRef.current();
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      style={{ touchAction: 'pan-y' }}
      className="relative w-full h-full cursor-grab active:cursor-grabbing select-none focus-visible:outline-white rounded-2xl"
    >
      {/* Crisp studio fallback visible instantly until WebGL frame compiles (or if WebGL unavailable) */}
      <div
        aria-hidden={webglReady}
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 pointer-events-none ${
          webglReady && !webglFailed ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <img
          src={imageSrc}
          alt={alt}
          decoding="async"
          fetchPriority="high"
          className="hero-3d-float max-h-[94%] w-auto object-contain"
          style={{
            filter: 'drop-shadow(0 24px 24px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 20px rgba(168, 240, 0, 0.14))',
          }}
        />
      </div>

      {/* Dedicated isolated WebGL mount container */}
      {!webglFailed && (
        <div
          ref={mountRef}
          className={`relative w-full h-full transition-opacity duration-300 ${
            webglReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}

export default HeroFigurine3D;
