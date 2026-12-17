"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface ServiceCoinSpec {
  label: string;
  icon: string;
  glow: string;
}

function createCoinFaceTexture(
  label: string,
  accentHex: string,
  iconUrl: string,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const drawFace = (img?: HTMLImageElement) => {
    // Rich radial gradient base
    const grad = ctx.createRadialGradient(180, 160, 24, 256, 256, 256);
    grad.addColorStop(0, "#FFFFFF");
    grad.addColorStop(0.72, "#FFF8E9");
    grad.addColorStop(1, accentHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle colored inner ring
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 256, 224, 0, Math.PI * 2);
    ctx.stroke();

    if (img) {
      const size = 210;
      ctx.drawImage(img, 256 - size / 2, 232 - size / 2, size, size);
    }

    ctx.fillStyle = "#18181b";
    ctx.font = "700 34px Outfit, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 256, 384);
  };

  drawFace();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    drawFace(img);
    tex.needsUpdate = true;
  };
  img.src = iconUrl;

  return tex;
}

function buildRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  segments: number,
  width: number,
  thickness: number,
) {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const halfW = width / 2;
  const halfT = thickness / 2;

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const p = curve.getPointAt(u);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    // Cross-section with 4 corners around the curve point
    // Twist slightly along the ribbon for that sculptural wave look
    const twist = Math.sin(u * Math.PI * 1.4) * 0.45;
    const cosT = Math.cos(twist);
    const sinT = Math.sin(twist);

    const side = new THREE.Vector3()
      .addScaledVector(B, cosT)
      .addScaledVector(N, sinT)
      .normalize();
    const up = new THREE.Vector3()
      .addScaledVector(N, cosT)
      .addScaledVector(B, -sinT)
      .normalize();

    const v0 = p.clone().addScaledVector(side, -halfW).addScaledVector(up, halfT);
    const v1 = p.clone().addScaledVector(side, halfW).addScaledVector(up, halfT);
    const v2 = p.clone().addScaledVector(side, halfW).addScaledVector(up, -halfT);
    const v3 = p.clone().addScaledVector(side, -halfW).addScaledVector(up, -halfT);

    positions.push(
      v0.x, v0.y, v0.z,
      v1.x, v1.y, v1.z,
      v2.x, v2.y, v2.z,
      v3.x, v3.y, v3.z,
    );
    normals.push(
      up.x, up.y, up.z,
      up.x, up.y, up.z,
      -up.x, -up.y, -up.z,
      -up.x, -up.y, -up.z,
    );
    uvs.push(u, 0, u, 1, u, 1, u, 0);
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 4;
    const b = (i + 1) * 4;
    // Top face
    indices.push(a + 0, a + 1, b + 1, a + 0, b + 1, b + 0);
    // Bottom face
    indices.push(a + 2, a + 3, b + 3, a + 2, b + 3, b + 2);
    // Side 1
    indices.push(a + 1, a + 2, b + 2, a + 1, b + 2, b + 1);
    // Side 2
    indices.push(a + 3, a + 0, b + 0, a + 3, b + 0, b + 3);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export default function Hero3DRibbon({
  services,
  activeIndex,
}: {
  services: ServiceCoinSpec[];
  activeIndex: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeIdxRef = useRef(activeIndex);
  activeIdxRef.current = activeIndex;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.set(0, 0.6, 15.5);
    camera.lookAt(0, -0.4, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const hemi = new THREE.HemisphereLight(0xfffcf5, 0xdfd3bc, 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff6e6, 2.0);
    keyLight.position.set(-6, 9, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.1);
    rimLight.position.set(8, 3, -6);
    scene.add(rimLight);

    const world = new THREE.Group();
    scene.add(world);

    // 1. Sculpted sweeping 3D ribbon wave across the lower Hero
    const ribbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-12.5, -1.65, -1.2),
      new THREE.Vector3(-7.0, -1.25, 0.8),
      new THREE.Vector3(-1.2, -3.55, 1.6),
      new THREE.Vector3(4.6, -2.55, -0.4),
      new THREE.Vector3(11.8, -0.65, -1.8),
    ]);

    const ribbonGeo = buildRibbonGeometry(ribbonCurve, 140, 1.25, 0.09);
    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4ead4,
      roughness: 0.28,
      metalness: 0.14,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
      side: THREE.DoubleSide,
    });
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    world.add(ribbonMesh);

    // 2. Sleek 3D Portal Ring at top-left (coins emerge from here)
    const portalGroup = new THREE.Group();
    portalGroup.position.set(-5.6, 2.95, 0.6);
    portalGroup.rotation.x = Math.PI * 0.42;
    portalGroup.rotation.y = 0.28;
    world.add(portalGroup);

    const portalGeo = new THREE.TorusGeometry(0.92, 0.18, 24, 64);
    const portalMat = new THREE.MeshPhysicalMaterial({
      color: 0xfffdf8,
      roughness: 0.22,
      metalness: 0.18,
      clearcoat: 0.8,
    });
    const portalMesh = new THREE.Mesh(portalGeo, portalMat);
    portalGroup.add(portalMesh);

    const portalInnerGeo = new THREE.RingGeometry(0.1, 0.78, 48);
    const portalInnerMat = new THREE.MeshBasicMaterial({
      color: 0x0098fd,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
    });
    const portalInner = new THREE.Mesh(portalInnerGeo, portalInnerMat);
    portalGroup.add(portalInner);

    // 3. 3D Glossy Service Coins gliding along the wave
    const coinGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.15, 48);
    const faceTextures: THREE.CanvasTexture[] = [];
    const coinMaterials: THREE.Material[] = [];

    interface CoinActor {
      mesh: THREE.Mesh;
      phase: number;
      index: number;
    }

    const coins: CoinActor[] = services.map((svc, idx) => {
      const faceTex = createCoinFaceTexture(svc.label, svc.glow, svc.icon);
      faceTextures.push(faceTex);

      const rimMat = new THREE.MeshPhysicalMaterial({
        color: svc.glow,
        metalness: 0.62,
        roughness: 0.2,
        clearcoat: 0.6,
      });
      const faceMat = new THREE.MeshStandardMaterial({
        map: faceTex,
        roughness: 0.25,
        metalness: 0.08,
      });
      coinMaterials.push(rimMat, faceMat);

      const mesh = new THREE.Mesh(coinGeo, [rimMat, faceMat, faceMat]);
      mesh.rotation.x = Math.PI / 2;
      world.add(mesh);
      return {
        mesh,
        phase: idx / services.length,
        index: idx,
      };
    });

    const syncTheme = () => {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      ribbonMat.color.setHex(isLight ? 0xf2e6cc : 0x1e2230);
      portalMat.color.setHex(isLight ? 0xfffdf8 : 0x242838);
      hemi.intensity = isLight ? 1.15 : 0.75;
    };
    syncTheme();

    const themeObs = new MutationObserver(syncTheme);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    let targetPx = 0;
    let targetPy = 0;
    const onPointerMove = (e: PointerEvent) => {
      targetPx = ((e.clientX / window.innerWidth) * 2 - 1) * 0.45;
      targetPy = ((e.clientY / window.innerHeight) * 2 - 1) * 0.25;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(container.clientHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });
    resizeObs.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        camera.position.x += (targetPx - camera.position.x) * 0.04;
        camera.position.y += (0.6 - targetPy - camera.position.y) * 0.04;
        camera.lookAt(0, -0.4, 0);

        portalGroup.rotation.z = t * 0.22;

        // Coins emerge from top-left portal, drop onto the ribbon, and glide right
        const cycle = 14.0;
        coins.forEach((c) => {
          const u = (t / cycle + c.phase) % 1;
          let pos: THREE.Vector3;

          if (u < 0.18) {
            // Drop from portal onto the left side of the ribbon
            const k = u / 0.18;
            const eased = k * k * (3 - 2 * k);
            const start = new THREE.Vector3(-5.5, 2.7, 0.6);
            const land = ribbonCurve.getPointAt(0.18);
            land.y += 0.9;
            pos = start.lerp(land, eased);
            c.mesh.scale.setScalar(THREE.MathUtils.smoothstep(k, 0.0, 0.35));
          } else {
            // Glide smoothly along the sweeping curved ribbon
            const ribU = THREE.MathUtils.mapLinear(u, 0.18, 1.0, 0.18, 0.96);
            pos = ribbonCurve.getPointAt(ribU);
            pos.y += 0.9 + Math.sin(u * Math.PI * 4) * 0.1;
            const fadeOut = 1 - THREE.MathUtils.smoothstep(u, 0.9, 1.0);
            const activeBoost = c.index === activeIdxRef.current ? 1.14 : 1.0;
            c.mesh.scale.setScalar(Math.max(0.001, fadeOut * activeBoost));
          }

          c.mesh.position.copy(pos);
          // Keep coin faces mostly facing the viewer with a gentle 3D sway
          c.mesh.rotation.x = Math.PI / 2 + Math.sin(t * 1.1 + c.index) * 0.18;
          c.mesh.rotation.z = Math.sin(t * 0.9 + c.index * 1.3) * 0.28;
        });
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      themeObs.disconnect();
      resizeObs.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      envTex.dispose();
      pmrem.dispose();
      ribbonGeo.dispose();
      ribbonMat.dispose();
      portalGeo.dispose();
      portalMat.dispose();
      portalInnerGeo.dispose();
      portalInnerMat.dispose();
      coinGeo.dispose();
      faceTextures.forEach((ft) => ft.dispose());
      coinMaterials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [services]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ zIndex: 0 }}
    />
  );
}
