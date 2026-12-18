"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

interface HeroFintarCanvasProps {
  isLight: boolean;
  accentHex: string;
  pulseNonce: number;
  iconAnchorRef: RefObject<HTMLDivElement | null>;
  stairRefs: RefObject<(HTMLButtonElement | null)[]>;
}

// 5 balanced 3D positions along the visible front arc of the podium stairs
const STAIR_SLOTS: [number, number, number][] = [
  [-1.36, 0.12, 0.56],
  [-0.98, -0.18, 1.42],
  [0.0, -0.46, 1.96],
  [0.98, -0.18, 1.42],
  [1.36, 0.12, 0.56],
];

const C = (hex: string) => new THREE.Color(hex);

const ORB = new THREE.Vector3(0, 0.92, 0);
const LAYER_SOLID = 1;
const BG_DIST = 60;
const BASE_DIST = 15.8;
const REF_R = 0.155;
const REF_ORB = { u: 0.71, v: 0.52 };

const TIER_VERT = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vN;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const TIER_FRAG = /* glsl */ `
  uniform float uPass;
  uniform float uEnergy;
  uniform float uPulseR;
  uniform float uPulseA;
  uniform vec3 uOrb;
  uniform float uTopY;
  uniform float uBottomY;
  uniform float uAO;
  uniform float uPoolK;
  uniform vec3 uSideLight;
  uniform vec3 uSideMid;
  uniform vec3 uSideDark;
  uniform vec3 uTopCol;
  uniform vec3 uRimL;
  uniform vec3 uRimR;
  uniform vec3 uContact;
  uniform vec3 uAccent;
  uniform vec3 uFog;
  uniform float uFade;
  varying vec3 vWorld;
  varying vec3 vN;

  void main() {
    vec3 n = normalize(vN);
    vec3 v = normalize(cameraPosition - vWorld);
    float ndv = clamp(dot(n, v), 0.0, 1.0);
    float up = n.y;
    float top = smoothstep(0.82, 0.98, up);
    float bevel = smoothstep(0.25, 0.6, up) * (1.0 - top);
    float bevelLow = smoothstep(-0.15, -0.6, up);
    float h = clamp((vWorld.y - uBottomY) / max(0.001, uTopY - uBottomY), 0.0, 1.0);

    vec3 side = mix(uSideLight, uSideMid, smoothstep(0.0, 0.5, h));
    side = mix(side, uSideDark, smoothstep(0.55, 1.0, h) * uAO);
    vec3 col = mix(side, uTopCol, top);

    float rel = vWorld.x - uOrb.x;
    float leftK = smoothstep(-0.2, -1.6, rel);
    float fres = pow(1.0 - ndv, 2.2);
    col = mix(col, mix(uRimR, uRimL, leftK), fres * 0.85 * (1.0 - top));
    float edge = pow(1.0 - ndv, 10.0) * (1.0 - top);
    col = mix(col, vec3(1.0), edge * 0.65);
    col = mix(col, vec3(1.0), bevel * 0.4);
    col = mix(col, uSideLight * 1.08, bevelLow * 0.25);

    // Key light from the floating 3D service icon above the podium
    vec3 L = uOrb - vWorld;
    float dl = length(L);
    L /= max(dl, 0.0001);
    float diff = max(dot(n, L), 0.0);
    float att = 1.0 / (1.0 + dl * dl * 0.85);
    col += uAccent * diff * att * (0.45 - top * 0.2 + uEnergy * 0.45);

    // Contact glow pooling on the top surfaces under the floating 3D icon
    float rad = length(vWorld.xz - uOrb.xz);
    float pool = exp(-pow(max(rad - 0.35, 0.0), 2.0) * 2.2) * smoothstep(0.3, 0.9, up) * uPoolK;
    col = mix(col, mix(uContact, uAccent, 0.35), pool * 0.65);

    // Click pulse wave rolling down the stairs
    float wave = exp(-pow((rad - uPulseR) / 0.18, 2.0)) * uPulseA;
    col += mix(uContact, uAccent, 0.45) * wave * 0.95;

    // Clean fade into the studio background at the bottom tier
    float fog = smoothstep(-0.55, -1.12, vWorld.y);
    col = mix(col, uFog, fog * 0.95);

    if (uPass > 0.5) {
      vec3 e = vec3(bevel * 0.18 + edge * 0.3) + uAccent * (pool * 0.25 + wave * 0.85);
      gl_FragColor = vec4(e * (1.0 - fog), 1.0);
      return;
    }
    gl_FragColor = vec4(col, 1.0 - fog * uFade);
  }
`;

