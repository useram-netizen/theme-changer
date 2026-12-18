"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";

interface HeroArteryCanvasProps {
  isLight: boolean;
  accentHex: string;
  ringTargetRef: RefObject<HTMLDivElement | null>;
}

const AX: [number, number][] = [
  [0.42, 0.56],
  [0.52, 0.76],
  [0.64, 0.74],
  [0.7, 0.55],
  [0.74, 0.36],
  [0.82, 0.18],
  [0.9, 0.04],
  [0.97, -0.05],
];

const FS = `
uniform float uGlow;
uniform float uIsLight;
varying vec3 vC;
varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if(d > 0.5) discard;
  float a = smoothstep(0.5, 0.16, d);
  vec3 col = uIsLight > 0.5
    ? vC * (0.95 + 0.2 * uGlow * smoothstep(0.3, 0.0, d))
    : vC * (1.0 + 0.9 * uGlow * smoothstep(0.3, 0.0, d));
  gl_FragColor = vec4(col, a * vA);
}`;

const HELIX_VS = `
attribute vec2 aT;
attribute vec4 aS;
attribute vec3 aC;
uniform float uTime, uPx, uR, uRot, uTurns, uJit, uSize, uAlpha, uHeat, uBr, uG, uRA, uRS, uIsLight;
uniform vec3 uCool, uWarm, uBrC;
varying vec3 vC;
varying float vA;
void main(){
  float a = aS.x * uTurns * 6.2831853 + uRot;
  float c = cos(a), s = sin(a);
  vec2 j = vec2(
    fract(sin(aS.w * 127.1) * 43758.5) - 0.5,
    fract(sin(aS.w * 311.7) * 21758.5) - 0.5
  ) * uJit * aC.z;
  vec3 p = position + vec3(j + aT * c * uR * aS.y, s * uR * aS.y);
  float d = s * aS.y;
  p.y += sin(uTime * 0.5 + aS.z * 2.0) * 1.5;
  float rg = step(aC.z, 0.5);
  gl_PointSize = aS.z * uSize * uG * uPx * (0.78 + 0.34 * d) * mix(1.0, uRS, rg);
  vec3 col = mix(uCool, uWarm, pow(clamp(aC.x + uHeat, 0.0, 1.0), 1.4));
  col = mix(col, uBrC, step(aC.y, uBr));
  vC = uIsLight > 0.5 ? col * (0.85 + 0.25 * d) : col * (0.72 + 0.5 * d);
  vA = (0.55 + 0.45 * d) * uAlpha * mix(1.0, uRA, rg);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const RING_VS = `
