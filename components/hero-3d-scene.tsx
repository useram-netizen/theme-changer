"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function makeTerrazzoTexture(baseHex: string, isLight: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Delicate architectural hairline tile seam
  ctx.strokeStyle = isLight ? "rgba(28,25,23,0.06)" : "rgba(255,255,255,0.05)";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);

  // Subtle terrazzo mineral flecks (like aicm stone surface)
  const flecks = isLight
    ? ["rgba(28,25,23,0.07)", "rgba(0,152,253,0.08)", "rgba(217,155,0,0.07)", "rgba(120,113,108,0.07)"]
    : ["rgba(255,255,255,0.05)", "rgba(0,152,253,0.08)", "rgba(254,197,3,0.05)"];

  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = flecks[Math.floor(rand() * flecks.length)];
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 0.7 + rand() * 1.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = 4;
  return tex;
}

function makeGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.45, "rgba(255,255,255,0.45)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export default function Hero3DScene({ activeColor = "#0098FD" }: { activeColor?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const colorRef = useRef(activeColor);
  colorRef.current = activeColor;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();

    // True isometric OrthographicCamera
    const getFrustum = () => (container.clientWidth < 520 ? 7.8 : 7.0);
    const aspect = container.clientWidth / Math.max(container.clientHeight, 1);
    let frustum = getFrustum();
    const camera = new THREE.OrthographicCamera(
      (-frustum * aspect) / 2,
      (frustum * aspect) / 2,
      frustum / 2,
      -frustum / 2,
      0.1,
      100,
    );
    const baseCamPos = new THREE.Vector3(12, 13.5, 12);
    camera.position.copy(baseCamPos);
    camera.lookAt(0, 0.1, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    // Warm sunlit architectural lighting
    const hemiLight = new THREE.HemisphereLight(0xfffcf5, 0xe0d6c3, 1.15);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff5e4, 2.3);
    sunLight.position.set(-7, 13, 9);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 40;
    sunLight.shadow.camera.left = -9;
    sunLight.shadow.camera.right = 9;
    sunLight.shadow.camera.top = 9;
    sunLight.shadow.camera.bottom = -9;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.radius = 5;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.65);
    fillLight.position.set(10, 6, -8);
    scene.add(fillLight);

    // Dynamic accent bounce light under the rising architectural slabs
    const underLight1 = new THREE.PointLight(0x0098fd, 6, 7.5, 1.6);
    underLight1.position.set(1.6, 0.35, 1.6);
    scene.add(underLight1);

    const underLight2 = new THREE.PointLight(0xfec503, 4.5, 7.5, 1.6);
    underLight2.position.set(-1.6, 0.35, -1.6);
    scene.add(underLight2);

    const world = new THREE.Group();
    scene.add(world);

    // Textures
    const lightFloorTex = makeTerrazzoTexture("#FFF8E9", true);
    const darkFloorTex = makeTerrazzoTexture("#090a0d", false);
    const glowTex = makeGlowTexture();

    // 1. Seamless speckled architectural floor
    const floorMat = new THREE.MeshStandardMaterial({
      map: lightFloorTex,
      roughness: 0.88,
      metalness: 0.02,
    });
    const floorGeo = new THREE.PlaneGeometry(24, 24);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    world.add(floor);

    // 2. Precision-milled circular concave groove track (LatheGeometry)
    const trackPoints: THREE.Vector2[] = [];
    const innerR = 1.52;
    const outerR = 2.48;
    const rimH = 0.14;
    const grooveDepth = 0.02;
    trackPoints.push(new THREE.Vector2(innerR - 0.18, 0));
    trackPoints.push(new THREE.Vector2(innerR, rimH));
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const r = THREE.MathUtils.lerp(innerR, outerR, t);
      const y = grooveDepth + Math.pow(2 * t - 1, 2) * (rimH - grooveDepth);
      trackPoints.push(new THREE.Vector2(r, y));
    }
    trackPoints.push(new THREE.Vector2(outerR + 0.18, 0));

    const trackGeo = new THREE.LatheGeometry(trackPoints, 96);
    const trackMat = new THREE.MeshStandardMaterial({
      color: 0xfffdf8,
      roughness: 0.36,
      metalness: 0.04,
    });
    const trackMesh = new THREE.Mesh(trackGeo, trackMat);
    trackMesh.castShadow = true;
    trackMesh.receiveShadow = true;
    world.add(trackMesh);

    // Subtle glowing floor pools beneath the rising slabs
    const glowGeo = new THREE.PlaneGeometry(5.2, 5.2);
    const glowMat1 = new THREE.MeshBasicMaterial({
      map: glowTex,
      color: 0x0098fd,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const glowPlane1 = new THREE.Mesh(glowGeo, glowMat1);
    glowPlane1.rotation.x = -Math.PI / 2;
    glowPlane1.position.set(1.55, 0.008, 1.55);
    world.add(glowPlane1);

    const glowMat2 = new THREE.MeshBasicMaterial({
      map: glowTex,
      color: 0xfec503,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const glowPlane2 = new THREE.Mesh(glowGeo, glowMat2);
    glowPlane2.rotation.x = -Math.PI / 2;
    glowPlane2.position.set(-1.55, 0.008, -1.55);
    world.add(glowPlane2);

    // 3. Three sleek architectural beveled slabs that glide up/down like aicm
    const slabMat = new THREE.MeshStandardMaterial({
      color: 0xfffdf9,
      roughness: 0.44,
      metalness: 0.03,
    });

    interface SlabItem {
      mesh: THREE.Mesh;
      baseY: number;
      phase: number;
      amp: number;
    }

    const slabGeoA = new RoundedBoxGeometry(3.2, 0.34, 2.7, 5, 0.06);
    const slabGeoB = new RoundedBoxGeometry(2.6, 0.34, 3.1, 5, 0.06);
    const slabGeoC = new RoundedBoxGeometry(1.75, 0.28, 1.75, 5, 0.05);

    const slabA = new THREE.Mesh(slabGeoA, slabMat);
    slabA.position.set(2.05, 0.19, 1.95);
    slabA.castShadow = true;
    slabA.receiveShadow = true;
    world.add(slabA);

    const slabB = new THREE.Mesh(slabGeoB, slabMat);
    slabB.position.set(-2.05, 0.19, -1.85);
    slabB.castShadow = true;
    slabB.receiveShadow = true;
    world.add(slabB);

    const slabC = new THREE.Mesh(slabGeoC, slabMat);
    slabC.position.set(0, 0.14, 0);
    slabC.castShadow = true;
    slabC.receiveShadow = true;
    world.add(slabC);

    const slabs: SlabItem[] = [
      { mesh: slabA, baseY: 0.19, phase: 0, amp: 0.28 },
      { mesh: slabB, baseY: 0.19, phase: Math.PI, amp: 0.26 },
      { mesh: slabC, baseY: 0.14, phase: Math.PI * 0.5, amp: 0.14 },
    ];

    // 4. Single gleaming metallic gold coin rolling cleanly inside the milled track
    const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.09, 64);
    const coinMat = new THREE.MeshPhysicalMaterial({
      color: 0xffcf40,
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 0.5,
      clearcoatRoughness: 0.12,
    });
    const coinPivot = new THREE.Group();
    world.add(coinPivot);

    const coin = new THREE.Mesh(coinGeo, coinMat);
    coin.castShadow = true;
    coin.receiveShadow = true;
    // Stand upright tangent to the circular track
    coin.rotation.x = Math.PI / 2;
    const trackRadius = 2.0;
    coin.position.set(trackRadius, 0.44, 0);
    coinPivot.add(coin);

    // Theme sync
    const syncTheme = () => {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      floorMat.map = isLight ? lightFloorTex : darkFloorTex;
      floorMat.needsUpdate = true;
      trackMat.color.setHex(isLight ? 0xfffdf8 : 0x16181f);
      slabMat.color.setHex(isLight ? 0xfffdf9 : 0x1c1e26);
      hemiLight.intensity = isLight ? 1.15 : 0.65;
      sunLight.intensity = isLight ? 2.3 : 2.0;
      glowMat1.opacity = isLight ? 0.36 : 0.55;
      glowMat2.opacity = isLight ? 0.28 : 0.45;
    };
    syncTheme();

    const themeObs = new MutationObserver(syncTheme);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // Subtle pointer parallax
    let targetPx = 0;
    let targetPy = 0;
    const onPointerMove = (e: PointerEvent) => {
      targetPx = ((e.clientX / window.innerWidth) * 2 - 1) * 0.5;
      targetPy = ((e.clientY / window.innerHeight) * 2 - 1) * 0.35;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      const a = w / h;
      frustum = getFrustum();
      camera.left = (-frustum * a) / 2;
      camera.right = (frustum * a) / 2;
      camera.top = frustum / 2;
      camera.bottom = -frustum / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(container);

    const targetAccent = new THREE.Color(colorRef.current);
    const currentAccent = new THREE.Color(colorRef.current);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();

      // Smoothly lerp slab under-glow to active Hero category color
      targetAccent.set(colorRef.current);
      currentAccent.lerp(targetAccent, 0.04);
      underLight1.color.copy(currentAccent);
      glowMat1.color.copy(currentAccent);

      if (!prefersReducedMotion) {
        camera.position.x += (baseCamPos.x + targetPx - camera.position.x) * 0.035;
        camera.position.y += (baseCamPos.y - targetPy - camera.position.y) * 0.035;
        camera.lookAt(0, 0.1, 0);

        // Glide architectural slabs up/down gracefully
        for (const s of slabs) {
          const wave = (Math.sin(t * 0.9 + s.phase) + 1) * 0.5; // 0..1
          const eased = wave * wave * (3 - 2 * wave); // smoothstep
          s.mesh.position.y = s.baseY + eased * s.amp;
        }

        // Glow intensity tracks slab elevation
        const liftA = (slabA.position.y - 0.19) / 0.28;
        const liftB = (slabB.position.y - 0.19) / 0.26;
        underLight1.intensity = 3.5 + liftA * 5.5;
        underLight2.intensity = 2.5 + liftB * 4.5;

        // Roll the gleaming gold coin smoothly around the carved circular track
        const angle = -t * 0.65;
        coinPivot.rotation.y = angle;
        // Coin stays upright along the tangent and rolls without slipping
        coin.rotation.y = 0;
        coin.rotation.z = -angle * (trackRadius / 0.42);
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
      lightFloorTex.dispose();
      darkFloorTex.dispose();
      glowTex.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      trackGeo.dispose();
      trackMat.dispose();
      glowGeo.dispose();
      glowMat1.dispose();
      glowMat2.dispose();
      slabGeoA.dispose();
      slabGeoB.dispose();
      slabGeoC.dispose();
      slabMat.dispose();
      coinGeo.dispose();
      coinMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full select-none"
      aria-label="Interactive architectural 3D VA Force motion scene"
    />
  );
}