function tierGeometry(r: number, h: number, bev: number) {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, -h / 2)];
  const seg = 10;
  for (let i = 0; i <= seg; i++) {
    const a = -Math.PI / 2 + (Math.PI / 2) * (i / seg);
    pts.push(new THREE.Vector2(r - bev + bev * Math.cos(a), -h / 2 + bev + bev * Math.sin(a)));
  }
  for (let i = 0; i <= seg; i++) {
    const a = (Math.PI / 2) * (i / seg);
    pts.push(new THREE.Vector2(r - bev + bev * Math.cos(a), h / 2 - bev + bev * Math.sin(a)));
  }
  pts.push(new THREE.Vector2(0, h / 2));
  return new THREE.LatheGeometry(pts, 140);
}

export default function HeroFintarCanvas({
  isLight,
  accentHex,
  pulseNonce,
  iconAnchorRef,
  stairRefs,
}: HeroFintarCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef({ isLight, accentHex });
  themeRef.current = { isLight, accentHex };
  const triggerPulseRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (pulseNonce > 0) {
      triggerPulseRef.current();
    }
  }, [pulseNonce]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    const MAX_DPR = 2;
    const w0 = Math.max(1, container.clientWidth);
    const h0 = Math.max(1, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
    renderer.setSize(w0, h0, false);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%;";
    container.appendChild(renderer.domElement);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const TIME_SCALE = reduceMotion ? 0.25 : 1;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(24, w0 / h0, 0.5, 90);
    scene.add(camera);

    const shared = {
      uTime: { value: 0 },
      uPass: { value: 0 },
      uOrb: { value: ORB },
      uEnergy: { value: 0 },
      uPulseR: { value: 0 },
      uPulseA: { value: 0 },
    };

    // Minimal, unified studio backdrop (no random/uneven dusty patches)
    const bgMat = new THREE.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uPass: shared.uPass,
        uBase: { value: C("#FFF8E9") },
        uGlow: { value: C("#FFFDF8") },
        uAccent: { value: C("#FEC503") },
        uGlowPos: { value: new THREE.Vector2(0.71, 0.48) },
        uResolution: { value: new THREE.Vector2(1, 1) },
      },
      vertexShader: /* glsl */ `
        void main() {
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uPass;
        uniform vec3 uBase;
        uniform vec3 uGlow;
        uniform vec3 uAccent;
        uniform vec2 uGlowPos;
        uniform vec2 uResolution;
        void main() {
          if (uPass > 0.5) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
          vec2 uv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
          float aspect = uResolution.x / max(1.0, uResolution.y);
          vec2 d = (uv - vec2(uGlowPos.x, 1.0 - uGlowPos.y)) * vec2(aspect, 1.0);
          float halo = exp(-dot(d, d) * 4.2);
          vec3 col = mix(uBase, uGlow, halo * 0.55);
          col = mix(col, uAccent, halo * 0.08);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const bgPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bgMat);
    bgPlane.position.z = -BG_DIST;
    bgPlane.renderOrder = -10;
    bgPlane.frustumCulled = false;
    camera.add(bgPlane);

    // Subtle soft studio glow behind the floating 3D icon
    const haloMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: shared.uTime,
        uPass: shared.uPass,
        uEnergy: shared.uEnergy,
        uAccent: { value: C("#FEC503") },
        uCore: { value: C("#FFFDF8") },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uPass;
        uniform float uEnergy;
        uniform vec3 uAccent;
        uniform vec3 uCore;
        varying vec2 vUv;
        void main() {
          if (uPass > 0.5) { gl_FragColor = vec4(0.0); return; }
          vec2 q = (vUv - 0.5) * 2.0;
          float r2 = dot(q, q);
          float a = exp(-r2 * 3.2) * (0.36 + 0.04 * sin(uTime * 1.4) + uEnergy * 0.14);
          vec3 col = mix(uAccent, uCore, exp(-r2 * 5.0) * 0.65);
          gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
        }
      `,
    });
    const haloMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), haloMat);
    haloMesh.position.copy(ORB);
    haloMesh.frustumCulled = false;
    scene.add(haloMesh);

    // 5-Tier Beveled Podium (stairs dynamically colored by active service)
    const tierSpec = [
      { r: 1.08, h: 0.05, top: -0.055, bev: 0.02, ao: 0, pool: 1.0 },
      { r: 1.56, h: 0.3, top: -0.09, bev: 0.065, ao: 0, pool: 0.5 },
      { r: 1.78, h: 0.3, top: -0.39, bev: 0.065, ao: 1, pool: 0.25 },
      { r: 2.07, h: 0.3, top: -0.69, bev: 0.065, ao: 1, pool: 0.2 },
      { r: 2.32, h: 0.26, top: -0.99, bev: 0.055, ao: 1, pool: 0.0, fade: true },
    ];
    const PODIUM_LIFT = 0.04;
    const tiers: THREE.Mesh<THREE.LatheGeometry, THREE.ShaderMaterial>[] = [];

    for (const spec of tierSpec) {
      const top = spec.top + PODIUM_LIFT;
      const mat = new THREE.ShaderMaterial({
        vertexShader: TIER_VERT,
        fragmentShader: TIER_FRAG,
        transparent: !!spec.fade,
        uniforms: {
          ...shared,
          uFade: { value: spec.fade ? 0.92 : 0 },
          uTopY: { value: top },
          uBottomY: { value: top - spec.h },
          uAO: { value: spec.ao },
          uPoolK: { value: spec.pool },
          uSideLight: { value: C("#F5EBD6") },
          uSideMid: { value: C("#E8D6B5") },
          uSideDark: { value: C("#D6BE93") },
          uTopCol: { value: C("#FFFDF8") },
          uRimL: { value: C("#FFFFFF") },
          uRimR: { value: C("#FEC503") },
          uContact: { value: C("#FFFDF5") },
          uAccent: { value: C("#FEC503") },
          uFog: { value: C("#FFF8E9") },
        },
      });
      const mesh = new THREE.Mesh(tierGeometry(spec.r, spec.h, spec.bev), mat);
      mesh.position.set(ORB.x, top - spec.h / 2, ORB.z);
      mesh.layers.enable(LAYER_SOLID);
      scene.add(mesh);
      tiers.push(mesh);
    }

    const REST = { az: 0, el: 0.095, dist: BASE_DIST };
    const comp = { u: REF_ORB.u, v: REF_ORB.v, r: REF_R };
    const compT = { u: REF_ORB.u, v: REF_ORB.v, r: REF_R };

    function poseCamera(
      cam: THREE.PerspectiveCamera,
      { az, el, dist }: { az: number; el: number; dist: number },
      target: { u: number; v: number }
    ) {
      cam.position.set(
        ORB.x + dist * Math.sin(az) * Math.cos(el),
        ORB.y + dist * Math.sin(el),
        ORB.z + dist * Math.cos(az) * Math.cos(el)
      );
      cam.up.set(0, 1, 0);
      cam.lookAt(ORB);
      const w = 1000 * cam.aspect;
      cam.setViewOffset(w, 1000, w * (0.5 - target.u), 1000 * (0.5 - target.v), w, 1000);
    }

    const bloomComposer = new EffectComposer(renderer);
    bloomComposer.renderToScreen = false;
    bloomComposer.addPass(new RenderPass(scene, camera, undefined, new THREE.Color(0x000000), 1));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.45, 0.45, 0.0);
    bloomComposer.addPass(bloomPass);

    const compositePass = new ShaderPass(
      new THREE.ShaderMaterial({
        uniforms: {
          tDiffuse: { value: null },
          tBloom: { value: bloomComposer.renderTarget2.texture },
          uStrength: { value: 0.35 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D tDiffuse;
          uniform sampler2D tBloom;
          uniform float uStrength;
          varying vec2 vUv;
          void main() {
            vec3 base = texture2D(tDiffuse, vUv).rgb;
            vec3 bloom = clamp(texture2D(tBloom, vUv).rgb * uStrength, 0.0, 1.0);
            vec3 col = 1.0 - (1.0 - base) * (1.0 - bloom);
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
      "tDiffuse"
    );

    const screenMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        varying vec2 vUv;
        void main() {
          vec3 col = texture2D(tDiffuse, vUv).rgb;
          vec3 cs = pow(max(col, 0.0), vec3(1.0 / 2.2));
          gl_FragColor = vec4(cs, 1.0);
        }
      `,
      depthTest: false,
      depthWrite: false,
    });
    const screenQuad = new FullScreenQuad(screenMat);

    const SCENE_SCALE = 0.85;
    const sceneComposer = new EffectComposer(
      renderer,
      new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
    );
    sceneComposer.renderToScreen = false;
    sceneComposer.addPass(new RenderPass(scene, camera));
    sceneComposer.addPass(compositePass);

    function measureComposition(w: number, h: number) {
      const stacked = w / h <= 0.95;
      if (!stacked) {
        compT.u = 0.72;
        compT.v = 0.52;
        compT.r = Math.min(h * REF_R, w * 0.145) / h;
      } else {
        compT.u = 0.5;
        compT.v = 0.77;
        compT.r = Math.min(w * 0.18, h * 0.12) / h;
      }
    }

    let lastW = 0;
    let lastH = 0;
    function resize() {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      if (w === lastW && h === lastH) return;
      lastW = w;
      lastH = h;

      const pr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h, false);

      sceneComposer.setPixelRatio(pr * SCENE_SCALE);
      sceneComposer.setSize(w, h);
      bloomComposer.setPixelRatio(1);
      bloomComposer.setSize(Math.ceil(w / 2), Math.ceil(h / 2));

      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      const bh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * BG_DIST * 1.6;
      bgPlane.scale.set(bh * camera.aspect, bh, 1);
      const rt = sceneComposer.renderTarget1;
      bgMat.uniforms.uResolution.value.set(rt.width, rt.height);

      measureComposition(w, h);
      Object.assign(comp, compT);
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const pointer = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);
    let pointerInside = false;
    let flash = 0;
    let pulseT = -1;

    triggerPulseRef.current = () => {
      pulseT = 0;
      flash = Math.max(flash, 0.85);
    };

    const onPointerMove = (e: PointerEvent) => {
      const b = container.getBoundingClientRect();
      pointer.x = ((e.clientX - b.left) / b.width) * 2 - 1;
      pointer.y = -((e.clientY - b.top) / b.height) * 2 + 1;
      pointerInside = true;
    };
    const onPointerLeave = () => {
      pointerInside = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);

    const clock = new THREE.Clock();
    const toCam = new THREE.Vector3();
    const projVec = new THREE.Vector3();
    const currentAccent = new THREE.Color(themeRef.current.accentHex);
    const targetAccent = new THREE.Color(themeRef.current.accentHex);
    const baseLight = new THREE.Color("#FFF8E9");
    const baseDark = new THREE.Color("#000000");
    const tempSideL = new THREE.Color();
    const tempSideM = new THREE.Color();
    const tempSideD = new THREE.Color();
    const tempTop = new THREE.Color();
    let lastBloomAt = 0;
    let running = true;
    let rafId = 0;

    const onVis = () => {
      running = !document.hidden;
      if (running) {
        clock.getDelta();
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    function applyThemeColors(light: boolean, dt: number) {
      targetAccent.set(themeRef.current.accentHex);
      currentAccent.lerp(targetAccent, 1 - Math.exp(-dt * 6));

      bgMat.uniforms.uAccent.value.copy(currentAccent);
      bgMat.uniforms.uGlowPos.value.set(comp.u, comp.v);
      haloMat.uniforms.uAccent.value.copy(currentAccent);

      if (light) {
        bgMat.uniforms.uBase.value.copy(baseLight);
        bgMat.uniforms.uGlow.value.set("#FFFDF8");
        haloMat.uniforms.uCore.value.set("#FFFDF8");
        compositePass.uniforms.uStrength.value = 0.25;
        bloomPass.strength = 0.35;

        // Tint the 5-tier beige stairs subtly with the active service's color
        tempTop.set("#FFFDF8").lerp(currentAccent, 0.08);
        tempSideL.set("#F4E9D2").lerp(currentAccent, 0.16);
        tempSideM.set("#E4D2AF").lerp(currentAccent, 0.22);
        tempSideD.set("#CEB68B").lerp(currentAccent, 0.26);

        tiers.forEach((mesh, idx) => {
          const u = mesh.material.uniforms;
          u.uTopCol.value.copy(idx === 0 ? tempTop : tempSideL);
          u.uSideLight.value.copy(tempSideL);
          u.uSideMid.value.copy(tempSideM);
          u.uSideDark.value.copy(tempSideD);
          u.uRimL.value.set("#FFFFFF");
          u.uRimR.value.copy(currentAccent);
          u.uContact.value.set("#FFFDF6");
          u.uAccent.value.copy(currentAccent);
          u.uFog.value.copy(baseLight);
        });
      } else {
        bgMat.uniforms.uBase.value.copy(baseDark);
        bgMat.uniforms.uGlow.value.set("#0E1424");
        haloMat.uniforms.uCore.value.set("#E2E8F0");
        compositePass.uniforms.uStrength.value = 0.5;
        bloomPass.strength = 0.65;

        // Tint the 5-tier dark obsidian stairs with the active service's neon accent
        tempTop.set("#283044").lerp(currentAccent, 0.18);
        tempSideL.set("#1C2233").lerp(currentAccent, 0.22);
        tempSideM.set("#131826").lerp(currentAccent, 0.18);
        tempSideD.set("#0A0D16").lerp(currentAccent, 0.12);

        tiers.forEach((mesh, idx) => {
          const u = mesh.material.uniforms;
          u.uTopCol.value.copy(idx === 0 ? tempTop : tempSideL);
          u.uSideLight.value.copy(tempSideL);
          u.uSideMid.value.copy(tempSideM);
          u.uSideDark.value.copy(tempSideD);
          u.uRimL.value.set("#E2E8F0");
          u.uRimR.value.copy(currentAccent);
          u.uContact.value.set("#FFFFFF");
          u.uAccent.value.copy(currentAccent);
          u.uFog.value.copy(baseDark);
        });
      }
    }

    function tick() {
      if (!running) return;
      rafId = requestAnimationFrame(tick);

      const dt = Math.min(clock.getDelta(), 0.05);
      resize();
      shared.uTime.value += dt * TIME_SCALE;

      const { isLight: light } = themeRef.current;

      const k = 1 - Math.exp(-dt * 5);
      comp.u += (compT.u - comp.u) * k;
      comp.v += (compT.v - comp.v) * k;
      comp.r += (compT.r - comp.r) * k;
      REST.dist = (BASE_DIST * REF_R) / Math.max(0.01, comp.r);

      applyThemeColors(light, dt);

      const kp = 1 - Math.exp(-dt * 1.8);
      const px = pointerInside ? pointer.x : 0;
      const py = pointerInside ? pointer.y : 0;
      smoothPointer.x += (px - smoothPointer.x) * kp;
      smoothPointer.y += (py - smoothPointer.y) * kp;

      poseCamera(
        camera,
        {
          az: REST.az + smoothPointer.x * 0.14,
          el: REST.el + smoothPointer.y * 0.07,
          dist: REST.dist,
        },
        comp
      );
      camera.updateMatrixWorld();

      haloMesh.position.copy(ORB).addScaledVector(toCam.subVectors(camera.position, ORB).normalize(), -0.04);
      haloMesh.lookAt(camera.position);

      // Project the 3D floating point above the podium to lock the active 3D icon right over the stairs
      const anchorEl = iconAnchorRef.current;
      if (anchorEl) {
        projVec.set(ORB.x, ORB.y + 0.12, ORB.z).project(camera);
        const sx = (projVec.x * 0.5 + 0.5) * lastW;
        const sy = (-projVec.y * 0.5 + 0.5) * lastH;
        anchorEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
      }

      // Project the 5 inactive service icons onto their balanced 3D stair ledges
      const stairs = stairRefs.current;
      if (stairs) {
        for (let i = 0; i < STAIR_SLOTS.length; i++) {
          const el = stairs[i];
          if (!el) continue;
          const [wx, wy, wz] = STAIR_SLOTS[i];
          projVec.set(wx, wy, wz).project(camera);
          const sx = (projVec.x * 0.5 + 0.5) * lastW;
          const sy = (-projVec.y * 0.5 + 0.5) * lastH;
          el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
        }
      }

      flash *= Math.exp(-dt * 2.5);
      shared.uEnergy.value = flash;

      if (pulseT >= 0) {
        pulseT += dt;
        shared.uPulseR.value = 0.75 + pulseT * 2.5;
        shared.uPulseA.value = Math.exp(-pulseT * 1.4);
        if (pulseT > 3) {
          pulseT = -1;
          shared.uPulseA.value = 0;
        }
      }

      const now = performance.now();
      if (now - lastBloomAt > 30) {
        lastBloomAt = now;
        shared.uPass.value = 1;
        camera.layers.set(LAYER_SOLID);
        bloomComposer.render();
        camera.layers.set(0);
      }

      shared.uPass.value = 0;
      sceneComposer.render();
      screenMat.uniforms.tDiffuse.value = sceneComposer.readBuffer.texture;
      renderer.setRenderTarget(null);
      renderer.clear();
      screenQuad.render(renderer);
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVis);
      bgPlane.geometry.dispose();
      bgMat.dispose();
      haloMesh.geometry.dispose();
      haloMat.dispose();
      for (const t of tiers) {
        t.geometry.dispose();
        t.material.dispose();
      }
      bloomComposer.dispose();
      sceneComposer.dispose();
      screenQuad.dispose();
      screenMat.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [iconAnchorRef, stairRefs]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ zIndex: 0 }}
    />
  );
}