attribute vec4 aR;
uniform vec2 uC;
uniform float uR0, uTime, uPx, uReveal, uSpkT, uSpike, uBand, uFl, uSize, uAlpha, uG;
uniform vec3 uCA, uCB;
varying vec3 vC;
varying float vA;
void main(){
  float an = aR.x, k = aR.y;
  float wave = 0.5 + 0.5 * sin(an * 7.0 + uSpkT * 0.9 + k * 3.0) * sin(an * 3.0 - uSpkT * 0.5 + 1.0);
  float L = pow(k, 2.6) * uR0 * 0.34 * uSpike * (0.3 + wave) * uReveal;
  float r = uR0 * (0.9 + 0.1 * uReveal) + (aR.w - 0.55) * uR0 * 0.075 * uBand + L;
  vec2 p = uC + vec2(cos(an), sin(an)) * r + vec2(sin(uTime * 2.0 + k * 40.0), cos(uTime * 1.7 + k * 30.0)) * uFl;
  gl_PointSize = aR.z * uSize * uG * uPx * max(0.22, 1.0 - 0.45 * L / max(1.0, uR0 * 0.34));
  vC = mix(uCA, uCB, k * 0.6 + wave * 0.4);
  vA = (0.45 + 0.55 * wave) * uReveal * uAlpha;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
}`;

const DUST_VS = `
attribute vec4 aS;
uniform float uDT, uPx, uH, uSize, uAlpha, uBok, uG;
uniform vec3 uCol;
varying vec3 vC;
varying float vA;
void main(){
  vec3 p = position;
  p.x += sin(uDT * aS.y + aS.x) * 14.0;
  p.y = mod(p.y + uDT * aS.y * 4.0 + cos(uDT * aS.y * 0.8 + aS.x) * 10.0, max(1.0, uH));
  float big = step(0.65, aS.w);
  gl_PointSize = aS.z * uSize * uG * uPx * (1.0 - big * (1.0 - uBok));
  vC = uCol;
  vA = aS.w * uAlpha * (0.6 + 0.4 * sin(uDT * aS.y * 2.0 + aS.x));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

export default function HeroArteryCanvas({
  isLight,
  accentHex,
  ringTargetRef,
}: HeroArteryCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef({ isLight, accentHex });
  themeRef.current = { isLight, accentHex };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (!canvas || !container) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pr = Math.min(window.devicePixelRatio || 1, 2);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(pr);

    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(0, 1, 1, 0, -1000, 1000);
    const root = new THREE.Group();
    scene.add(root);

    const U = {
      uTime: { value: 0 },
      uPx: { value: pr },
      uReveal: { value: 0 },
      uH: { value: 1 },
      uR: { value: 1 },
      uC: { value: new THREE.Vector2(300, 300) },
      uR0: { value: 130 },
      uGlow: { value: 1 },
      uG: { value: 1 },
      uIsLight: { value: isLight ? 1 : 0 },
    };

    const UH = {
      uRot: { value: 0 },
      uTurns: { value: 5.2 },
      uJit: { value: 0 },
      uSize: { value: 1 },
      uAlpha: { value: 1 },
      uHeat: { value: 0 },
      uBr: { value: 0.14 },
      uRA: { value: 0.85 },
      uRS: { value: 0.9 },
      uCool: { value: new THREE.Color("#0098FD") },
      uWarm: { value: new THREE.Color("#FEC503") },
      uBrC: { value: new THREE.Color("#00D001") },
    };

    const UR = {
      uSpkT: { value: 0 },
      uSpike: { value: 1.05 },
      uBand: { value: 1.05 },
      uFl: { value: 1.2 },
      uSize: { value: 1.05 },
      uAlpha: { value: 1 },
      uCA: { value: new THREE.Color("#0098FD") },
      uCB: { value: new THREE.Color("#FEC503") },
    };

    const UD = {
      uDT: { value: 0 },
      uSize: { value: 1 },
      uAlpha: { value: 0.8 },
      uBok: { value: 1 },
      uCol: { value: new THREE.Color("#FEC503") },
    };

    const materials: THREE.ShaderMaterial[] = [];

    function makePoints(
      vs: string,
      count: number,
      attrs: Record<string, { a: Float32Array; n: number }>,
      order: number,
      pos: Float32Array | null,
      ex: Record<string, THREE.IUniform>
    ) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos || new Float32Array(count * 3), 3));
      for (const k in attrs) {
        g.setAttribute(k, new THREE.BufferAttribute(attrs[k].a, attrs[k].n));
      }
      const m = new THREE.ShaderMaterial({
        uniforms: Object.assign({}, U, ex),
        vertexShader: vs,
        fragmentShader: FS,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: themeRef.current.isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
      });
      materials.push(m);
      const p = new THREE.Points(g, m);
      p.frustumCulled = false;
      p.renderOrder = order;
      root.add(p);
      return p;
    }

    let W = 1;
    let H = 1;
    let discMesh: THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial> | null = null;
    const rnd = Math.random;
    const TAU = Math.PI * 2;

    function build() {
      root.children.slice().forEach((o) => {
        root.remove(o);
        if (o instanceof THREE.Points || o instanceof THREE.Mesh) {
          o.geometry.dispose();
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else o.material.dispose();
        }
      });
      materials.length = 0;

      W = Math.max(1, container!.clientWidth);
      H = Math.max(1, container!.clientHeight);
      const k = Math.max(0.55, W / 1680);
      renderer.setSize(W, H, false);
      cam.right = W;
      cam.top = H;
      cam.updateProjectionMatrix();
      U.uH.value = H;

      // 1. Sweeping 3D DNA / Automation Helix on the right side
      const curve = new THREE.CatmullRomCurve3(
        AX.map(([x, y]) => new THREE.Vector3(x * W, (1 - y) * H, 0))
      );
      const per = W < 768 ? 1400 : 2600;
      const rungs = W < 768 ? 48 : 80;
      const rp = 22;
      const n = per * 2 + rungs * rp;
      const PA = new Float32Array(n * 3);
      const TAttr = new Float32Array(n * 2);
      const SAttr = new Float32Array(n * 4);
      const CAttr = new Float32Array(n * 3);

      let i = 0;
      const put = (t: number, side: number, size: number, jm: number) => {
        const clampedT = Math.min(t, 1);
        const pt = curve.getPointAt(clampedT);
        const tg = curve.getTangentAt(clampedT);
        PA[i * 3] = pt.x;
        PA[i * 3 + 1] = pt.y;
        TAttr[i * 2] = -tg.y;
        TAttr[i * 2 + 1] = tg.x;
        SAttr[i * 4] = clampedT;
        SAttr[i * 4 + 1] = side;
        SAttr[i * 4 + 2] = size;
        SAttr[i * 4 + 3] = rnd() * 100;
        CAttr[i * 3] = Math.max(0, Math.min(1, rnd() * 0.75 + 0.35 * Math.sin(clampedT * 9 + side)));
        CAttr[i * 3 + 1] = rnd();
        CAttr[i * 3 + 2] = jm;
        i++;
      };

      for (let s = -1; s <= 1; s += 2) {
        for (let j = 0; j < per; j++) {
          put((j + rnd()) / per, s, (2.2 + rnd() * rnd() * 6.5) * k * 1.15, 1);
        }
      }
      for (let j = 0; j < rungs; j++) {
        const t = (j + 0.5) / rungs;
        for (let q = 0; q < rp; q++) {
          put(t, -1 + (2 * q) / (rp - 1), (1.5 + rnd() * 2.8) * k * 1.15, 0.3);
        }
      }
      makePoints(
        HELIX_VS,
        n,
        { aT: { a: TAttr, n: 2 }, aS: { a: SAttr, n: 4 }, aC: { a: CAttr, n: 3 } },
        0,
        PA,
        UH
      );

      // 2. Core Disc behind the active service circle
      discMesh = new THREE.Mesh(
        new THREE.CircleGeometry(1, 96),
        new THREE.MeshBasicMaterial({
          transparent: true,
          opacity: 0.94,
          depthTest: false,
          depthWrite: false,
        })
      );
      discMesh.renderOrder = 1;
      root.add(discMesh);

      // 3. Energy / Fire Ring wrapping the circle
      const rn = W < 768 ? 4200 : 7500;
      const A = new Float32Array(rn * 4);
      for (let j = 0; j < rn; j++) {
        A[j * 4] = rnd() * TAU;
        A[j * 4 + 1] = rnd();
        A[j * 4 + 2] = (1.5 + rnd() * 3.2) * k * 1.15;
        A[j * 4 + 3] = rnd();
      }
      makePoints(RING_VS, rn, { aR: { a: A, n: 4 } }, 2, null, UR);

      // 4. Floating Bokeh & Dust
      const dn = W < 768 ? 280 : 520;
      const DP = new Float32Array(dn * 3);
      const DS = new Float32Array(dn * 4);
      for (let j = 0; j < dn; j++) {
        DP[j * 3] = rnd() * W;
        DP[j * 3 + 1] = rnd() * H;
        const big = j < 20;
        DS[j * 4] = rnd() * TAU;
        DS[j * 4 + 1] = 0.2 + rnd() * 0.5;
        DS[j * 4 + 2] = (big ? 4.5 + rnd() * 6 : 1.2 + rnd() * 2.2) * k * 1.15;
        DS[j * 4 + 3] = big ? 0.65 : 0.22 + rnd() * 0.32;
      }
      makePoints(DUST_VS, dn, { aS: { a: DS, n: 4 } }, 3, DP, UD);
    }

    build();
    let resizeTimer: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(build, 80);
    });
    ro.observe(container);

    let tx = 0;
    let ty = 0;
    let mx = 0;
    let my = 0;
    const onPointerMove = (e: PointerEvent) => {
      const b = container.getBoundingClientRect();
      tx = (e.clientX - b.left) / b.width - 0.5;
      ty = (e.clientY - b.top) / b.height - 0.5;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let T = 0;
    let ROT = 0;
    let SPK = 0;
    let DT = 0;
    let introT = 0;
    let last = performance.now();
    let rafId = 0;
    let running = true;

    const onVis = () => {
      running = !document.hidden;
      if (running) {
        last = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    const frame = (now: number) => {
      if (!running) return;
      rafId = requestAnimationFrame(frame);

      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const spd = reduce ? 0.15 : 1;
      T += dt * spd;
      ROT += dt * spd * 0.32;
      SPK += dt * spd * 1.05;
      DT += dt * spd * 0.9;
      introT += dt;

      const p = reduce ? 1 : Math.min(introT / 1.8, 1);
      const e = 1 - Math.pow(1 - p, 3);

      const { isLight: light, accentHex: accent } = themeRef.current;

      U.uTime.value = T;
      U.uReveal.value = e;
      U.uIsLight.value = light ? 1 : 0;
      U.uR.value = W * 0.048;

      // Sync WebGL ring position & radius directly to the DOM circle element
      const targetEl = ringTargetRef.current;
      if (targetEl) {
        const cb = container.getBoundingClientRect();
        const tb = targetEl.getBoundingClientRect();
        const cx = tb.left - cb.left + tb.width * 0.5;
        const cy = H - (tb.top - cb.top + tb.height * 0.5);
        const r0 = tb.width * 0.5;
        U.uC.value.set(cx, cy);
        U.uR0.value = r0;
        if (discMesh) {
          discMesh.position.set(cx, cy, 0);
          discMesh.scale.setScalar(r0 * 0.98);
          discMesh.material.color.set(light ? "#FFFDF8" : "#07080f");
        }
      }

      // Theme-aware colors & blending
      const targetBlending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      for (const m of materials) {
        if (m.blending !== targetBlending) {
          m.blending = targetBlending;
          m.needsUpdate = true;
        }
        m.uniforms.uIsLight.value = light ? 1 : 0;
        m.uniforms.uTime.value = T;
        m.uniforms.uReveal.value = e;
        m.uniforms.uR.value = U.uR.value;
        m.uniforms.uC.value.copy(U.uC.value);
        m.uniforms.uR0.value = U.uR0.value;
      }

      UH.uRot.value = ROT;
      UH.uJit.value = W * 0.012;
      if (light) {
        UH.uCool.value.set("#0369A1");
        UH.uWarm.value.set(accent);
        UH.uBrC.value.set("#1E293B");
        UH.uAlpha.value = 0.78;
        UR.uCA.value.set(accent);
        UR.uCB.value.set("#0098FD");
        UR.uAlpha.value = 0.88;
        UD.uCol.value.set("#B45309");
        UD.uAlpha.value = 0.42;
      } else {
        UH.uCool.value.set("#0098FD");
        UH.uWarm.value.set(accent);
        UH.uBrC.value.set("#FFE4A3");
        UH.uAlpha.value = 1;
        UR.uCA.value.set(accent);
        UR.uCB.value.set("#FFE4A3");
        UR.uAlpha.value = 1;
        UD.uCol.value.set("#FFD194");
        UD.uAlpha.value = 0.75;
      }

      UR.uSpkT.value = SPK;
      UD.uDT.value = DT;

      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;
      root.position.set(-mx * 16, my * 12, 0);

      renderer.render(scene, cam);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVis);
      root.children.slice().forEach((o) => {
        if (o instanceof THREE.Points || o instanceof THREE.Mesh) {
          o.geometry.dispose();
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else o.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [ringTargetRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full block"
      style={{ zIndex: 0 }}
    />
  );
}
