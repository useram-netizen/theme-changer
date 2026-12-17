"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function makeLabelTexture(text: string, bg: string, fg: string, accent?: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  if (accent) {
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 256, 28);
  }

  // Subtle seam line
  ctx.strokeStyle = "rgba(0,0,0,0.08)";
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 236, 236);

  ctx.fillStyle = fg;
  ctx.font = "800 54px Outfit, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 138);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeCoinTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(96, 86, 16, 128, 128, 128);
  grad.addColorStop(0, "#FFE57F");
  grad.addColorStop(0.65, "#FEC503");
  grad.addColorStop(1, "#D99B00");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "rgba(120, 72, 0, 0.35)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 104, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#784800";
  ctx.font = "900 132px Outfit, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("$", 128, 136);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeSignTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#18181b";
  ctx.fillRect(0, 0, 512, 160);

  // Colored dots
  const dots = ["#0098FD", "#FEC503", "#00D001"];
  dots.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(46 + i * 24, 80, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 58px Outfit, Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("VA FORCE", 122, 83);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export default function Hero3DFactory() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();

    // True isometric OrthographicCamera (like etail.me)
    const getFrustum = () => (container.clientWidth < 520 ? 6.2 : 5.4);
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
    const baseCamPos = new THREE.Vector3(11.5, 9.8, 11.5);
    camera.position.copy(baseCamPos);
    camera.lookAt(0.2, 0.75, 0.2);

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
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // Soft studio PBR environment reflections (makes clay & gold look real!)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    // Warm sunlit lighting setup
    const hemiLight = new THREE.HemisphereLight(0xfffbf0, 0xd9cbb5, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4dd, 2.2);
    sunLight.position.set(8, 14, 5);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 35;
    sunLight.shadow.camera.left = -8;
    sunLight.shadow.camera.right = 8;
    sunLight.shadow.camera.top = 8;
    sunLight.shadow.camera.bottom = -8;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.radius = 4;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xcce8ff, 0.75);
    fillLight.position.set(-9, 6, -6);
    scene.add(fillLight);

    const world = new THREE.Group();
    scene.add(world);

    // 1. Subtle shadow-catching floor + beveled tile grid
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e9,
      roughness: 0.92,
      metalness: 0.0,
    });
    const floorGeo = new THREE.PlaneGeometry(32, 32);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    world.add(floor);

    const tileGeo = new RoundedBoxGeometry(2.65, 0.06, 2.65, 2, 0.03);
    const tileMat = new THREE.MeshStandardMaterial({
      color: 0xfff5e0,
      roughness: 0.88,
      metalness: 0.0,
    });
    const tiles: THREE.Mesh[] = [];
    for (let gx = -2; gx <= 2; gx++) {
      for (let gz = -2; gz <= 2; gz++) {
        const t = new THREE.Mesh(tileGeo, tileMat);
        t.position.set(gx * 2.75, -0.025, gz * 2.75);
        t.receiveShadow = true;
        world.add(t);
        tiles.push(t);
      }
    }

    // 2. Central Rounded Matte-Ivory VA Force Automation Hub
    const hubGroup = new THREE.Group();
    world.add(hubGroup);

    const hubMat = new THREE.MeshStandardMaterial({
      color: 0xfffdf8,
      roughness: 0.42,
      metalness: 0.04,
    });
    const hubBodyGeo = new RoundedBoxGeometry(2.55, 2.25, 2.55, 8, 0.42);
    const hubBody = new THREE.Mesh(hubBodyGeo, hubMat);
    hubBody.position.y = 1.12;
    hubBody.castShadow = true;
    hubBody.receiveShadow = true;
    hubGroup.add(hubBody);

    // Recessed matte roof pad
    const roofPadGeo = new RoundedBoxGeometry(1.9, 0.14, 1.9, 5, 0.18);
    const roofPadMat = new THREE.MeshStandardMaterial({
      color: 0xf4ebd6,
      roughness: 0.55,
      metalness: 0.02,
    });
    const roofPad = new THREE.Mesh(roofPadGeo, roofPadMat);
    roofPad.position.y = 2.22;
    roofPad.receiveShadow = true;
    hubGroup.add(roofPad);

    // Glowing sky-blue glass window on +Z side (facing camera-left)
    const winFrameGeo = new RoundedBoxGeometry(0.95, 1.05, 0.12, 4, 0.14);
    const winFrame = new THREE.Mesh(winFrameGeo, roofPadMat);
    winFrame.position.set(-0.05, 1.05, 1.24);
    winFrame.castShadow = true;
    hubGroup.add(winFrame);

    const winGlassGeo = new RoundedBoxGeometry(0.76, 0.86, 0.14, 4, 0.1);
    const winGlassMat = new THREE.MeshStandardMaterial({
      color: 0x0098fd,
      emissive: 0x0098fd,
      emissiveIntensity: 0.45,
      roughness: 0.15,
      metalness: 0.1,
    });
    const winGlass = new THREE.Mesh(winGlassGeo, winGlassMat);
    winGlass.position.set(-0.05, 1.05, 1.25);
    hubGroup.add(winGlass);

    // Crisp "VA FORCE" sign board on +X side (facing camera-right)
    const signTex = makeSignTexture();
    const signGeo = new RoundedBoxGeometry(0.14, 0.42, 1.38, 3, 0.05);
    const signMats = [
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 }),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 }),
    ];
    const sign = new THREE.Mesh(signGeo, signMats);
    sign.position.set(1.28, 1.66, 0);
    sign.castShadow = true;
    hubGroup.add(sign);

    // Accent awning strip (blue / yellow / green) under sign
    const stripeColors = [0x0098fd, 0xfec503, 0x00d001, 0x0098fd, 0xfec503];
    const stripeGeo = new RoundedBoxGeometry(0.46, 0.08, 0.25, 2, 0.03);
    stripeColors.forEach((col, i) => {
      const sm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 });
      const s = new THREE.Mesh(stripeGeo, sm);
      s.position.set(1.44, 1.33, (i - 2) * 0.26);
      s.rotation.z = -0.45;
      s.castShadow = true;
      hubGroup.add(s);
    });

    // Dark recessed output slot on +X side
    const slotGeo = new RoundedBoxGeometry(0.12, 0.72, 0.28, 3, 0.08);
    const slotMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.9 });
    const slot = new THREE.Mesh(slotGeo, slotMat);
    slot.position.set(1.24, 0.44, 0);
    hubGroup.add(slot);

    // Small status indicator orb on roof corner
    const orbGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const orbMat = new THREE.MeshStandardMaterial({
      color: 0x00d001,
      emissive: 0x00d001,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });
    const orb = new THREE.Mesh(orbGeo, orbMat);
    orb.position.set(0.68, 2.38, -0.68);
    hubGroup.add(orb);

    // 3. Input Conveyor Track (-X → Hub)
    const beltGroup = new THREE.Group();
    world.add(beltGroup);

    const railMat = new THREE.MeshStandardMaterial({
      color: 0xefe5ce,
      roughness: 0.55,
      metalness: 0.05,
    });
    const trackGeo = new RoundedBoxGeometry(6.8, 0.16, 1.12, 3, 0.06);
    const track = new THREE.Mesh(trackGeo, railMat);
    track.position.set(-4.3, 0.08, 0);
    track.castShadow = true;
    track.receiveShadow = true;
    beltGroup.add(track);

    const beltTopGeo = new RoundedBoxGeometry(6.6, 0.04, 0.86, 2, 0.01);
    const beltTopMat = new THREE.MeshStandardMaterial({ color: 0xe2d6bc, roughness: 0.75 });
    const beltTop = new THREE.Mesh(beltTopGeo, beltTopMat);
    beltTop.position.set(-4.3, 0.17, 0);
    beltTop.receiveShadow = true;
    beltGroup.add(beltTop);

    // Incoming lead/task cubes
    const boxSpecs = [
      { label: "LEAD", bg: "#E3C598", fg: "#4A3518", accent: "#0098FD" },
      { label: "CALL", bg: "#E8CCA2", fg: "#4A3518", accent: "#FEC503" },
      { label: "FORM", bg: "#DFC092", fg: "#4A3518", accent: "#00D001" },
    ];
    const boxGeo = new RoundedBoxGeometry(0.76, 0.68, 0.76, 4, 0.06);
    const boxes: THREE.Mesh[] = [];

    for (let i = 0; i < 4; i++) {
      const spec = boxSpecs[i % boxSpecs.length];
      const tex = makeLabelTexture(spec.label, spec.bg, spec.fg, spec.accent);
      const plainMat = new THREE.MeshStandardMaterial({ color: spec.bg, roughness: 0.72 });
      const labelMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 });
      const mesh = new THREE.Mesh(boxGeo, [plainMat, plainMat, plainMat, plainMat, labelMat, plainMat]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.set(-7.0 + i * 1.9, 0.52, 0);
      beltGroup.add(mesh);
      boxes.push(mesh);
    }

    // 4. Rolling Metallic Gold "$" Coins exiting +X slot
    const coinTex = makeCoinTexture();
    const coinGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.11, 36);
    const coinEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xfec503,
      metalness: 0.68,
      roughness: 0.22,
    });
    const coinFaceMat = new THREE.MeshStandardMaterial({
      map: coinTex,
      metalness: 0.55,
      roughness: 0.24,
    });

    interface CoinItem {
      mesh: THREE.Mesh;
      phase: number;
    }
    const coins: CoinItem[] = [];
    for (let i = 0; i < 3; i++) {
      const mesh = new THREE.Mesh(coinGeo, [coinEdgeMat, coinFaceMat, coinFaceMat]);
      mesh.rotation.x = Math.PI / 2;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      world.add(mesh);
      coins.push({ mesh, phase: i / 3 });
    }

    // Theme sync (light warm beige vs sleek dark studio)
    const syncTheme = () => {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      floorMat.color.setHex(isLight ? 0xfff8e9 : 0x050507);
      tileMat.color.setHex(isLight ? 0xfff4dc : 0x0c0c10);
      hubMat.color.setHex(isLight ? 0xfffdf8 : 0x1b1c22);
      roofPadMat.color.setHex(isLight ? 0xf4ebd6 : 0x14151a);
      railMat.color.setHex(isLight ? 0xefe5ce : 0x181920);
      beltTopMat.color.setHex(isLight ? 0xe2d6bc : 0x111218);
      hemiLight.intensity = isLight ? 1.1 : 0.7;
      sunLight.intensity = isLight ? 2.25 : 1.9;
    };
    syncTheme();

    const themeObs = new MutationObserver(syncTheme);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // Gentle pointer parallax
    let targetPx = 0;
    let targetPy = 0;
    const onPointerMove = (e: PointerEvent) => {
      targetPx = ((e.clientX / window.innerWidth) * 2 - 1) * 0.55;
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

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        // Gentle camera parallax
        camera.position.x += (baseCamPos.x + targetPx - camera.position.x) * 0.04;
        camera.position.y += (baseCamPos.y - targetPy - camera.position.y) * 0.04;
        camera.lookAt(0.2, 0.75, 0.2);

        // Conveyor boxes moving into the hub (-7.4 -> -1.1)
        const speed = 0.92;
        const span = 6.8;
        const startX = -7.6;
        boxes.forEach((b, i) => {
          const offset = (t * speed + i * (span / boxes.length)) % span;
          const x = startX + offset;
          b.position.x = x;
          // Smoothly tuck/scale down as it enters the hub & fade in at the far left
          const enterScale = THREE.MathUtils.smoothstep(x, startX, startX + 0.9);
          const exitScale = 1 - THREE.MathUtils.smoothstep(x, -1.55, -0.95);
          const s = Math.max(0.01, enterScale * exitScale);
          b.scale.setScalar(s);
          b.position.y = 0.19 + 0.34 * s;
        });

        // Subtle breathing hub pulse as it processes
        const pulse = 1 + Math.sin(t * 2.8) * 0.012;
        hubGroup.scale.set(pulse, 1 / Math.sqrt(pulse), pulse);
        orbMat.emissiveIntensity = 0.65 + Math.sin(t * 3.6) * 0.35;

        // Rolling golden coins exiting the right slot (+1.25 -> +6.2)
        const coinCycle = 4.6;
        coins.forEach((c) => {
          const u = ((t / coinCycle) + c.phase) % 1;
          const x = 1.2 + u * 5.2;
          const z = Math.sin(u * Math.PI * 1.4) * 0.18;
          c.mesh.position.set(x, 0.46, z);
          // Physically roll along X
          c.mesh.rotation.y = -u * 5.2 / 0.46;
          c.mesh.rotation.z = Math.sin(u * Math.PI * 3) * 0.08;
          const appear = THREE.MathUtils.smoothstep(u, 0.0, 0.08);
          const vanish = 1 - THREE.MathUtils.smoothstep(u, 0.86, 1.0);
          c.mesh.scale.setScalar(Math.max(0.001, appear * vanish));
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
      floorGeo.dispose();
      floorMat.dispose();
      tileGeo.dispose();
      tileMat.dispose();
      hubBodyGeo.dispose();
      hubMat.dispose();
      roofPadGeo.dispose();
      roofPadMat.dispose();
      winFrameGeo.dispose();
      winGlassGeo.dispose();
      winGlassMat.dispose();
      signGeo.dispose();
      signTex.dispose();
      stripeGeo.dispose();
      slotGeo.dispose();
      slotMat.dispose();
      orbGeo.dispose();
      orbMat.dispose();
      trackGeo.dispose();
      railMat.dispose();
      beltTopGeo.dispose();
      beltTopMat.dispose();
      boxGeo.dispose();
      coinGeo.dispose();
      coinTex.dispose();
      coinEdgeMat.dispose();
      coinFaceMat.dispose();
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
      aria-label="Interactive 3D VA Force automation engine converting leads into revenue"
    />
  );
}
